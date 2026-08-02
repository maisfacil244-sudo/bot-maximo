import { Events, Message, PartialMessage } from 'discord.js';
import { ExtendedClient } from '../types';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.MessageDelete,
  async execute(message: Message | PartialMessage, client: ExtendedClient) {
    if (!message.guild || !message.author || message.author.bot) return;

    // Tentar buscar mensagem completa se for parcial
    if (message.partial) {
      try {
        await message.fetch();
      } catch (error) {
        return; // Mensagem muito antiga ou inacessível
      }
    }

    if (!message.content) return;

    await LoggerSystem.logMessageDelete(
      message.guild,
      message.author,
      message.content,
      message.channel as any
    );
  }
};
