import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { Helpers } from '../../utils/helpers';

export default {
  name: 'servers',
  description: 'Lista todos os servidores do bot (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 10,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    await interaction.deferReply({ ephemeral: true });

    const guilds = client.guilds.cache
      .sort((a, b) => b.memberCount - a.memberCount)
      .map((guild, index) => {
        const owner = guild.members.cache.get(guild.ownerId);
        return `**${index + 1}.** ${guild.name}\n` +
               `👥 ${guild.memberCount} membros | 👑 ${owner?.user.tag || 'Desconhecido'}\n` +
               `🆔 ${guild.id}\n`;
      });

    const chunks = Helpers.chunk(guilds, 10);

    for (let i = 0; i < chunks.length; i++) {
      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle(`📊 Servidores do Bot (${i + 1}/${chunks.length})`)
        .setDescription(chunks[i].join('\n'))
        .setFooter({ text: `Total: ${client.guilds.cache.size} servidores` })
        .setTimestamp();

      if (i === 0) {
        await interaction.editReply({ embeds: [embed] });
      } else {
        await interaction.followUp({ embeds: [embed], ephemeral: true });
      }
    }
  }
} as Command;
