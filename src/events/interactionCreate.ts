import { Events, ChatInputCommandInteraction, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { ExtendedClient } from '../types';
import { Logger } from '../utils/logger';
import { EmbedFactory } from '../utils/embeds';

export default {
  name: Events.InteractionCreate,
  async execute(interaction: any, client: ExtendedClient) {
    // Handler para botões
    if (interaction.isButton()) {
      return handleButtonInteraction(interaction, client);
    }

    // Handler para modals
    if (interaction.isModalSubmit()) {
      return handleModalSubmit(interaction, client);
    }

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Comando não encontrado', 'Este comando não existe!')],
        ephemeral: true
      });
    }

    // Verificar se o comando é apenas para servidores
    if (command.guildOnly && !interaction.guild) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Erro', 'Este comando só pode ser usado em servidores!')],
        ephemeral: true
      });
    }

    // Verificar se é comando exclusivo do dono
    if (command.ownerOnly && interaction.user.id !== client.config.ownerId) {
      return interaction.reply({
        embeds: [EmbedFactory.error('Sem Permissão', 'Este comando é exclusivo do dono do bot!')],
        ephemeral: true
      });
    }

    // Verificar permissões do usuário
    if (command.permissions && interaction.guild) {
      const member = interaction.member;
      if (!member) return;

      const hasPermission = command.permissions.every(perm => 
        (member.permissions as Readonly<PermissionsBitField>).has(perm)
      );

      if (!hasPermission) {
        return interaction.reply({
          embeds: [EmbedFactory.error(
            'Sem Permissão', 
            'Você não tem permissão para executar este comando!'
          )],
          ephemeral: true
        });
      }
    }

    // Verificar permissões do bot
    if (command.botPermissions && interaction.guild) {
      const botMember = interaction.guild.members.cache.get(client.user!.id);
      if (!botMember) return;

      const hasPermission = command.botPermissions.every(perm => 
        botMember.permissions.has(perm)
      );

      if (!hasPermission) {
        return interaction.reply({
          embeds: [EmbedFactory.error(
            'Permissões Insuficientes', 
            'Eu não tenho permissão para executar este comando!'
          )],
          ephemeral: true
        });
      }
    }

    // Sistema de cooldown
    if (command.cooldown) {
      if (!client.cooldowns) {
        client.cooldowns = new Map();
      }

      const now = Date.now();
      const timestamps = client.cooldowns.get(command.name) || new Map();
      const cooldownAmount = command.cooldown * 1000;

      if (timestamps.has(interaction.user.id)) {
        const expirationTime = timestamps.get(interaction.user.id)! + cooldownAmount;

        if (now < expirationTime) {
          const timeLeft = (expirationTime - now) / 1000;
          return interaction.reply({
            embeds: [EmbedFactory.warning(
              'Cooldown Ativo', 
              `Aguarde ${timeLeft.toFixed(1)} segundos antes de usar este comando novamente.`
            )],
            ephemeral: true
          });
        }
      }

      timestamps.set(interaction.user.id, now);
      client.cooldowns.set(command.name, timestamps);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
    }

    // Executar comando
    try {
      Logger.command(interaction.user.tag, interaction.commandName);
      await command.execute(interaction, client);
    } catch (error) {
      Logger.error(`Erro ao executar comando ${interaction.commandName}:`, error as Error);
      
      const errorEmbed = EmbedFactory.error(
        'Erro na Execução',
        'Ocorreu um erro ao executar este comando!'
      );

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
      } else {
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
      }
    }
  }
};

