function criarNoPartida(matchId, partida) {
    const node = document.createElement('div');
    node.className = `bracket-match-node${partida.status === 'completed' ? ' completed' : ''}`;
    if (torneioAtivo.podeGerenciar) {
        node.addEventListener('click', () => abrirModalPlacar(matchId));
    } else {
        node.style.cursor = 'default';
    }

    const slots = document.createElement('div');
    slots.className = 'flex-grow-1';
    [partida.p1, partida.p2].forEach((nome, index) => {
        const linha = document.createElement('div');
        linha.className = 'text-white small d-flex justify-content-between align-items-center';
        const jogador = document.createElement('span');
        jogador.className = `slot-player${nome ? '' : ' text-muted'}`;
        jogador.textContent = nome || 'Aguardando jogador';
        const placar = document.createElement('strong');
        placar.textContent = String(index === 0 ? partida.s1 || 0 : partida.s2 || 0);
        linha.append(jogador, placar);
        slots.appendChild(linha);
    });

    const controls = document.createElement('div');
    controls.className = 'match-live-controls';

    const chatButton = document.createElement('button');
    chatButton.type = 'button';
    chatButton.className = 'live-square-btn';
    chatButton.textContent = 'CHAT';
    chatButton.title = torneioAtivo.podeConversar
        ? 'Abrir chat desta partida'
        : 'Entre como jogador inscrito para acessar o chat';
    chatButton.disabled = !torneioAtivo.podeConversar;
    chatButton.addEventListener('click', event => {
        event.stopPropagation();
        abrirChatMatch(matchId);
    });

    const moderatorButton = document.createElement('button');
    moderatorButton.type = 'button';
    moderatorButton.className = 'live-square-btn';
    moderatorButton.textContent = 'MOD';
    moderatorButton.title = torneioAtivo.podeConversar
        ? 'Chamar o organizador para mediar esta partida'
        : 'Entre como jogador inscrito para chamar a moderação';
    moderatorButton.disabled = !torneioAtivo.podeConversar;
    moderatorButton.addEventListener('click', event => {
        event.stopPropagation();
        chamarModeracao(matchId);
    });

    controls.append(chatButton, moderatorButton);
    if (torneioAtivo.podeGerenciar) {
        const liveButton = document.createElement('button');
        liveButton.type = 'button';
        liveButton.className = 'live-square-btn';
        liveButton.textContent = 'LIVE';
        liveButton.title = 'Opções da partida';
        liveButton.addEventListener('click', event => {
            event.stopPropagation();
            alternarMenuLive(matchId);
        });

        const menu = document.createElement('div');
        menu.className = 'live-menu d-none';
        menu.id = `menu-live-${matchId}`;
        [
            ['Marcar em live', () => marcarPartidaLive(matchId)],
            ['Chamar moderacao', () => chamarModeracao(matchId)],
            ['Adicionar jogadores à live', () => adicionarJogadorLive(matchId)],
        ].forEach(([label, action]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', event => {
                event.stopPropagation();
                action();
            });
            menu.appendChild(button);
        });
        controls.append(liveButton, menu);
    }
    const row = document.createElement('div');
    row.className = 'd-flex justify-content-between align-items-start gap-2';
    row.append(slots, controls);
    node.appendChild(row);
    return node;
}

