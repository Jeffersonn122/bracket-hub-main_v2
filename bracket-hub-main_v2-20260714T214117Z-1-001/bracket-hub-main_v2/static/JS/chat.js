let chatPollingTimer = null;
let moderatorPollingTimer = null;
let moderationThreads = [];
let chatPollingErrorNotified = false;

function urlChat(matchId) {
    return `/api/torneios/${torneioIndexAtivo}/chat/${encodeURIComponent(matchId)}`;
}

async function buscarMensagensPartida(matchId) {
    const response = await fetch(urlChat(matchId));
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível carregar o chat.');
    chatsPorPartida[matchId] = data.messages || [];
    moderadorAtivo = data.viewer_role === 'moderator';
    chatPollingErrorNotified = false;
    renderizarDrawerChat();
}

function abrirChatMatch(matchId) {
    if (!torneioAtivo.podeConversar || torneioIndexAtivo === null) {
        exibirNotificacao('O chat está disponível apenas para jogadores inscritos e para o organizador.', 'warning', 4000);
        return;
    }
    chatAtivoMatchId = matchId;
    renderizarDrawerChat();
    buscarMensagensPartida(matchId).catch(error => {
        exibirNotificacao(error.message, 'danger', 4000);
    });
    if (chatPollingTimer) clearInterval(chatPollingTimer);
    chatPollingTimer = setInterval(() => {
        if (chatAtivoMatchId === matchId) {
            buscarMensagensPartida(matchId).catch(error => {
                if (!chatPollingErrorNotified) {
                    exibirNotificacao(error.message, 'danger', 4000);
                    chatPollingErrorNotified = true;
                }
            });
        }
    }, 4000);
}

function fecharChatMatch() {
    chatAtivoMatchId = null;
    if (chatPollingTimer) {
        clearInterval(chatPollingTimer);
        chatPollingTimer = null;
    }
    renderizarDrawerChat();
}

function adicionarMensagemPartida(matchId, author, text, type = 'player') {
    if (!chatsPorPartida[matchId]) chatsPorPartida[matchId] = [];
    chatsPorPartida[matchId].push({ author, text, type });
    renderizarDrawerChat();
}

async function enviarMensagemPartida(matchId) {
    const input = document.getElementById('drawerChatInput');
    const message = input?.value.trim();
    if (!input || !message) return;
    if (message.length > 500) {
        exibirNotificacao('A mensagem deve ter no máximo 500 caracteres.', 'warning', 4000);
        return;
    }

    const button = document.getElementById('drawerChatSend');
    if (button) button.disabled = true;
    try {
        const response = await fetch(urlChat(matchId), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Não foi possível enviar a mensagem.');
        input.value = '';
        await buscarMensagensPartida(matchId);
    } catch (error) {
        exibirNotificacao(error.message, 'danger', 4000);
    } finally {
        if (button) button.disabled = false;
        input?.focus();
    }
}

function renderizarDrawerChat() {
    const drawer = document.getElementById('drawerChat');
    const body = document.getElementById('drawerChatBody');
    const title = document.getElementById('drawerChatTitle');
    const input = document.getElementById('drawerChatInput');
    const callButton = document.getElementById('drawerCallModerator');
    if (!drawer || !body || !title || !input) return;

    if (!chatAtivoMatchId) {
        drawer.classList.add('d-none');
        return;
    }

    const partida = torneioAtivo.partidas[chatAtivoMatchId] || {};
    const nomes = [partida.p1, partida.p2].filter(Boolean);
    title.textContent = `${nomes.length ? nomes.join(' x ') : 'Partida'} - ${chatAtivoMatchId}`;
    drawer.classList.remove('d-none');

    const mensagens = (chatsPorPartida[chatAtivoMatchId] || []).slice(-100);
    body.replaceChildren();
    if (!mensagens.length) {
        const vazio = document.createElement('div');
        vazio.className = 'chat-drawer-message system';
        vazio.textContent = 'Nenhuma mensagem ainda para este confronto.';
        body.appendChild(vazio);
    } else {
        mensagens.forEach(mensagem => {
            const item = document.createElement('div');
            item.className = `chat-drawer-message ${mensagem.type || 'player'}`;
            const autor = document.createElement('strong');
            autor.textContent = mensagem.author;
            const texto = document.createElement('div');
            texto.textContent = mensagem.text;
            item.append(autor, texto);
            body.appendChild(item);
        });
    }
    body.scrollTop = body.scrollHeight;

    if (callButton) {
        callButton.classList.toggle('d-none', torneioAtivo.podeModerar);
        callButton.disabled = !torneioAtivo.podeConversar;
    }
}

async function carregarConversasModerador() {
    if (!torneioAtivo.podeModerar || torneioIndexAtivo === null) {
        renderizarPainelModerador();
        return;
    }
    const response = await fetch(`/api/torneios/${torneioIndexAtivo}/chat`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível carregar as conversas.');
    moderationThreads = data.threads || [];
    chatPollingErrorNotified = false;
    renderizarPainelModerador();
}

function inicializarChatsDaBracket() {
    renderizarDrawerChat();
    moderationThreads = [];
    if (moderatorPollingTimer) {
        clearInterval(moderatorPollingTimer);
        moderatorPollingTimer = null;
    }
    if (torneioAtivo.podeModerar) {
        carregarConversasModerador().catch(error => {
            exibirNotificacao(error.message, 'danger', 4000);
        });
        moderatorPollingTimer = setInterval(() => {
            carregarConversasModerador().catch(error => {
                if (!chatPollingErrorNotified) {
                    exibirNotificacao(error.message, 'danger', 4000);
                    chatPollingErrorNotified = true;
                }
            });
        }, 5000);
    } else {
        renderizarPainelModerador();
    }
}

function renderizarPainelModerador() {
    const painel = document.getElementById('painelModeradorConteudo');
    if (!painel) return;
    painel.replaceChildren();

    if (!torneioAtivo.podeModerar) {
        painel.textContent = 'As solicitações de moderação ficam visíveis para o organizador deste torneio.';
        return;
    }
    if (!moderationThreads.length) {
        painel.textContent = 'Nenhuma conversa ou solicitação de moderação.';
        return;
    }

    moderationThreads.slice(0, 8).forEach(thread => {
        const card = document.createElement('div');
        card.className = 'moderator-thread';
        const row = document.createElement('div');
        row.className = 'd-flex justify-content-between align-items-center';
        const match = document.createElement('strong');
        match.textContent = thread.match_id;
        const status = document.createElement('span');
        status.className = 'chat-pill';
        status.textContent = thread.pending ? 'Moderação solicitada' : 'Chat ativo';
        row.append(match, status);
        const latest = document.createElement('div');
        latest.className = 'small mt-1';
        latest.textContent = `${thread.last_message.author}: ${thread.last_message.text}`;
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'btn btn-sm btn-outline-light mt-2';
        open.textContent = 'Abrir conversa';
        open.addEventListener('click', () => abrirChatMatch(thread.match_id));
        card.append(row, latest, open);
        painel.appendChild(card);
    });
}

window.inicializarChatsDaBracket = inicializarChatsDaBracket;
window.abrirChatMatch = abrirChatMatch;
window.fecharChatMatch = fecharChatMatch;
window.adicionarMensagemPartida = adicionarMensagemPartida;
window.enviarMensagemPartida = enviarMensagemPartida;
window.renderizarDrawerChat = renderizarDrawerChat;
window.renderizarPainelModerador = renderizarPainelModerador;
