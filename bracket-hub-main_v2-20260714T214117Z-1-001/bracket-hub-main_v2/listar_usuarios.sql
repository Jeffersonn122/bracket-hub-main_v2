SELECT
    nome,
    nick,
    email,
    role,
    discord
FROM usuarios
ORDER BY nome COLLATE NOCASE;
