CREATE TABLE IF NOT EXISTS usuarios (
    email TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    nick TEXT NOT NULL,
    senha TEXT NOT NULL,
    discord TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'jogador'
        CHECK (role IN ('jogador', 'organizador')),
    foto_perfil TEXT
);

CREATE TABLE IF NOT EXISTS jogos (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL UNIQUE,
    categoria TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS torneios (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    jogo_id INTEGER NOT NULL,
    organizador_nome TEXT NOT NULL,
    organizador_email TEXT NOT NULL,
    limite_vagas INTEGER NOT NULL CHECK (limite_vagas > 0),
    plataforma TEXT NOT NULL,
    codigo_convite TEXT NOT NULL,
    inscricoes_abertas INTEGER NOT NULL DEFAULT 1
        CHECK (inscricoes_abertas IN (0, 1)),
    solicitar_discord INTEGER NOT NULL DEFAULT 0
        CHECK (solicitar_discord IN (0, 1)),
    solicitar_time INTEGER NOT NULL DEFAULT 0
        CHECK (solicitar_time IN (0, 1)),
    FOREIGN KEY (jogo_id) REFERENCES jogos(id)
);

CREATE TABLE IF NOT EXISTS inscricoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    torneio_id INTEGER NOT NULL,
    participante_id INTEGER NOT NULL,
    usuario_email TEXT,
    nome TEXT NOT NULL,
    email_contato TEXT NOT NULL,
    nick TEXT NOT NULL,
    discord TEXT NOT NULL DEFAULT '',
    time TEXT NOT NULL DEFAULT '',
    inscrito_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (torneio_id) REFERENCES torneios(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_email) REFERENCES usuarios(email) ON DELETE SET NULL,
    UNIQUE (torneio_id, participante_id),
    UNIQUE (torneio_id, nick COLLATE NOCASE)
);

CREATE INDEX IF NOT EXISTS idx_torneios_jogo_id ON torneios(jogo_id);
CREATE INDEX IF NOT EXISTS idx_inscricoes_torneio_id ON inscricoes(torneio_id);
CREATE INDEX IF NOT EXISTS idx_inscricoes_usuario_email ON inscricoes(usuario_email);

CREATE TABLE IF NOT EXISTS chat_mensagens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    torneio_id INTEGER NOT NULL,
    partida_id TEXT NOT NULL,
    usuario_email TEXT,
    autor TEXT NOT NULL,
    mensagem TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('player', 'moderator', 'moderator_request')),
    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_email) REFERENCES usuarios(email) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_torneio_partida
    ON chat_mensagens(torneio_id, partida_id, id);

CREATE TABLE IF NOT EXISTS brackets_torneios (
    torneio_id INTEGER PRIMARY KEY,
    partidas_json TEXT NOT NULL,
    atualizada_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
