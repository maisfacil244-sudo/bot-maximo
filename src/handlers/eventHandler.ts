import { readdirSync } from 'fs';
import { join } from 'path';
import { pathToFileURL } from 'url';
import { ExtendedClient } from '../types';
import { Logger } from '../utils/logger';

export class EventHandler {
  private client: ExtendedClient;

  constructor(client: ExtendedClient) {
    this.client = client;
  }

  async loadEvents(): Promise<void> {
    const eventsPath = join(__dirname, '..', 'events');
    const eventFiles = readdirSync(eventsPath).filter(file => 
      file.endsWith('.ts') || file.endsWith('.js')
    );

    for (const file of eventFiles) {
      try {
        const filePath = join(eventsPath, file);
        const fileURL = pathToFileURL(filePath).href;
        const eventModule = await import(fileURL);
        const event = eventModule.default || eventModule;

        if (event.once) {
          this.client.once(event.name, (...args) => event.execute(...args, this.client));
        } else {
          this.client.on(event.name, (...args) => event.execute(...args, this.client));
        }

        Logger.success(`Evento carregado: ${event.name}`);
      } catch (error) {
        Logger.error(`Erro ao carregar evento ${file}:`, error as Error);
      }
    }
  }
}
