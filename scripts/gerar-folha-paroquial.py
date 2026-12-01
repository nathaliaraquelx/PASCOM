#!/usr/bin/env python3
"""
Gera js/folha-paroquial.js a partir de um único Google Doc (publicado na
Web) que contém a imagem (PNG/JPG) da Folha Paroquial da semana atual.

Ao contrário da Galeria/Notícias, não há histórico: há sempre UMA folha
atual, substituída quando o Google Doc é atualizado com uma imagem nova.

Uso: python3 gerar-folha-paroquial.py <URL_DO_GOOGLE_DOC>

Ver README.md, secção "Folha Paroquial (imagem semanal)", para como
publicar o Doc.
"""

import glob
import json
import os
import re
import sys
import urllib.request

from bs4 import BeautifulSoup

REPO_ROOT = sys.path[0] + "/.."
JS_PATH = f"{REPO_ROOT}/js/folha-paroquial.js"
IMG_DIR = f"{REPO_ROOT}/assets/img/folha-paroquial"

REQUEST_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; PASCOM-site-bot/1.0; +https://github.com/nathaliaraquelx/PASCOM)"
}

EXTENSAO_POR_TIPO = {
    "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp",
}


def buscar_url(url):
    req = urllib.request.Request(url, headers=REQUEST_HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def buscar_bytes(url):
    req = urllib.request.Request(url, headers=REQUEST_HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read(), resp.headers.get("Content-Type", "")


def normalizar_link_doc(url):
    """Aceita qualquer link de um Google Doc — de partilha normal
    (/edit, /view) ou já publicado na Web (/document/d/e/.../pub) — e
    devolve sempre um URL que podemos descarregar diretamente, sem
    sessão/login."""
    m = re.search(r"/document/d/e/[^/]+/pub", url)
    if m:
        return url
    m = re.search(r"/document/d/([a-zA-Z0-9_-]+)", url)
    if not m:
        raise ValueError("não parece um link do Google Docs")
    doc_id = m.group(1)
    return f"https://docs.google.com/document/d/{doc_id}/export?format=html"


def extrair_primeira_imagem_do_doc(html_bruto):
    """Devolve o 'src' da primeira imagem dentro do corpo real do Doc
    (ignora o aviso "Published using Google Docs" dos Docs publicados na
    Web, tal como o gerador da galeria/notícias/missas-semana)."""
    soup = BeautifulSoup(html_bruto, "html.parser")
    corpo = soup.find("div", id="contents") or soup.find("body") or soup
    img = corpo.find("img")
    return img.get("src", "") if img else ""


def gravar_imagem(origem):
    os.makedirs(IMG_DIR, exist_ok=True)
    conteudo, tipo = buscar_bytes(origem)
    ext = EXTENSAO_POR_TIPO.get(tipo.split(";")[0].strip().lower(), "png")

    # Limpa ficheiros antigos (p.ex. se a extensão mudou de uma semana
    # para a outra) antes de gravar a folha atual.
    for antigo in glob.glob(f"{IMG_DIR}/folha-atual.*"):
        os.remove(antigo)

    nome = f"folha-atual.{ext}"
    with open(f"{IMG_DIR}/{nome}", "wb") as f:
        f.write(conteudo)
    return f"assets/img/folha-paroquial/{nome}"


def main():
    if len(sys.argv) < 2:
        print("Uso: gerar-folha-paroquial.py <URL_DO_GOOGLE_DOC>", file=sys.stderr)
        sys.exit(1)

    doc_url = sys.argv[1]

    if not doc_url or "SEU_LINK_AQUI" in doc_url:
        print("O Google Doc da Folha Paroquial ainda não está configurado (ver README.md) — nada a fazer.", file=sys.stderr)
        sys.exit(0)

    try:
        html_doc = buscar_url(normalizar_link_doc(doc_url))
        origem = extrair_primeira_imagem_do_doc(html_doc)
    except Exception as e:
        print(f"Não foi possível ler o Google Doc: {e}", file=sys.stderr)
        sys.exit(1)

    if not origem:
        print("O Google Doc não tem nenhuma imagem — nada a gerar desta vez.", file=sys.stderr)
        sys.exit(0)

    try:
        caminho_imagem = gravar_imagem(origem)
    except Exception as e:
        print(f"Não foi possível gravar a imagem da Folha Paroquial: {e}", file=sys.stderr)
        sys.exit(1)

    from datetime import datetime, timezone
    atualizado = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    conteudo_js = (
        "/* =========================================================\n"
        "   PASCOM · Folha Paroquial — imagem da semana\n"
        "   -----------------------------------------------------------\n"
        "   GERADO AUTOMATICAMENTE por .github/workflows/folha-paroquial.yml\n"
        "   a partir do Google Doc (ver README.md, secção \"Folha Paroquial\n"
        "   (imagem semanal)\") — NÃO EDITE ESTE FICHEIRO À MÃO: as\n"
        "   alterações são substituídas no próximo sincronismo.\n"
        "   ========================================================= */\n\n"
        f"const PASCOM_FOLHA_PAROQUIAL = {json.dumps({'imagem': caminho_imagem, 'atualizado': atualizado}, ensure_ascii=False, indent=2)};\n"
    )
    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write(conteudo_js)

    print(f"Folha Paroquial atualizada: {caminho_imagem}")


if __name__ == "__main__":
    main()
