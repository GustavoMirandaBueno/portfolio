(() => {
  'use strict';

  const ACCOUNTS_KEY = 'privatechat-demo:accounts:v2';
  const LEGACY_ACCOUNTS_KEY = 'privatechat-demo:accounts';
  const REMEMBER_KEY = 'privatechat-demo:remembered-user';
  const SESSION_KEY = 'privatechat-demo:session-user';
  const DATA_PREFIX = 'privatechat-demo:data:v2:';
  const REPO_URL = 'https://github.com/GustavoMirandaBueno/private-messages';
  const MAX_FILE_SIZE = 25 * 1024 * 1024;

  const GUSTAVO = Object.freeze({
    id: 'gustavo',
    username: 'gustavo',
    displayName: 'Gustavo',
    userCode: '4829173650',
    avatar: './assets/gustavo.jpg',
    bio: 'Desenvolvedor em formação e criador do Private Chat. Gosto de transformar ideias em sistemas úteis, organizados e fáceis de usar. Nesta demonstração, meu perfil também funciona como um assistente para apresentar os recursos do projeto.'
  });

  const WELCOME = `Olá, tudo bem? 👋 Eu sou o assistente demonstrativo do Gustavo. Aqui você pode testar mensagens, respostas, grupos, edição de perfil, imagens, vídeos, documentos e áudios. Tudo fica salvo somente neste navegador e nada é enviado pela internet. A versão completa usa Supabase para autenticação, banco de dados, arquivos e mensagens em tempo real. Código completo: ${REPO_URL}`;

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const now = () => new Date().toISOString();
  const normalizeUsername = value => value.trim().toLowerCase();
  const formatTime = iso => new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const formatSize = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;

  const loginScreen = $('#login-screen');
  const appScreen = $('#app-screen');
  const form = $('#login-form');
  const usernameInput = $('#username');
  const passwordInput = $('#password');
  const confirmInput = $('#confirm-password');
  const confirmField = $('#confirm-password-field');
  const rememberInput = $('#remember-me');
  const errorBox = $('#login-error');
  const loginButton = $('#show-login');
  const registerButton = $('#show-register');
  const submitLabel = $('#login-btn .btn-label');
  const authSubtitle = $('#auth-subtitle');
  const authHint = $('#auth-hint');
  const messageInput = $('#message-input');
  const messagesContainer = $('#messages-container');
  const chatList = $('#chat-list');
  const sidebar = $('.sidebar');
  const chatMain = $('.chat-main');
  const toast = $('#demo-toast');

  let mode = 'login';
  let currentUser = null;
  let data = null;
  let activeChatId = null;
  let replyTo = null;
  let pendingMedia = null;
  let pendingMediaUrl = null;
  let pendingProfileAvatar = null;
  let replying = false;
  let renderSequence = 0;
  let mediaRecorder = null;
  let mediaStream = null;
  let audioChunks = [];
  let recordedAudio = null;
  let audioTimer = null;
  let audioStartedAt = 0;
  const blobUrls = new Map();

  const readJSON = (storage, key, fallback) => {
    try { return JSON.parse(storage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };

  const writeJSON = (storage, key, value) => storage.setItem(key, JSON.stringify(value));
  const getAccounts = () => ({
    ...readJSON(localStorage, LEGACY_ACCOUNTS_KEY, {}),
    ...readJSON(localStorage, ACCOUNTS_KEY, {})
  });

  const hashPassword = async value => {
    if (globalThis.crypto?.subtle) {
      const bytes = new TextEncoder().encode(`privatechat-demo:${value}`);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    }
    let hash = 2166136261;
    for (const char of `privatechat-demo:${value}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return `local-${hash >>> 0}`;
  };

  const openBlobDatabase = () => new Promise((resolve, reject) => {
    const request = indexedDB.open('privatechat-demo-files', 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('files')) request.result.createObjectStore('files', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  const storeBlob = async (blob, name, type) => {
    const db = await openBlobDatabase();
    const id = uid();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readwrite');
      transaction.objectStore('files').put({ id, blob, name, type, createdAt: now() });
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    db.close();
    return id;
  };

  const getStoredBlob = async id => {
    const db = await openBlobDatabase();
    const record = await new Promise((resolve, reject) => {
      const request = db.transaction('files', 'readonly').objectStore('files').get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return record;
  };

  const deleteStoredBlob = async id => {
    if (!id) return;
    const url = blobUrls.get(id);
    if (url) URL.revokeObjectURL(url);
    blobUrls.delete(id);
    const db = await openBlobDatabase();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction('files', 'readwrite');
      transaction.objectStore('files').delete(id);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    db.close();
  };

  const getBlobUrl = async id => {
    if (blobUrls.has(id)) return blobUrls.get(id);
    const record = await getStoredBlob(id);
    if (!record) return '';
    const url = URL.createObjectURL(record.blob);
    blobUrls.set(id, url);
    return url;
  };

  const dataKey = username => `${DATA_PREFIX}${username}`;
  const randomCode = () => Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
  const randomInvite = () => `pc-${Math.random().toString(36).slice(2, 8)}-${Math.random().toString(36).slice(2, 6)}`;

  const defaultData = username => {
    const directId = 'direct-gustavo';
    return {
      version: 2,
      profile: {
        id: 'me',
        username,
        displayName: username.split(/[._-]/).filter(Boolean).map(part => part[0].toUpperCase() + part.slice(1)).join(' ') || username,
        userCode: randomCode(),
        bio: 'Visitante da demonstração local do Private Chat.',
        avatar: './icons/icon-192.svg'
      },
      chats: [{ id: directId, type: 'direct', title: GUSTAVO.displayName, members: ['me', 'gustavo'], createdAt: now() }],
      messages: {
        [directId]: [{ id: uid(), sender: 'gustavo', type: 'text', text: WELCOME, time: now(), replyToId: null }]
      }
    };
  };

  const loadData = username => {
    const saved = readJSON(localStorage, dataKey(username), null);
    const next = saved?.version === 2 ? saved : defaultData(username);
    if (!next.chats.some(chat => chat.id === 'direct-gustavo')) {
      next.chats.unshift({ id: 'direct-gustavo', type: 'direct', title: GUSTAVO.displayName, members: ['me', 'gustavo'], createdAt: now() });
    }
    if (!next.messages['direct-gustavo']?.length) {
      next.messages['direct-gustavo'] = [{ id: uid(), sender: 'gustavo', type: 'text', text: WELCOME, time: now(), replyToId: null }];
    }
    return next;
  };

  const saveData = () => currentUser && data && writeJSON(localStorage, dataKey(currentUser), data);
  const activeChat = () => data?.chats.find(chat => chat.id === activeChatId) || null;
  const chatMessages = chatId => data.messages[chatId] || (data.messages[chatId] = []);

  const showFeedback = (message, success = false) => {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
    errorBox.classList.toggle('is-success', success);
  };

  const clearFeedback = () => {
    errorBox.textContent = '';
    errorBox.classList.add('hidden');
    errorBox.classList.remove('is-success');
  };

  const showToast = message => {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 3000);
  };

  const switchMode = nextMode => {
    mode = nextMode;
    const registering = mode === 'register';
    loginButton.classList.toggle('is-active', !registering);
    registerButton.classList.toggle('is-active', registering);
    loginButton.setAttribute('aria-selected', String(!registering));
    registerButton.setAttribute('aria-selected', String(registering));
    confirmField.classList.toggle('hidden', !registering);
    confirmInput.required = registering;
    passwordInput.autocomplete = registering ? 'new-password' : 'current-password';
    submitLabel.textContent = registering ? 'Criar conta' : 'Entrar';
    authSubtitle.textContent = registering ? 'Crie uma conta local para testar todos os recursos.' : 'Entre para acessar a demonstração.';
    authHint.textContent = registering
      ? 'A conta existirá somente neste navegador e será removida se os dados do site forem apagados.'
      : 'Conta, perfil, grupos, mensagens e arquivos ficam somente neste navegador.';
    clearFeedback();
    confirmInput.value = '';
  };

  const appendLinkedText = (element, text = '') => {
    text.split(/(https?:\/\/[^\s]+)/g).forEach(part => {
      if (/^https?:\/\//.test(part)) {
        const link = document.createElement('a');
        link.href = part;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = part;
        element.appendChild(link);
      } else element.appendChild(document.createTextNode(part));
    });
  };

  const profileForSender = sender => sender === 'gustavo' ? GUSTAVO : data.profile;
  const chatAvatar = chat => chat.type === 'group' ? (chat.avatar || './icons/icon-192.svg') : GUSTAVO.avatar;
  const messagePreview = message => {
    if (!message) return 'Nenhuma mensagem';
    if (message.type === 'image') return `📷 ${message.caption || 'Imagem'}`;
    if (message.type === 'video') return `🎥 ${message.caption || 'Vídeo'}`;
    if (message.type === 'audio') return '🎤 Mensagem de áudio';
    if (message.type === 'file') return `📎 ${message.fileName || 'Documento'}`;
    if (message.type === 'system') return message.text;
    return message.text;
  };

  const renderMyProfileHeader = () => {
    $('#my-name').textContent = data.profile.displayName;
    $('#my-code').textContent = `Código: ${data.profile.userCode} · local`;
    $('#my-avatar').src = data.profile.avatar;
    $('#my-avatar').alt = `Avatar de ${data.profile.displayName}`;
  };

  const makeChatItem = chat => {
    const button = document.createElement('button');
    button.className = `chat-item${chat.id === activeChatId ? ' active' : ''}`;
    button.type = 'button';
    button.dataset.chatId = chat.id;

    const avatarWrap = document.createElement('span');
    avatarWrap.className = 'avatar-wrap';
    const avatar = document.createElement('img');
    avatar.src = chatAvatar(chat);
    avatar.alt = '';
    avatarWrap.appendChild(avatar);
    if (chat.type === 'direct') {
      const presence = document.createElement('span');
      presence.className = 'presence-dot online';
      avatarWrap.appendChild(presence);
    }

    const body = document.createElement('span');
    body.className = 'chat-item-body';
    const top = document.createElement('span');
    top.className = 'chat-item-top';
    const strong = document.createElement('strong');
    strong.textContent = chat.type === 'group' ? chat.name : GUSTAVO.displayName;
    const time = document.createElement('span');
    time.className = 'chat-time';
    const messages = chatMessages(chat.id);
    const last = messages.at(-1);
    if (last) time.textContent = formatTime(last.time);
    top.append(strong, time);
    const preview = document.createElement('p');
    preview.textContent = messagePreview(last);
    body.append(top, preview);
    button.append(avatarWrap, body);
    button.addEventListener('click', () => openChat(chat.id));
    return button;
  };

  const renderChatList = () => {
    chatList.replaceChildren(...data.chats.map(makeChatItem));
    const query = $('#chat-search').value.trim().toLowerCase();
    if (query) $$('.chat-item').forEach(item => { item.hidden = !item.textContent.toLowerCase().includes(query); });
  };

  const createReplyPreview = message => {
    if (!message.replyToId) return null;
    const original = chatMessages(activeChatId).find(item => item.id === message.replyToId);
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'reply-preview';
    const text = document.createElement('span');
    text.className = 'reply-preview-text';
    const author = document.createElement('strong');
    author.textContent = original ? profileForSender(original.sender).displayName : 'Mensagem';
    const body = document.createElement('span');
    body.textContent = original ? messagePreview(original) : 'Mensagem não encontrada';
    text.append(author, body);
    preview.appendChild(text);
    if (original) preview.addEventListener('click', () => {
      const target = messagesContainer.querySelector(`[data-message-id="${original.id}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target?.classList.add('message-highlight');
      setTimeout(() => target?.classList.remove('message-highlight'), 1300);
    });
    return preview;
  };

  const buildAttachment = async message => {
    const url = await getBlobUrl(message.blobId);
    if (!url) {
      const missing = document.createElement('p');
      missing.className = 'deleted-msg';
      missing.textContent = 'Arquivo não encontrado neste navegador.';
      return missing;
    }
    if (message.type === 'image') {
      const image = document.createElement('img');
      image.className = 'inline-media';
      image.src = url;
      image.alt = message.caption || message.fileName || 'Imagem enviada';
      image.addEventListener('click', () => openLightbox('image', url, message.fileName));
      return image;
    }
    if (message.type === 'video') {
      const video = document.createElement('video');
      video.className = 'inline-media';
      video.src = url;
      video.controls = true;
      video.preload = 'metadata';
      return video;
    }
    if (message.type === 'audio') {
      const audio = document.createElement('audio');
      audio.className = 'inline-audio';
      audio.src = url;
      audio.controls = true;
      audio.preload = 'metadata';
      return audio;
    }
    const link = document.createElement('a');
    link.className = 'file-chip';
    link.href = url;
    link.download = message.fileName || 'arquivo';
    link.textContent = `📎 ${message.fileName || 'Documento'} · ${formatSize(message.fileSize || 0)}`;
    return link;
  };

  const buildMessageRow = async message => {
    if (message.type === 'system') {
      const system = document.createElement('div');
      system.className = 'message-row system-msg';
      system.dataset.messageId = message.id;
      const label = document.createElement('span');
      label.textContent = message.text;
      system.appendChild(label);
      return system;
    }

    const mine = message.sender === 'me';
    const chat = activeChat();
    const row = document.createElement('div');
    row.className = `message-row ${mine ? 'mine' : 'theirs'}${chat?.type === 'group' ? ' in-group' : ''}`;
    row.dataset.messageId = message.id;

    if (!mine) {
      const avatar = document.createElement('img');
      avatar.className = 'msg-avatar';
      avatar.src = GUSTAVO.avatar;
      avatar.alt = '';
      avatar.addEventListener('click', () => openUserProfile(GUSTAVO));
      row.appendChild(avatar);
    }

    const column = document.createElement('div');
    column.className = 'msg-col';
    if (chat?.type === 'group' && !mine) {
      const name = document.createElement('span');
      name.className = 'msg-sender-name';
      name.textContent = GUSTAVO.displayName;
      column.appendChild(name);
    }

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    const reply = createReplyPreview(message);
    if (reply) bubble.appendChild(reply);
    if (message.blobId) bubble.appendChild(await buildAttachment(message));
    if (message.text || message.caption) {
      const content = document.createElement('p');
      content.className = message.blobId ? 'caption' : 'text-content';
      appendLinkedText(content, message.caption || message.text);
      bubble.appendChild(content);
    }
    const meta = document.createElement('span');
    meta.className = 'message-meta';
    const time = document.createElement('span');
    time.textContent = formatTime(message.time);
    const replyButton = document.createElement('button');
    replyButton.className = 'msg-action';
    replyButton.type = 'button';
    replyButton.title = 'Responder';
    replyButton.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">reply</span>';
    replyButton.addEventListener('click', () => setReply(message));
    meta.append(time, replyButton);
    if (mine) {
      const deleteButton = document.createElement('button');
      deleteButton.className = 'msg-action';
      deleteButton.type = 'button';
      deleteButton.title = 'Apagar neste navegador';
      deleteButton.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">delete</span>';
      deleteButton.addEventListener('click', () => deleteMessage(message));
      meta.appendChild(deleteButton);
    }
    bubble.appendChild(meta);
    column.appendChild(bubble);
    row.appendChild(column);
    return row;
  };

  const renderMessages = async () => {
    const sequence = ++renderSequence;
    const rows = await Promise.all(chatMessages(activeChatId).map(buildMessageRow));
    if (sequence !== renderSequence) return;
    messagesContainer.replaceChildren(...rows);
    requestAnimationFrame(() => { messagesContainer.scrollTop = messagesContainer.scrollHeight; });
    renderChatList();
  };

  const updateChatHeader = chat => {
    $('#chat-name').textContent = chat.type === 'group' ? chat.name : GUSTAVO.displayName;
    $('#chat-avatar').src = chatAvatar(chat);
    $('#chat-avatar').alt = chat.type === 'group' ? `Foto do grupo ${chat.name}` : `Foto de ${GUSTAVO.displayName}`;
    $('#chat-status').textContent = chat.type === 'group' ? `${chat.members.length} membros` : (replying ? 'digitando…' : 'online');
    $('#chat-status').className = 'status-online';
    $('#chat-group-bio').textContent = chat.bio || '';
    $('#chat-group-bio').classList.toggle('hidden', !chat.bio);
    $('#chat-info-btn').classList.toggle('hidden', chat.type !== 'group');
    $('#mobile-sheet-group-info').classList.toggle('hidden', chat.type !== 'group');
    $('#chat-peer-btn').classList.toggle('clickable-peer', chat.type === 'direct');
  };

  const openChat = async chatId => {
    const chat = data.chats.find(item => item.id === chatId);
    if (!chat) return;
    activeChatId = chatId;
    clearReply();
    $('#empty-chat').classList.add('hidden');
    $('#chat-panel').classList.remove('hidden');
    updateChatHeader(chat);
    renderChatList();
    if (matchMedia('(max-width: 900px)').matches) {
      sidebar.classList.add('hidden-mobile');
      chatMain.classList.remove('hidden-mobile');
      $('#back-to-chats').classList.remove('hidden');
    }
    await renderMessages();
  };

  const addMessage = (chatId, message) => {
    chatMessages(chatId).push({ id: uid(), time: now(), replyToId: null, ...message });
    saveData();
  };

  const assistantReplyFor = (message, chat) => {
    if (message.type === 'audio') return 'Áudio recebido na demonstração! A gravação foi armazenada no próprio navegador por meio do IndexedDB. Na versão oficial, o arquivo é enviado ao armazenamento do Supabase e pode ser ouvido pelos participantes da conversa.';
    if (message.type === 'image') return 'Imagem recebida! Você pode tocar nela para ampliar e baixar. Aqui ela permanece somente neste dispositivo; na versão oficial, o arquivo fica disponível em tempo real para os participantes autorizados.';
    if (message.type === 'video') return 'Vídeo recebido! O player e o histórico funcionam localmente nesta demonstração. A versão oficial envia a mídia para o armazenamento seguro configurado no projeto.';
    if (message.type === 'file') return 'Documento recebido! O botão permite abrir ou baixar o arquivo salvo neste navegador. Nenhum documento desta demonstração é enviado para o Gustavo ou para qualquer servidor.';
    if (chat.type === 'group') return `Sua mensagem ficou salva no grupo “${chat.name}” deste navegador. Você pode abrir as configurações do grupo para trocar nome, descrição e foto, copiar o convite e visualizar os membros. Nesta demonstração, apenas você e o perfil Gustavo ficam disponíveis.`;
    return `Mensagem recebida na demonstração! Ela está salva somente neste navegador. Explore também “Criar grupo”, “Meu perfil”, respostas, anexos e áudio. Para usar mensagens reais entre dispositivos, baixe a versão completa em ${REPO_URL}`;
  };

  const scheduleAssistantReply = (sentMessage, chatId) => {
    const chat = data.chats.find(item => item.id === chatId);
    if (!chat || (chat.type === 'group' && !chat.members.includes('gustavo'))) return;
    replying = true;
    if (activeChatId === chatId && chat?.type === 'direct') $('#chat-status').textContent = 'digitando…';
    setTimeout(async () => {
      const existingChat = data?.chats.find(item => item.id === chatId);
      if (!existingChat) return;
      addMessage(chatId, { sender: 'gustavo', type: 'text', text: assistantReplyFor(sentMessage, existingChat) });
      replying = false;
      if (activeChatId === chatId) {
        updateChatHeader(existingChat);
        await renderMessages();
      } else renderChatList();
    }, 850);
  };

  const sendTextMessage = () => {
    const text = messageInput.value.trim();
    if (!text || !activeChatId) return;
    const sent = { sender: 'me', type: 'text', text, replyToId: replyTo?.id || null };
    addMessage(activeChatId, sent);
    const chatId = activeChatId;
    messageInput.value = '';
    messageInput.style.height = '';
    clearReply();
    renderMessages();
    scheduleAssistantReply(sent, chatId);
  };

  const setReply = message => {
    replyTo = message;
    $('#reply-preview-author').textContent = profileForSender(message.sender).displayName;
    $('#reply-preview-text').textContent = messagePreview(message);
    $('#reply-bar').classList.remove('hidden');
    messageInput.focus();
  };

  const clearReply = () => {
    replyTo = null;
    $('#reply-bar').classList.add('hidden');
  };

  const deleteMessage = async message => {
    if (!confirm('Apagar esta mensagem somente deste navegador?')) return;
    data.messages[activeChatId] = chatMessages(activeChatId).filter(item => item.id !== message.id);
    if (message.blobId) await deleteStoredBlob(message.blobId);
    saveData();
    renderMessages();
  };

  const openModal = id => {
    const modal = $(`#${id}`);
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('modal-visible'));
  };

  const closeModals = () => {
    $$('.modal').forEach(modal => {
      modal.classList.remove('modal-visible');
      modal.classList.add('hidden');
    });
    document.body.classList.remove('modal-open');
  };

  const readImage = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const resizeImage = async file => {
    const source = await readImage(file);
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = source; });
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const sx = (image.naturalWidth - size) / 2;
    const sy = (image.naturalHeight - size) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    canvas.getContext('2d').drawImage(image, sx, sy, size, size, 0, 0, 640, 640);
    return canvas.toDataURL('image/jpeg', 0.86);
  };

  const openUserProfile = profile => {
    $('#user-profile-name').textContent = profile.displayName;
    $('#user-profile-username').textContent = `@${profile.username}`;
    $('#user-profile-code').textContent = `Código: ${profile.userCode}`;
    $('#user-profile-bio').textContent = profile.bio?.trim() || 'Nenhuma bio ainda.';
    $('#user-profile-avatar').src = profile.avatar;
    $('#user-profile-avatar').alt = `Foto de ${profile.displayName}`;
    openModal('user-profile-modal');
  };

  const openProfileEditor = () => {
    $('#profile-display-name').value = data.profile.displayName;
    $('#profile-bio').value = data.profile.bio || '';
    $('#profile-avatar-preview').src = data.profile.avatar;
    pendingProfileAvatar = null;
    $('#profile-avatar-input').value = '';
    openModal('profile-modal');
  };

  const saveProfile = () => {
    const displayName = $('#profile-display-name').value.trim();
    const bio = $('#profile-bio').value.trim();
    if (!displayName) return showToast('Informe um nome de exibição.');
    data.profile.displayName = displayName;
    data.profile.bio = bio || 'Nenhuma bio ainda.';
    if (pendingProfileAvatar) data.profile.avatar = pendingProfileAvatar;
    saveData();
    renderMyProfileHeader();
    closeModals();
    showToast('Perfil salvo neste navegador.');
  };

  const openLightbox = (type, url, name = 'arquivo') => {
    const content = $('#lightbox-content');
    content.replaceChildren();
    if (type === 'image') {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      img.className = 'lightbox-media';
      content.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = url;
      video.controls = true;
      video.autoplay = true;
      video.className = 'lightbox-media';
      content.appendChild(video);
    }
    $('#lightbox-download').href = url;
    $('#lightbox-download').download = name;
    $('#lightbox').classList.remove('hidden');
    requestAnimationFrame(() => $('#lightbox').classList.add('lightbox-visible'));
  };

  const closeLightbox = () => {
    $('#lightbox').classList.remove('lightbox-visible');
    $('#lightbox').classList.add('hidden');
    $('#lightbox-content').replaceChildren();
  };

  const detectType = mime => mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : mime.startsWith('audio/') ? 'audio' : 'file';

  const showMediaPreview = file => {
    if (file.size > MAX_FILE_SIZE) return showToast('Nesta demonstração, escolha um arquivo de até 25 MB.');
    pendingMedia = file;
    if (pendingMediaUrl) URL.revokeObjectURL(pendingMediaUrl);
    pendingMediaUrl = URL.createObjectURL(file);
    const preview = $('#media-preview-content');
    preview.replaceChildren();
    const type = detectType(file.type || 'application/octet-stream');
    if (type === 'image') {
      const img = document.createElement('img');
      img.src = pendingMediaUrl;
      img.className = 'media-preview-img';
      img.alt = 'Pré-visualização';
      preview.appendChild(img);
    } else if (type === 'video') {
      const video = document.createElement('video');
      video.src = pendingMediaUrl;
      video.controls = true;
      video.className = 'media-preview-video';
      preview.appendChild(video);
    } else {
      const label = document.createElement('p');
      label.className = 'file-preview-name';
      label.textContent = `📎 ${file.name} · ${formatSize(file.size)}`;
      preview.appendChild(label);
    }
    $('#media-caption-input').value = '';
    openModal('media-preview-modal');
  };

  const cancelMedia = () => {
    pendingMedia = null;
    if (pendingMediaUrl) URL.revokeObjectURL(pendingMediaUrl);
    pendingMediaUrl = null;
    closeModals();
  };

  const sendPendingMedia = async () => {
    if (!pendingMedia || !activeChatId) return;
    const file = pendingMedia;
    const type = detectType(file.type || 'application/octet-stream');
    const blobId = await storeBlob(file, file.name, file.type);
    const sent = {
      sender: 'me',
      type,
      blobId,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      caption: $('#media-caption-input').value.trim(),
      replyToId: replyTo?.id || null
    };
    addMessage(activeChatId, sent);
    const chatId = activeChatId;
    pendingMedia = null;
    if (pendingMediaUrl) URL.revokeObjectURL(pendingMediaUrl);
    pendingMediaUrl = null;
    clearReply();
    closeModals();
    await renderMessages();
    scheduleAssistantReply(sent, chatId);
  };

  const pickAudioMime = () => ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(type => MediaRecorder.isTypeSupported(type)) || '';

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) return showToast('A gravação de áudio não está disponível neste navegador.');
    if (mediaRecorder && mediaRecorder.state !== 'inactive') return stopRecording();
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      recordedAudio = null;
      const mime = pickAudioMime();
      mediaRecorder = mime ? new MediaRecorder(mediaStream, { mimeType: mime }) : new MediaRecorder(mediaStream);
      mediaRecorder.ondataavailable = event => { if (event.data.size) audioChunks.push(event.data); };
      mediaRecorder.start(250);
      audioStartedAt = Date.now();
      $('#audio-recorder').classList.remove('hidden');
      $('#audio-status').textContent = 'Gravando… toque no microfone para parar';
      $('#audio-chat-chip').textContent = activeChat()?.type === 'group' ? activeChat().name : 'Gustavo';
      clearInterval(audioTimer);
      audioTimer = setInterval(() => {
        const seconds = Math.floor((Date.now() - audioStartedAt) / 1000);
        $('#audio-status').textContent = `Gravando… ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        $$('#audio-bars .bar').forEach((bar, index) => { bar.style.height = `${8 + ((seconds * 7 + index * 11) % 30)}px`; });
      }, 250);
    } catch {
      showToast('Permita o uso do microfone para gravar áudio.');
    }
  };

  const stopRecording = () => new Promise(resolve => {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return resolve(recordedAudio);
    mediaRecorder.onstop = () => {
      recordedAudio = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
      mediaStream?.getTracks().forEach(track => track.stop());
      mediaStream = null;
      clearInterval(audioTimer);
      $('#audio-status').textContent = 'Áudio pronto para enviar';
      resolve(recordedAudio);
    };
    mediaRecorder.stop();
  });

  const cancelRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.onstop = null;
      mediaRecorder.stop();
    }
    mediaStream?.getTracks().forEach(track => track.stop());
    mediaStream = null;
    mediaRecorder = null;
    audioChunks = [];
    recordedAudio = null;
    clearInterval(audioTimer);
    $('#audio-recorder').classList.add('hidden');
    $$('#audio-bars .bar').forEach(bar => { bar.style.height = '8px'; });
  };

  const sendRecording = async () => {
    const blob = await stopRecording();
    if (!blob?.size) return showToast('Grave um áudio antes de enviar.');
    const extension = blob.type.includes('mp4') ? 'm4a' : 'webm';
    const fileName = `audio-${Date.now()}.${extension}`;
    const blobId = await storeBlob(blob, fileName, blob.type);
    const sent = { sender: 'me', type: 'audio', blobId, fileName, fileSize: blob.size, mimeType: blob.type, replyToId: replyTo?.id || null };
    addMessage(activeChatId, sent);
    const chatId = activeChatId;
    cancelRecording();
    clearReply();
    await renderMessages();
    scheduleAssistantReply(sent, chatId);
  };

  const togglePauseRecording = () => {
    if (!mediaRecorder) return;
    if (mediaRecorder.state === 'recording') {
      mediaRecorder.pause();
      $('#audio-pause-btn').textContent = 'Continuar';
      $('#audio-status').textContent = 'Pausado';
    } else if (mediaRecorder.state === 'paused') {
      mediaRecorder.resume();
      $('#audio-pause-btn').textContent = 'Pausar';
    }
  };

  const createGroup = () => {
    const name = $('#group-name').value.trim();
    if (!name) return showToast('Informe um nome para o grupo.');
    const includeGustavo = $('#group-add-gustavo').checked;
    const group = {
      id: `group-${uid()}`,
      type: 'group',
      name,
      title: name,
      bio: 'Grupo criado na demonstração local do Private Chat.',
      avatar: './icons/icon-192.svg',
      members: includeGustavo ? ['me', 'gustavo'] : ['me'],
      invite: randomInvite(),
      createdAt: now()
    };
    data.chats.push(group);
    data.messages[group.id] = [{ id: uid(), sender: 'system', type: 'system', text: `${data.profile.displayName} criou o grupo`, time: now() }];
    if (includeGustavo) data.messages[group.id].push({ id: uid(), sender: 'gustavo', type: 'text', text: `Olá! O grupo “${name}” foi criado somente neste navegador. Você é administrador e pode alterar foto, nome e descrição, responder mensagens, enviar arquivos e consultar os membros.`, time: now() });
    saveData();
    $('#group-name').value = '';
    closeModals();
    renderChatList();
    openChat(group.id);
    showToast('Grupo criado localmente.');
  };

  const memberRow = (profile, role, removable = false) => {
    const row = document.createElement('div');
    row.className = 'member-row';
    const info = document.createElement('button');
    info.type = 'button';
    info.className = 'member-info member-info-btn';
    const img = document.createElement('img');
    img.src = profile.avatar;
    img.alt = '';
    const details = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = profile.displayName;
    const badge = document.createElement('span');
    badge.className = `role-badge role-${role}`;
    badge.textContent = role === 'admin' ? 'Admin' : 'Membro';
    const meta = document.createElement('p');
    meta.textContent = `@${profile.username} · ${profile.userCode}`;
    details.append(strong, badge, meta);
    info.append(img, details);
    info.addEventListener('click', () => openUserProfile(profile));
    row.appendChild(info);
    if (removable) {
      const actions = document.createElement('div');
      actions.className = 'member-actions';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn-mini danger';
      remove.textContent = 'Remover';
      remove.addEventListener('click', () => {
        const chat = activeChat();
        chat.members = chat.members.filter(member => member !== 'gustavo');
        addMessage(chat.id, { sender: 'system', type: 'system', text: 'Gustavo foi removido do grupo' });
        saveData();
        renderGroupInfo();
        updateChatHeader(chat);
      });
      actions.appendChild(remove);
      row.appendChild(actions);
    }
    return row;
  };

  const renderGroupInfo = () => {
    const chat = activeChat();
    if (!chat || chat.type !== 'group') return;
    $('#group-info-title').textContent = chat.name;
    $('#group-name-input').value = chat.name;
    $('#group-bio-input').value = chat.bio || '';
    $('#group-avatar-preview').src = chat.avatar || './icons/icon-192.svg';
    $('#group-invite-display').textContent = chat.invite;
    $('#group-invite-error').textContent = '';
    $('#delete-group-btn').classList.remove('hidden');
    const members = $('#group-members-list');
    members.replaceChildren(memberRow(data.profile, 'admin'));
    if (chat.members.includes('gustavo')) members.appendChild(memberRow(GUSTAVO, 'member', true));
  };

  const openGroupInfo = () => {
    renderGroupInfo();
    $('#group-avatar-input').value = '';
    openModal('group-info-modal');
  };

  const saveGroupSettings = async () => {
    const chat = activeChat();
    if (!chat || chat.type !== 'group') return;
    const name = $('#group-name-input').value.trim();
    if (!name) return showToast('O grupo precisa ter um nome.');
    chat.name = name;
    chat.title = name;
    chat.bio = $('#group-bio-input').value.trim();
    const file = $('#group-avatar-input').files?.[0];
    if (file) chat.avatar = await resizeImage(file);
    addMessage(chat.id, { sender: 'system', type: 'system', text: `${data.profile.displayName} atualizou as informações do grupo` });
    saveData();
    updateChatHeader(chat);
    renderChatList();
    renderGroupInfo();
    renderMessages();
    showToast('Grupo atualizado neste navegador.');
  };

  const addGustavoToGroup = () => {
    const chat = activeChat();
    const code = $('#group-add-member-code').value.trim();
    if (code !== GUSTAVO.userCode) return showToast(`Nesta demonstração, use o código de Gustavo: ${GUSTAVO.userCode}`);
    if (chat.members.includes('gustavo')) return showToast('Gustavo já participa deste grupo.');
    chat.members.push('gustavo');
    addMessage(chat.id, { sender: 'system', type: 'system', text: 'Gustavo entrou no grupo' });
    addMessage(chat.id, { sender: 'gustavo', type: 'text', text: 'Olá! Estou disponível neste grupo como assistente demonstrativo do projeto.' });
    saveData();
    $('#group-add-member-code').value = '';
    renderGroupInfo();
    updateChatHeader(chat);
    renderMessages();
  };

  const removeActiveGroup = action => {
    const chat = activeChat();
    if (!chat || chat.type !== 'group') return;
    if (!confirm(action === 'delete' ? 'Apagar este grupo e seu histórico deste navegador?' : 'Sair deste grupo local?')) return;
    data.chats = data.chats.filter(item => item.id !== chat.id);
    delete data.messages[chat.id];
    saveData();
    closeModals();
    activeChatId = 'direct-gustavo';
    renderChatList();
    openChat(activeChatId);
  };

  const joinGroup = () => {
    const code = $('#join-group-code').value.trim();
    const group = data.chats.find(chat => chat.type === 'group' && chat.invite === code);
    if (!group) return showToast('Esse grupo não existe neste navegador. Convites reais exigem a versão com servidor.');
    closeModals();
    openChat(group.id);
    showToast('Este grupo já está salvo e foi aberto.');
  };

  const showApp = username => {
    currentUser = username;
    data = loadData(username);
    document.body.classList.toggle('is-mobile', matchMedia('(max-width: 900px)').matches);
    document.body.classList.toggle('is-desktop', !matchMedia('(max-width: 900px)').matches);
    loginScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    renderMyProfileHeader();
    renderChatList();
    openChat('direct-gustavo');
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    clearFeedback();
    const username = normalizeUsername(usernameInput.value);
    const password = passwordInput.value;
    const accounts = getAccounts();

    if (mode === 'register') {
      if (!/^[a-z0-9._-]{3,24}$/.test(username)) return showFeedback('Use de 3 a 24 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado.');
      if (password.length < 6) return showFeedback('A senha precisa ter pelo menos 6 caracteres.');
      if (password !== confirmInput.value) return showFeedback('As senhas não coincidem.');
      if (accounts[username]) return showFeedback('Esse usuário já existe neste navegador. Escolha outro nome ou faça login.');
      accounts[username] = { passwordHash: await hashPassword(password), createdAt: now() };
      writeJSON(localStorage, ACCOUNTS_KEY, accounts);
      writeJSON(localStorage, dataKey(username), defaultData(username));
      usernameInput.value = username;
      passwordInput.value = '';
      switchMode('login');
      showFeedback('Conta criada neste navegador. Agora digite sua senha para entrar.', true);
      passwordInput.focus();
      return;
    }

    const passwordHash = await hashPassword(password);
    if (!accounts[username] || accounts[username].passwordHash !== passwordHash) {
      showFeedback('Usuário ou senha incorretos. Se ainda não tem uma conta neste navegador, escolha “Criar conta”.');
      return;
    }
    sessionStorage.setItem(SESSION_KEY, username);
    if (rememberInput.checked) localStorage.setItem(REMEMBER_KEY, username);
    else localStorage.removeItem(REMEMBER_KEY);
    showApp(username);
  });

  loginButton.addEventListener('click', () => switchMode('login'));
  registerButton.addEventListener('click', () => switchMode('register'));
  $('#send-btn').addEventListener('click', sendTextMessage);
  messageInput.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendTextMessage();
    }
  });
  messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
  });
  $('#reply-cancel').addEventListener('click', clearReply);
  $('#reply-jump-btn').addEventListener('click', () => replyTo && messagesContainer.querySelector(`[data-message-id="${replyTo.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));

  $('#my-profile-btn').addEventListener('click', openProfileEditor);
  $('#mobile-sheet-profile').addEventListener('click', () => { $('#mobile-chat-sheet').classList.add('hidden'); openProfileEditor(); });
  $('#save-profile-btn').addEventListener('click', saveProfile);
  $('#view-my-profile-btn').addEventListener('click', () => {
    $('#profile-modal').classList.remove('modal-visible');
    $('#profile-modal').classList.add('hidden');
    openUserProfile(data.profile);
  });
  $('#profile-avatar-input').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      pendingProfileAvatar = await resizeImage(file);
      $('#profile-avatar-preview').src = pendingProfileAvatar;
    } catch { showToast('Não foi possível preparar essa imagem.'); }
  });
  $('#profile-avatar-preview-btn').addEventListener('click', () => openLightbox('image', $('#profile-avatar-preview').src, 'minha-foto.jpg'));
  $('#user-profile-avatar-btn').addEventListener('click', () => openLightbox('image', $('#user-profile-avatar').src, 'foto-de-perfil.jpg'));
  $('#chat-peer-btn').addEventListener('click', () => { if (activeChat()?.type === 'direct') openUserProfile(GUSTAVO); });

  $('#new-chat-btn').addEventListener('click', () => openModal('new-chat-modal'));
  $('#new-chat-submit').addEventListener('click', () => { closeModals(); openChat('direct-gustavo'); });
  $('#new-group-btn').addEventListener('click', () => openModal('new-group-modal'));
  $('#new-group-submit').addEventListener('click', createGroup);
  $('#join-group-btn').addEventListener('click', () => openModal('join-group-modal'));
  $('#join-group-submit').addEventListener('click', joinGroup);
  $('#chat-info-btn').addEventListener('click', openGroupInfo);
  $('#mobile-sheet-group-info').addEventListener('click', () => { $('#mobile-chat-sheet').classList.add('hidden'); openGroupInfo(); });
  $('#save-group-settings-btn').addEventListener('click', saveGroupSettings);
  $('#group-add-member-btn').addEventListener('click', addGustavoToGroup);
  $('#group-invite-copy-btn').addEventListener('click', async () => {
    const code = activeChat()?.invite;
    if (!code) return;
    try { await navigator.clipboard.writeText(code); showToast('Código copiado.'); }
    catch { showToast(`Código do grupo: ${code}`); }
  });
  $('#group-invite-reset-btn').addEventListener('click', () => {
    activeChat().invite = randomInvite();
    saveData();
    renderGroupInfo();
    showToast('Novo código criado localmente.');
  });
  $('#delete-group-btn').addEventListener('click', () => removeActiveGroup('delete'));
  $('#leave-group-btn').addEventListener('click', () => removeActiveGroup('leave'));

  $('#media-btn').addEventListener('click', () => $('#media-input').click());
  $('#media-input').addEventListener('change', event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) showMediaPreview(file);
  });
  $('#media-send-btn').addEventListener('click', () => sendPendingMedia().catch(() => showToast('Não foi possível salvar este arquivo no navegador.')));
  $('#media-cancel-btn').addEventListener('click', cancelMedia);
  $('#audio-btn').addEventListener('click', startRecording);
  $('#audio-send-btn').addEventListener('click', () => sendRecording().catch(() => showToast('Não foi possível salvar o áudio.')));
  $('#audio-cancel-btn').addEventListener('click', cancelRecording);
  $('#audio-pause-btn').addEventListener('click', togglePauseRecording);

  $('#lightbox-close').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', event => { if (event.target.id === 'lightbox') closeLightbox(); });
  $$('[data-close-modal]').forEach(button => button.addEventListener('click', closeModals));
  $$('.modal').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) closeModals(); }));
  $('#chat-search').addEventListener('input', renderChatList);

  $('#mobile-menu-btn').addEventListener('click', () => $('#mobile-chat-sheet').classList.toggle('hidden'));
  $('#mobile-sheet-close').addEventListener('click', () => $('#mobile-chat-sheet').classList.add('hidden'));
  $('#mobile-sheet-new-chat').addEventListener('click', () => { $('#mobile-chat-sheet').classList.add('hidden'); openModal('new-chat-modal'); });
  $('#mobile-sheet-new-group').addEventListener('click', () => { $('#mobile-chat-sheet').classList.add('hidden'); openModal('new-group-modal'); });
  $('#mobile-sheet-join-group').addEventListener('click', () => { $('#mobile-chat-sheet').classList.add('hidden'); openModal('join-group-modal'); });
  $('#back-to-chats').addEventListener('click', () => {
    sidebar.classList.remove('hidden-mobile');
    chatMain.classList.add('hidden-mobile');
  });

  $('#logout-btn').addEventListener('click', () => {
    cancelRecording();
    sessionStorage.removeItem(SESSION_KEY);
    currentUser = null;
    data = null;
    activeChatId = null;
    appScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    passwordInput.value = '';
    clearFeedback();
  });

  addEventListener('resize', () => {
    const mobile = matchMedia('(max-width: 900px)').matches;
    document.body.classList.toggle('is-mobile', mobile);
    document.body.classList.toggle('is-desktop', !mobile);
    if (mobile) {
      if (activeChatId) {
        sidebar.classList.add('hidden-mobile');
        chatMain.classList.remove('hidden-mobile');
        $('#back-to-chats').classList.remove('hidden');
      } else {
        sidebar.classList.remove('hidden-mobile');
        chatMain.classList.add('hidden-mobile');
      }
    } else {
      sidebar.classList.remove('hidden-mobile');
      chatMain.classList.remove('hidden-mobile');
      $('#back-to-chats').classList.add('hidden');
    }
  });

  const remembered = localStorage.getItem(REMEMBER_KEY);
  const session = sessionStorage.getItem(SESSION_KEY);
  const savedUser = session || remembered;
  const accounts = getAccounts();
  if (savedUser && accounts[savedUser]) showApp(savedUser);
  else if (remembered) usernameInput.value = remembered;
})();
