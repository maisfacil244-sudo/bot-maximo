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
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'dashboard',
  description: 'Cria um dashboard completo com estatísticas do servidor',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 30,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    await interaction.deferReply({ ephemeral: true });

    const channel = (interaction.options.getChannel('canal') as TextChannel) || interaction.channel as TextChannel;
    const guild = interaction.guild!;

    // Buscar dados
    await guild.members.fetch();
    const profiles = await UserProfile.find({ guildId: guild.id });
    const settings = await GuildSettings.findOne({ guildId: guild.id });

    // Calcular estatísticas
    const totalBalance = profiles.reduce((sum, p) => sum + p.balance + p.bank, 0);
    const totalXP = profiles.reduce((sum, p) => sum + p.totalXp, 0);
    const avgLevel = profiles.length > 0 ? profiles.reduce((sum, p) => sum + p.level, 0) / profiles.length : 0;
    const totalWarnings = profiles.reduce((sum, p) => sum + p.warnings.length, 0);

    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humans = guild.memberCount - bots;
    const online = guild.members.cache.filter(m => m.presence?.status === 'online').size;

    // Embed principal
    const statsEmbed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`📊 Dashboard - ${guild.name}`)
      .setDescription('**Estatísticas em Tempo Real do Servidor**')
      .setThumbnail(guild.iconURL() || '')
      .addFields(
        { 
          name: '👥 Membros', 
          value: `**Total:** ${guild.memberCount}\n**Humanos:** ${humans}\n**Bots:** ${bots}\n**Online:** ${online}`, 
          inline: true 
        },
        { 
          name: '💬 Canais', 
          value: `**Texto:** ${guild.channels.cache.filter(c => c.isTextBased()).size}\n**Voz:** ${guild.channels.cache.filter(c => c.isVoiceBased()).size}\n**Total:** ${guild.channels.cache.size}`, 
          inline: true 
        },
        { 
          name: '🎭 Cargos', 
          value: `**Total:** ${guild.roles.cache.size}\n**Emoji:** ${guild.emojis.cache.size}\n**Stickers:** ${guild.stickers.cache.size}`, 
          inline: true 
        },
        { 
          name: '💰 Economia', 
          value: `**Total Coins:** ${Helpers.formatNumber(totalBalance)}\n**Usuários Ativos:** ${profiles.length}\n**Média por Usuário:** ${profiles.length > 0 ? Helpers.formatNumber(Math.floor(totalBalance / profiles.length)) : 0}`, 
          inline: true 
        },
        { 
          name: '📊 Níveis', 
          value: `**Total XP:** ${Helpers.formatNumber(totalXP)}\n**Nível Médio:** ${avgLevel.toFixed(1)}\n**Jogadores:** ${profiles.length}`, 
          inline: true 
        },
        { 
          name: '🔨 Moderação', 
          value: `**Avisos Totais:** ${totalWarnings}\n**Perfis:** ${profiles.length}\n**Configurado:** ${settings ? '✅' : '❌'}`, 
          inline: true 
        },
        { 
          name: '📈 Boost', 
          value: `**Nível:** ${guild.premiumTier}\n**Boosts:** ${guild.premiumSubscriptionCount}\n**Boosters:** ${guild.members.cache.filter(m => m.premiumSince).size}`, 
          inline: true 
        },
        { 
          name: '🔐 Segurança', 
          value: `**Verificação:** ${guild.verificationLevel}\n**MFA:** ${guild.mfaLevel === 1 ? '✅' : '❌'}\n**NSFW Level:** ${guild.nsfwLevel}`, 
          inline: true 
        },
        { 
          name: '⚙️ Sistema', 
          value: `**Criado:** <t:${Math.floor(guild.createdTimestamp / 1000)}:R>\n**Dono:** <@${guild.ownerId}>\n**ID:** ${guild.id}`, 
          inline: true 
        }
      )
      .setFooter({ text: `Atualizado automaticamente` })
      .setTimestamp();

    // Botões de ação rápida
    const row1 = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('dash_update')
          .setLabel('🔄 Atualizar')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('dash_members')
          .setLabel('👥 Membros')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('dash_economy')
          .setLabel('💰 Economia')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('dash_levels')
          .setLabel('📊 Níveis')
          .setStyle(ButtonStyle.Secondary)
      );

    const row2 = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('dash_moderation')
          .setLabel('🔨 Moderação')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('dash_channels')
          .setLabel('💬 Canais')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('dash_roles')
          .setLabel('🎭 Cargos')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('dash_settings')
          .setLabel('⚙️ Config')
          .setStyle(ButtonStyle.Success)
      );

    try {
      await channel.send({ 
        embeds: [statsEmbed], 
        components: [row1, row2] 
      });

      await interaction.editReply({
        embeds: [EmbedFactory.success('Dashboard Criado', `Dashboard completo criado em ${channel}!\n\nAs estatísticas podem ser atualizadas clicando no botão 🔄`)]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível criar o dashboard!')]
      });
    }
  }
} as Command;
