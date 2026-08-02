import { ChatInputCommandInteraction, PermissionFlagsBits, TextChannel, ChannelType } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';

export default {
  name: 'slowmode',
  description: 'Define o modo lento do canal',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const duration = interaction.options.getString('duração', true);
    const channel = (interaction.options.getChannel('canal') as TextChannel) || interaction.channel as TextChannel;

    if (channel.type !== ChannelType.GuildText) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Este comando só funciona em canais de texto!')],
        ephemeral: true
      });
    }

    // Parsear duração
    let seconds: number;
    
    if (duration === '0' || duration === 'off') {
      seconds = 0;
    } else {
      try {
        const ms = Helpers.parseDuration(duration);
        seconds = Math.floor(ms / 1000);
      } catch (error) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Duração inválida! Use formatos como: 10s, 1m, 1h ou "off" para desativar')],
          ephemeral: true
        });
      }
    }

    // Verificar limites do Discord (0 a 6 horas)
    if (seconds > 21600) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'A duração máxima é de 6 horas!')],
        ephemeral: true
      });
    }

    try {
      await channel.setRateLimitPerUser(seconds, `Definido por ${interaction.user.tag}`);

      if (seconds === 0) {
        const embed = EmbedFactory.success(
          'Slowmode Desativado',
          `O modo lento foi desativado em ${channel}`
        );
        await interaction.reply({ embeds: [embed] });
      } else {
        const embed = EmbedFactory.success(
          'Slowmode Ativado',
          `O modo lento foi definido para **${Helpers.formatDuration(seconds * 1000)}** em ${channel}`
        );
        await interaction.reply({ embeds: [embed] });
      }

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível definir o modo lento!')],
        ephemeral: true
      });
    }
  }
} as Command;
