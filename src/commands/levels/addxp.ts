import { ChatInputCommandInteraction, PermissionFlagsBits, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'addxp',
  description: 'Adiciona XP a um usuário (Admin)',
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

    const oldLevel = userProfile.level;
    userProfile.xp += amount;
    userProfile.totalXp += amount;

    // Verificar level ups
    let levelsGained = 0;
    while (true) {
      const xpNeeded = Helpers.calculateXpForLevel(userProfile.level + 1);
      
      if (userProfile.xp >= xpNeeded) {
        userProfile.level += 1;
        userProfile.xp -= xpNeeded;
        levelsGained++;
      } else {
        break;
      }
    }

    await userProfile.save();

    let description = `${target} recebeu **${Helpers.formatNumber(amount)} XP**!\n\n`;
    description += `**Nível atual:** ${userProfile.level}\n`;
    description += `**XP total:** ${Helpers.formatNumber(userProfile.totalXp)}`;

    if (levelsGained > 0) {
      description += `\n\n🎉 Subiu ${levelsGained} nível(is)! (${oldLevel} → ${userProfile.level})`;
    }

    const embed = EmbedFactory.success('XP Adicionado', description);

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
