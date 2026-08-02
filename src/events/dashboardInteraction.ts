import { 
  Events, 
  ButtonInteraction, 
  EmbedBuilder,
  PermissionFlagsBits 
} from 'discord.js';
import { ExtendedClient } from '../types';
import { EmbedFactory } from '../utils/embeds';
import { Helpers } from '../utils/helpers';
import UserProfile from '../models/UserProfile';
import GuildSettings from '../models/GuildSettings';

export default {
  name: Events.InteractionCreate,
  async execute(interaction: ButtonInteraction, client: ExtendedClient) {
    if (!interaction.isButton()) return;
    if (!interaction.customId.startsWith('dash_')) return;

    // Verificar permissões
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Sem Permissão', 'Apenas administradores podem usar o dashboard!')],
        ephemeral: true
      });
    }

    const action = interaction.customId.replace('dash_', '');

    try {
      await interaction.deferReply({ ephemeral: true });

      switch (action) {
        case 'update':
          await handleUpdate(interaction, client);
          break;
        
        case 'members':
          await handleMembers(interaction, client);
          break;
        
        case 'economy':
          await handleEconomy(interaction, client);
          break;
        
        case 'levels':
          await handleLevels(interaction, client);
          break;
        
        case 'moderation':
          await handleModeration(interaction, client);
          break;
        
        case 'channels':
          await handleChannels(interaction, client);
          break;
        
        case 'roles':
          await handleRoles(interaction, client);
          break;
        
        case 'settings':
          await handleSettings(interaction, client);
          break;
        
        default:
          await interaction.editReply({
            embeds: [EmbedFactory.error('Erro', 'Ação desconhecida!')]
          });
      }
    } catch (error) {
      console.error('Erro no dashboard:', error);
      
      if (interaction.deferred) {
        await interaction.editReply({
          embeds: [EmbedFactory.error('Erro', 'Ocorreu um erro ao executar esta ação!')]
        });
      }
    }
  }
};

async function handleUpdate(interaction: ButtonInteraction, client: ExtendedClient) {
  const guild = interaction.guild!;
  await guild.members.fetch();
  
  const profiles = await UserProfile.find({ guildId: guild.id });
  const settings = await GuildSettings.findOne({ guildId: guild.id });

  const totalBalance = profiles.reduce((sum, p) => sum + p.balance + p.bank, 0);
  const totalXP = profiles.reduce((sum, p) => sum + p.totalXp, 0);
  const avgLevel = profiles.length > 0 ? profiles.reduce((sum, p) => sum + p.level, 0) / profiles.length : 0;
  const totalWarnings = profiles.reduce((sum, p) => sum + p.warnings.length, 0);

  const bots = guild.members.cache.filter(m => m.user.bot).size;
  const humans = guild.memberCount - bots;
  const online = guild.members.cache.filter(m => m.presence?.status === 'online').size;

  const statsEmbed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle(`📊 Dashboard - ${guild.name}`)
    .setDescription('**Estatísticas Atualizadas!**')
    .setThumbnail(guild.iconURL() || '')
    .addFields(
      { name: '👥 Membros', value: `**Total:** ${guild.memberCount}\n**Humanos:** ${humans}\n**Bots:** ${bots}\n**Online:** ${online}`, inline: true },
      { name: '💬 Canais', value: `**Texto:** ${guild.channels.cache.filter(c => c.isTextBased()).size}\n**Voz:** ${guild.channels.cache.filter(c => c.isVoiceBased()).size}\n**Total:** ${guild.channels.cache.size}`, inline: true },
      { name: '🎭 Cargos', value: `**Total:** ${guild.roles.cache.size}\n**Emoji:** ${guild.emojis.cache.size}\n**Stickers:** ${guild.stickers.cache.size}`, inline: true },
      { name: '💰 Economia', value: `**Total Coins:** ${Helpers.formatNumber(totalBalance)}\n**Usuários Ativos:** ${profiles.length}\n**Média:** ${profiles.length > 0 ? Helpers.formatNumber(Math.floor(totalBalance / profiles.length)) : 0}`, inline: true },
      { name: '📊 Níveis', value: `**Total XP:** ${Helpers.formatNumber(totalXP)}\n**Nível Médio:** ${avgLevel.toFixed(1)}\n**Jogadores:** ${profiles.length}`, inline: true },
      { name: '🔨 Moderação', value: `**Avisos Totais:** ${totalWarnings}\n**Perfis:** ${profiles.length}\n**Configurado:** ${settings ? '✅' : '❌'}`, inline: true }
    )
    .setFooter({ text: `Última atualização por ${interaction.user.tag}` })
    .setTimestamp();

  await interaction.message.edit({ embeds: [statsEmbed] });
  await interaction.editReply({
    embeds: [EmbedFactory.success('Atualizado', '✅ Dashboard atualizado com sucesso!')]
  });
}

