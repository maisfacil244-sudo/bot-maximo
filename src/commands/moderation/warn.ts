import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'warn',
  description: 'Avisa um membro do servidor',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;
    const reason = interaction.options.getString('motivo', true);

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o próprio usuário
    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode avisar a si mesmo!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o bot
    if (target.id === client.user!.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode me avisar!')],
        ephemeral: true
      });
    }

    const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;

    // Verificar hierarquia de cargos
    if (target.roles.highest.position >= executorMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode avisar um membro com cargo igual ou superior ao seu!')],
        ephemeral: true
      });
    }

    try {
      // Buscar ou criar perfil do usuário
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

      // Adicionar aviso
      const warningId = Date.now().toString();
      userProfile.warnings.push({
        id: warningId,
        reason: reason,
        moderatorId: interaction.user.id,
        date: new Date()
      });

      // Registrar infração
      userProfile.infractions.push({
        id: warningId,
        type: 'warn',
        reason: reason,
        moderatorId: interaction.user.id,
        date: new Date()
      });

      await userProfile.save();

      const warningCount = userProfile.warnings.length;

      // Tentar enviar DM ao usuário
      try {
        await target.send({
          embeds: [EmbedFactory.warning(
            'Você recebeu um aviso!',
            `**Servidor:** ${interaction.guild!.name}\n**Motivo:** ${reason}\n**Moderador:** ${interaction.user.tag}\n\n**Total de avisos:** ${warningCount}`
          )]
        });
      } catch (error) {
        // Usuário está com DM fechada
      }

      const embed = EmbedFactory.moderation(
        'Membro Avisado',
        target.user.tag,
        interaction.user.tag,
        reason
      ).addFields(
        { name: '⚠️ Total de Avisos', value: warningCount.toString(), inline: true },
        { name: '🆔 ID do Aviso', value: warningId, inline: true }
      );

      // Avisar se atingiu o limite de avisos
      if (warningCount >= client.config.moderation.maxWarnings) {
        embed.addFields({
          name: '🚨 Aviso',
          value: `Este membro atingiu ${client.config.moderation.maxWarnings} avisos!`,
          inline: false
        });
      }

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível avisar o membro!')],
        ephemeral: true
      });
    }
  }
} as Command;
