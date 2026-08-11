import { Events, ActivityType } from 'discord.js';
import { ExtendedClient } from '../types';
import { Logger } from '../utils/logger';

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client: ExtendedClient) {
    Logger.success(`Bot online como ${client.user?.tag}!`);
    Logger.info(`Conectado em ${client.guilds.cache.size} servidores`);
    Logger.info(`Servindo ${client.users.cache.size} usuários`);

    // Definir atividades rotativas
    const activities = [
      { name: 'Kiro Dev', type: ActivityType.Playing },
      { name: 'seus comandos', type: ActivityType.Listening },
      { name: `${client.guilds.cache.size} servidores`, type: ActivityType.Watching },
      { name: '/help para comandos', type: ActivityType.Playing },
      { name: 'Bot Máximo v2.0', type: ActivityType.Playing },
      { name: `${client.users.cache.size} usuários`, type: ActivityType.Watching },
      { name: 'Administração Total', type: ActivityType.Playing },
      { name: 'seu servidor', type: ActivityType.Watching }
    ];

    let currentActivity = 0;

    const updateActivity = () => {
      const activity = activities[currentActivity];
      client.user?.setActivity(activity.name, { type: activity.type });
      currentActivity = (currentActivity + 1) % activities.length;
    };

    // Atualizar atividade imediatamente
    updateActivity();

    // Atualizar a cada 15 segundos
    setInterval(updateActivity, 15000);

    // Inicializar voice handler após o bot estar pronto e ter carregado os canais
    if (client.voiceHandler) {
      // Aguardar 3 segundos para garantir que todos os canais foram carregados
      setTimeout(() => {
        Logger.info('🎤 Iniciando conexão de voz...');
        client.voiceHandler.initialize();
      }, 3000);
    }

    // Estatísticas periódicas
    setInterval(() => {
      Logger.info(`📊 Status: ${client.guilds.cache.size} servidores | ${client.users.cache.size} usuários`);
    }, 3600000); // A cada 1 hora
  }
};
