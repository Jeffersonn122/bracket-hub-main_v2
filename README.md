# Bracket Hub

Aplicação web de gerenciamento de torneios, feita em Python com Flask.

## Requisitos

- Python 3.9 ou superior
- `pip` (incluído nas instalações usuais do Python)

## Como executar no Windows

Abra o PowerShell na pasta do projeto e execute:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install Flask
python -m pip install --upgrade pip (em caso de ambientes virtuais)
python app.py
```

Se o PowerShell bloquear a ativação do ambiente virtual, abra o Prompt de Comando e use:

```bat
py -m venv .venv
.venv\Scripts\activate.bat
python -m pip install Flask
python app.py
```

Com o servidor em execução, acesse <http://127.0.0.1:5005> no navegador. Para encerrá-lo, pressione `Ctrl+C` no terminal.

O banco SQLite fica em `database/usuarios.sqlite3`. O esquema relacional está em `schema.sql`: ele define usuários, jogos, torneios, inscrições, mensagens persistentes do chat/moderação e brackets compartilhadas. Na primeira inicialização, contas, jogos e torneios existentes nos arquivos JSON são migrados para o SQLite. A bracket gerada pelo painel, seus placares e as conversas ficam salvos no banco; a loja continua usando a persistência atual do projeto. As senhas são armazenadas com hash.

Para listar os usuários sem instalar extensões, execute `python listar_usuarios.py` no terminal, a partir da pasta do projeto. Para consultas de exemplo sobre torneios e inscrições, use `relatorios_torneios.sql` em um visualizador SQLite; para listar usuários, use `listar_usuarios.sql`. Nenhuma dessas consultas exibe senhas. As fotos de perfil ficam em `static/uploads/avatars`.
