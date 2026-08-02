import { ChatInputCommandInteraction, PermissionFlagsBits, User } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';

export default {
  name: 'resetlevels',
  description: 'Reseta os níveis de um usuário ou de todo o servidor (Admin)',
  category: 'levels',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 30,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getUser('usuário') as User | null;
    const confirmText = interaction.options.getString('confirmar', true);

    if (confirmText.toLowerCase() !== 'sim') {
      return interaction.reply({
        embeds: [EmbedFactory.warning(
          'Confirmação Necessária',
          'Para confirmar, use o parâmetro `confirmar: sim`'
        )],
        ephemeral: true
      });
    }

    await interaction.deferReply();

    try {
      if (target) {
        // Resetar níveis de um usuário específico
        const userProfile = await UserProfile.findOne({
          userId: target.id,
          guildId: interaction.guild!.id
        });

        if (!userProfile) {
          return interaction.editReply({
            embeds: [EmbedFactory.error('Erro', 'Este usuário não possui um perfil!')]
          });
        }

        userProfile.level = 0;
        userProfile.xp = 0;
        userProfile.totalXp = 0;
        await userProfile.save();

        const embed = EmbedFactory.success(
          'Níveis Resetados',
          `Os níveis de ${target} foram resetados!`
        );

        await interaction.editReply({ embeds: [embed] });

      } else {
        // Resetar níveis de todo o servidor
        const result = await UserProfile.updateMany(
          { guildId: interaction.guild!.id },
          { 
            $set: { 
              level: 0, 
              xp: 0, 
              totalXp: 0 
            } 
          }
        );

        const embed = EmbedFactory.success(
          'Níveis Resetados',
          `Os níveis de **${result.modifiedCount}** usuários foram resetados neste servidor!`
        );

        await interaction.editReply({ embeds: [embed] });
      }

    } catch (error) {
      await interaction.editReply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível resetar os níveis!')]
      });
    }
  }
} as Command;
