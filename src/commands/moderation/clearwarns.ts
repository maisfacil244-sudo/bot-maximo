import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'clearwarns',
  description: 'Remove todos os avisos de um membro',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    const userProfile = await UserProfile.findOne({
      userId: target.id,
      guildId: interaction.guild!.id
    });

    if (!userProfile || userProfile.warnings.length === 0) {
      return interaction.reply({
        embeds: [EmbedFactory.info('Sem Avisos', `${target.user.tag} não possui avisos para remover!`)],
        ephemeral: true
      });
    }

    const warningCount = userProfile.warnings.length;
    userProfile.warnings = [];
    await userProfile.save();

    const embed = EmbedFactory.success(
      'Avisos Removidos',
      `${warningCount} avisos de ${target.user.tag} foram removidos por ${interaction.user.tag}`
    );

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
