import { ChatInputCommandInteraction } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { CommandHandler } from '../../handlers/commandHandler';

export default {
  name: 'reload',
  description: 'Recarrega um comando (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 0,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const commandName = interaction.options.getString('comando', true);

    const command = client.commands.get(commandName);

    if (!command) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', `Comando \`${commandName}\` não encontrado!`)],
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const commandHandler = new CommandHandler(client);
    const success = await commandHandler.reloadCommand(commandName);

    if (success) {
      await interaction.editReply({
        embeds: [EmbedFactory.success('Comando Recarregado', `O comando \`${commandName}\` foi recarregado com sucesso!`)]
      });
    } else {
      await interaction.editReply({
        embeds: [EmbedFactory.error('Erro', `Não foi possível recarregar o comando \`${commandName}\`!`)]
      });
    }
  }
} as Command;
