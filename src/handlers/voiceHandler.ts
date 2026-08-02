import { 
  joinVoiceChannel, 
  VoiceConnection, 
  VoiceConnectionStatus,
  entersState,
  createAudioPlayer,
  NoSubscriberBehavior
} from '@discordjs/voice';
import { ExtendedClient } from '../types';
import { Logger } from '../utils/logger';
import { ChannelType } from 'discord.js';

export class VoiceHandler {
  private client: ExtendedClient;
  private connection: VoiceConnection | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private voiceChannelId: string;

  constructor(client: ExtendedClient) {
    this.client = client;
    this.voiceChannelId = process.env.AUTO_JOIN_VOICE_CHANNEL || '';
  }

  async initialize(): Promise<void> {
    if (!this.voiceChannelId) {
      Logger.warn('AUTO_JOIN_VOICE_CHANNEL não configurado no .env');
      return;
    }

    Logger.info(`Tentando entrar no canal de voz: ${this.voiceChannelId}`);
    
    try {
      await this.joinVoiceChannel();
    } catch (error) {
      Logger.error('Falha ao conectar ao canal de voz na inicialização');
      // Não tentar reconectar automaticamente no início para evitar spam
    }
  }

  private async joinVoiceChannel(): Promise<void> {
    try {
      // Verificar se já está conectado
      if (this.connection && this.connection.state.status === VoiceConnectionStatus.Ready) {
        Logger.info('✅ Bot já está conectado ao canal de voz!');
        return;
      }

      // Buscar o canal em todos os servidores
      const channel = this.client.channels.cache.get(this.voiceChannelId);

      if (!channel) {
        Logger.error(`Canal de voz ${this.voiceChannelId} não encontrado!`);
        return;
      }

      if (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice) {
        Logger.error(`Canal ${this.voiceChannelId} não é um canal de voz! Tipo: ${channel.type}`);
        return;
      }

      Logger.info(`Canal encontrado: ${channel.name} no servidor ${channel.guild.name}`);

      // Verificar permissões
      const permissions = channel.permissionsFor(this.client.user!);
      if (!permissions?.has('Connect') || !permissions?.has('Speak')) {
        Logger.error(`Bot não tem permissões necessárias no canal ${channel.name}`);
        return;
      }

      // Criar conexão de voz
      this.connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: channel.guild.id,
        adapterCreator: channel.guild.voiceAdapterCreator as any,
        selfDeaf: true, // Entrar mutado (surdo)
        selfMute: true  // Entrar mutado (microfone)
      });

      // Criar audio player (necessário para manter conexão)
      const player = createAudioPlayer({
        behaviors: {
          noSubscriber: NoSubscriberBehavior.Play
        }
      });

      this.connection.subscribe(player);

      // Aguardar conexão com timeout bem maior (120 segundos)
      try {
        await entersState(this.connection, VoiceConnectionStatus.Ready, 120_000);
        Logger.success(`✅ Conectado ao canal de voz: ${channel.name} (${channel.guild.name})`);
        this.reconnectAttempts = 0;
      } catch (error) {
        // Se deu timeout mas a conexão parece ativa, considerar sucesso
        if (this.connection.state.status !== VoiceConnectionStatus.Destroyed) {
          Logger.warn(`⚠️ Timeout na conexão, mas estado é: ${this.connection.state.status}`);
          Logger.info(`Considerando conexão bem-sucedida.`);
          this.reconnectAttempts = 0;
        } else {
          throw error;
        }
      }

      // Monitorar estado da conexão
      this.connection.on(VoiceConnectionStatus.Disconnected, async () => {
        try {
          await Promise.race([
            entersState(this.connection!, VoiceConnectionStatus.Signalling, 5_000),
            entersState(this.connection!, VoiceConnectionStatus.Connecting, 5_000),
          ]);
          // Parece estar se reconectando
        } catch (error) {
          // Desconectado permanentemente
          Logger.warn('Desconectado do canal de voz. Tentando reconectar...');
          this.connection?.destroy();
          this.connection = null;
          await this.attemptReconnect();
        }
      });

      this.connection.on(VoiceConnectionStatus.Destroyed, () => {
        Logger.warn('Conexão de voz destruída.');
        this.connection = null;
      });

      this.connection.on('error', (error) => {
        Logger.error('Erro na conexão de voz:', error);
      });

    } catch (error) {
      Logger.error('Erro ao conectar ao canal de voz:', error as Error);
      await this.attemptReconnect();
    }
  }

  private async attemptReconnect(): Promise<void> {
    // Verificar se já está conectado antes de tentar reconectar
    if (this.connection && this.connection.state.status === VoiceConnectionStatus.Ready) {
      Logger.info('✅ Bot já está conectado. Cancelando reconexão.');
      this.reconnectAttempts = 0;
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      Logger.error(`Máximo de tentativas de reconexão atingido (${this.maxReconnectAttempts})`);
      Logger.info('Use o comando !voice reconnect para tentar conectar manualmente.');
      this.reconnectAttempts = 0; // Reset para permitir comando manual
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000); // Exponential backoff

    Logger.info(`Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts} em ${delay / 1000}s...`);

    setTimeout(() => {
      this.joinVoiceChannel().catch(err => {
        Logger.error('Erro na tentativa de reconexão:', err);
      });
    }, delay);
  }

  private setupReconnectHandler(): void {
    // Verificar conexão a cada 5 minutos
    setInterval(() => {
      if (!this.connection || this.connection.state.status === VoiceConnectionStatus.Destroyed) {
        Logger.warn('Conexão de voz perdida. Reconectando...');
        this.reconnectAttempts = 0;
        this.joinVoiceChannel();
      }
    }, 5 * 60 * 1000);
  }

  public disconnect(): void {
    if (this.connection) {
      this.connection.destroy();
      this.connection = null;
      Logger.info('Desconectado do canal de voz.');
    }
  }

  public isConnected(): boolean {
    return this.connection?.state.status === VoiceConnectionStatus.Ready;
  }

  public getConnection(): VoiceConnection | null {
    return this.connection;
  }
}
