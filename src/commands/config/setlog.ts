import { ChatInputCommandInteraction, PermissionFlagsBits, TextChannel } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'setlog',
  description: 'Define os canais de log do servidor',
  category: 'config',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const type = interaction.options.getString('tipo', true);
    const channel = interaction.options.getChannel('canal') as TextChannel;

    let guildSettings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

    if (!guildSettings) {
      guildSettings = await GuildSettings.create({
        guildId: interaction.guild!.id,
        prefix: client.config.prefix
      });
    }

    const typeNames: Record<string, string> = {
      general: 'Logs Gerais',
      moderation: 'Logs de Moderação',
      member: 'Logs de Membros'
    };

    if (channel) {
      switch (type) {
        case 'general':
          guildSettings.logChannel = channel.id;
          break;
        case 'moderation':
          guildSettings.modLogChannel = channel.id;
          break;
        case 'member':
          guildSettings.memberLogChannel = channel.id;
          break;
      }

      await guildSettings.save();

      const embed = EmbedFactory.success(
        'Canal de Log Definido',
        `O canal de **${typeNames[type]}** foi definido para ${channel}`
      );

      await interaction.reply({ embeds: [embed] });

    } else {
      // Remover canal de log
      switch (type) {
        case 'general':
          guildSettings.logChannel = undefined;
          break;
        case 'moderation':
          guildSettings.modLogChannel = undefined;
          break;
        case 'member':
          guildSettings.memberLogChannel = undefined;
          break;
      }

      await guildSettings.save();

      const embed = EmbedFactory.success(
        'Canal de Log Removido',
        `O canal de **${typeNames[type]}** foi removido`
      );

      await interaction.reply({ embeds: [embed] });
    }
  }
} as Command;
