import dotenv from 'dotenv';
import { BotConfig } from '../types';

dotenv.config();

export const config: BotConfig = {
  token: process.env.TOKEN || '',
  clientId: process.env.CLIENT_ID || '',
  prefix: process.env.PREFIX || '!',
  ownerId: process.env.OWNER_ID || '',
  supportServer: process.env.SUPPORT_SERVER || '',
  mongoUri: process.env.MONGODB_URI || '',
  economy: {
    dailyAmount: parseInt(process.env.DAILY_AMOUNT || '1000'),
    workMin: parseInt(process.env.WORK_MIN || '100'),
    workMax: parseInt(process.env.WORK_MAX || '500'),
    startingBalance: parseInt(process.env.STARTING_BALANCE || '1000')
  },
  moderation: {
    autoModEnabled: process.env.AUTO_MOD_ENABLED === 'true',
    maxWarnings: parseInt(process.env.MAX_WARNINGS || '3'),
    muteRoleName: process.env.MUTE_ROLE_NAME || 'Muted'
  },
  levels: {
    xpMin: parseInt(process.env.XP_MIN || '15'),
    xpMax: parseInt(process.env.XP_MAX || '25'),
    xpCooldown: parseInt(process.env.XP_COOLDOWN || '60')
  }
};
