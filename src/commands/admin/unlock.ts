import { ChatInputCommandInteraction, PermissionFlagsBits, TextChannel, ChannelType } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'unlock',
  description: 'Desbloqueia um canal permitindo membros enviarem mensagens',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const channel = (interaction.options.getChannel('canal') as TextChannel) || interaction.channel as TextChannel;
    const reason = interaction.options.getString('motivo') || 'Não especificado';

    if (channel.type !== ChannelType.GuildText) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Este comando só funciona em canais de texto!')],
        ephemeral: true
      });
    }

    try {
      await channel.permissionOverwrites.edit(interaction.guild!.id, {
        SendMessages: null
      }, {
        reason: `${interaction.user.tag}: ${reason}`
      });

      const embed = EmbedFactory.success(
        'Canal Desbloqueado',
        `🔓 ${channel} foi desbloqueado por ${interaction.user}\n**Motivo:** ${reason}`
      );

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível desbloquear o canal!')],
        ephemeral: true
      });
    }
  }
} as Command;
