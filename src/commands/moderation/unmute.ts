import { ChatInputCommandInteraction, PermissionFlagsBits, GuildMember } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'unmute',
  description: 'Remove o silenciamento de um membro',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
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

    // Verificar se o membro está silenciado
    if (!target.communicationDisabledUntilTimestamp) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Este membro não está silenciado!')],
        ephemeral: true
      });
    }

    // Verificar se o membro pode ter o timeout removido
    if (!target.moderatable) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não consigo remover o silenciamento deste membro!')],
        ephemeral: true
      });
    }

    try {
      // Remover timeout
      await target.timeout(null, `${interaction.user.tag}: ${reason}`);

      // Tentar enviar DM ao usuário
      try {
        await target.send({
          embeds: [EmbedFactory.success(
            'Silenciamento Removido',
            `**Servidor:** ${interaction.guild!.name}\n**Motivo:** ${reason}\n**Moderador:** ${interaction.user.tag}`
          )]
        });
      } catch (error) {
        // Usuário está com DM fechada
      }

      const embed = EmbedFactory.success(
        'Membro Desmutado',
        `${target.user.tag} teve o silenciamento removido por ${interaction.user.tag}\n**Motivo:** ${reason}`
      );

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível remover o silenciamento!')],
        ephemeral: true
      });
    }
  }
} as Command;