// Handler para interações de botões
async function handleButtonInteraction(interaction: any, client: ExtendedClient) {
  // Verificar se a interação ainda é válida (não expirou)
  if (!interaction.isButton()) return;

  const customId = interaction.customId;

  try {
    // Botão Anunciar - NÃO fazer defer, modal precisa ser mostrado direto
    if (customId === 'panel_announce') {
      // Criar o modal de anúncio
      const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = await import('discord.js');
      
      const modal = new ModalBuilder()
        .setCustomId('anuncio_modal')
        .setTitle('📢 Criar Anúncio');

      const tituloInput = new TextInputBuilder()
        .setCustomId('anuncio_titulo')
        .setLabel('Título do Anúncio')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: Evento Especial!')
        .setRequired(true)
        .setMaxLength(100);

      const mensagemInput = new TextInputBuilder()
        .setCustomId('anuncio_mensagem')
        .setLabel('Mensagem do Anúncio')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Escreva aqui a mensagem do anúncio...')
        .setRequired(true)
        .setMaxLength(2000);

      const imagemInput = new TextInputBuilder()
        .setCustomId('anuncio_imagem')
        .setLabel('URL da Imagem (PNG/JPG/GIF)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: https://i.imgur.com/exemplo.png')
        .setRequired(false);

      const corInput = new TextInputBuilder()
        .setCustomId('anuncio_cor')
        .setLabel('Cor do Embed (Hex)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: #FFD700 (deixe vazio para dourado)')
        .setRequired(false)
        .setMaxLength(7);

      const row1 = new ActionRowBuilder<TextInputBuilder>().addComponents(tituloInput);
      const row2 = new ActionRowBuilder<TextInputBuilder>().addComponents(mensagemInput);
      const row3 = new ActionRowBuilder<TextInputBuilder>().addComponents(imagemInput);
      const row4 = new ActionRowBuilder<TextInputBuilder>().addComponents(corInput);

      modal.addComponents(row1, row2, row3, row4);

      // Mostrar modal (não precisa deferReply para modals)
      return await interaction.showModal(modal);
    }

    // Para outros botões, responder imediatamente para evitar timeout
    await interaction.deferReply({ ephemeral: true });

    // Botão de Comandos do Painel
    if (customId === 'panel_commands') {
      const commands = client.commands;
      
      // Organizar comandos por categoria
      const categories: { [key: string]: string[] } = {
        'admin': [],
        'moderation': [],
        'levels': [],
        'config': [],
        'owner': []
      };

      commands.forEach((cmd: any) => {
        const category = cmd.category || 'outros';
        if (categories[category]) {
          categories[category].push(`\`!${cmd.name}\``);
        }
      });

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('📖 Lista de Comandos')
        .setDescription('**Todos os comandos disponíveis do bot:**\n\n*Use `!` antes de cada comando*')
        .setThumbnail(client.user?.displayAvatarURL() || '')
        .setFooter({ text: `Total: ${commands.size} comandos` })
        .setTimestamp();

      // Adicionar campos por categoria
      if (categories.admin.length > 0) {
        embed.addFields({
          name: '🔨 Administração',
          value: categories.admin.join(', '),
          inline: false
        });
      }

      if (categories.moderation.length > 0) {
        embed.addFields({
          name: '👮 Moderação',
          value: categories.moderation.join(', '),
          inline: false
        });
      }

      if (categories.levels.length > 0) {
        embed.addFields({
          name: '📊 Níveis',
          value: categories.levels.join(', '),
          inline: false
        });
      }

      if (categories.config.length > 0) {
        embed.addFields({
          name: '⚙️ Configuração',
          value: categories.config.join(', '),
          inline: false
        });
      }

      if (categories.owner.length > 0) {
        embed.addFields({
          name: '👑 Owner (Apenas Dono)',
          value: categories.owner.join(', '),
          inline: false
        });
      }

      embed.addFields({
        name: '💡 Dica',
        value: 'Use `!panel` para acessar este painel novamente',
        inline: false
      });

      return await interaction.editReply({
        embeds: [embed]
      });
    }

    // Botão de Refresh
    if (customId === 'panel_refresh') {
      return await interaction.editReply({
        embeds: [EmbedFactory.success('Atualizado', 'Painel atualizado!')]
      });
    }

    // Botão Server Info
    if (customId === 'panel_server_info') {
      const guild = interaction.guild!;
      await guild.members.fetch();

      const textChannels = guild.channels.cache.filter((c: any) => c.type === 0).size;
      const voiceChannels = guild.channels.cache.filter((c: any) => c.type === 2).size;
      const bots = guild.members.cache.filter(m => m.user.bot).size;
      const humans = guild.memberCount - bots;

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle(`📊 ${guild.name}`)
        .setThumbnail(guild.iconURL() || '')
        .addFields(
          { name: '👥 Membros', value: `${guild.memberCount} (${humans} humanos, ${bots} bots)`, inline: true },
          { name: '💬 Canais', value: `${textChannels} texto, ${voiceChannels} voz`, inline: true },
          { name: '🎭 Cargos', value: guild.roles.cache.size.toString(), inline: true },
          { name: '📈 Boosts', value: `Nível ${guild.premiumTier} (${guild.premiumSubscriptionCount || 0} boosts)`, inline: true },
          { name: '😀 Emojis', value: guild.emojis.cache.size.toString(), inline: true }
        )
        .setTimestamp();

      return await interaction.editReply({ embeds: [embed] });
    }

    // Outros botões podem ser ignorados silenciosamente
    await interaction.editReply({
      embeds: [EmbedFactory.warning('Em Desenvolvimento', 'Este botão ainda não foi implementado!')]
    });

  } catch (error) {
    // Se a interação expirou, apenas log o erro sem crashar
    console.error('Erro ao processar botão:', error);
    
    // Tentar responder se ainda for possível
    try {
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: '❌ Esta interação expirou. Use `!panel` novamente.',
          ephemeral: true
        });
      }
    } catch (e) {
      // Interação definitivamente expirou, ignora
    }
  }
}

