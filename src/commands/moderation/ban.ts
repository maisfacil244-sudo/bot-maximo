import { ChatInputCommandInteraction, PermissionFlagsBits, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'ban',
  description: 'Bane um usuário do servidor',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getUser('usuário', true) as User;
    const reason = interaction.options.getString('motivo') || 'Não especificado';
    const deleteDays = interaction.options.getInteger('deletar_mensagens') || 0;

    // Verificar se o alvo não é o próprio usuário
    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode banir a si mesmo!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o bot
    if (target.id === client.user!.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Eu não posso banir a mim mesmo!')],
        ephemeral: true
      });
    }

    // Tentar obter o membro
    const targetMember = interaction.guild!.members.cache.get(target.id);

    // Verificar hierarquia de cargos
    if (targetMember) {
      const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;
      const botMember = interaction.guild!.members.cache.get(client.user!.id)!;

      if (targetMember.roles.highest.position >= executorMember.roles.highest.position) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Você não pode banir um membro com cargo igual ou superior ao seu!')],
          ephemeral: true
        });
      }

      if (targetMember.roles.highest.position >= botMember.roles.highest.position) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Não posso banir um membro com cargo igual ou superior ao meu!')],
          ephemeral: true
        });
      }

      // Verificar se o membro pode ser banido
      if (!targetMember.bannable) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Não consigo banir este membro!')],
          ephemeral: true
        });
      }
    }

    try {
      // Registrar infração no banco de dados
      let userProfile = await UserProfile.findOne({
        userId: target.id,
        guildId: interaction.guild!.id
      });

      if (userProfile) {
        userProfile.infractions.push({
          id: Date.now().toString(),
          type: 'ban',
          reason: reason,
          moderatorId: interaction.user.id,
          date: new Date()
        });
        await userProfile.save();
      }

      // Tentar enviar DM ao usuário
      try {
        await target.send({
          embeds: [EmbedFactory.error(
            'Você foi banido!',
            `**Servidor:** ${interaction.guild!.name}\n**Motivo:** ${reason}\n**Moderador:** ${interaction.user.tag}`
          )]
        });
      } catch (error) {
        // Usuário está com DM fechada
      }

      // Banir usuário
      await interaction.guild!.members.ban(target, {
        reason: `${interaction.user.tag}: ${reason}`,
        deleteMessageSeconds: deleteDays * 24 * 60 * 60
      });

      const embed = EmbedFactory.moderation(
        'Usuário Banido',
        target.tag,
        interaction.user.tag,
        reason
      );

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível banir o usuário!')],
        ephemeral: true
      });
    }
  }
} as Command;
