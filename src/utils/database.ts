import mongoose from 'mongoose';
import { Logger } from './logger';

export class Database {
  static async connect(uri: string): Promise<void> {
    try {
      await mongoose.connect(uri);
      Logger.success('Conectado ao MongoDB com sucesso!');
    } catch (error) {
      Logger.error('Erro ao conectar ao MongoDB:', error as Error);
      process.exit(1);
    }
  }

  static async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      Logger.info('Desconectado do MongoDB');
    } catch (error) {
      Logger.error('Erro ao desconectar do MongoDB:', error as Error);
    }
  }
}
