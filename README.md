# 🤖 Bot Máximo - Discord Bot Completo

Bot Discord profissional desenvolvido com TypeScript, Discord.js v14 e MongoDB.

## ✨ Funcionalidades

- ✅ **32 Comandos** organizados em 5 categorias
- 🔨 **Administração** - Painel interativo, purge, lock/unlock, slowmode
- 👮 **Moderação** - Ban, kick, warn, mute com sistema de infrações
- 📊 **Níveis** - Sistema de XP automático com recompensas de cargos
- ⚙️ **Configuração** - Logs, boas-vindas, cargos por nível
- 👑 **Owner** - Eval, stats, broadcast, controle de voz
- 🔇 **Auto-Join Voz** - Entra automaticamente em canal configurado (mudo/surdo)
- 🗑️ **Auto-Delete** - Comandos são deletados automaticamente
- 📝 **Logs Completos** - Todas as ações são registradas

## 🚀 Início Rápido (Local)

### Pré-requisitos
- Node.js 18+
- MongoDB (ou MongoDB Atlas grátis)
- Token do Bot Discord

### Instalação Rápida (Windows)

```bash
install.bat
```

Configure o `.env` e depois:

```bash
start.bat
```

✅ **Bot online!**

## ☁️ Hospedagem GRÁTIS 24/7

### 🚂 Railway.app (Recomendado)

**5 passos para hospedar de graça:**

1. **Criar repo GitHub** (privado)
2. **Subir código:**
   ```bash
   git init
   git add .
   git commit -m "Bot Máximo"
   git push
   ```
