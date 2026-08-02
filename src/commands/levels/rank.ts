import { ChatInputCommandInteraction, EmbedBuilder, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'rank',
  description: 'Mostra o rank e nível de um usuário',
  category: 'levels',
  guildOnly: true,
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = (interaction.options.getUser('usuário') as User) || interaction.user;

    let userProfile = await UserProfile.findOne({
      userId: target.id,
      guildId: interaction.guild!.id
    });

    if (!userProfile) {
      userProfile = await UserProfile.create({
        userId: target.id,
        guildId: interaction.guild!.id,
        balance: client.config.economy.startingBalance,
        bank: 0,
        level: 0,
        xp: 0,
        totalXp: 0,
        inventory: [],
        warnings: [],
        infractions: []
      });
    }

    // Calcular XP necessário para próximo nível
    const xpNeeded = Helpers.calculateXpForLevel(userProfile.level + 1);
    const progress = (userProfile.xp / xpNeeded) * 100;

    // Buscar posição no ranking
    const allProfiles = await UserProfile.find({ guildId: interaction.guild!.id })
      .sort({ totalXp: -1 });
    
    const position = allProfiles.findIndex(p => p.userId === target.id) + 1;

    const embed = new EmbedBuilder()
      .setColor('#9B59B6')
      .setTitle(`📊 Rank de ${target.username}`)
      .setThumbnail(target.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🏆 Posição', value: `#${position}`, inline: true },
        { name: '🎯 Nível', value: userProfile.level.toString(), inline: true },
        { name: '⭐ Total XP', value: Helpers.formatNumber(userProfile.totalXp), inline: true },
        { 
          name: '📈 Progresso', 
          value: `${Helpers.progressBar(userProfile.xp, xpNeeded, 15)}\n${userProfile.xp}/${xpNeeded} XP (${progress.toFixed(1)}%)`, 
          inline: false 
        }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
