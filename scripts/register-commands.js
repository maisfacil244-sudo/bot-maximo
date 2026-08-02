require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  // Admin
  new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Limpa mensagens do canal')
    .addIntegerOption(option =>
      option.setName('quantidade')
        .setDescription('Número de mensagens a deletar (1-100)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    ),

  new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Trava um canal')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal a travar (deixe vazio para o atual)')
    ),

  new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Destrava um canal')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal a destravar (deixe vazio para o atual)')
    ),

  new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Define o modo lento do canal')
    .addIntegerOption(option =>
      option.setName('segundos')
        .setDescription('Segundos de delay (0-21600, 0 para desativar)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(21600)
    ),

  new SlashCommandBuilder()
    .setName('role')
    .setDescription('Gerencia cargo de um usuário')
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
      option.setName('usuário')
        .setDescription('Usuário alvo')
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName('cargo')
        .setDescription('Cargo a gerenciar')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Altera o nickname de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário alvo')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('novo_nick')
        .setDescription('Novo nickname (deixe vazio para resetar)')
    ),

  new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Cria um painel administrativo interativo')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal onde o painel será criado')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('Cria um dashboard com estatísticas do servidor')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal onde o dashboard será criado')
        .setRequired(true)
    ),

  // Moderação
  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bane um usuário do servidor')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário a banir')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do banimento')
    )
    .addIntegerOption(option =>
      option.setName('dias_mensagens')
        .setDescription('Dias de mensagens para deletar (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
    ),

  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa um usuário do servidor')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário a expulsar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo da expulsão')
    ),

  new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Avisa um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário a avisar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do aviso')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('Mostra os avisos de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver avisos (deixe vazio para você)')
    ),

  new SlashCommandBuilder()
    .setName('clearwarns')
    .setDescription('Limpa os avisos de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para limpar avisos')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Silencia um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário a silenciar')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('duração')
        .setDescription('Duração do mute (ex: 1h, 30m, 1d)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('motivo')
        .setDescription('Motivo do mute')
    ),

  new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove o silenciamento de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para desmutar')
        .setRequired(true)
    ),

  // Economia
  new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Mostra o saldo de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver o saldo (deixe vazio para você)')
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
    .addIntegerOption(option =>
      option.setName('quantidade')
        .setDescription('Quantidade a depositar (ou "all" para tudo)')
        .setRequired(true)
        .setMinValue(1)
    ),

  new SlashCommandBuilder()
    .setName('withdraw')
    .setDescription('Saca dinheiro do banco')
    .addIntegerOption(option =>
      option.setName('quantidade')
        .setDescription('Quantidade a sacar (ou "all" para tudo)')
        .setRequired(true)
        .setMinValue(1)
    ),

  new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Transfere dinheiro para outro usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para receber o dinheiro')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('quantidade')
        .setDescription('Quantidade a transferir')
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
    .setDescription('Joga uma moeda e aposta dinheiro')
    .addStringOption(option =>
      option.setName('lado')
        .setDescription('Escolha cara ou coroa')
        .setRequired(true)
        .addChoices(
          { name: 'Cara', value: 'heads' },
          { name: 'Coroa', value: 'tails' }
        )
    )
    .addIntegerOption(option =>
      option.setName('aposta')
        .setDescription('Quantidade a apostar')
        .setRequired(true)
        .setMinValue(10)
    ),

  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Mostra o ranking do servidor')
    .addStringOption(option =>
      option.setName('tipo')
        .setDescription('Tipo de ranking')
        .setRequired(true)
        .addChoices(
          { name: 'Economia', value: 'economy' },
          { name: 'Níveis', value: 'levels' }
        )
    ),

  new SlashCommandBuilder()
    .setName('shop')
    .setDescription('Loja do servidor')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('Ação a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Ver Loja', value: 'view' },
          { name: 'Comprar Item', value: 'buy' },
          { name: 'Adicionar Item', value: 'add' },
          { name: 'Remover Item', value: 'remove' }
        )
    )
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Nome do item')
    )
    .addIntegerOption(option =>
      option.setName('preço')
        .setDescription('Preço do item')
        .setMinValue(1)
    ),

  // Níveis
  new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Mostra o nível de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver o rank (deixe vazio para você)')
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
        .setDescription('Novo nível')
        .setRequired(true)
        .setMinValue(0)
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
      option.setName('xp')
        .setDescription('Quantidade de XP')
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
      option.setName('xp')
        .setDescription('Quantidade de XP')
        .setRequired(true)
        .setMinValue(1)
    ),

  new SlashCommandBuilder()
    .setName('resetlevels')
    .setDescription('Reseta os níveis do servidor ou de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário específico (deixe vazio para resetar todo servidor)')
    ),

  // Diversão
  new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Faça uma pergunta à bola mágica')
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
        .setMinValue(2)
        .setMaxValue(100)
    ),

  new SlashCommandBuilder()
    .setName('choose')
    .setDescription('Escolhe entre opções')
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
          { name: '🪨 Pedra', value: 'rock' },
          { name: '📄 Papel', value: 'paper' },
          { name: '✂️ Tesoura', value: 'scissors' }
        )
    ),

  new SlashCommandBuilder()
    .setName('meme')
    .setDescription('Mostra um meme aleatório'),

  new SlashCommandBuilder()
    .setName('quote')
    .setDescription('Mostra uma citação inspiradora'),

  new SlashCommandBuilder()
    .setName('ascii')
    .setDescription('Converte texto em ASCII art')
    .addStringOption(option =>
      option.setName('texto')
        .setDescription('Texto para converter')
        .setRequired(true)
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
    .setDescription('Resolve uma expressão matemática')
    .addStringOption(option =>
      option.setName('expressão')
        .setDescription('Expressão matemática (ex: 2+2, 5*5)')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('lovecalc')
    .setDescription('Calcula a compatibilidade entre duas pessoas')
    .addUserOption(option =>
      option.setName('pessoa1')
        .setDescription('Primeira pessoa')
        .setRequired(true)
    )
    .addUserOption(option =>
      option.setName('pessoa2')
        .setDescription('Segunda pessoa')
        .setRequired(true)
    ),

  // Utilidade
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Mostra a latência do bot'),

  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Mostra todos os comandos disponíveis')
    .addStringOption(option =>
      option.setName('categoria')
        .setDescription('Categoria específica')
        .addChoices(
          { name: 'Administração', value: 'admin' },
          { name: 'Moderação', value: 'moderation' },
          { name: 'Economia', value: 'economy' },
          { name: 'Níveis', value: 'levels' },
          { name: 'Diversão', value: 'fun' },
          { name: 'Utilidade', value: 'utility' },
          { name: 'Configuração', value: 'config' },
          { name: 'Owner', value: 'owner' }
        )
    ),

  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Mostra informações do servidor'),

  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Mostra informações de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver informações (deixe vazio para você)')
    ),

  new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Mostra o avatar de um usuário')
    .addUserOption(option =>
      option.setName('usuário')
        .setDescription('Usuário para ver o avatar (deixe vazio para você)')
    ),

  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Faz o bot enviar uma mensagem')
    .addStringOption(option =>
      option.setName('mensagem')
        .setDescription('Mensagem a enviar')
        .setRequired(true)
    )
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal para enviar (deixe vazio para o atual)')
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
      option.setName('opções')
        .setDescription('Opções separadas por vírgula (máx 10)')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('duração')
        .setDescription('Duração em minutos (padrão: 60)')
        .setMinValue(1)
        .setMaxValue(10080)
    ),

  new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Cria um embed personalizado')
    .addStringOption(option =>
      option.setName('título')
        .setDescription('Título do embed')
    )
    .addStringOption(option =>
      option.setName('descrição')
        .setDescription('Descrição do embed')
    )
    .addStringOption(option =>
      option.setName('cor')
        .setDescription('Cor em hexadecimal (ex: #FF0000)')
    )
    .addStringOption(option =>
      option.setName('thumbnail')
        .setDescription('URL da thumbnail')
    )
    .addStringOption(option =>
      option.setName('imagem')
        .setDescription('URL da imagem')
    ),

  new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('Mostra informações do bot'),

  new SlashCommandBuilder()
    .setName('membercount')
    .setDescription('Mostra a contagem de membros do servidor'),

  new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Gera um link de convite do bot'),

  // Configuração
  new SlashCommandBuilder()
    .setName('setlog')
    .setDescription('Configura os canais de log')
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
        .setDescription('Canal para os logs')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('setwelcome')
    .setDescription('Configura mensagens de boas-vindas')
    .addChannelOption(option =>
      option.setName('canal')
        .setDescription('Canal de boas-vindas')
    )
    .addStringOption(option =>
      option.setName('mensagem_entrada')
        .setDescription('Mensagem quando entrar (use {user} para mencionar)')
    )
    .addStringOption(option =>
      option.setName('mensagem_saida')
        .setDescription('Mensagem quando sair (use {user} para o nome)')
    ),

  new SlashCommandBuilder()
    .setName('setlevelroles')
    .setDescription('Configura cargos de recompensa por nível')
    .addStringOption(option =>
      option.setName('ação')
        .setDescription('Ação a realizar')
        .setRequired(true)
        .addChoices(
          { name: 'Adicionar Cargo', value: 'add' },
          { name: 'Remover Cargo', value: 'remove' },
          { name: 'Listar Cargos', value: 'list' }
        )
    )
    .addIntegerOption(option =>
      option.setName('nível')
        .setDescription('Nível para ganhar o cargo')
        .setMinValue(1)
    )
    .addRoleOption(option =>
      option.setName('cargo')
        .setDescription('Cargo de recompensa')
    ),

  new SlashCommandBuilder()
    .setName('settings')
    .setDescription('Mostra as configurações do servidor'),

  // Owner
  new SlashCommandBuilder()
    .setName('eval')
    .setDescription('Avalia código JavaScript (Apenas Owner)')
    .addStringOption(option =>
      option.setName('código')
        .setDescription('Código a avaliar')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('reload')
    .setDescription('Recarrega um comando (Apenas Owner)')
    .addStringOption(option =>
      option.setName('comando')
        .setDescription('Nome do comando')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Mostra estatísticas do bot (Apenas Owner)'),

  new SlashCommandBuilder()
    .setName('shutdown')
    .setDescription('Desliga o bot (Apenas Owner)'),

  new SlashCommandBuilder()
    .setName('broadcast')
    .setDescription('Envia uma mensagem para todos os servidores (Apenas Owner)')
    .addStringOption(option =>
      option.setName('mensagem')
        .setDescription('Mensagem a enviar')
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

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log(`[INFO] Registrando ${commands.length} comandos...`);

    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands },
    );

    console.log(`[SUCESSO] ${data.length} comandos registrados com sucesso!`);
  } catch (error) {
    console.error('[ERRO] Falha ao registrar comandos:', error);
  }
})();
