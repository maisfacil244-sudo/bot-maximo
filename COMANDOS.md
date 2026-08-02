# 📋 LISTA COMPLETA DE COMANDOS - Prefixo `!`

> **IMPORTANTE:** Todos os comandos usam o prefixo `!`

## 🔨 Administração (8 comandos)

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `!panel` | Cria painel administrativo interativo | `!panel` ou `!panel #canal` |
| `!dashboard` | Cria dashboard com estatísticas | `!dashboard` ou `!dashboard #canal` |
| `!purge` | Limpa mensagens do canal | `!purge 50` |
| `!lock` | Trava um canal | `!lock` ou `!lock #canal motivo` |
| `!unlock` | Destrava um canal | `!unlock` ou `!unlock #canal` |
| `!slowmode` | Define modo lento | `!slowmode 5` (segundos) |
| `!role` | Adiciona/remove cargo | `!role @usuário @cargo` |
| `!nickname` | Altera nickname | `!nickname @usuário NovoNome` |

## 👮 Moderação (7 comandos)

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `!ban` | Bane um usuário | `!ban @usuário spam` |
| `!kick` | Expulsa um usuário | `!kick @usuário comportamento ruim` |
| `!warn` | Avisa um usuário | `!warn @usuário linguagem inapropriada` |
| `!warnings` | Mostra avisos | `!warnings @usuário` |
| `!clearwarns` | Limpa avisos | `!clearwarns @usuário` |
| `!mute` | Silencia um usuário | `!mute @usuário 30m spam` |
| `!unmute` | Remove silenciamento | `!unmute @usuário` |

## 📊 Níveis (5 comandos)

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `!rank` | Mostra seu nível | `!rank` ou `!rank @usuário` |
| `!setlevel` | Define nível (Admin) | `!setlevel @usuário 10` |
| `!addxp` | Adiciona XP (Admin) | `!addxp @usuário 500` |
| `!removexp` | Remove XP (Admin) | `!removexp @usuário 200` |
| `!resetlevels` | Reseta níveis (Admin) | `!resetlevels @usuário` ou `!resetlevels all` |

## ⚙️ Configuração (5 comandos)

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `!setlog` | Configura logs | `!setlog general #logs` |
| `!setwelcome` | Configura boas-vindas | `!setwelcome #bem-vindo` |
| `!setlevelroles` | Cargos por nível | `!setlevelroles add 10 @Veterano` |
| `!setupcargos` | 🆕 Setup automático de cargos | `!setupcargos` |
| `!settings` | Mostra configurações | `!settings` |

## 👑 Owner (7 comandos)

| Comando | Descrição | Uso |
|---------|-----------|-----|
| `!eval` | Executa código | `!eval client.guilds.cache.size` |
| `!reload` | Recarrega comando | `!reload ping` |
| `!stats` | Estatísticas do bot | `!stats` |
| `!shutdown` | Desliga o bot | `!shutdown` |
| `!broadcast` | Mensagem global | `!broadcast Manutenção em 1 hora!` |
| `!servers` | Lista servidores | `!servers` |
| `!voice` | Controla voz | `!voice status` ou `!voice reconnect` |

---

## 📝 Exemplos de Uso

### Moderação Básica
```
!warn @MrUnlocked spam de mensagens
!mute @MrUnlocked 30m comportamento inadequado
!ban @MrUnlocked violou regras repetidas vezes
!warnings @usuário
!clearwarns @usuário
```

### Administração
```
!purge 100
!lock #off-topic canal temporariamente fechado
!unlock #off-topic
!slowmode 5
!panel #admin
!dashboard #status
!role @usuário @Membro
!nickname @usuário NovoNick
```

### Níveis (Admin)
```
!rank
!rank @usuário
!setlevel @usuário 25
!addxp @usuário 1000
!removexp @usuário 500
!resetlevels @usuário
```

### Configuração
```
!setlog general #logs-gerais
!setlog moderation #logs-mod
!setwelcome #bem-vindo
!setlevelroles add 10 @Bronze
!setlevelroles add 25 @Prata
!settings
```

---

## ⚡ Atalhos e Dicas

- **Mencionar usuários**: Use `@usuário` ou cole o ID direto
  - `!ban @MrUnlocked motivo`
  - `!ban 1382576164752724069 motivo`

- **Canais e Cargos**: Mencione ou use ID
  - `!lock #geral`
  - `!role @usuário @Moderador`

- **Tempo**: Aceita formatos variados
  - `30s` = 30 segundos
  - `5m` = 5 minutos
  - `2h` = 2 horas
  - `1d` = 1 dia

- **Usar "all"**: Alguns comandos aceitam `all`
  - `!resetlevels all` - reseta todos os níveis do servidor

---

## 🎯 Comandos Mais Usados

1. `!panel` - Painel admin interativo
2. `!dashboard` - Dashboard de estatísticas
3. `!purge 50` - Limpar 50 mensagens
4. `!rank` - Ver seu nível
5. `!warn @user motivo` - Avisar usuário
6. `!mute @user 30m motivo` - Mutar por 30min
7. `!setlog general #logs` - Configurar logs
8. `!settings` - Ver configurações

---

## 📊 Sistema de XP Automático

- 🎯 Ganhe **15-25 XP** por mensagem
- ⏱️ Cooldown de **60 segundos**
- 🎉 Level up automático com notificação
- 🏆 Recompensas de cargo por nível (configurável com !setlevelroles)

### Fórmula:
- Nível 1 → 2: 100 XP
- Nível 2 → 3: 200 XP
- Nível 3 → 4: 300 XP
- etc...

---

## 📋 Logs do Sistema

Configure canais de log com `!setlog`:

- **general** - Logs gerais (mensagens deletadas, canais/cargos criados/deletados)
- **moderation** - Logs de moderação (bans, kicks, warns, mutes)
- **members** - Logs de membros (entradas e saídas)

---

**Total: 32 Comandos | Prefixo: !**

---

## 🎁 Comando Especial: !setupcargos

**Configura automaticamente os 5 cargos por nível do servidor!**

Uso:
```bash
!setupcargos
```

**Cargos configurados automaticamente:**
- **Nível 1** → 👥 Membro
- **Nível 5** → 🎫 Suporte
- **Nível 10** → 🛡️ Moderador
- **Nível 25** → ⚡ Admin
- **Nível 50** → 👑 Owner

Basta usar o comando **uma vez** e todos os cargos serão configurados no sistema de níveis! Os membros receberão os cargos automaticamente ao atingir cada nível. ✨

---

Desenvolvido com ❤️ por MrUnlocked