async function handleMembers(interaction: ButtonInteraction, client: ExtendedClient) {
  const guild = interaction.guild!;
  await guild.members.fetch();

  const statuses = {
    online: guild.members.cache.filter(m => m.presence?.status === 'online').size,
    idle: guild.members.cache.filter(m => m.presence?.status === 'idle').size,
    dnd: guild.members.cache.filter(m => m.presence?.status === 'dnd').size,
    offline: guild.members.cache.filter(m => !m.presence || m.presence.status === 'offline').size
  };

  const bots = guild.members.cache.filter(m => m.user.bot);
  const boosters = guild.members.cache.filter(m => m.premiumSince);

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle('👥 Análise de Membros')
    .addFields(
      { name: '📊 Status', value: `🟢 Online: ${statuses.online}\n🟡 Ausente: ${statuses.idle}\n🔴 Ocupado: ${statuses.dnd}\n⚫ Offline: ${statuses.offline}`, inline: true },
      { name: '🤖 Bots', value: `**Total:** ${bots.size}\n${bots.map(b => b.user.username).slice(0, 5).join('\n')}${bots.size > 5 ? `\n+${bots.size - 5} mais` : ''}`, inline: true },
      { name: '💎 Boosters', value: `**Total:** ${boosters.size}\n${boosters.map(b => b.user.username).slice(0, 5).join('\n')}${boosters.size > 5 ? `\n+${boosters.size - 5} mais` : ''}`, inline: true }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleEconomy(interaction: ButtonInteraction, client: ExtendedClient) {
  const profiles = await UserProfile.find({ guildId: interaction.guild!.id })
    .sort({ balance: -1, bank: -1 })
    .limit(10);

  if (profiles.length === 0) {
    return interaction.editReply({
      embeds: [EmbedFactory.info('Economia', 'Ainda não há dados de economia!')]
    });
  }

  let description = '**💰 Top 10 Mais Ricos**\n\n';

  for (let i = 0; i < profiles.length; i++) {
    const user = await client.users.fetch(profiles[i].userId).catch(() => null);
    if (!user) continue;

    const total = profiles[i].balance + profiles[i].bank;
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    description += `${medal} **${user.username}** - ${Helpers.formatMoney(total)}\n`;
  }

  const totalCoins = profiles.reduce((sum, p) => sum + p.balance + p.bank, 0);
  description += `\n**Total no servidor:** ${Helpers.formatMoney(totalCoins)}`;

  const embed = new EmbedBuilder()
    .setColor('#FFD700')
    .setTitle('💰 Economia do Servidor')
    .setDescription(description)
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleLevels(interaction: ButtonInteraction, client: ExtendedClient) {
  const profiles = await UserProfile.find({ guildId: interaction.guild!.id })
    .sort({ totalXp: -1 })
    .limit(10);

  if (profiles.length === 0) {
    return interaction.editReply({
      embeds: [EmbedFactory.info('Níveis', 'Ainda não há dados de níveis!')]
    });
  }

  let description = '**📊 Top 10 Níveis**\n\n';

  for (let i = 0; i < profiles.length; i++) {
    const user = await client.users.fetch(profiles[i].userId).catch(() => null);
    if (!user) continue;

    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
    description += `${medal} **${user.username}** - Nível ${profiles[i].level} (${Helpers.formatNumber(profiles[i].totalXp)} XP)\n`;
  }

  const avgLevel = profiles.reduce((sum, p) => sum + p.level, 0) / profiles.length;
  description += `\n**Nível médio:** ${avgLevel.toFixed(1)}`;

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setTitle('📊 Rankings de Níveis')
    .setDescription(description)
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleModeration(interaction: ButtonInteraction, client: ExtendedClient) {
  const profiles = await UserProfile.find({ guildId: interaction.guild!.id });
  
  const totalWarnings = profiles.reduce((sum, p) => sum + p.warnings.length, 0);
  const totalInfractions = profiles.reduce((sum, p) => sum + p.infractions.length, 0);
  const usersWithWarnings = profiles.filter(p => p.warnings.length > 0).length;

  const infractionTypes = {
    warn: 0,
    mute: 0,
    kick: 0,
    ban: 0
  };

  profiles.forEach(p => {
    p.infractions.forEach(i => {
      infractionTypes[i.type]++;
    });
  });

  const embed = new EmbedBuilder()
    .setColor('#FF0000')
    .setTitle('🔨 Estatísticas de Moderação')
    .addFields(
      { name: '⚠️ Avisos', value: `**Total:** ${totalWarnings}\n**Usuários:** ${usersWithWarnings}`, inline: true },
      { name: '📋 Infrações', value: `**Total:** ${totalInfractions}\n**Perfis:** ${profiles.length}`, inline: true },
      { name: '📊 Por Tipo', value: `Warns: ${infractionTypes.warn}\nMutes: ${infractionTypes.mute}\nKicks: ${infractionTypes.kick}\nBans: ${infractionTypes.ban}`, inline: true }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleChannels(interaction: ButtonInteraction, client: ExtendedClient) {
  const guild = interaction.guild!;
  
  const categories = guild.channels.cache.filter(c => c.type === 4).size;
  const text = guild.channels.cache.filter(c => c.isTextBased() && c.type !== 4).size;
  const voice = guild.channels.cache.filter(c => c.isVoiceBased()).size;
  const announcements = guild.channels.cache.filter(c => c.type === 5).size;
  const forums = guild.channels.cache.filter(c => c.type === 15).size;

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle('💬 Análise de Canais')
    .addFields(
      { name: '📁 Categorias', value: categories.toString(), inline: true },
      { name: '💬 Texto', value: text.toString(), inline: true },
      { name: '🔊 Voz', value: voice.toString(), inline: true },
      { name: '📢 Anúncios', value: announcements.toString(), inline: true },
      { name: '💭 Fóruns', value: forums.toString(), inline: true },
      { name: '📊 Total', value: guild.channels.cache.size.toString(), inline: true }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleRoles(interaction: ButtonInteraction, client: ExtendedClient) {
  const guild = interaction.guild!;
  
  const roles = guild.roles.cache
    .filter(r => r.id !== guild.id)
    .sort((a, b) => b.position - a.position)
    .map((r, i) => `${i + 1}. ${r} (${r.members.size} membros)`)
    .slice(0, 15);

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle('🎭 Cargos do Servidor')
    .setDescription(roles.join('\n') + (guild.roles.cache.size > 16 ? `\n\n...e mais ${guild.roles.cache.size - 16} cargos` : ''))
    .addFields(
      { name: '📊 Total', value: guild.roles.cache.size.toString(), inline: true },
      { name: '👥 Com Membros', value: guild.roles.cache.filter(r => r.members.size > 0).size.toString(), inline: true }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

async function handleSettings(interaction: ButtonInteraction, client: ExtendedClient) {
  const settings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

  const embed = new EmbedBuilder()
    .setColor('#00FF00')
    .setTitle('⚙️ Configurações')
    .setDescription(
      settings 
        ? '✅ **Servidor Configurado**\n\nUse `/settings` para ver detalhes completos.'
        : '⚠️ **Servidor Não Configurado**\n\nConfigure usando:\n• `/setlog`\n• `/setwelcome`\n• `/setlevelroles`'
    )
    .addFields(
      { name: 'Logs', value: settings?.logChannel ? '✅' : '❌', inline: true },
      { name: 'Boas-vindas', value: settings?.welcomeChannel ? '✅' : '❌', inline: true },
      { name: 'Level Roles', value: settings?.levelRoles && settings.levelRoles.length > 0 ? '✅' : '❌', inline: true }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}
