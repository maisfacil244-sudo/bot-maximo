import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'stats',
  description: 'Mostra estatísticas completas do bot',
  category: 'owner',
  ownerOnly: true,
  cooldown: 10,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    await interaction.deferReply();

    // Calcular uptime
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    // Memória
    const memUsage = process.memoryUsage();
    const memUsageMB = (memUsage.heapUsed / 1024 / 1024).toFixed(2);
    const memTotalMB = (memUsage.heapTotal / 1024 / 1024).toFixed(2);

    // Banco de dados
    const totalProfiles = await UserProfile.countDocuments();
    const totalSettings = await GuildSettings.countDocuments();

    // Comandos
    const commandCount = client.commands.size;
    const commandsByCategory: Record<string, number> = {};

    client.commands.forEach(cmd => {
      commandsByCategory[cmd.category] = (commandsByCategory[cmd.category] || 0) + 1;
    });

    const categoryList = Object.entries(commandsByCategory)
      .map(([cat, count]) => `${cat}: ${count}`)
      .join(' • ');

    const embed = new EmbedBuilder()
      .setColor('#9B59B6')
      .setTitle('📊 Estatísticas do Bot')
      .setThumbnail(client.user?.displayAvatarURL() || '')
      .addFields(
        { 
          name: '🤖 Bot', 
          value: `**Usuário:** ${client.user?.tag}\n**ID:** ${client.user?.id}\n**Versão:** 2.0.0`, 
          inline: false 
        },
        { 
          name: '📈 Servidores', 
          value: `**Total:** ${client.guilds.cache.size}\n**Usuários:** ${client.users.cache.size}\n**Canais:** ${client.channels.cache.size}`, 
          inline: true 
        },
        { 
          name: '⏰ Uptime', 
          value: `${days}d ${hours}h ${minutes}m ${seconds}s`, 
          inline: true 
        },
        { 
          name: '💾 Memória', 
          value: `**Usado:** ${memUsageMB} MB\n**Total:** ${memTotalMB} MB`, 
          inline: true 
        },
        { 
          name: '🗃️ Banco de Dados', 
          value: `**Perfis:** ${Helpers.formatNumber(totalProfiles)}\n**Servidores:** ${totalSettings}`, 
          inline: true 
        },
        { 
          name: '⚡ Sistema', 
          value: `**Node.js:** ${process.version}\n**Plataforma:** ${process.platform}`, 
          inline: true 
        },
        { 
          name: '🔧 Ping', 
          value: `**WebSocket:** ${client.ws.ping}ms`, 
          inline: true 
        },
        { 
          name: '📚 Comandos', 
          value: `**Total:** ${commandCount}\n${categoryList}`, 
          inline: false 
        }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
} as Command;
