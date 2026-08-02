import { Events, GuildChannel } from 'discord.js';
import { ExtendedClient } from '../types';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.ChannelDelete,
  async execute(channel: GuildChannel, client: ExtendedClient) {
    await LoggerSystem.logChannelDelete(channel);
  }
};
