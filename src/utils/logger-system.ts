import { Guild, TextChannel, EmbedBuilder, User, GuildMember, Role, GuildChannel, ColorResolvable } from 'discord.js';
import GuildSettings from '../models/GuildSettings';
import { Logger } from './logger';

export class LoggerSystem {
  static async sendLog(guild: Guild, type: 'general' | 'moderation' | 'member', embed: EmbedBuilder): Promise<void> {
    try {
      const settings = await GuildSettings.findOne({ guildId: guild.id });
      
      if (!settings) return;

      let channelId: string | undefined;

      switch (type) {
        case 'moderation':
          channelId = settings.modLogChannel;
          break;
        case 'member':
          channelId = settings.memberLogChannel;
          break;
        default:
          channelId = settings.logChannel;
      }

      if (!channelId) return;

      const channel = guild.channels.cache.get(channelId) as TextChannel;
      
      if (!channel) return;

      await channel.send({ embeds: [embed] });
    } catch (error) {
      Logger.error('Erro ao enviar log:', error as Error);
    }
  }

  static createLogEmbed(title: string, description: string, color: ColorResolvable = '#0099FF'): EmbedBuilder {
    return new EmbedBuilder()
      .setColor(color)
      .setTitle(title)
      .setDescription(description)
      .setTimestamp();
  }

  static async logMemberJoin(member: GuildMember): Promise<void> {
    const embed = this.createLogEmbed(
      '📥 Membro Entrou',
      `**Membro:** ${member.user.tag} (${member.id})\n**Conta criada:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`,
      '#00FF00'
    ).setThumbnail(member.user.displayAvatarURL());

    await this.sendLog(member.guild, 'member', embed);
  }

  static async logMemberLeave(member: GuildMember): Promise<void> {
    const embed = this.createLogEmbed(
      '📤 Membro Saiu',
      `**Membro:** ${member.user.tag} (${member.id})\n**Entrou em:** <t:${Math.floor(member.joinedTimestamp! / 1000)}:R>`,
      '#FF0000'
    ).setThumbnail(member.user.displayAvatarURL());

    await this.sendLog(member.guild, 'member', embed);
  }

  static async logMemberBan(guild: Guild, user: User, reason: string, moderator: User): Promise<void> {
    const embed = this.createLogEmbed(
      '🔨 Membro Banido',
      `**Usuário:** ${user.tag} (${user.id})\n**Moderador:** ${moderator.tag}\n**Motivo:** ${reason}`,
      '#FF0000'
    ).setThumbnail(user.displayAvatarURL());

    await this.sendLog(guild, 'moderation', embed);
  }

  static async logMemberKick(guild: Guild, member: GuildMember, reason: string, moderator: User): Promise<void> {
    const embed = this.createLogEmbed(
      '👢 Membro Expulso',
      `**Membro:** ${member.user.tag} (${member.id})\n**Moderador:** ${moderator.tag}\n**Motivo:** ${reason}`,
      '#FFA500'
    ).setThumbnail(member.user.displayAvatarURL());

    await this.sendLog(guild, 'moderation', embed);
  }

  static async logMemberWarn(guild: Guild, member: GuildMember, reason: string, moderator: User, warningCount: number): Promise<void> {
    const embed = this.createLogEmbed(
      '⚠️ Membro Avisado',
      `**Membro:** ${member.user.tag} (${member.id})\n**Moderador:** ${moderator.tag}\n**Motivo:** ${reason}\n**Total de avisos:** ${warningCount}`,
      '#FFFF00'
    ).setThumbnail(member.user.displayAvatarURL());

    await this.sendLog(guild, 'moderation', embed);
  }

  static async logMemberMute(guild: Guild, member: GuildMember, duration: string, reason: string, moderator: User): Promise<void> {
    const embed = this.createLogEmbed(
      '🔇 Membro Silenciado',
      `**Membro:** ${member.user.tag} (${member.id})\n**Moderador:** ${moderator.tag}\n**Duração:** ${duration}\n**Motivo:** ${reason}`,
      '#FF8800'
    ).setThumbnail(member.user.displayAvatarURL());

    await this.sendLog(guild, 'moderation', embed);
  }

  static async logMessageDelete(guild: Guild, author: User, content: string, channel: GuildChannel): Promise<void> {
    const embed = this.createLogEmbed(
      '🗑️ Mensagem Deletada',
      `**Autor:** ${author.tag} (${author.id})\n**Canal:** ${channel}\n**Conteúdo:** ${content.substring(0, 1000)}`,
      '#FF0000'
    ).setThumbnail(author.displayAvatarURL());

    await this.sendLog(guild, 'general', embed);
  }

  static async logMessageBulkDelete(guild: Guild, count: number, channel: GuildChannel, moderator?: User): Promise<void> {
    let description = `**Canal:** ${channel}\n**Mensagens deletadas:** ${count}`;
    
    if (moderator) {
      description += `\n**Por:** ${moderator.tag}`;
    }

    const embed = this.createLogEmbed(
      '🗑️ Mensagens Deletadas em Massa',
      description,
      '#FF0000'
    );

    await this.sendLog(guild, 'general', embed);
  }

  static async logChannelCreate(channel: GuildChannel): Promise<void> {
    const embed = this.createLogEmbed(
      '📝 Canal Criado',
      `**Nome:** ${channel.name}\n**Tipo:** ${channel.type}\n**ID:** ${channel.id}`,
      '#00FF00'
    );

    await this.sendLog(channel.guild, 'general', embed);
  }

  static async logChannelDelete(channel: GuildChannel): Promise<void> {
    const embed = this.createLogEmbed(
      '🗑️ Canal Deletado',
      `**Nome:** ${channel.name}\n**Tipo:** ${channel.type}\n**ID:** ${channel.id}`,
      '#FF0000'
    );

    await this.sendLog(channel.guild, 'general', embed);
  }

  static async logRoleCreate(role: Role): Promise<void> {
    const embed = this.createLogEmbed(
      '🎭 Cargo Criado',
      `**Nome:** ${role.name}\n**Cor:** ${role.hexColor}\n**ID:** ${role.id}`,
      '#00FF00'
    );

    await this.sendLog(role.guild, 'general', embed);
  }

  static async logRoleDelete(role: Role): Promise<void> {
    const embed = this.createLogEmbed(
      '🗑️ Cargo Deletado',
      `**Nome:** ${role.name}\n**Cor:** ${role.hexColor}\n**ID:** ${role.id}`,
      '#FF0000'
    );

    await this.sendLog(role.guild, 'general', embed);
  }
}