3. **Ir em [railway.app](https://railway.app)**
4. **Deploy from GitHub** → Selecionar repositório
5. **Adicionar variáveis** de ambiente

**Guias detalhados:**
- ⚡ **[DEPLOY_RAPIDO.md](DEPLOY_RAPIDO.md)** - 5 minutos
- 📖 **[COMO_HOSPEDAR_RAILWAY.md](COMO_HOSPEDAR_RAILWAY.md)** - Completo

**Créditos grátis:**
- $5/mês GRÁTIS (suficiente para 24/7)
- Renovado todo mês
- Sem cartão de crédito necessário

## 🎯 Comandos

**Prefixo: `!`**

### 🔨 Administração (8)
```bash
!panel          # Painel interativo com botões
!dashboard      # Dashboard de estatísticas
!purge 50       # Limpar 50 mensagens
!lock #canal    # Travar canal
!unlock #canal  # Destravar canal
!slowmode 5     # Modo lento 5s
!role @user add @cargo    # Adicionar cargo
!nickname @user NovoNick  # Alterar nickname
```

### 👮 Moderação (7)
```bash
!warn @user motivo        # Avisar
!mute @user 30m motivo    # Mutar por 30min
!ban @user motivo         # Banir
!kick @user motivo        # Expulsar
!warnings @user           # Ver avisos
!clearwarns @user         # Limpar avisos
!unmute @user             # Desmutar
```

### 📊 Níveis (5)
```bash
!rank               # Ver seu rank
!setlevel @user 10  # Definir nível (Admin)
!addxp @user 500    # Adicionar XP (Admin)
!removexp @user 200 # Remover XP (Admin)
!resetlevels @user  # Resetar níveis (Admin)
```

### ⚙️ Configuração (5)
```bash
!setlog general #logs        # Configurar logs
!setwelcome #bem-vindo       # Canal boas-vindas
!setlevelroles add 10 @cargo # Cargo ao level 10
!setupcargos                 # Setup automático (5 cargos)
!settings                    # Ver configurações
```

### 👑 Owner (7)
```bash
!eval code      # Executar código
!stats          # Estatísticas
!servers        # Lista servidores
!reload comando # Recarregar comando
!shutdown       # Desligar bot
!broadcast msg  # Mensagem global
!voice status   # Status da voz
```

**📋 Lista completa:** [COMANDOS.md](COMANDOS.md)

## 📦 Estrutura do Projeto

```
bot-maximo/
├── src/
│   ├── commands/      # Comandos organizados por categoria
│   │   ├── admin/     # Administração
│   │   ├── config/    # Configuração
│   │   ├── levels/    # Níveis e XP
│   │   ├── moderation/# Moderação
│   │   └── owner/     # Comandos do dono
│   ├── events/        # Event handlers do Discord
│   ├── handlers/      # Command/Event/Voice handlers
│   ├── models/        # Schemas do MongoDB
│   ├── types/         # Definições TypeScript
│   └── utils/         # Utilitários (embeds, helpers, logger)
├── scripts/           # Scripts auxiliares
└── dist/              # Build (gerado)
```

## 🔧 Configuração

### Variáveis de Ambiente (.env)

```env
# Bot
TOKEN=seu_token_aqui
CLIENT_ID=id_da_aplicacao
OWNER_ID=seu_id_discord
PREFIX=!

# MongoDB
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/database

# Recursos
AUTO_JOIN_VOICE_CHANNEL=id_do_canal_de_voz

# Economia
DAILY_AMOUNT=1000
WORK_MIN=100
WORK_MAX=500
STARTING_BALANCE=1000

# Moderação
AUTO_MOD_ENABLED=false
MAX_WARNINGS=3

# Níveis
XP_MIN=15
XP_MAX=25
XP_COOLDOWN=60
```

### Obter Credenciais

#### Token do Bot
1. [Discord Developer Portal](https://discord.com/developers/applications)
2. "New Application" → "Bot" → "Add Bot"
3. Copiar token
4. Ativar **Privileged Gateway Intents** (todas as 3)

#### MongoDB (Grátis)
1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Criar cluster grátis
3. "Connect" → Copiar connection string

## 📚 Documentação

- **[COMANDOS.md](COMANDOS.md)** - Lista completa de comandos
- **[COMANDOS_CORRIGIDOS.md](COMANDOS_CORRIGIDOS.md)** - Guia de uso
- **[DEPLOY_RAPIDO.md](DEPLOY_RAPIDO.md)** - Deploy em 5 minutos
- **[COMO_HOSPEDAR_RAILWAY.md](COMO_HOSPEDAR_RAILWAY.md)** - Guia completo Railway

## 🛠️ Desenvolvimento

### Instalar Dependências
```bash
npm install
```

### Rodar em Desenvolvimento
```bash
npm run dev
```

### Build para Produção
```bash
npm run build
npm start
```

### Registrar Comandos Slash (Opcional)
```bash
npm run register
```
*Nota: Com prefixo `!` não é necessário*

## 🎨 Tecnologias

- **Discord.js v14** - Biblioteca do Discord
- **TypeScript** - Tipagem estática
- **MongoDB** - Banco de dados
- **Mongoose** - ODM para MongoDB
- **@discordjs/voice** - Sistema de voz
- **Chalk** - Logs coloridos
- **Moment** - Datas
- **MS** - Parsing de tempo

## 🔒 Segurança

- ✅ Verificação de hierarquia de cargos
- ✅ Sistema de permissões robusto
- ✅ Cooldowns para evitar spam
- ✅ Logs detalhados de ações
- ✅ Variáveis de ambiente protegidas

## 📊 Recursos Especiais

### Sistema de XP Automático
- Ganha 15-25 XP por mensagem
- Cooldown de 60 segundos
- Level up automático com notificação
- Recompensas de cargo configuráveis

### Auto-Join Voz
- Entra automaticamente no canal configurado
- Mudo e surdo (não ouve nem fala)
- Reconecta automaticamente se cair
- Controle via comando `!voice`

### Auto-Delete Comandos
- Todas as mensagens com `!` são deletadas
- Mantém o chat limpo
- Delay de 1 segundo

### Painel Admin Interativo
- Botões clicáveis
- Dashboard de estatísticas
- Lista de comandos integrada
- Fácil de usar

## 🐛 Solução de Problemas

### Bot não responde
- Verifique se está online no servidor
- Confirme que tem permissões necessárias
- Teste com `!panel`

### Comandos não funcionam
- Use prefixo `!` (não `/`)
- Verifique suas permissões
- Veja se bot tem permissões no canal

### Erro de conexão MongoDB
- Verifique a `MONGODB_URI`
- Confirme IP whitelist no MongoDB Atlas
- Teste conexão com MongoDB Compass

## 📞 Suporte

- **Documentação:** Veja arquivos `.md` na raiz
- **Issues:** Abra uma issue no repositório
- **Discord:** Entre no servidor de suporte

## 📄 Licença

MIT License - Use como quiser!

## 🎉 Recursos Incluídos

- ✅ 32 comandos funcionais
- ✅ Sistema de níveis e XP
- ✅ Sistema de moderação completo
- ✅ Logs detalhados
- ✅ Painel admin interativo
- ✅ Dashboard de estatísticas
- ✅ Auto-join voz
- ✅ Auto-delete comandos
- ✅ MongoDB integrado
- ✅ TypeScript
- ✅ Pronto para hospedar grátis

---

**Desenvolvido com ❤️ por MrUnlocked**

**Versão:** 2.0.0 | **Status:** ✅ Produção | **Comandos:** 32
