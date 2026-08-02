import { 
  ChatInputCommandInteraction, 
  PermissionFlagsBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle,
  TextChannel 
} from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'panel',
  description: 'Cria um painel de administração interativo no canal',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 30,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const channel = (interaction.options.getChannel('canal') as TextChannel) || interaction.channel as TextChannel;

    // Embed principal
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🎛️ Painel de Administração')
      .setDescription(
        '**Bem-vindo ao Painel de Controle do Servidor!**\n\n' +
        'Use os botões abaixo para executar ações administrativas rapidamente.\n\n' +
        '🔒 **Moderação** - Gerencie membros\n' +
        '⚙️ **Servidor** - Configure o servidor\n' +
        '📊 **Estatísticas** - Veja informações\n' +
        '🔧 **Utilidades** - Ferramentas úteis'
      )
      .setThumbnail(interaction.guild!.iconURL() || '')
      .setFooter({ text: `Apenas administradores podem usar este painel` })
      .setTimestamp();

    // Linha 1: Moderação
    const row1 = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('panel_lock_all')
          .setLabel('🔒 Travar Todos')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('panel_unlock_all')
          .setLabel('🔓 Destravar Todos')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('panel_purge_bots')
          .setLabel('🤖 Limpar Bots')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('panel_server_info')
          .setLabel('📊 Info Servidor')
          .setStyle(ButtonStyle.Primary)
      );

    // Linha 2: Configurações
    const row2 = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('panel_settings')
          .setLabel('⚙️ Configurações')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('panel_leaderboard')
          .setLabel('🏆 Rankings')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('panel_announce')
          .setLabel('📢 Anunciar')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('panel_backup')
          .setLabel('💾 Backup Info')
          .setStyle(ButtonStyle.Secondary)
      );

    // Linha 3: Links úteis
    const row3 = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('panel_commands')
          .setLabel('📖 Comandos')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setLabel('❓ Suporte')
          .setStyle(ButtonStyle.Link)
          .setURL(client.config.supportServer || 'https://discord.gg'),
        new ButtonBuilder()
          .setCustomId('panel_refresh')
          .setLabel('🔄 Atualizar')
          .setStyle(ButtonStyle.Secondary)
      );

    try {
      await channel.send({ 
        embeds: [embed], 
        components: [row1, row2, row3] 
      });

      await interaction.reply({
        embeds: [EmbedFactory.success('Painel Criado', `Painel de administração criado em ${channel}`)],
        ephemeral: true
      });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível criar o painel!')],
        ephemeral: true
      });
    }
  }
} as Command;
