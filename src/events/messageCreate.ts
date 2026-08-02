import { Events, Message } from 'discord.js';
import { ExtendedClient } from '../types';
import UserProfile from '../models/UserProfile';
import GuildSettings from '../models/GuildSettings';
import { Helpers } from '../utils/helpers';
import { Logger } from '../utils/logger';
import { EmbedFactory } from '../utils/embeds';

const cooldowns = new Map<string, Map<string, number>>();

export default {
  name: Events.MessageCreate,
  async execute(message: Message, client: ExtendedClient) {
    // Ignorar mensagens de bots
    if (message.author.bot) return;

    // Sistema de comandos com prefixo !
    const prefix = '!';
    if (message.content.startsWith(prefix)) {
      await handlePrefixCommand(message, client, prefix);
      return;
    }
    
    // Ignorar mensagens fora de servidores para XP
    if (!message.guild) return;

    try {
      // Sistema de XP
      await handleXpSystem(message, client);
    } catch (error) {
      Logger.error('Erro no sistema de XP:', error as Error);
    }
  }
};


async function handlePrefixCommand(message: Message, client: ExtendedClient, prefix: string): Promise<void> {
  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift()?.toLowerCase();

  if (!commandName) return;

  const command = client.commands.get(commandName);
  if (!command) return;

  // Verificar se o comando é apenas para servidores
  if (command.guildOnly && !message.guild) {
    return message.reply({
      embeds: [EmbedFactory.error('Erro', 'Este comando só pode ser usado em servidores!')]
    }).catch(() => {});
  }

  // Verificar se é comando exclusivo do dono
  if (command.ownerOnly && message.author.id !== client.config.ownerId) {
    return message.reply({
      embeds: [EmbedFactory.error('Sem Permissão', 'Este comando é exclusivo do dono do bot!')]
    }).catch(() => {});
  }

  // Verificar permissões do usuário
  if (command.permissions && message.guild && message.member) {
    const hasPermission = command.permissions.every(perm =>
      message.member!.permissions.has(perm)
    );

    if (!hasPermission) {
      return message.reply({
        embeds: [EmbedFactory.error(
          'Sem Permissão',
          'Você não tem permissão para executar este comando!'
        )]
      }).catch(() => {});
    }
  }

  // Sistema de cooldown
  if (command.cooldown) {
    const cmdCooldowns = cooldowns.get(commandName) || new Map();
    const now = Date.now();
    const cooldownAmount = command.cooldown * 1000;

    if (cmdCooldowns.has(message.author.id)) {
      const expirationTime = cmdCooldowns.get(message.author.id)! + cooldownAmount;

      if (now < expirationTime) {
        const timeLeft = (expirationTime - now) / 1000;
        return message.reply({
          embeds: [EmbedFactory.warning(
            'Cooldown Ativo',
            `Aguarde ${timeLeft.toFixed(1)} segundos antes de usar este comando novamente.`
          )]
        }).catch(() => {});
      }
    }

    cmdCooldowns.set(message.author.id, now);
    cooldowns.set(commandName, cmdCooldowns);
    setTimeout(() => cmdCooldowns.delete(message.author.id), cooldownAmount);
  }

  // Executar comando (convertendo para formato de interação)
  try {
    Logger.command(message.author.tag, commandName);

    // Criar pseudo-interação para comandos de prefixo
    const fakeInteraction: any = {
      user: message.author,
      member: message.member,
      guild: message.guild,
      channel: message.channel,
      client: client,
      commandName: commandName,
      replied: false,
      deferred: false,
      
      reply: async (options: any) => {
        fakeInteraction.replied = true;
        return message.reply(options).catch(() => {});
      },
      
      deferReply: async () => {
        fakeInteraction.deferred = true;
        await message.channel.sendTyping();
      },
      
      editReply: async (options: any) => {
        return message.reply(options).catch(() => {});
      },
      
      followUp: async (options: any) => {
        return message.channel.send(options).catch(() => {});
      },
      
      options: {
        getString: (name: string, required?: boolean) => {
          // Para comando !role, o primeiro arg após menção é a ação
          if (commandName === 'role' && name === 'ação') {
            // Pula a menção do usuário
            const actionIndex = args[0] && (args[0].startsWith('<@') || /^\d+$/.test(args[0])) ? 1 : 0;
            return args[actionIndex]?.toLowerCase() || null;
          }

          // Para comando !say, pega tudo após o comando
          if (commandName === 'say' && name === 'mensagem') {
            return message.content.slice(prefix.length + commandName.length).trim() || null;
          }
          
          // Para comando !embed, separa por ';'
          if (commandName === 'embed') {
            const fullText = message.content.slice(prefix.length + commandName.length).trim();
            const parts = fullText.split(';').map(p => p.trim());
            if (name === 'título') return parts[0] || null;
            if (name === 'descrição') return parts[1] || null;
            if (name === 'cor') return parts[2] || null;
          }

          // Para comando !poll, separa por vírgula
          if (commandName === 'poll') {
            const fullText = message.content.slice(prefix.length + commandName.length).trim();
            const parts = fullText.split(',').map(p => p.trim());
            if (name === 'pergunta') return parts[0] || null;
            if (name === 'opção1') return parts[1] || null;
            if (name === 'opção2') return parts[2] || null;
            if (name === 'opção3') return parts[3] || null;
            if (name === 'opção4') return parts[4] || null;
          }

          // Para comando !nickname, pega tudo após a menção
          if (commandName === 'nickname' && name === 'apelido') {
            // Pula a menção do usuário (primeiro arg) e pega o resto
            return args.slice(1).join(' ') || null;
          }

          // Para comando !mute, duração é o segundo arg
          if (commandName === 'mute' && name === 'duração') {
            const durationIndex = args[0] && (args[0].startsWith('<@') || /^\d+$/.test(args[0])) ? 1 : 0;
            return args[durationIndex] || null;
          }
          
          // Para comandos com motivo/razão, pega tudo após os primeiros args
          if (name === 'motivo' || name === 'razão' || name === 'reason') {
            // Determinar quantos args pular baseado no comando
            let skipArgs = 1; // Por padrão pula apenas a menção
            
            if (commandName === 'mute') skipArgs = 2; // Pula menção + duração
            if (commandName === 'role') skipArgs = 2; // Pula menção + ação
            
            return args.slice(skipArgs).join(' ') || null;
          }
          
          const value = args[0] || null;
          if (required && !value) return null;
          return value;
        },
        getInteger: (name: string, required?: boolean) => {
          // Para comandos de níveis/moderação, o número geralmente vem após a menção
          let argIndex = 0;
          
          // Se o primeiro arg é uma menção/ID de usuário, pegar o segundo
          if (args[0] && (args[0].startsWith('<@') || /^\d+$/.test(args[0]))) {
            argIndex = 1;
          }
          
          const value = parseInt(args[argIndex]) || null;
          if (required && !value) return null;
          return value;
        },
        getNumber: (name: string, required?: boolean) => {
          // Para comandos de níveis/moderação, o número geralmente vem após a menção
          let argIndex = 0;
          
          // Se o primeiro arg é uma menção/ID de usuário, pegar o segundo
          if (args[0] && (args[0].startsWith('<@') || /^\d+$/.test(args[0]))) {
            argIndex = 1;
          }
          
          const value = parseFloat(args[argIndex]) || null;
          if (required && !value) return null;
          return value;
        },
        getUser: (name: string, required?: boolean) => {
          // Primeiro tenta pegar menção
          const mentioned = message.mentions.users.first();
          if (mentioned) return mentioned;
          
          // Se não tiver menção, tenta pegar por ID no primeiro argumento
          if (args[0]) {
            const userId = args[0].replace(/[<@!>]/g, ''); // Remove <@!123> -> 123
            const user = client.users.cache.get(userId);
            if (user) return user;
          }
          
          return null;
        },
        getMember: (name: string, required?: boolean) => {
          // Primeiro tenta pegar menção
          const mentioned = message.mentions.members?.first();
          if (mentioned) return mentioned;
          
          // Se não tiver menção, tenta pegar por ID
          if (args[0] && message.guild) {
            const userId = args[0].replace(/[<@!>]/g, '');
            const member = message.guild.members.cache.get(userId);
            if (member) return member;
          }
          
          return null;
        },
        getChannel: (name: string, required?: boolean) => {
          return message.mentions.channels.first() || null;
        },
        getRole: (name: string, required?: boolean) => {
          // Primeiro tenta pegar menção de cargo
          const mentioned = message.mentions.roles.first();
          if (mentioned) return mentioned;
          
          // Se não tiver menção, tenta pegar por ID (segundo arg para !role)
          if (commandName === 'role' && args.length >= 2) {
            const roleArg = args[1]; // Segundo arg é o cargo (após menção do usuário)
            if (message.guild) {
              const roleId = roleArg.replace(/[<@&>]/g, '');
              const role = message.guild.roles.cache.get(roleId);
              if (role) return role;
              
              // Tentar encontrar por nome
              const roleByName = message.guild.roles.cache.find(r => 
                r.name.toLowerCase() === roleArg.toLowerCase()
              );
              if (roleByName) return roleByName;
            }
          }
          
          return null;
        },
        getBoolean: (name: string, required?: boolean) => {
          const value = args[0]?.toLowerCase();
          if (value === 'true' || value === 'sim' || value === 'yes') return true;
          if (value === 'false' || value === 'nao' || value === 'no') return false;
          return null;
        },
      }
    };

    // Executar o comando
    await command.execute(fakeInteraction, client);

    // Deletar a mensagem do comando após 1 segundo (para dar tempo de executar)
    setTimeout(() => {
      if (message.deletable) {
        message.delete().catch(() => {
          Logger.warn(`Não foi possível deletar mensagem de comando: ${commandName}`);
        });
      }
    }, 1000);

  } catch (error) {
    Logger.error(`Erro ao executar comando ${commandName}:`, error as Error);

    message.reply({
      embeds: [EmbedFactory.error(
        'Erro na Execução',
        'Ocorreu um erro ao executar este comando!'
      )]
    }).catch(() => {});

    // Tentar deletar a mensagem mesmo em caso de erro
    setTimeout(() => {
      if (message.deletable) {
        message.delete().catch(() => {});
      }
    }, 1000);
  }
}

