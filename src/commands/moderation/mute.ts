import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'mute',
  description: 'Silencia um membro do servidor (timeout)',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;
    const duration = interaction.options.getString('duração', true);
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
        embeds: [EmbedFactory.error('Erro', 'Você não pode silenciar a si mesmo!')],
        ephemeral: true
      });
    }

    // Verificar se o alvo não é o bot
    if (target.id === client.user!.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode me silenciar!')],
        ephemeral: true
      });
    }

    const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;
    const botMember = interaction.guild!.members.cache.get(client.user!.id)!;

    // Verificar hierarquia de cargos
    if (target.roles.highest.position >= executorMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode silenciar um membro com cargo igual ou superior ao seu!')],
        ephemeral: true
      });
    }

    if (target.roles.highest.position >= botMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não posso silenciar um membro com cargo igual ou superior ao meu!')],
        ephemeral: true
      });
    }

    // Verificar se o membro pode ser silenciado
    if (!target.moderatable) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não consigo silenciar este membro!')],
        ephemeral: true
      });
    }

    // Parsear duração
    let durationMs: number;
    try {
      durationMs = Helpers.parseDuration(duration);
    } catch (error) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Duração inválida! Use formatos como: 10m, 1h, 1d')],
        ephemeral: true
      });
    }

    // Verificar limite de 28 dias do Discord
    if (durationMs > 28 * 24 * 60 * 60 * 1000) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'A duração máxima é de 28 dias!')],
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
          type: 'mute',
          reason: reason,
          moderatorId: interaction.user.id,
          duration: durationMs,
          date: new Date()
        });
        await userProfile.save();
      }

      // Tentar enviar DM ao usuário
      try {
        await target.send({
          embeds: [EmbedFactory.warning(
            'Você foi silenciado!',
            `**Servidor:** ${interaction.guild!.name}\n**Duração:** ${Helpers.formatDuration(durationMs)}\n**Motivo:** ${reason}\n**Moderador:** ${interaction.user.tag}`
          )]
        });
      } catch (error) {
        // Usuário está com DM fechada
      }

      // Aplicar timeout
      await target.timeout(durationMs, `${interaction.user.tag}: ${reason}`);

      const embed = EmbedFactory.moderation(
        'Membro Silenciado',
        target.user.tag,
        interaction.user.tag,
        reason
      ).addFields({
        name: '⏱️ Duração',
        value: Helpers.formatDuration(durationMs),
        inline: true
      });

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível silenciar o membro!')],
        ephemeral: true
      });
    }
  }
} as Command;
