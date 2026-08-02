import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'nickname',
  description: 'Altera o apelido de um membro',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ManageNicknames],
  botPermissions: [PermissionFlagsBits.ManageNicknames],
  cooldown: 3,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;
    const nickname = interaction.options.getString('apelido');

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    const executorMember = interaction.guild!.members.cache.get(interaction.user.id)!;
    const botMember = interaction.guild!.members.cache.get(client.user!.id)!;

    // Verificar hierarquia de cargos
    if (target.roles.highest.position >= executorMember.roles.highest.position && target.id !== interaction.user.id) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Você não pode alterar o apelido de um membro com cargo igual ou superior ao seu!')],
        ephemeral: true
      });
    }

    if (target.roles.highest.position >= botMember.roles.highest.position) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não posso alterar o apelido de um membro com cargo igual ou superior ao meu!')],
        ephemeral: true
      });
    }

    try {
      const oldNickname = target.nickname || target.user.username;
      await target.setNickname(nickname, `Alterado por ${interaction.user.tag}`);

      const embed = EmbedFactory.success(
        'Apelido Alterado',
        `**Membro:** ${target.user.tag}\n**De:** ${oldNickname}\n**Para:** ${nickname || target.user.username}`
      );

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível alterar o apelido!')],
        ephemeral: true
      });
    }
  }
} as Command;
