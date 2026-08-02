import { ChatInputCommandInteraction, PermissionFlagsBits, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'removexp',
  description: 'Remove XP de um usuário (Admin)',
  category: 'levels',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getUser('usuário', true) as User;
    const amount = interaction.options.getInteger('quantia', true);

    if (amount <= 0) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Especifique uma quantia válida!')],
        ephemeral: true
      });
    }

    let userProfile = await UserProfile.findOne({
      userId: target.id,
      guildId: interaction.guild!.id
    });

    if (!userProfile) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Este usuário não possui um perfil!')],
        ephemeral: true
      });
    }

    const oldLevel = userProfile.level;
    
    // Remover XP
    userProfile.totalXp = Math.max(0, userProfile.totalXp - amount);
    
    // Recalcular nível baseado no XP total
    userProfile.level = Helpers.getLevelFromXp(userProfile.totalXp);
    
    // Calcular XP no nível atual
    let xpUsed = 0;
    for (let i = 1; i <= userProfile.level; i++) {
      xpUsed += Helpers.calculateXpForLevel(i);
    }
    userProfile.xp = userProfile.totalXp - xpUsed;

    await userProfile.save();

    let description = `${target} perdeu **${Helpers.formatNumber(amount)} XP**!\n\n`;
    description += `**Nível atual:** ${userProfile.level}\n`;
    description += `**XP total:** ${Helpers.formatNumber(userProfile.totalXp)}`;

    if (oldLevel > userProfile.level) {
      const levelsLost = oldLevel - userProfile.level;
      description += `\n\n📉 Desceu ${levelsLost} nível(is)! (${oldLevel} → ${userProfile.level})`;
    }

    const embed = EmbedFactory.warning('XP Removido', description);

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
