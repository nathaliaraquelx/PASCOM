#!/usr/bin/env python3
"""
Gera js/instagram.js com as publicações mais recentes do Instagram da
paróquia, via Instagram Graph API (conta profissional ligada a uma
Página de Facebook).

Uso: INSTAGRAM_ACCESS_TOKEN=... INSTAGRAM_USER_ID=... python3 gerar-instagram.py
(lidos do ambiente, não como argumentos — para não ficarem visíveis
na lista de processos nem nos logs do Action.)

Ver README.md, secção "Instagram (grid de publicações)", para como
obter o token de acesso e o ID da conta profissional.
"""

import json
import os
import sys
import urllib.request

REPO_ROOT = sys.path[0] + "/.."
INSTAGRAM_JS_PATH = f"{REPO_ROOT}/js/instagram.js"
IMG_DIR = f"{REPO_ROOT}/assets/img/instagram"

GRAPH_API_VERSION = "v21.0"
MAX_POSTS = 6

REQUEST_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; PASCOM-site-bot/1.0; +https://github.com/nathaliaraquelx/PASCOM)"
}

EXTENSAO_POR_TIPO = {
    "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
}


def buscar_json(url, token=None):
    """O token vai sempre no cabeçalho Authorization, nunca na URL —
    assim não aparece em mensagens de erro nem em logs que mostrem o
    URL pedido."""
    headers = dict(REQUEST_HEADERS)
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def buscar_bytes(url):
    req = urllib.request.Request(url, headers=REQUEST_HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read(), resp.headers.get("Content-Type", "")


def gravar_imagem(origem, indice):
    os.makedirs(IMG_DIR, exist_ok=True)
    conteudo, tipo = buscar_bytes(origem)
    ext = EXTENSAO_POR_TIPO.get(tipo.split(";")[0].strip().lower(), "jpg")
    nome = f"post-{indice}.{ext}"
    with open(f"{IMG_DIR}/{nome}", "wb") as f:
        f.write(conteudo)
    return f"assets/img/instagram/{nome}"


def imagem_do_post(item):
    """Devolve o URL da imagem a mostrar no grid, conforme o tipo de
    publicação (uma só foto, vídeo — usa a miniatura — ou álbum/
    carrossel — usa a primeira foto)."""
    tipo = item.get("media_type")
    if tipo == "VIDEO":
        return item.get("thumbnail_url")
    if tipo == "CAROUSEL_ALBUM":
        filhos = (item.get("children") or {}).get("data") or []
        for filho in filhos:
            if filho.get("media_type") != "VIDEO":
                return filho.get("media_url")
        if filhos:
            return filhos[0].get("thumbnail_url") or filhos[0].get("media_url")
        return item.get("media_url")
    return item.get("media_url")


def main():
    access_token = os.environ.get("INSTAGRAM_ACCESS_TOKEN", "")
    ig_user_id = os.environ.get("INSTAGRAM_USER_ID", "")

    if not access_token or not ig_user_id or "SEU_" in access_token or "SEU_" in ig_user_id:
        print("O Instagram ainda não está configurado (ver README.md) — nada a fazer.", file=sys.stderr)
        sys.exit(0)

    campos = "id,caption,media_type,permalink,timestamp,media_url,thumbnail_url,children{media_url,media_type,thumbnail_url}"
    url = (
        f"https://graph.facebook.com/{GRAPH_API_VERSION}/{ig_user_id}/media"
        f"?fields={campos}&limit={MAX_POSTS}"
    )

    try:
        resposta = buscar_json(url, token=access_token)
    except Exception as e:
        print(f"Não foi possível obter as publicações do Instagram: {e}", file=sys.stderr)
        sys.exit(1)

    if "error" in resposta:
        print(f"A Instagram Graph API devolveu um erro: {resposta['error']}", file=sys.stderr)
        sys.exit(1)

    itens = resposta.get("data") or []
    posts = []
    for item in itens:
        origem_imagem = imagem_do_post(item)
        if not origem_imagem:
            continue
        try:
            imagem_local = gravar_imagem(origem_imagem, item["id"])
        except Exception as e:
            print(f"Aviso: falhou gravar a imagem da publicação {item.get('id')} ({e}) — a saltar.", file=sys.stderr)
            continue
        posts.append({
            "imagem": imagem_local,
            "legenda": (item.get("caption") or "").strip(),
            "permalink": item.get("permalink", ""),
            "carrossel": item.get("media_type") == "CAROUSEL_ALBUM",
            "video": item.get("media_type") == "VIDEO",
        })

    if not posts:
        print("Nenhuma publicação com imagem encontrada — nada a gerar desta vez.", file=sys.stderr)
        sys.exit(0)

    conteudo_js = (
        "/* =========================================================\n"
        "   PASCOM · Instagram — dados das publicações\n"
        "   -----------------------------------------------------------\n"
        "   GERADO AUTOMATICAMENTE por .github/workflows/instagram-feed.yml\n"
        "   a partir da Instagram Graph API (ver README.md, secção\n"
        "   \"Instagram (grid de publicações)\") — NÃO EDITE ESTE FICHEIRO\n"
        "   À MÃO: as alterações são substituídas no próximo sincronismo.\n"
        "   ========================================================= */\n\n"
        f"const PASCOM_INSTAGRAM = {json.dumps(posts, ensure_ascii=False, indent=2)};\n"
    )
    with open(INSTAGRAM_JS_PATH, "w", encoding="utf-8") as f:
        f.write(conteudo_js)

    print(f"Geradas {len(posts)} publicação(ões) do Instagram.")


if __name__ == "__main__":
    main()
