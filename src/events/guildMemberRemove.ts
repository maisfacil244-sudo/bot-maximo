import { Events, GuildMember, TextChannel } from 'discord.js';
import { ExtendedClient } from '../types';
import GuildSettings from '../models/GuildSettings';
import { Logger } from '../utils/logger';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.GuildMemberRemove,
  async execute(member: GuildMember, client: ExtendedClient) {
    try {
      // Log de saída
      await LoggerSystem.logMemberLeave(member);

      // Mensagem de saída
      const guildSettings = await GuildSettings.findOne({ guildId: member.guild.id });

      if (!guildSettings || !guildSettings.welcomeChannel || !guildSettings.leaveMessage) {
        return;
      }

      const channel = member.guild.channels.cache.get(guildSettings.welcomeChannel) as TextChannel;
      
      if (!channel) return;

      let leaveMsg = guildSettings.leaveMessage
        .replace('{user}', member.user.username)
        .replace('{username}', member.user.username)
        .replace('{server}', member.guild.name)
        .replace('{memberCount}', member.guild.memberCount.toString());

      await channel.send(leaveMsg);
    } catch (error) {
      Logger.error('Erro ao processar saída de membro:', error as Error);
    }
  }
};
