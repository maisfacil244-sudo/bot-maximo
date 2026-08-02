import { Events, GuildMember, TextChannel } from 'discord.js';
import { ExtendedClient } from '../types';
import GuildSettings from '../models/GuildSettings';
import { Logger } from '../utils/logger';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.GuildMemberAdd,
  async execute(member: GuildMember, client: ExtendedClient) {
    try {
      // Log de entrada
      await LoggerSystem.logMemberJoin(member);

      // Mensagem de boas-vindas
      const guildSettings = await GuildSettings.findOne({ guildId: member.guild.id });

      if (!guildSettings || !guildSettings.welcomeChannel || !guildSettings.welcomeMessage) {
        return;
      }

      const channel = member.guild.channels.cache.get(guildSettings.welcomeChannel) as TextChannel;
      
      if (!channel) return;

      let welcomeMsg = guildSettings.welcomeMessage
        .replace('{user}', `<@${member.id}>`)
        .replace('{username}', member.user.username)
        .replace('{server}', member.guild.name)
        .replace('{memberCount}', member.guild.memberCount.toString());

      await channel.send(welcomeMsg);
    } catch (error) {
      Logger.error('Erro ao processar entrada de membro:', error as Error);
    }
  }
};
