import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import dotenv from 'dotenv';

dotenv.config();

const commands = [
  // Utility
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica a latência do bot'),
  
  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Mostra informações sobre o servidor'),
  
  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Mostra informações sobre um usuário')
    .addUserOption(option => 
      option.setName('usuário')
        .setDescription('Usuário para ver informações')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Mostra o avatar de um usuário')
    .addUserOption(option => 
      option.setName('usuário')
        .setDescription('Usuário para ver o avatar')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Mostra todos os comandos disponíveis'),
  
  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Faz o bot enviar uma mensagem')
    .addStringOption(option =>
      option.setName('mensagem')
        .setDescription('Mensagem para enviar')
        .setRequired(true)
    )
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para enviar a mensagem')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Cria uma enquete')
    .addStringOption(option =>
      option.setName('pergunta')
        .setDescription('Pergunta da enquete')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('opção1')
        .setDescription('Primeira opção')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('opção2')
        .setDescription('Segunda opção')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('opção3')
        .setDescription('Terceira opção')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('opção4')
        .setDescription('Quarta opção')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('opção5')
        .setDescription('Quinta opção')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Cria e envia um embed personalizado')
    .addStringOption(option =>
      option.setName('título')
        .setDescription('Título do embed')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('descrição')
        .setDescription('Descrição do embed')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('cor')
        .setDescription('Cor do embed (hex)')
        .setRequired(false)
    )
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para enviar o embed')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('Mostra informações sobre o bot'),
  
  new SlashCommandBuilder()
    .setName('membercount')
    .setDescription('Mostra a contagem de membros do servidor'),
  
  new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Gera um link de convite para o bot'),

  // Moderation
  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bane um usuário do servidor')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para banir')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do banimento')
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option.setName('deletar_mensagens')
        .setDescription('Dias de mensagens para deletar (0-7)')
        .setRequired(false)
        .setMinValue(0)
        .setMaxValue(7)
    ),
  
  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa um membro do servidor')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para expulsar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da expulsão')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Avisa um membro do servidor')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para avisar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do aviso')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('Mostra os avisos de um membro')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para ver avisos')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('clearwarns')
    .setDescription('Remove todos os avisos de um membro')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para limpar avisos')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Silencia um membro do servidor')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para silenciar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('duração')
        .setDescription('Duração do mute (ex: 10m, 1h, 1d)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do mute')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove o silenciamento de um membro')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para desmutar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da remoção')
        .setRequired(false)
    ),

  // Admin
  new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Deleta uma quantidade de mensagens no canal')
    .addIntegerOption(option =>
      option.setName('quantidade')
        .setDescription('Quantidade de mensagens para deletar')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    ),
  
  new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Bloqueia um canal')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para bloquear')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do bloqueio')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Desbloqueia um canal')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para desbloquear')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do desbloqueio')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Define o modo lento do canal')
    .addStringOption(option =>
      option.setName('duração')
        .setDescription('Duração do slowmode (ex: 10s, 1m) ou "off"')
        .setRequired(true)
    )
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para definir slowmode')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('role')
    .setDescription('Adiciona ou remove um cargo de um membro')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('Ação a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Adicionar', value: 'add' },
          { name: 'Remover', value: 'remove' }
        )
    )
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro alvo')
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName('cargo')
        .setDescription('Cargo para gerenciar')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Altera o apelido de um membro')
    .addUserOption(option =>
      option.setName('membro')
        .setDescription('Membro para alterar apelido')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('apelido')
        .setDescription('Novo apelido (vazio para remover)')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Cria um painel de administração interativo')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para criar o painel (padrão: canal atual)')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('Cria um dashboard completo com estatísticas do servidor')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para criar o dashboard (padrão: canal atual)')
        .setRequired(false)
    ),

  // Economy
  new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Mostra o saldo de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver o saldo')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Resgata sua recompensa diária'),
  
  new SlashCommandBuilder()
    .setName('work')
    .setDescription('Trabalhe para ganhar dinheiro'),
  
  new SlashCommandBuilder()
    .setName('deposit')
    .setDescription('Deposita dinheiro no banco')
    .addStringOption(option =>
      option.setName('quantia')
        .setDescription('Quantia para depositar ("all" para tudo)')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('withdraw')
    .setDescription('Saca dinheiro do banco')
    .addStringOption(option =>
      option.setName('quantia')
        .setDescription('Quantia para sacar ("all" para tudo)')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Paga um valor para outro usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para pagar')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('quantia')
        .setDescription('Quantia para pagar')
        .setRequired(true)
        .setMinValue(1)
    ),
  
  new SlashCommandBuilder()
    .setName('rob')
    .setDescription('Tenta roubar dinheiro de outro usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para roubar')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Aposte em cara ou coroa')
    .addStringOption(option =>
      option.setName('aposta')
        .setDescription('Sua aposta')
        .setRequired(true)
        .addChoices(
          { name: 'Cara', value: 'cara' },
          { name: 'Coroa', value: 'coroa' }
        )
    )
    .addIntegerOption(option =>
      option.setName('quantia')
        .setDescription('Quantia para apostar')
        .setRequired(true)
        .setMinValue(1)
    ),
  
  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Mostra o ranking de economia ou níveis')
    .addStringOption(option =>
      option.setName('tipo')
        .setDescription('Tipo de ranking')
        .setRequired(true)
        .addChoices(
          { name: 'Economia', value: 'money' },
          { name: 'Níveis', value: 'levels' }
        )
    ),
  
  new SlashCommandBuilder()
    .setName('shop')
    .setDescription('Loja de itens especiais')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('O que deseja fazer')
        .setRequired(true)
        .addChoices(
          { name: 'Ver Loja', value: 'ver' },
          { name: 'Comprar Item', value: 'comprar' }
        )
    ),

  // Levels
  new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Mostra o rank e nível de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver o rank')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('setlevel')
    .setDescription('Define o nível de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário alvo')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('nível')
        .setDescription('Nível para definir')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(1000)
    ),
  
  new SlashCommandBuilder()
    .setName('addxp')
    .setDescription('Adiciona XP a um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário alvo')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('quantia')
        .setDescription('Quantia de XP para adicionar')
        .setRequired(true)
        .setMinValue(1)
    ),
  
  new SlashCommandBuilder()
    .setName('removexp')
    .setDescription('Remove XP de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário alvo')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('quantia')
        .setDescription('Quantia de XP para remover')
        .setRequired(true)
        .setMinValue(1)
    ),
  
  new SlashCommandBuilder()
    .setName('resetlevels')
    .setDescription('Reseta os níveis de um usuário ou de todo o servidor')
    .addStringOption(option =>
      option.setName('confirmar')
        .setDescription('Digite "sim" para confirmar')
        .setRequired(true)
    )
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário específico (vazio para resetar todo servidor)')
        .setRequired(false)
    ),

  // Fun
  new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Faça uma pergunta para a bola 8')
    .addStringOption(option =>
      option.setName('pergunta')
        .setDescription('Sua pergunta')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('roll')
    .setDescription('Rola um dado')
    .addIntegerOption(option =>
      option.setName('lados')
        .setDescription('Número de lados do dado (padrão: 6)')
        .setRequired(false)
        .setMinValue(2)
        .setMaxValue(100)
    ),
  
  new SlashCommandBuilder()
    .setName('choose')
    .setDescription('Escolhe entre várias opções')
    .addStringOption(option =>
      option.setName('opções')
        .setDescription('Opções separadas por vírgula')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Jogue pedra, papel ou tesoura')
    .addStringOption(option =>
      option.setName('escolha')
        .setDescription('Sua escolha')
        .setRequired(true)
        .addChoices(
          { name: 'Pedra', value: 'pedra' },
          { name: 'Papel', value: 'papel' },
          { name: 'Tesoura', value: 'tesoura' }
        )
    ),
  
  new SlashCommandBuilder()
    .setName('meme')
    .setDescription('Busca um meme aleatório'),
  
  new SlashCommandBuilder()
    .setName('quote')
    .setDescription('Gera uma citação inspiradora'),
  
  new SlashCommandBuilder()
    .setName('ascii')
    .setDescription('Converte texto em arte ASCII')
    .addStringOption(option =>
      option.setName('texto')
        .setDescription('Texto para converter')
        .setRequired(true)
        .setMaxLength(20)
    ),
  
  new SlashCommandBuilder()
    .setName('reverse')
    .setDescription('Inverte um texto')
    .addStringOption(option =>
      option.setName('texto')
        .setDescription('Texto para inverter')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('math')
    .setDescription('Desafio matemático - responda e ganhe XP!')
    .addStringOption(option =>
      option.setName('dificuldade')
        .setDescription('Dificuldade do desafio')
        .setRequired(false)
        .addChoices(
          { name: 'Fácil', value: 'facil' },
          { name: 'Médio', value: 'medio' },
          { name: 'Difícil', value: 'dificil' }
        )
    ),

  // Config
  new SlashCommandBuilder()
    .setName('setlog')
    .setDescription('Define os canais de log do servidor')
    .addStringOption(option =>
      option.setName('tipo')
        .setDescription('Tipo de log')
        .setRequired(true)
        .addChoices(
          { name: 'Logs Gerais', value: 'general' },
          { name: 'Logs de Moderação', value: 'moderation' },
          { name: 'Logs de Membros', value: 'member' }
        )
    )
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para logs (vazio para remover)')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('setwelcome')
    .setDescription('Configura mensagens de boas-vindas e saída')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para mensagens')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('mensagem_entrada')
        .setDescription('Mensagem de entrada')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('mensagem_saida')
        .setDescription('Mensagem de saída')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('setlevelroles')
    .setDescription('Configura cargos de recompensa por nível')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('Ação a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Adicionar', value: 'add' },
          { name: 'Remover', value: 'remove' },
          { name: 'Listar', value: 'list' }
        )
    )
    .addIntegerOption(option =>
      option.setName('nível')
        .setDescription('Nível da recompensa')
        .setRequired(true)
        .setMinValue(1)
    )
    .addRoleOption(option =>
      option.setName('cargo')
        .setDescription('Cargo de recompensa')
        .setRequired(false)
    ),
  
  new SlashCommandBuilder()
    .setName('settings')
    .setDescription('Mostra as configurações atuais do servidor'),

  // Owner
  new SlashCommandBuilder()
    .setName('eval')
    .setDescription('Executa código JavaScript')
    .addStringOption(option =>
      option.setName('código')
        .setDescription('Código para executar')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('reload')
    .setDescription('Recarrega um comando')
    .addStringOption(option =>
      option.setName('comando')
        .setDescription('Nome do comando para recarregar')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Mostra estatísticas completas do bot'),
  
  new SlashCommandBuilder()
    .setName('shutdown')
    .setDescription('Desliga o bot com segurança'),
  
  new SlashCommandBuilder()
    .setName('broadcast')
    .setDescription('Envia uma mensagem para todos os servidores')
    .addStringOption(option =>
      option.setName('mensagem')
        .setDescription('Mensagem para enviar')
        .setRequired(true)
    ),
  
  new SlashCommandBuilder()
    .setName('servers')
    .setDescription('Lista todos os servidores do bot'),
  
  new SlashCommandBuilder()
    .setName('voice')
    .setDescription('Controla a conexão de voz do bot')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('Ação a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Ver Status', value: 'status' },
          { name: 'Reconectar', value: 'reconnect' },
          { name: 'Desconectar', value: 'disconnect' }
        )
    ),
].map(command => command.toJSON());

const rest = new REST().setToken(process.env.TOKEN!);

(async () => {
  try {
    console.log(`Registrando ${commands.length} comandos...`);

    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID!),
      { body: commands }
    );

    console.log('✅ Comandos registrados com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao registrar comandos:', error);
  }
})();
