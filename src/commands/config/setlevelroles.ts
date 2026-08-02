import { ChatInputCommandInteraction, PermissionFlagsBits, Role } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'setlevelroles',
  description: 'Configura cargos de recompensa por nível',
  category: 'config',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const action = interaction.options.getString('ação', true);
    const level = interaction.options.getInteger('nível', true);
    const role = interaction.options.getRole('cargo') as Role;

    let guildSettings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

    if (!guildSettings) {
      guildSettings = await GuildSettings.create({
        guildId: interaction.guild!.id,
        prefix: client.config.prefix,
        levelRoles: []
      });
    }

    if (!guildSettings.levelRoles) {
      guildSettings.levelRoles = [];
    }

    if (action === 'add') {
      if (!role) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Você precisa especificar um cargo!')],
          ephemeral: true
        });
      }

      // Verificar se já existe uma recompensa para este nível
      const existingIndex = guildSettings.levelRoles.findIndex(lr => lr.level === level);

      if (existingIndex >= 0) {
        guildSettings.levelRoles[existingIndex].roleId = role.id;
      } else {
        guildSettings.levelRoles.push({ level, roleId: role.id });
      }

      await guildSettings.save();

      const embed = EmbedFactory.success(
        'Recompensa de Nível Adicionada',
        `Usuários que alcançarem o nível **${level}** receberão o cargo ${role}`
      );

      await interaction.reply({ embeds: [embed] });

    } else if (action === 'remove') {
      const index = guildSettings.levelRoles.findIndex(lr => lr.level === level);

      if (index === -1) {
        return interaction.reply({
          embeds: [EmbedFactory.error('Erro', `Não há recompensa configurada para o nível ${level}`)],
          ephemeral: true
        });
      }

      guildSettings.levelRoles.splice(index, 1);
      await guildSettings.save();

      const embed = EmbedFactory.success(
        'Recompensa de Nível Removida',
        `A recompensa do nível **${level}** foi removida`
      );

      await interaction.reply({ embeds: [embed] });

    } else if (action === 'list') {
      if (guildSettings.levelRoles.length === 0) {
        return interaction.reply({
          embeds: [EmbedFactory.info('Recompensas de Nível', 'Não há recompensas configuradas')]
        });
      }

      const list = guildSettings.levelRoles
        .sort((a, b) => a.level - b.level)
        .map(lr => {
          const r = interaction.guild!.roles.cache.get(lr.roleId);
          return `**Nível ${lr.level}:** ${r || 'Cargo não encontrado'}`;
        })
        .join('\n');

      const embed = EmbedFactory.info('Recompensas de Nível', list);

      await interaction.reply({ embeds: [embed] });
    }
  }
} as Command;
