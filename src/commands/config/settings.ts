import { ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'settings',
  description: 'Mostra as configurações atuais do servidor',
  category: 'config',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 10,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    await interaction.deferReply();

    const guildSettings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

    const embed = new EmbedBuilder()
      .setColor('#0099FF')
      .setTitle('⚙️ Configurações do Servidor')
      .setThumbnail(interaction.guild!.iconURL() || '')
      .setTimestamp();

    if (!guildSettings) {
      embed.setDescription('Este servidor ainda não possui configurações definidas.');
      return interaction.editReply({ embeds: [embed] });
    }

    // Prefix
    embed.addFields({
      name: '📌 Prefix',
      value: guildSettings.prefix || 'Não definido',
      inline: true
    });

    // Logs
    const logChannel = guildSettings.logChannel ? `<#${guildSettings.logChannel}>` : 'Não definido';
    const modLogChannel = guildSettings.modLogChannel ? `<#${guildSettings.modLogChannel}>` : 'Não definido';
    const memberLogChannel = guildSettings.memberLogChannel ? `<#${guildSettings.memberLogChannel}>` : 'Não definido';

    embed.addFields({
      name: '📋 Logs Gerais',
      value: logChannel,
      inline: true
    });

    embed.addFields({
      name: '🔨 Logs de Moderação',
      value: modLogChannel,
      inline: true
    });

    embed.addFields({
      name: '👥 Logs de Membros',
      value: memberLogChannel,
      inline: true
    });

    // Welcome/Leave
    const welcomeChannel = guildSettings.welcomeChannel ? `<#${guildSettings.welcomeChannel}>` : 'Não definido';
    
    embed.addFields({
      name: '👋 Canal de Boas-vindas',
      value: welcomeChannel,
      inline: false
    });

    if (guildSettings.welcomeMessage) {
      embed.addFields({
        name: '💬 Mensagem de Entrada',
        value: guildSettings.welcomeMessage.substring(0, 200),
        inline: false
      });
    }

    if (guildSettings.leaveMessage) {
      embed.addFields({
        name: '👋 Mensagem de Saída',
        value: guildSettings.leaveMessage.substring(0, 200),
        inline: false
      });
    }

    // Level Roles
    if (guildSettings.levelRoles && guildSettings.levelRoles.length > 0) {
      const roles = guildSettings.levelRoles
        .sort((a, b) => a.level - b.level)
        .slice(0, 5)
        .map(lr => {
          const role = interaction.guild!.roles.cache.get(lr.roleId);
          return `Nível ${lr.level}: ${role || 'N/A'}`;
        })
        .join('\n');

      embed.addFields({
        name: '🎁 Recompensas de Nível',
        value: roles + (guildSettings.levelRoles.length > 5 ? `\n...e mais ${guildSettings.levelRoles.length - 5}` : ''),
        inline: false
      });
    }

    // Mute Role
    if (guildSettings.muteRole) {
      const muteRole = interaction.guild!.roles.cache.get(guildSettings.muteRole);
      embed.addFields({
        name: '🔇 Cargo de Mute',
        value: muteRole ? muteRole.toString() : 'Cargo não encontrado',
        inline: true
      });
    }

    await interaction.editReply({ embeds: [embed] });
  }
} as Command;
