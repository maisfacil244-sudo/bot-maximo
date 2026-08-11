# 🎤 Sistema de Conexão de Voz

## Status Atual
O bot tem um sistema de reconexão automática que:
- Tenta reconectar automaticamente quando desconecta
- Verifica a saúde da conexão a cada 2 minutos
- Faz até 5 tentativas de reconexão com delays progressivos (5s, 10s, 15s, 20s, 25s)

## Comandos Disponíveis (Apenas Owner)

### `/voice status`
Mostra o status atual da conexão de voz:
- 🟢 Conectado - Bot está no canal
- 🔴 Desconectado - Bot não está conectado

### `/voice reconnect`
Força uma reconexão manual ao canal de voz. Use este comando quando:
- O bot desconectou e não reconectou automaticamente
- Você mudou o canal de voz no .env
- A conexão está instável

### `/voice disconnect`
Desconecta o bot do canal de voz manualmente.

## Configuração

No arquivo `.env`, configure:
```
AUTO_JOIN_VOICE_CHANNEL=1522518246694191284
```

## Logs no Railway

Para ver os logs de conexão no Railway:
1. Acesse o dashboard do Railway
2. Vá no seu projeto
3. Clique na aba "Deployments"
4. Clique em "View Logs"

Procure por mensagens como:
- ✅ Conectado ao canal de voz
- ⚠️ Desconectado do canal de voz
- 🔄 Tentando reconectar
- ❌ Erro na conexão

## Troubleshooting

### Bot desconectou e não reconecta
1. Use `/voice status` para verificar o estado
2. Use `/voice reconnect` para forçar reconexão
3. Verifique os logs no Railway

### Bot não conecta de jeito nenhum
1. Verifique se o ID do canal está correto no .env
2. Verifique se o bot tem permissões de "Conectar" e "Falar" no canal
3. Rode `npm install` localmente para garantir que as dependências estão instaladas
4. Faça redeploy no Railway

### Conexão fica caindo toda hora
Isso pode acontecer devido à:
- Instabilidade na rede do Railway
- Problemas no Discord
- Muitos restarts do container

O sistema de reconexão automática deve resolver isso sozinho em poucos minutos.

## Dependências Necessárias

O bot precisa dessas dependências para funcionar com voz:
- `@discordjs/voice` ✅ (instalado)
- `@discordjs/opus` ✅ (instalado)
- `libsodium-wrappers` ✅ (instalado)
- `ffmpeg` ✅ (configurado no nixpacks.toml)

## Como Atualizar no Railway

Depois de fazer mudanças no código:
1. Faça commit e push para o GitHub
2. O Railway vai fazer deploy automaticamente
3. Aguarde 1-2 minutos para o bot reiniciar
4. O bot vai tentar conectar automaticamente ao canal de voz

Se não conectar automaticamente, use `/voice reconnect`
