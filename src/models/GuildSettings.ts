import { Schema, model } from 'mongoose';
import { GuildSettings } from '../types';

const guildSettingsSchema = new Schema<GuildSettings>({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: '!' },
  logChannel: { type: String },
  modLogChannel: { type: String },
  memberLogChannel: { type: String },
  welcomeChannel: { type: String },
  welcomeMessage: { type: String },
  leaveMessage: { type: String },
  levelUpMessage: { type: String, default: '🎉 Parabéns {user}, você alcançou o nível {level}!' },
  levelRoles: [{
    level: { type: Number },
    roleId: { type: String }
  }],
  muteRole: { type: String }
}, {
  timestamps: true
});

export default model<GuildSettings>('GuildSettings', guildSettingsSchema);