function atualizarInterfaceBracket() {
    const totalJogadores = torneioAtivo.jogadores.length;
    const chaveValida = torneioAtivo.chaveGerada &&
        totalJogadores >= 2 &&
        (totalJogadores & (totalJogadores - 1)) === 0;
    const totalFases = chaveValida ? Math.log2(totalJogadores) : 0;
    const status = document.getElementById('bracketStatus');
    const painelModerador = document.querySelector('.moderator-panel');
    if (painelModerador) painelModerador.classList.toggle('d-none', !torneioAtivo.podeGerenciar);
    if (status) {
        status.textContent = torneioAtivo.previaBracket
            ? 'Prévia baseada nos inscritos; aguardando a bracket oficial do organizador.'
            : chaveValida
                ? 'Bracket oficial do torneio.'
                : torneioAtivo.podeGerenciar
                    ? 'Gere a bracket para exibir os jogadores nas partidas.'
                    : 'A bracket ainda não foi gerada pelo organizador.';
    }

    for (let fase = 1; fase <= 4; fase++) {
        const coluna = document.getElementById(`phase-${fase}-col`);
        const titulo = coluna?.querySelector('.bracket-round-title');
        const container = document.getElementById(`phase-${fase}-matches`);
        if (!coluna || !titulo || !container) continue;

        container.replaceChildren();
        coluna.classList.toggle('d-none', fase > totalFases);
        if (fase > totalFases) continue;

        const jogadoresNestaRodada = totalJogadores / (2 ** (fase - 1));
        titulo.textContent = fase === totalFases ? 'Final' : `Top ${jogadoresNestaRodada}`;
        const partidasNaFase = jogadoresNestaRodada / 2;
        const primeiraPartida = totalJogadores - jogadoresNestaRodada + 1;
        for (let i = 0; i < partidasNaFase; i++) {
            const id = `w-match-${primeiraPartida + i}`;
            const partida = torneioAtivo.partidas[id];
            if (partida) container.appendChild(criarNoPartida(id, partida));
        }
    }

    const resetCol = document.getElementById('grandFinalResetCol');
    const resetPartida = torneioAtivo.partidas['f-match-2'];
    const resetNode = document.getElementById('f-match-2');
    const resetLiveButton = resetNode?.querySelector('[data-live-toggle]');
    const resetMenu = document.getElementById('menu-live-f-match-2');
    if (resetNode) {
        resetNode.onclick = torneioAtivo.podeGerenciar
            ? () => abrirModalPlacar('f-match-2')
            : null;
        resetNode.style.cursor = torneioAtivo.podeGerenciar ? 'pointer' : 'default';
    }
    if (resetLiveButton) resetLiveButton.classList.toggle('d-none', !torneioAtivo.podeGerenciar);
    if (resetMenu && !torneioAtivo.podeGerenciar) resetMenu.classList.add('d-none');
    if (resetCol && resetPartida) {
        resetCol.classList.toggle('d-none', !resetPartida.p1 || !resetPartida.p2);
        ['p1', 'p2'].forEach((slot, index) => {
            const nome = document.getElementById(`f-m2-${slot}`);
            const placar = document.getElementById(`f-m2-s${index + 1}`);
            if (nome) nome.textContent = resetPartida[slot] || 'Aguardando';
            if (placar) placar.textContent = String(resetPartida[`s${index + 1}`] || 0);
        });
    }

    if (!chaveValida) {
        const primeiroContainer = document.getElementById('phase-1-matches');
        const primeiraColuna = document.getElementById('phase-1-col');
        if (primeiroContainer && primeiraColuna) {
            primeiraColuna.classList.remove('d-none');
            primeiroContainer.replaceChildren();
            if (torneioAtivo.podeGerenciar) {
                const aviso = document.createElement('div');
                aviso.className = 'text-muted small text-center py-3';
                aviso.textContent = 'Gere a bracket para exibir os jogadores nas partidas.';
                primeiroContainer.appendChild(aviso);
            }
        }
    }
}

function montarPreviewBracket(jogadores) {
    const total = jogadores.length;
    if (total < 2 || total > 16 || (total & (total - 1)) !== 0) return false;

    const partidas = {};
    for (let i = 1; i < total; i++) {
        partidas[`w-match-${i}`] = { p1: '', p2: '', s1: 0, s2: 0, status: 'pending' };
    }
    partidas['f-match-2'] = { p1: '', p2: '', s1: 0, s2: 0, status: 'pending' };
    for (let i = 0; i < total / 2; i++) {
        partidas[`w-match-${i + 1}`].p1 = jogadores[i * 2];
        partidas[`w-match-${i + 1}`].p2 = jogadores[i * 2 + 1];
    }

    torneioAtivo.partidas = partidas;
    torneioAtivo.chaveGerada = true;
    atualizarInterfaceBracket();
    return true;
}

window.atualizarInterfaceBracket = atualizarInterfaceBracket;
window.montarPreviewBracket = montarPreviewBracket;
