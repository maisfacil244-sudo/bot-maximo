import { Collection, REST, Routes } from 'discord.js';
import { readdirSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';
import { ExtendedClient, Command } from '../types';
import { Logger } from '../utils/logger';

export class CommandHandler {
  private client: ExtendedClient;
  private commands: any[] = [];

  constructor(client: ExtendedClient) {
    this.client = client;
    this.client.commands = new Collection();
  }

  async loadCommands(): Promise<void> {
    const commandsPath = join(__dirname, '..', 'commands');
    const categories = readdirSync(commandsPath);

    for (const category of categories) {
      const categoryPath = join(commandsPath, category);
      const commandFiles = readdirSync(categoryPath).filter(file => 
        file.endsWith('.ts') || file.endsWith('.js')
      );

      for (const file of commandFiles) {
        try {
          const filePath = join(categoryPath, file);
          const fileURL = pathToFileURL(filePath).href;
          const commandModule = await import(fileURL);
          const command: Command = commandModule.default || commandModule;

          if ('name' in command && 'execute' in command) {
            this.client.commands.set(command.name, command);
            
            // Preparar comando para registro
            this.commands.push({
              name: command.name,
              description: command.description,
              options: this.buildOptions(command)
            });

            Logger.success(`Comando carregado: ${command.name} (${category})`);
          } else {
            Logger.warn(`Comando em ${file} está faltando propriedades obrigatórias`);
          }
        } catch (error) {
          Logger.error(`Erro ao carregar comando ${file}:`, error as Error);
        }
      }
    }

    Logger.info(`Total de comandos carregados: ${this.client.commands.size}`);
  }

  private buildOptions(command: Command): any[] {
    // Aqui você pode adicionar lógica para construir opções automaticamente
    // Por enquanto, vamos retornar array vazio
    return [];
  }

  async registerCommands(): Promise<void> {
    if (!this.client.config.token || !this.client.config.clientId) {
      Logger.error('Token ou Client ID não configurados!');
      return;
    }

    try {
      Logger.info('Iniciando registro de comandos slash...');

      const rest = new REST().setToken(this.client.config.token);

      await rest.put(
        Routes.applicationCommands(this.client.config.clientId),
        { body: this.commands }
      );

      Logger.success(`${this.commands.length} comandos registrados globalmente!`);
    } catch (error) {
      Logger.error('Erro ao registrar comandos:', error as Error);
    }
  }

  async reloadCommand(commandName: string): Promise<boolean> {
    const command = this.client.commands.get(commandName);
    if (!command) return false;

    try {
      this.client.commands.delete(commandName);
      
      // Recarregar o comando
      const commandsPath = join(__dirname, '..', 'commands');
      const categories = readdirSync(commandsPath);
      
      for (const category of categories) {
        const categoryPath = join(commandsPath, category);
        const commandFiles = readdirSync(categoryPath);
        
        for (const file of commandFiles) {
          if (file.includes(commandName)) {
            const filePath = join(categoryPath, file);
            const fileURL = pathToFileURL(filePath).href;
            const commandModule = await import(fileURL);
            const newCommand: Command = commandModule.default || commandModule;
            this.client.commands.set(newCommand.name, newCommand);
            Logger.success(`Comando ${commandName} recarregado!`);
            return true;
          }
        }
      }
      
      return false;
    } catch (error) {
      Logger.error(`Erro ao recarregar comando ${commandName}:`, error as Error);
      return false;
    }
  }
}
