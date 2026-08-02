import { ChatInputCommandInteraction, EmbedBuilder, GuildMember, PermissionFlagsBits } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import UserProfile from '../../models/UserProfile';
import moment from 'moment';

export default {
  name: 'warnings',
  description: 'Mostra os avisos de um membro',
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const target = interaction.options.getMember('membro') as GuildMember;

    if (!target) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Membro não encontrado!')],
        ephemeral: true
      });
    }

    const userProfile = await UserProfile.findOne({
      userId: target.id,
      guildId: interaction.guild!.id
    });

    if (!userProfile || userProfile.warnings.length === 0) {
      return interaction.reply({
        embeds: [EmbedFactory.info('Sem Avisos', `${target.user.tag} não possui avisos!`)],
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor('#FFA500')
      .setTitle(`⚠️ Avisos de ${target.user.tag}`)
      .setThumbnail(target.user.displayAvatarURL())
      .setDescription(`Total de avisos: **${userProfile.warnings.length}**`)
      .setTimestamp();

    userProfile.warnings.slice(-10).reverse().forEach((warning, index) => {
      const moderator = interaction.guild!.members.cache.get(warning.moderatorId);
      const date = moment(warning.date).format('DD/MM/YYYY HH:mm');

      embed.addFields({
        name: `Aviso #${userProfile.warnings.length - index}`,
        value: `**Motivo:** ${warning.reason}\n**Moderador:** ${moderator?.user.tag || 'Desconhecido'}\n**Data:** ${date}\n**ID:** ${warning.id}`,
        inline: false
      });
    });

    if (userProfile.warnings.length > 10) {
      embed.setFooter({ text: `Mostrando os 10 avisos mais recentes de ${userProfile.warnings.length}` });
    }

    await interaction.reply({ embeds: [embed] });
  }
} as Command;
