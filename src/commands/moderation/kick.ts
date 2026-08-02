import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'kick',
  description: 'Expulsa um membro do servidor',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;
    const reason = interaction.options.getString('motivo') || 'Não especificado';

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o próprio usuário
    if (target.id === interaction.user.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode expulsar a si mesmo!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o bot
    if (target.id === client.user!.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Eu não posso expulsar a mim mesmo!')],
        ephemeral: true
      });
    }

    const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;
    const botMember = interaction.guild!.members.cache.get(client.user!.id)!;

    // Verificar hierarquia de cargos
    if (target.roles.highest.position >= executorMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode expulsar um membro com cargo igual ou superior ao seu!')],
        ephemeral: true
      });
    }

    if (target.roles.highest.position >= botMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não posso expulsar um membro com cargo igual ou superior ao meu!')],
        ephemeral: true
      });
    }

    // Verificar se o membro pode ser expulso
    if (!target.kickable) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não consigo expulsar este membro!')],
        ephemeral: true
      });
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
          type: 'kick',
          reason: reason,
          moderatorId: interaction.user.id,
          date: new Date()
        });
        await userProfile.save();
      }

      // Tentar enviar DM ao usuário
      try {
        await target.send({
          embeds: [EmbedFactory.warning(
            'Você foi expulso!',
            `**Servidor:** ${interaction.guild!.name}\n**Motivo:** ${reason}\n**Moderador:** ${interaction.user.tag}`
          )]
        });
      } catch (error) {
        // Usuário está com DM fechada
      }

      // Expulsar membro
      await target.kick(`${interaction.user.tag}: ${reason}`);

      const embed = EmbedFactory.moderation(
        'Membro Expulso',
        target.user.tag,
        interaction.user.tag,
        reason
      );

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível expulsar o membro!')],
        ephemeral: true
      });
    }
  }
} as Command;
