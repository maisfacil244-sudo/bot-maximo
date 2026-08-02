import { EmbedBuilder, ColorResolvable } from 'discord.js';

export class EmbedFactory {
  static success(title: string, description: string): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#00FF00' as ColorResolvable)
      .setTitle(`✅ ${title}`)
      .setDescription(description)
      .setTimestamp();
  }

  static error(title: string, description: string): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#FF0000' as ColorResolvable)
      .setTitle(`❌ ${title}`)
      .setDescription(description)
      .setTimestamp();
  }

  static info(title: string, description: string): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#0099FF' as ColorResolvable)
      .setTitle(`ℹ️ ${title}`)
      .setDescription(description)
      .setTimestamp();
  }

  static warning(title: string, description: string): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#FFA500' as ColorResolvable)
      .setTitle(`⚠️ ${title}`)
      .setDescription(description)
      .setTimestamp();
  }

  static moderation(action: string, target: string, moderator: string, reason: string): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#FF8800' as ColorResolvable)
      .setTitle(`🔨 ${action}`)
      .addFields(
        { name: 'Alvo', value: target, inline: true },
        { name: 'Moderador', value: moderator, inline: true },
        { name: 'Motivo', value: reason || 'Não especificado' }
      )
      .setTimestamp();
  }

  static economy(title: string, description: string, color: ColorResolvable = '#FFD700'): EmbedBuilder {
    return new EmbedBuilder()
      .setColor(color)
      .setTitle(`💰 ${title}`)
      .setDescription(description)
      .setTimestamp();
  }

  static level(user: string, level: number, xp: number, nextLevelXp: number): EmbedBuilder {
    return new EmbedBuilder()
      .setColor('#9B59B6' as ColorResolvable)
      .setTitle(`📊 Nível de ${user}`)
      .addFields(
        { name: '🎯 Nível', value: level.toString(), inline: true },
        { name: '⭐ XP', value: `${xp}/${nextLevelXp}`, inline: true },
        { name: '📈 Progresso', value: `${Math.floor((xp / nextLevelXp) * 100)}%`, inline: true }
      )
      .setTimestamp();
  }
}
