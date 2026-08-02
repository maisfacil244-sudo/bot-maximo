import { ChatInputCommandInteraction } from 'discord.js';
import { Command, ExtendedClient } from '../../types';
import { EmbedFactory } from '../../utils/embeds';
import { VoiceHandler } from '../../handlers/voiceHandler';

let voiceHandlerInstance: VoiceHandler | null = null;

export function setVoiceHandler(handler: VoiceHandler) {
  voiceHandlerInstance = handler;
}

export default {
  name: 'voice',
  description: 'Controla a conexão de voz do bot (Apenas Owner)',
  category: 'owner',
  ownerOnly: true,
  cooldown: 5,
  async execute(interaction: ChatInputCommandInteraction, client: ExtendedClient) {
    if (!voiceHandlerInstance) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Voice handler não inicializado!')],
        ephemeral: true
      });
    }

    const action = interaction.options.getString('ação', true);

    switch (action) {
      case 'status':
        const isConnected = voiceHandlerInstance.isConnected();
        const connection = voiceHandlerInstance.getConnection();
        
        let statusText = isConnected ? '🟢 Conectado' : '🔴 Desconectado';
        let details = '';

        if (connection && isConnected) {
          const channel = client.channels.cache.get(connection.joinConfig.channelId!);
          if (channel) {
            details = `\n**Canal:** ${channel.toString()}\n**Status:** ${connection.state.status}`;
          }
        }

        await interaction.reply({
          embeds: [EmbedFactory.info('Status da Conexão de Voz', `${statusText}${details}`)]
        });
        break;

      case 'reconnect':
        await interaction.deferReply({ ephemeral: true });
        
        voiceHandlerInstance.disconnect();
        
        setTimeout(async () => {
          await voiceHandlerInstance.initialize();
          
          await interaction.editReply({
            embeds: [EmbedFactory.success('Reconectando', 'Tentando reconectar ao canal de voz...')]
          });
        }, 2000);
        break;

      case 'disconnect':
        voiceHandlerInstance.disconnect();
        
        await interaction.reply({
          embeds: [EmbedFactory.success('Desconectado', 'Bot desconectado do canal de voz.')]
        });
        break;

      default:
        await interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Ação inválida!')],
          ephemeral: true
        });
    }
  }
} as Command;
