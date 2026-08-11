import { Client, Collection, ChatInputCommandInteraction, PermissionResolvable } from 'discord.js';
import { VoiceHandler } from '../handlers/voiceHandler';

export interface ExtendedClient extends Client {
  commands: Collection<string, Command>;
  cooldowns: Collection<string, Collection<string, number>>;
  config: BotConfig;
  voiceHandler?: VoiceHandler;
}

export interface Command {
  name: string;
  description: string;
  category: CommandCategory;
  usage?: string;
  examples?: string[];
  aliases?: string[];
  permissions?: PermissionResolvable[];
  botPermissions?: PermissionResolvable[];
  ownerOnly?: boolean;
  guildOnly?: boolean;
  cooldown?: number;
  execute: (interaction: ChatInputCommandInteraction, client: ExtendedClient) => Promise<void>;
}

export type CommandCategory = 
  | 'admin' 
  | 'moderation' 
  | 'economy' 
  | 'levels' 
  | 'fun' 
  | 'utility' 
  | 'music' 
  | 'config'
  | 'owner';

export interface BotConfig {
  token: string;
  clientId: string;
  prefix: string;
  ownerId: string;
  supportServer: string;
  mongoUri: string;
  economy: {
    dailyAmount: number;
    workMin: number;
    workMax: number;
    startingBalance: number;
  };
  moderation: {
    autoModEnabled: boolean;
    maxWarnings: number;
    muteRoleName: string;
  };
  levels: {
    xpMin: number;
    xpMax: number;
    xpCooldown: number;
  };
}

export interface GuildSettings {
  guildId: string;
  prefix?: string;
  logChannel?: string;
  modLogChannel?: string;
  memberLogChannel?: string;
  welcomeChannel?: string;
  welcomeMessage?: string;
  leaveMessage?: string;
  levelUpMessage?: string;
  levelRoles?: { level: number; roleId: string }[];
  muteRole?: string;
}

export interface UserProfile {
  userId: string;
  guildId: string;
  balance: number;
  bank: number;
  level: number;
  xp: number;
  totalXp: number;
  lastDaily?: Date;
  lastWork?: Date;
  lastXp?: Date;
  inventory: InventoryItem[];
  warnings: Warning[];
  infractions: Infraction[];
}

export interface InventoryItem {
  itemId: string;
  name: string;
  amount: number;
  purchasedAt: Date;
}

export interface Warning {
  id: string;
  reason: string;
  moderatorId: string;
  date: Date;
}

export interface Infraction {
  id: string;
  type: 'warn' | 'mute' | 'kick' | 'ban';
  reason: string;
  moderatorId: string;
  duration?: number;
  date: Date;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'role' | 'item' | 'boost';
  roleId?: string;
  emoji?: string;
}
