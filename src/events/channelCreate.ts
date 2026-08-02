import { Events, GuildChannel } from 'discord.js';
import { ExtendedClient } from '../types';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.ChannelCreate,
  async execute(channel: GuildChannel, client: ExtendedClient) {
    await LoggerSystem.logChannelCreate(channel);
  }
};
