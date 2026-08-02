import { Schema, model } from 'mongoose';
import { UserProfile } from '../types';

const userProfileSchema = new Schema<UserProfile>({
  userId: { type: String, required: true },
  guildId: { type: String, required: true },
  balance: { type: Number, default: 1000 },
  bank: { type: Number, default: 0 },
  level: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  totalXp: { type: Number, default: 0 },
  lastDaily: { type: Date },
  lastWork: { type: Date },
  lastXp: { type: Date },
  inventory: [{
    itemId: { type: String },
    name: { type: String },
    amount: { type: Number, default: 1 },
    purchasedAt: { type: Date, default: Date.now }
  }],
  warnings: [{
    id: { type: String },
    reason: { type: String },
    moderatorId: { type: String },
    date: { type: Date, default: Date.now }
  }],
  infractions: [{
    id: { type: String },
    type: { type: String, enum: ['warn', 'mute', 'kick', 'ban'] },
    reason: { type: String },
    moderatorId: { type: String },
    duration: { type: Number },
    date: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

userProfileSchema.index({ userId: 1, guildId: 1 }, { unique: true });

export default model<UserProfile>('UserProfile', userProfileSchema);
