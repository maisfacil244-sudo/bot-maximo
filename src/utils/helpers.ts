import ms from 'ms';
import { GuildMember, PermissionResolvable } from 'discord.js';

export class Helpers {
  static formatNumber(num: number): string {
    return num.toLocaleString('pt-BR');
  }

  static formatMoney(amount: number): string {
    return `💰 ${amount.toLocaleString('pt-BR')} coins`;
  }

  static parseDuration(duration: string): number {
    return ms(duration);
  }

  static formatDuration(milliseconds: number): string {
    return ms(milliseconds, { long: true });
  }

  static random(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static calculateXpForLevel(level: number): number {
    return 5 * (level ** 2) + 50 * level + 100;
  }

  static getLevelFromXp(xp: number): number {
    let level = 0;
    let totalXpNeeded = 0;
    
    while (totalXpNeeded <= xp) {
      level++;
      totalXpNeeded += this.calculateXpForLevel(level);
    }
    
    return level - 1;
  }

  static hasPermission(member: GuildMember, permissions: PermissionResolvable[]): boolean {
    return permissions.every(perm => member.permissions.has(perm));
  }

  static chunk<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  static truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
  }

  static progressBar(current: number, max: number, size: number = 10): string {
    const percentage = current / max;
    const progress = Math.round(size * percentage);
    const emptyProgress = size - progress;

    const progressText = '▰'.repeat(progress);
    const emptyProgressText = '▱'.repeat(emptyProgress);

    return progressText + emptyProgressText;
  }

  static getOrdinalSuffix(num: number): string {
    const j = num % 10;
    const k = num % 100;
    
    if (j === 1 && k !== 11) return num + 'º';
    if (j === 2 && k !== 12) return num + 'º';
    if (j === 3 && k !== 13) return num + 'º';
    return num + 'º';
  }
}
