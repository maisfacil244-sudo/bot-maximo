import { ChatInputCommandInteraction, PermissionFlagsBits, TextChannel } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'purge',
  description: 'Deleta uma quantidade de mensagens no canal',
  category: 'admin',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const amount = interaction.options.getInteger('quantidade', true);

    if (amount < 1 || amount > 100) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Especifique um número entre 1 e 100!')],
        ephemeral: true
      });
    }

    try {
      const channel = interaction.channel as TextChannel;
      
      await interaction.deferReply({ ephemeral: true });

      const deleted = await channel.bulkDelete(amount, true);

      const embed = EmbedFactory.success(
        'Mensagens Deletadas',
        `${deleted.size} mensagens foram deletadas por ${interaction.user.tag}`
      );

      await interaction.editReply({ embeds: [embed] });

      // Deletar a mensagem de confirmação após 5 segundos
      setTimeout(async () => {
        try {
          await interaction.deleteReply();
        } catch (error) {
          // Mensagem já foi deletada
        }
      }, 5000);

    } catch (error) {
      await interaction.editReply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível deletar as mensagens! (Mensagens com mais de 14 dias não podem ser deletadas em massa)')]
      });
    }
  }
} as Command;
