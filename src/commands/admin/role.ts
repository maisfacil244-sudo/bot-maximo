import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember, Role } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'role',
  description: 'Adiciona ou remove um cargo de um membro',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ManageRoles],
  botPermissions: [PermissionFlagsBits.ManageRoles],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const action = interaction.options.getString('ação', true);
    const target = interaction.options.getMember('membro') as GuildMember;
    const role = interaction.options.getRole('cargo') as Role;

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    if (!role) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Cargo não encontrado!')],
        ephemeral: true
      });
    }

    const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;
    const botMember = interaction.guild!.members.cache.get(client.user!.id)!;

    // Verificar hierarquia de cargos
    if (role.position >= executorMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode gerenciar um cargo igual ou superior ao seu!')],
        ephemeral: true
      });
    }

    if (role.position >= botMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não posso gerenciar um cargo igual ou superior ao meu!')],
        ephemeral: true
      });
    }

    // Verificar se é o cargo @everyone
    if (role.id === interaction.guild!.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não posso gerenciar o cargo @everyone!')],
        ephemeral: true
      });
    }

    try {
      if (action === 'add') {
        if (target.roles.cache.has(role.id)) {
          return interaction.reply({
            embeds: [EmbedFactory.error('Erro', 'Este membro já possui este cargo!')],
            ephemeral: true
          });
        }

        await target.roles.add(role, `Adicionado por ${interaction.user.tag}`);

        const embed = EmbedFactory.success(
          'Cargo Adicionado',
          `O cargo ${role} foi adicionado a ${target.user.tag}`
        );
        await interaction.reply({ embeds: [embed] });

      } else if (action === 'remove') {
        if (!target.roles.cache.has(role.id)) {
          return interaction.reply({
            embeds: [EmbedFactory.error('Erro', 'Este membro não possui este cargo!')],
            ephemeral: true
          });
        }

        await target.roles.remove(role, `Removido por ${interaction.user.tag}`);

        const embed = EmbedFactory.success(
          'Cargo Removido',
          `O cargo ${role} foi removido de ${target.user.tag}`
        );
        await interaction.reply({ embeds: [embed] });
      }

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível gerenciar o cargo!')],
        ephemeral: true
      });
    }
  }
} as Command;
