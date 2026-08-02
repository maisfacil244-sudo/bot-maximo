import { ChatInputCommandInteraction, PermissionFlagsBits, TextChannel } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'setwelcome',
  description: 'Configura mensagens de boas-vindas e saída',
  category: 'config',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const channel = interaction.options.getChannel('canal') as TextChannel;
    const welcomeMessage = interaction.options.getString('mensagem_entrada');
    const leaveMessage = interaction.options.getString('mensagem_saida');

    let guildSettings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

    if (!guildSettings) {
      guildSettings = await GuildSettings.create({
        guildId: interaction.guild!.id,
        prefix: client.config.prefix
      });
    }

    let changes = [];

    if (channel) {
      guildSettings.welcomeChannel = channel.id;
      changes.push(`Canal definido para ${channel}`);
    }

    if (welcomeMessage) {
      guildSettings.welcomeMessage = welcomeMessage;
      changes.push('Mensagem de entrada atualizada');
    }

    if (leaveMessage) {
      guildSettings.leaveMessage = leaveMessage;
      changes.push('Mensagem de saída atualizada');
    }

    await guildSettings.save();

    const embed = EmbedFactory.success(
      'Configuração de Boas-vindas',
      changes.join('\n') + '\n\n**Variáveis disponíveis:**\n`{user}` - Menciona o usuário\n`{username}` - Nome do usuário\n`{server}` - Nome do servidor\n`{memberCount}` - Total de membros'
    );

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
