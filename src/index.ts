import { Client, GatewayIntentBits, Collection, Partials } from 'discord.js';
import { ExtendedClient } from './types';
import { config } from './utils/config';
import { Database } from './utils/database';
import { Logger } from './utils/logger';
import { CommandHandler } from './handlers/commandHandler';
import { EventHandler } from './handlers/eventHandler';
import { VoiceHandler } from './handlers/voiceHandler';
import { setVoiceHandler } from './commands/owner/voice';

// Criar cliente estendido
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User,
    Partials.GuildMember,
  ]
}) as ExtendedClient;

// Adicionar propriedades personalizadas
client.commands = new Collection();
client.cooldowns = new Collection();
client.config = config;

// Função principal
async function main() {
  try {
    Logger.info('Iniciando Bot Máximo...');

    // Conectar ao banco de dados
    await Database.connect(config.mongoUri);

    // Carregar handlers
    const commandHandler = new CommandHandler(client);
    const eventHandler = new EventHandler(client);
    const voiceHandler = new VoiceHandler(client);

    // Passar voiceHandler para o comando
    setVoiceHandler(voiceHandler);

    await eventHandler.loadEvents();
    await commandHandler.loadCommands();

    // Registrar comandos slash (descomente se quiser registrar os comandos)
    // await commandHandler.registerCommands();

    // Login
    await client.login(config.token);

    // Inicializar voice handler após login
    client.once('ready', () => {
      voiceHandler.initialize();
    });

  } catch (error) {
    Logger.error('Erro ao iniciar o bot:', error as Error);
    process.exit(1);
  }
}

// Tratamento de erros não capturados
process.on('unhandledRejection', (error: Error) => {
  Logger.error('Unhandled Promise Rejection:', error);
});

process.on('uncaughtException', (error: Error) => {
  Logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  Logger.info('Desligando bot...');
  await Database.disconnect();
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  Logger.info('Desligando bot...');
  await Database.disconnect();
  client.destroy();
  process.exit(0);
});

// Iniciar
main();
