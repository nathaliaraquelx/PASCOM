#!/usr/bin/env python3
"""
Gera js/folha-paroquial.js e o arquivo folha-paroquial/index.html a partir
de uma Google Sheet "índice" (publicada como CSV) em que cada linha é a
Folha Paroquial de uma semana — um Google Doc com só a imagem dessa folha.

Ao contrário das Missas da Semana, aqui há histórico: todas as folhas já
publicadas ficam guardadas e acessíveis no arquivo (como as Notícias),
mesmo depois de surgir uma mais recente.

Uso: python3 gerar-folha-paroquial.py <URL_CSV_DA_SHEET>

Ver README.md, secção "Folha Paroquial (imagem semanal)", para o formato
esperado da Sheet e como publicar os Docs.
"""

import csv
import io
import json
import os
import re
import sys
import urllib.request
from datetime import datetime

from bs4 import BeautifulSoup

REPO_ROOT = sys.path[0] + "/.."
JS_PATH = f"{REPO_ROOT}/js/folha-paroquial.js"
IMG_DIR = f"{REPO_ROOT}/assets/img/folha-paroquial"
ARQUIVO_DIR = f"{REPO_ROOT}/folha-paroquial"
TEMPLATE_ARQUIVO_PATH = f"{REPO_ROOT}/scripts/templates/folha-paroquial-index.html"

NAO_PUBLICAR = {"nao", "não", "no", "false", "0"}

REQUEST_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; PASCOM-site-bot/1.0; +https://github.com/nathaliaraquelx/PASCOM)"
}

EXTENSAO_POR_TIPO = {
    "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp",
}

MESES_PT = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
]


def formatar_data_pt(data_iso):
    dt = datetime.strptime(data_iso, "%Y-%m-%d")
    return f"{dt.day} de {MESES_PT[dt.month - 1]} de {dt.year}"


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
    soup = BeautifulSoup(html_bruto, "html.parser")
    corpo = soup.find("div", id="contents") or soup.find("body") or soup
    img = corpo.find("img")
    return img.get("src", "") if img else ""


def gravar_imagem(origem, data):
    os.makedirs(IMG_DIR, exist_ok=True)
    conteudo, tipo = buscar_bytes(origem)
    ext = EXTENSAO_POR_TIPO.get(tipo.split(";")[0].strip().lower(), "png")
    nome = f"{data}-1.{ext}"
    with open(f"{IMG_DIR}/{nome}", "wb") as f:
        f.write(conteudo)
    return f"assets/img/folha-paroquial/{nome}"


def ler_sheet(csv_url):
    conteudo = buscar_url(csv_url)
    leitor = csv.DictReader(io.StringIO(conteudo))
    return [{(k or "").strip().lower(): (v or "").strip() for k, v in linha.items()} for linha in leitor]


def gerar_cartao_arquivo(item):
    data_formatada = formatar_data_pt(item["data"])
    return f'''      <a href="../{item["imagem"]}" target="_blank" rel="noopener" class="folha-card">
        <img src="../{item["imagem"]}" alt="Folha Paroquial de {data_formatada}" loading="lazy">
        <div class="folha-card-body">
          <span class="folha-card-date">{data_formatada}</span>
        </div>
      </a>'''


def main():
    if len(sys.argv) < 2:
        print("Uso: gerar-folha-paroquial.py <URL_CSV_DA_SHEET>", file=sys.stderr)
        sys.exit(1)

    csv_url = sys.argv[1]

    if not csv_url or "SEU_CSV_URL_AQUI" in csv_url:
        print("A Google Sheet da Folha Paroquial ainda não está configurada (ver README.md) — nada a fazer.", file=sys.stderr)
        sys.exit(0)

    try:
        linhas = ler_sheet(csv_url)
    except Exception as e:
        print(f"Não foi possível ler a Google Sheet: {e}", file=sys.stderr)
        sys.exit(1)

    itens = []
    for linha in linhas:
        data = linha.get("data", "")
        link_doc = linha.get("link_doc", "")
        publicar = linha.get("publicar", "").strip().lower()

        if not data or not link_doc:
            continue
        if publicar in NAO_PUBLICAR:
            continue
        try:
            datetime.strptime(data, "%Y-%m-%d")
        except ValueError:
            print(f"A ignorar linha: data '{data}' inválida (esperado AAAA-MM-DD).", file=sys.stderr)
            continue

        try:
            html_doc = buscar_url(normalizar_link_doc(link_doc))
            origem = extrair_primeira_imagem_do_doc(html_doc)
        except Exception as e:
            print(f"A ignorar folha de '{data}': não foi possível ler o Google Doc ({e}).", file=sys.stderr)
            continue

        if not origem:
            print(f"A ignorar folha de '{data}': o Google Doc não tem nenhuma imagem.", file=sys.stderr)
            continue

        try:
            caminho_imagem = gravar_imagem(origem, data)
        except Exception as e:
            print(f"A ignorar folha de '{data}': falhou gravar a imagem ({e}).", file=sys.stderr)
            continue

        itens.append({"data": data, "imagem": caminho_imagem})

    if not itens:
        print("Nenhuma folha válida encontrada na Sheet — nada a gerar desta vez.", file=sys.stderr)
        sys.exit(0)

    itens.sort(key=lambda i: i["data"], reverse=True)

    conteudo_js = (
        "/* =========================================================\n"
        "   PASCOM · Folha Paroquial — imagens por semana\n"
        "   -----------------------------------------------------------\n"
        "   GERADO AUTOMATICAMENTE por .github/workflows/folha-paroquial.yml\n"
        "   a partir da Google Sheet \"índice\" (ver README.md, secção\n"
        "   \"Folha Paroquial (imagem semanal)\") — NÃO EDITE ESTE FICHEIRO\n"
        "   À MÃO: as alterações são substituídas no próximo sincronismo.\n"
        "   ========================================================= */\n\n"
        f"const PASCOM_FOLHA_PAROQUIAL = {json.dumps(itens, ensure_ascii=False, indent=2)};\n"
    )
    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write(conteudo_js)

    # Arquivo completo (folha-paroquial/index.html) — lista sempre todas as
    # folhas publicadas, mais recente primeiro.
    os.makedirs(ARQUIVO_DIR, exist_ok=True)
    with open(TEMPLATE_ARQUIVO_PATH, encoding="utf-8") as f:
        template_arquivo = f.read()
    cartoes_html = "\n".join(gerar_cartao_arquivo(item) for item in itens)
    pagina_arquivo = template_arquivo.replace("{{CARTOES}}", cartoes_html)
    with open(f"{ARQUIVO_DIR}/index.html", "w", encoding="utf-8") as f:
        f.write(pagina_arquivo)

    print(f"Geradas {len(itens)} folha(s) paroquial(ais); a mais recente é de {itens[0]['data']}.")


if __name__ == "__main__":
    main()
