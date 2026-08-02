import { Events, Role } from 'discord.js';
import { ExtendedClient } from '../types';
import { LoggerSystem } from '../utils/logger-system';

export default {
  name: Events.GuildRoleCreate,
  async execute(role: Role, client: ExtendedClient) {
    await LoggerSystem.logRoleCreate(role);
  }
};