// Handler para modal submissions
async function handleModalSubmit(interaction: any, client: ExtendedClient) {
  if (interaction.customId === 'anuncio_modal') {
    try {
      // Pegar os valores
      const titulo = interaction.fields.getTextInputValue('anuncio_titulo');
      const mensagem = interaction.fields.getTextInputValue('anuncio_mensagem');
      const imagemUrl = interaction.fields.getTextInputValue('anuncio_imagem') || null;
      let cor = interaction.fields.getTextInputValue('anuncio_cor') || '#FFD700';

      // Validar cor hex
      if (!cor.startsWith('#')) {
        cor = '#' + cor;
      }
      if (!/^#[0-9A-F]{6}$/i.test(cor)) {
        cor = '#FFD700'; // Dourado padrão
      }

      // Validar URL da imagem
      let imagemValida = false;
      if (imagemUrl) {
        const urlPattern = /^https?:\/\/.+\.(png|jpg|jpeg|gif|webp)$/i;
        imagemValida = urlPattern.test(imagemUrl);
      }

      // Criar o embed
      const embed = new EmbedBuilder()
        .setTitle(titulo)
        .setDescription(mensagem)
        .setColor(cor as any)
        .setTimestamp()
        .setFooter({ 
          text: `Anunciado por ${interaction.user.tag}`, 
          iconURL: interaction.user.displayAvatarURL() 
        });

      // Adicionar imagem se fornecida e válida
      if (imagemUrl && imagemValida) {
        embed.setImage(imagemUrl);
      }

      // Buscar o canal de anúncios específico
      const anunciosChannelId = process.env.ANNOUNCE_CHANNEL || '1529782564804362281';
      const anunciosChannel = await client.channels.fetch(anunciosChannelId).catch(() => null);

      if (!anunciosChannel || !anunciosChannel.isTextBased()) {
        return interaction.reply({
          embeds: [EmbedFactory.error(
            'Erro',
            'Canal de anúncios não encontrado! Verifique se o bot tem acesso ao canal.'
          )],
          ephemeral: true
        });
      }

      // Enviar no canal de anúncios
      await anunciosChannel.send({ embeds: [embed] });

      // Confirmar
      await interaction.reply({
        embeds: [EmbedFactory.success(
          'Anúncio Criado! ✅',
          `Seu anúncio foi enviado com sucesso em <#${anunciosChannelId}>!`
        )],
        ephemeral: true
      });

    } catch (error) {
      console.error('Erro ao processar anúncio:', error);
      
      try {
        await interaction.reply({
          embeds: [EmbedFactory.error('Erro', 'Não foi possível criar o anúncio!')],
          ephemeral: true
        });
      } catch (e) {
        // Ignora se não conseguir responder
      }
    }
  }
}
