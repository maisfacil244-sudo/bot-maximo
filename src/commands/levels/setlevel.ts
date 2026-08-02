import { ChatInputCommandInteraction, PermissionFlagsBits, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'setlevel',
  description: 'Define o nível de um usuário (Admin)',
  category: 'levels',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getUser('usuário', true) as User;
    const level = interaction.options.getInteger('nível', true);

    if (level < 0) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'O nível não pode ser negativo!')],
        ephemeral: true
      });
    }

    if (level > 1000) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'O nível máximo é 1000!')],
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

    // Calcular XP total baseado no nível
    let totalXp = 0;
    for (let i = 1; i <= level; i++) {
      totalXp += Helpers.calculateXpForLevel(i);
    }

    userProfile.level = level;
    userProfile.xp = 0;
    userProfile.totalXp = totalXp;
    await userProfile.save();

    const embed = EmbedFactory.success(
      'Nível Definido',
      `O nível de ${target} foi definido para **${level}**\n**Total XP:** ${Helpers.formatNumber(totalXp)}`
    );

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
