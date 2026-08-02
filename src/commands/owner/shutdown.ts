import { ChatInputCommandInteraction } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Database } from '../../utils/database';

export default {
  name: 'shutdown',
  description: 'Desliga o bot com segurança (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 0,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    await interaction.reply({
      embeds: [EmbedFactory.warning('🔄 Desligando...', 'O bot será desligado em 3 segundos.')]
    });

    setTimeout(async () => {
      try {
        await Database.disconnect();
        await client.destroy();
        process.exit(0);
      } catch (error) {
        console.error('Erro ao desligar:', error);
        process.exit(1);
      }
    }, 3000);
  }
} as Command;
