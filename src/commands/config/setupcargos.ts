import { ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import GuildSettings from '../../models/GuildSettings';

export default {
  name: 'setupcargos',
  description: 'Configura automaticamente os cargos por nível do servidor',
  category: 'config',
  guildOnly: true,
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 10,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    // IDs dos cargos
    const cargos = {
      membro: '1522463987151929474',
      suporte: '1522457765161992292',
      moderador: '1522459007854575697',
      admin: '1522458772801458236',
      owner: '1522459532469469225'
    };

    // Configuração de níveis
    const levelRoles = [
      { level: 1, roleId: cargos.membro, name: 'Membro' },
      { level: 5, roleId: cargos.suporte, name: 'Suporte' },
      { level: 10, roleId: cargos.moderador, name: 'Moderador' },
      { level: 25, roleId: cargos.admin, name: 'Admin' },
      { level: 50, roleId: cargos.owner, name: 'Owner' }
    ];

    try {
      // Verificar se os cargos existem
      const missingRoles: string[] = [];
      for (const lr of levelRoles) {
        const role = interaction.guild!.roles.cache.get(lr.roleId);
        if (!role) {
          missingRoles.push(`${lr.name} (ID: ${lr.roleId})`);
        }
      }

      if (missingRoles.length > 0) {
        return interaction.reply({
          embeds: [EmbedFactory.error(
            'Cargos não encontrados',
            `Os seguintes cargos não foram encontrados no servidor:\n${missingRoles.join('\n')}\n\nVerifique os IDs dos cargos!`
          )],
          ephemeral: true
        });
      }

      // Buscar ou criar configurações do servidor
      let guildSettings = await GuildSettings.findOne({ guildId: interaction.guild!.id });

      if (!guildSettings) {
        guildSettings = await GuildSettings.create({
          guildId: interaction.guild!.id,
          levelRoles: [],
          logChannels: {},
          welcomeChannel: null,
          welcomeMessage: null,
          leaveMessage: null,
          levelUpMessage: null,
          autoMod: {
            enabled: false,
            filters: []
          }
        });
      }

      // Configurar os cargos por nível
      guildSettings.levelRoles = levelRoles.map(lr => ({
        level: lr.level,
        roleId: lr.roleId
      }));

      await guildSettings.save();

      // Criar embed de confirmação
      const rolesText = levelRoles.map(lr => {
        const role = interaction.guild!.roles.cache.get(lr.roleId);
        return `**Nível ${lr.level}:** ${role} - ${lr.name}`;
      }).join('\n');

      const embed = EmbedFactory.success(
        'Cargos Configurados! ✅',
        `Os cargos por nível foram configurados com sucesso:\n\n${rolesText}\n\n**Sistema ativo!** Membros receberão os cargos automaticamente ao atingir cada nível.`
      ).addFields({
        name: '💡 Dica',
        value: 'Use `!setlevelroles list` para ver todas as configurações\nUse `!setlevelroles remove <nível>` para remover um cargo específico',
        inline: false
      });

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Não foi possível configurar os cargos!')],
        ephemeral: true
      });
    }
  }
} as Command;
