import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { Helpers } from '../../utils/helpers';

export default {
  name: 'eval',
  description: 'Executa código JavaScript (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 0,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const code = interaction.options.getString('código', true);

    try {
      let evaled = eval(code);

      if (typeof evaled !== 'string') {
        evaled = require('util').inspect(evaled, { depth: 0 });
      }

      // Limitar output
      const output = Helpers.truncate(evaled, 1900);

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle('✅ Eval Executado')
        .addFields(
          { name: '📥 Input', value: `\`\`\`js\n${Helpers.truncate(code, 1000)}\n\`\`\``, inline: false },
          { name: '📤 Output', value: `\`\`\`js\n${output}\n\`\`\``, inline: false }
        )
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('❌ Erro no Eval')
        .addFields(
          { name: '📥 Input', value: `\`\`\`js\n${Helpers.truncate(code, 1000)}\n\`\`\``, inline: false },
          { name: '❌ Error', value: `\`\`\`js\n${Helpers.truncate((error as Error).message, 1000)}\n\`\`\``, inline: false }
        )
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    }
  }
} as Command;
