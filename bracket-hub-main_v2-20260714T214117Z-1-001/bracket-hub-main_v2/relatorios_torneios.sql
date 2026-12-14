
SELECT role, COUNT(*) AS total
FROM usuarios
GROUP BY role
ORDER BY role;

SELECT
    t.nome AS torneio,
    j.nome AS jogo,
    COUNT(i.id) AS total_inscritos,
    t.limite_vagas
FROM torneios AS t
JOIN jogos AS j ON j.id = t.jogo_id
LEFT JOIN inscricoes AS i ON i.torneio_id = t.id
GROUP BY t.id, t.nome, j.nome, t.limite_vagas
ORDER BY t.nome COLLATE NOCASE;

SELECT
    j.nome AS jogo,
    COUNT(i.id) AS total_inscricoes
FROM jogos AS j
LEFT JOIN torneios AS t ON t.jogo_id = j.id
LEFT JOIN inscricoes AS i ON i.torneio_id = t.id
GROUP BY j.id, j.nome
ORDER BY total_inscricoes DESC, j.nome COLLATE NOCASE;
