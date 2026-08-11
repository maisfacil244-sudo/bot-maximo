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
  private lastHealthCheck = 0;

  constructor(client: ExtendedClient) {
    this.client = client;
    this.voiceChannelId = process.env.AUTO_JOIN_VOICE_CHANNEL || '';
  }

  async initialize(): Promise<void> {
    if (!this.voiceChannelId) {
      Logger.error('❌ AUTO_JOIN_VOICE_CHANNEL não configurado no .env!');
      Logger.info('💡 Configure AUTO_JOIN_VOICE_CHANNEL no arquivo .env com o ID do canal');
      return;
    }

    Logger.info(`🎤 Tentando entrar no canal de voz: ${this.voiceChannelId}`);
    Logger.info(`📊 Total de canais em cache: ${this.client.channels.cache.size}`);
    Logger.info(`📊 Total de servidores: ${this.client.guilds.cache.size}`);
    
    try {
      await this.joinVoiceChannel();
      // Configurar handler de reconexão automática
      this.setupReconnectHandler();
    } catch (error) {
      Logger.error('❌ Falha ao conectar ao canal de voz na inicialização:', error);
      Logger.info('🔄 O sistema vai tentar reconectar automaticamente...');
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

      // Aguardar conexão com timeout
      try {
        await entersState(this.connection, VoiceConnectionStatus.Ready, 30_000);
        Logger.success(`✅ Conectado ao canal de voz: ${channel.name} (${channel.guild.name})`);
        this.reconnectAttempts = 0;
      } catch (error) {
        // Se deu timeout mas a conexão parece ativa, considerar sucesso
        if (this.connection.state.status !== VoiceConnectionStatus.Destroyed) {
          Logger.warn(`⚠️ Timeout na conexão, mas estado é: ${this.connection.state.status}`);
          
          // Aguardar mais um pouco para ver se estabiliza
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          if (this.connection.state.status === VoiceConnectionStatus.Ready) {
            Logger.success(`✅ Conexão estabilizada no canal de voz: ${channel.name}`);
            this.reconnectAttempts = 0;
          } else {
            Logger.info(`Estado atual: ${this.connection.state.status} - Conexão pode ainda estar estabelecendo`);
          }
        } else {
          throw error;
        }
      }

      // Monitorar estado da conexão para reconexão automática
      this.connection.on(VoiceConnectionStatus.Disconnected, async () => {
        Logger.warn('⚠️ Desconectado do canal de voz! Tentando reconectar...');
        try {
          // Tentar reconectar rapidamente (pode ser apenas perda temporária)
          await Promise.race([
            entersState(this.connection!, VoiceConnectionStatus.Signalling, 5_000),
            entersState(this.connection!, VoiceConnectionStatus.Connecting, 5_000),
          ]);
          Logger.info('🔄 Reconexão automática em progresso...');
        } catch (error) {
          // Desconectado permanentemente - forçar reconexão completa
          Logger.error('❌ Desconectado permanentemente. Iniciando reconexão completa...');
          this.connection?.destroy();
          this.connection = null;
          await this.attemptReconnect();
        }
      });

      this.connection.on(VoiceConnectionStatus.Destroyed, () => {
        Logger.warn('🔴 Conexão de voz destruída.');
        this.connection = null;
      });

      this.connection.on('error', (error) => {
        Logger.error('❌ Erro na conexão de voz:', error);
        // Tentar reconectar após erro
        setTimeout(() => {
          if (!this.connection || this.connection.state.status === VoiceConnectionStatus.Destroyed) {
            Logger.info('🔄 Tentando reconectar após erro...');
            this.attemptReconnect();
          }
        }, 5000);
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
      Logger.error(`❌ Máximo de tentativas de reconexão atingido (${this.maxReconnectAttempts})`);
      Logger.info('💡 Use o comando /voice para tentar conectar manualmente.');
      this.reconnectAttempts = 0; // Reset para permitir comando manual
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(5000 * this.reconnectAttempts, 60000); // 5s, 10s, 15s, 20s, 25s (max 60s)

    Logger.info(`🔄 Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts} em ${delay / 1000}s...`);

    setTimeout(() => {
      this.joinVoiceChannel().catch(err => {
        Logger.error('❌ Erro na tentativa de reconexão:', err);
      });
    }, delay);
  }

  private setupReconnectHandler(): void {
    Logger.info('🔧 Sistema de reconexão automática ativado (verifica a cada 2 minutos)');
    
    // Verificar conexão a cada 2 minutos
    setInterval(() => {
      if (!this.connection || this.connection.state.status === VoiceConnectionStatus.Destroyed) {
        Logger.warn('⚠️ Conexão de voz perdida detectada. Reconectando...');
        this.reconnectAttempts = 0; // Reset para permitir novas tentativas
        this.joinVoiceChannel().catch(err => {
          Logger.error('Erro ao reconectar automaticamente:', err);
        });
      } else if (this.connection.state.status === VoiceConnectionStatus.Ready) {
        // Conexão está ok, apenas log de debug a cada 10 minutos
        const now = Date.now();
        if (!this.lastHealthCheck || now - this.lastHealthCheck > 10 * 60 * 1000) {
          Logger.info('✅ Conexão de voz: Saudável');
          this.lastHealthCheck = now;
        }
      } else {
        Logger.warn(`⚠️ Conexão de voz em estado: ${this.connection.state.status}`);
      }
    }, 2 * 60 * 1000); // 2 minutos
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