async function handleXpSystem(message: Message, client: ExtendedClient): Promise<void> {
  if (!message.guild) return;

  // Buscar ou criar perfil do usuário
  let userProfile = await UserProfile.findOne({
    userId: message.author.id,
    guildId: message.guild.id
  });

  if (!userProfile) {
    userProfile = await UserProfile.create({
      userId: message.author.id,
      guildId: message.guild.id,
      balance: client.config.economy.startingBalance,
      bank: 0,
      level: 0,
      xp: 0,
      totalXp: 0,
      inventory: [],
      warnings: [],
      infractions: []
    });
  }

  // Verificar cooldown de XP
  const now = Date.now();
  const cooldown = client.config.levels.xpCooldown * 1000;

  if (userProfile.lastXp && (now - userProfile.lastXp.getTime()) < cooldown) {
    return;
  }

  // Adicionar XP aleatório
  const xpGained = Helpers.random(client.config.levels.xpMin, client.config.levels.xpMax);
  const oldLevel = userProfile.level;
  
  userProfile.xp += xpGained;
  userProfile.totalXp += xpGained;
  userProfile.lastXp = new Date();

  // Verificar level up
  const xpNeeded = Helpers.calculateXpForLevel(userProfile.level + 1);
  
  if (userProfile.xp >= xpNeeded) {
    userProfile.level += 1;
    userProfile.xp = userProfile.xp - xpNeeded;

    // Buscar configurações do servidor
    const guildSettings = await GuildSettings.findOne({ guildId: message.guild.id });

    // Mensagem de level up
    let levelUpMsg = guildSettings?.levelUpMessage || '🎉 Parabéns {user}, você alcançou o nível {level}!';
    levelUpMsg = levelUpMsg
      .replace('{user}', `<@${message.author.id}>`)
      .replace('{level}', userProfile.level.toString());

    await message.channel.send(levelUpMsg);

    // Verificar role rewards
    if (guildSettings?.levelRoles) {
      const roleReward = guildSettings.levelRoles.find(lr => lr.level === userProfile!.level);
      
      if (roleReward) {
        const role = message.guild.roles.cache.get(roleReward.roleId);
        const member = message.guild.members.cache.get(message.author.id);
        
        if (role && member && !member.roles.cache.has(role.id)) {
          try {
            await member.roles.add(role);
            await message.channel.send(`🎁 Você recebeu o cargo ${role} por alcançar o nível ${userProfile.level}!`);
          } catch (error) {
            Logger.error('Erro ao adicionar role de level:', error as Error);
          }
        }
      }
    }
  }

  await userProfile.save();
}
