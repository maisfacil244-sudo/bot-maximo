# 🚂 Como Hospedar no Railway.app (GRÁTIS)

## 🎯 Por que Railway.app?

- ✅ **$5 de crédito grátis/mês** (suficiente para bot 24/7)
- ✅ **512 MB RAM** incluídos
- ✅ **Deploy automático** do GitHub
- ✅ **Muito fácil de usar**
- ✅ **Suporte a Node.js 18+**
- ✅ **Variáveis de ambiente simples**

---

## 📋 PASSO A PASSO COMPLETO

### 1️⃣ Preparar o Projeto

#### A) Criar Repositório no GitHub

1. Vá em [GitHub.com](https://github.com) e faça login
2. Clique em **"New Repository"**
3. Nome: `bot-maximo` (ou o que preferir)
4. Deixe **PRIVADO** (para proteger seu código)
5. Clique em **"Create repository"**

#### B) Subir Código para o GitHub

**No terminal (na pasta do bot):**

```bash
git init
git add .
git commit -m "Bot Máximo - Versão inicial"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/bot-maximo.git
git push -u origin main
```

⚠️ **IMPORTANTE:** Substitua `SEU_USUARIO` pelo seu usuário do GitHub!

---

### 2️⃣ Criar Conta no Railway

1. Vá em [Railway.app](https://railway.app)
2. Clique em **"Login"**
3. Escolha **"Login with GitHub"**
4. Autorize o Railway a acessar seu GitHub
5. ✅ Conta criada!

---

### 3️⃣ Fazer Deploy do Bot

1. No Railway, clique em **"New Project"**
2. Escolha **"Deploy from GitHub repo"**
3. Selecione o repositório **`bot-maximo`**
4. Aguarde o Railway detectar o projeto
5. ✅ Deploy iniciado!

---

### 4️⃣ Configurar Variáveis de Ambiente

1. No projeto Railway, clique na aba **"Variables"**
2. Adicione as seguintes variáveis:

```env
TOKEN=SEU_TOKEN_AQUI
CLIENT_ID=SEU_CLIENT_ID_AQUI
OWNER_ID=SEU_OWNER_ID_AQUI
MONGODB_URI=SUA_MONGODB_URI_AQUI
AUTO_JOIN_VOICE_CHANNEL=ID_DO_CANAL_DE_VOZ
PREFIX=!
```

3. Clique em **"Add"** para cada uma
4. ✅ Variáveis configuradas!

---

### 5️⃣ Verificar o Deploy

1. Vá na aba **"Deployments"**
2. Aguarde o status mudar para **"SUCCESS"** (verde)
3. Clique em **"View Logs"** para ver o bot inicializando
4. Você deve ver:

```
[SUCCESS] Bot online como MrUnlocked#2408!
[INFO] Conectado em 1 servidores
```

5. ✅ **Bot online 24/7!** 🎉

---

## 📊 Monitorar o Bot

### Ver Logs em Tempo Real

1. No projeto Railway, clique em **"Deployments"**
2. Clique no deploy ativo (verde)
3. Clique em **"View Logs"**
4. Você verá todos os comandos sendo executados em tempo real!

### Verificar Uso de Recursos

1. Na página do projeto, veja:
   - 💰 **Créditos restantes** (começam com $5)
   - 📈 **Uso de RAM/CPU**
   - ⏱️ **Tempo online**

---

## 🔄 Atualizar o Bot

Sempre que você fizer mudanças no código:

```bash
git add .
git commit -m "Descrição da mudança"
git push
```

✅ **O Railway fará deploy automático!** Não precisa fazer nada manualmente.

---

## ⚙️ Configurações Avançadas

### Adicionar Domínio Personalizado (Opcional)

1. No projeto, vá em **"Settings"**
2. Clique em **"Generate Domain"**
3. Copie o domínio gerado (ex: `bot-maximo.up.railway.app`)

⚠️ **Nota:** Bot Discord não precisa de domínio, mas é útil para webhooks/API.

### Ajustar Memória

Se o bot ficar sem memória:

1. Vá em **"Settings"**
2. Ajuste **"Memory Limit"** para `1024 MB` (se necessário)

---

## 💰 Créditos Grátis

O Railway dá **$5/mês grátis**, que é suficiente para:

- ✅ Bot rodando 24/7
- ✅ ~720 horas/mês
- ✅ 512 MB RAM

**Consumo estimado do bot:** ~$3-4/mês (sobra crédito!)

---

## 🐛 Solução de Problemas

### Bot não inicia

1. Verifique os logs: clique em **"View Logs"**
2. Procure por erros vermelhos
3. Verifique se todas as variáveis de ambiente estão corretas

### Bot desconecta

1. Verifique se não acabaram os créditos grátis
2. Vá em **"Usage"** para ver o consumo
3. Se necessário, adicione cartão de crédito (não será cobrado se ficar abaixo de $5)

### MongoDB não conecta

Verifique se a `MONGODB_URI` está correta:
- Deve começar com `mongodb+srv://`
- Deve ter usuário e senha corretos
- Deve ter o nome do banco no final

---

## 📱 App Mobile

Railway tem app para **iOS e Android**!

1. Baixe na App Store / Play Store
2. Faça login
3. Monitore o bot pelo celular! 📱

---

## 🎯 Resumo Rápido

```bash
# 1. Criar repo no GitHub (privado)
# 2. Subir código
git init
git add .
git commit -m "Initial commit"
git remote add origin SEU_REPO
git push -u origin main

# 3. Ir em railway.app
# 4. "New Project" → "Deploy from GitHub"
# 5. Adicionar variáveis de ambiente
# 6. Aguardar deploy
# 7. ✅ Bot online 24/7!
```

---

## ✨ Recursos Extras

### Restart Automático

O Railway já reinicia automaticamente se o bot cair!

### Backup de Código

Tudo está no GitHub, então você nunca perde o código!

### Múltiplos Ambientes

Pode criar branches diferentes:
- `main` = produção
- `dev` = testes

---

## 📞 Suporte

- **Railway Docs:** https://docs.railway.app
- **Discord Railway:** https://discord.gg/railway
- **GitHub Issues:** Seu repositório

---

## 🎉 Pronto!

Seu bot agora está:
- ✅ **Online 24/7**
- ✅ **Hospedado gratuitamente**
- ✅ **Deploy automático do GitHub**
- ✅ **Monitoramento em tempo real**
- ✅ **Logs acessíveis**

**Aproveite seu Bot Máximo! 🚀**

---

💡 **Dica Extra:** Convide amigos para o Railway usando seu link de referral e ganhe mais créditos grátis!
