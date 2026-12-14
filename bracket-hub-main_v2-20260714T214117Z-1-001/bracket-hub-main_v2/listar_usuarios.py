import sqlite3
import sys
from pathlib import Path


DATABASE_PATH = Path(__file__).resolve().parent / "database" / "usuarios.sqlite3"


def listar_usuarios() -> int:
    if not DATABASE_PATH.is_file():
        print(f"Banco de dados não encontrado: {DATABASE_PATH}", file=sys.stderr)
        print("Inicie a aplicação uma vez para criar o banco.", file=sys.stderr)
        return 1

    try:
        with sqlite3.connect(DATABASE_PATH) as connection:
            registros = connection.execute("""
                SELECT nome, nick, email, role, discord
                FROM usuarios
                ORDER BY nome COLLATE NOCASE
            """).fetchall()
    except sqlite3.Error as erro:
        print(f"Não foi possível consultar os usuários: {erro}", file=sys.stderr)
        return 1

    if not registros:
        print("Nenhum usuário cadastrado.")
        return 0

    cabecalhos = ("Nome", "Nickname", "E-mail", "Tipo", "Discord")
    larguras = [
        max(len(cabecalho), *(len(str(registro[i] or "")) for registro in registros))
        for i, cabecalho in enumerate(cabecalhos)
    ]

    def formatar_linha(valores: tuple[str, ...]) -> str:
        return " | ".join(
            str(valor or "").ljust(larguras[i])
            for i, valor in enumerate(valores)
        )

    print(formatar_linha(cabecalhos))
    print("-+-".join("-" * largura for largura in larguras))
    for registro in registros:
        print(formatar_linha(registro))
    print(f"\nTotal: {len(registros)} usuário(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(listar_usuarios())
