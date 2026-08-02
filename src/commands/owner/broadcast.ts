import { ChatInputCommandInteraction, TextChannel } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';

export default {
  name: 'broadcast',
  description: 'Envia uma mensagem para todos os servidores (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 0,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    const message = interaction.options.getString('mensagem', true);

    await interaction.deferReply({ ephemeral: true });

    let successCount = 0;
    let failCount = 0;

    for (const [, guild] of client.guilds.cache) {
      try {
        // Tentar enviar no canal de sistema ou primeiro canal disponível
        const systemChannel = guild.systemChannel;
        
        if (systemChannel) {
          await systemChannel.send({
            embeds: [EmbedFactory.info('📢 Anúncio do Bot', message)]
          });
          successCount++;
        } else {
          // Procurar primeiro canal de texto com permissão
          const textChannel = guild.channels.cache
            .filter(c => c.isTextBased() && c.permissionsFor(guild.members.me!)?.has('SendMessages'))
            .first() as TextChannel;

          if (textChannel) {
            await textChannel.send({
              embeds: [EmbedFactory.info('📢 Anúncio do Bot', message)]
            });
            successCount++;
          } else {
            failCount++;
          }
        }
      } catch (error) {
        failCount++;
      }

      // Pequeno delay para evitar rate limit
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    await interaction.editReply({
      embeds: [EmbedFactory.success(
        'Broadcast Completo',
        `✅ Enviado para **${successCount}** servidores\n❌ Falhou em **${failCount}** servidores`
      )]
    });
  }
} as Command;
