# PASCOM — Paróquia de São João Baptista

Site institucional da Pastoral da Comunicação (PASCOM) da Paróquia de São João Baptista, Diocese de Bragança-Miranda. Padroeiro: São Carlo Acutis.

## Estrutura

```
index.html        Página única com todas as secções
css/style.css      Estilos (azul, amarelo e branco)
js/script.js       Interações: menu, tabs, acordeão, galeria/lightbox, velas virtuais, formulários
js/galeria.js      Dados da galeria (gerado automaticamente, ver "Galeria de Imagens" abaixo)
assets/img/        Imagens e favicon
```

O site usa a Google Fonts (Poppins/Inter) e o Font Awesome via CDN para os tipos de letra e ícones.

## Secções incluídas

Início · Patrono (São Carlo Acutis) · São João Baptista · Nossa Senhora das Graças · História ·
Pároco · Evangelho do Dia · Santo do Dia · Folha Paroquial · Horário das Missas · Confissões ·
Dias de Adoração · Catequese · Agenda Paroquial · Notícias · Grupos e Ordens Religiosas ·
Galeria de Imagens · Velas Virtuais · Contactos.

## Por preencher antes de publicar

Grande parte do conteúdo (contactos, pároco, horários de Missas/Confissões/Adoração, catequese,
grupos e história) já foi preenchida com dados reais a partir do Plano Pastoral 2025. Ainda falta:

- **Redes sociais**: Instagram, Facebook e a Comunidade de WhatsApp já têm os links reais. O ícone
  de TikTok ainda aponta para `#` — substitua pelo link real assim que existir, em **todas** as
  ocorrências (cabeçalho, secção *Contactos* e rodapé).
- **Galeria**: mostra uma mensagem "ainda não há fotografias" até o primeiro post ser publicado —
  ver secção "Galeria de Imagens" abaixo.
- **Slideshow do topo**: as duas fotos em `assets/img/hero/` (Sé Catedral e Catedral Nova) são fotos
  de Bragança com licença aberta (Wikimedia Commons), usadas só como ponto de partida — substitua por
  fotos próprias da paróquia assim que possível (ver secção abaixo).
- **História**: falta ainda o ano exato de fundação da paróquia — foi removido do cronograma
  (secção `#historia`) até haver essa informação; acrescente-a quando for conhecida.
- **Notícias**: mostra uma mensagem "ainda não há notícias" até o primeiro artigo ser publicado —
  ver secção "Notícias (artigos completos)" abaixo.
- **Agenda**: só tem exemplos reais até o Google Calendar ficar com eventos futuros.

## Evangelho e Santo do Dia (automático)

O Evangelho do Dia e o Santo do Dia são atualizados automaticamente todas as manhãs por um
GitHub Action (`.github/workflows/liturgia-diaria.yml`), que:

1. Descarrega a liturgia do dia (em português) do feed público da
   [Evangelizo](https://evangelizo.org), um serviço católico gratuito feito precisamente para
   isto — não é um feed oficial do Vaticano/CNBB, por isso não há garantia de disponibilidade.
2. Corre `scripts/gerar-liturgia.py` para converter o XML recebido em `data/liturgia-hoje.json`.
3. Faz *commit* e *push* desse ficheiro — o site lê-o (`js/script.js`) e preenche as duas secções.

Se o pedido falhar num dia (feed em baixo, etc.), o `data/liturgia-hoje.json` do dia anterior
mantém-se e o site simplesmente mostra o conteúdo de ontem em vez de ficar em branco.

**Importante:** o GitHub só corre automaticamente workflows agendados (`schedule`) que estejam
na *branch principal* (default) do repositório. Se a branch publicada no GitHub Pages não for
essa, mude-a em **Settings → General → Default branch**, ou o Evangelho/Santo do dia deixam de
atualizar sozinhos (pode sempre correr o workflow manualmente em **Actions → Atualizar liturgia
diária → Run workflow**, seja qual for a branch principal).

## Agenda Paroquial (sincronizada com o Google Calendar)

A Agenda Paroquial já não é editada diretamente no código: os eventos vivem no **Google
Calendar público da paróquia**, e um GitHub Action (`.github/workflows/agenda-google-calendar.yml`)
sincroniza-os com o site todos os dias:

1. Descarrega o feed público (`.ics`) desse calendário.
2. Corre `scripts/gerar-eventos.py`, que expande eventos recorrentes e gera `js/eventos.js`.
3. Faz *commit* e *push* — o widget do calendário (`js/calendario.js`) lê esse ficheiro.

**Para adicionar/editar/remover eventos**, edite-os diretamente no Google Calendar da paróquia —
não em `js/eventos.js` (esse ficheiro é reescrito todos os dias e qualquer edição manual é
perdida no sincronismo seguinte).

**Categoria do evento** — defina começando o título do evento no Google Calendar com uma destas
etiquetas entre parênteses retos (a etiqueta não aparece no site, só a categoria e a cor):

| Etiqueta no título   | Categoria no site |
|-----------------------|-------------------|
| `[Liturgico]`          | Vida Litúrgica (roxo) |
| `[Catequese]`          | Catequese (verde) |
| `[Comunidade]`         | Comunidade (azul) |
| `[Festa]`              | Festas (dourado) |
| *(sem etiqueta)*       | Comunidade (azul) |

**Cartaz do evento (opcional)** — para eventos especiais (ex.: aniversários, festas), pode
mostrar-se um cartaz/imagem junto ao evento na Agenda:

1. Crie um **Google Doc** novo e insira lá dentro só a imagem do cartaz.
2. Partilhe-o como **"Qualquer pessoa com o link" → Visualizador** e copie o link.
3. Na **descrição** desse evento no Google Calendar, acrescente uma linha só com:
   `[Cartaz] <link do Google Doc>`
   (essa linha não aparece no site — só a imagem, como miniatura clicável por baixo do evento).

`AgendaAdmin.html` continua disponível só para pré-visualizar rapidamente como um evento vai
ficar, em computador local — não é mais o sítio para publicar eventos a sério.

Está sujeita à mesma limitação de *branch* principal descrita acima para o Evangelho/Santo do dia.

## Notícias (artigos completos)

A secção *Notícias* também não é editada diretamente no código: cada artigo é escrito pelo pároco
(ou por quem trata das notícias) num **Google Doc**, e um GitHub Action
(`.github/workflows/noticias.yml`) gera automaticamente a página do artigo e o cartão que aparece
no site, a partir de uma **Google Sheet "índice"**.

### Configuração inicial (uma vez)

1. Crie uma Google Sheet nova com estas colunas na primeira linha (por esta ordem):

   | `data` | `titulo` | `resumo` | `link_doc` | `imagem` | `publicar` |
   |--------|----------|----------|------------|----------|------------|

   - `data`: no formato `AAAA-MM-DD` (ex.: `2026-09-11`).
   - `titulo` / `resumo`: título do artigo e o resumo curto que aparece no cartão.
   - `link_doc`: o link do Google Doc do artigo (ver abaixo como obter).
   - `imagem` (opcional): um URL de imagem para a miniatura do cartão. Se ficar vazio, usa-se a
     primeira imagem do próprio artigo (se houver) ou um ícone genérico.
   - `publicar` (opcional): escreva `nao` para esconder um artigo sem apagar a linha (rascunho).
     Vazio ou `sim` = publicado.

2. Publique a Sheet como CSV: **Ficheiro → Partilhar → Publicar no Web** → escolha a folha certa →
   formato **CSV** → **Publicar**. Copie o URL gerado.
3. Em `.github/workflows/noticias.yml`, substitua `SEU_CSV_URL_AQUI` (variável
   `NOTICIAS_SHEET_CSV_URL`) por esse URL, e faça *commit*/*push*.

### Publicar um artigo novo (sempre que houver notícia)

1. Escreva o artigo num **Google Doc** novo — título, texto, negrito/itálico, títulos internos
   (estilos "Título 1"/"Título 2" do Docs), listas, links e imagens (ex.: um cartaz) funcionam.
2. Partilhe o Doc como **"Qualquer pessoa com o link" → Visualizador**: botão **Partilhar** →
   em "Acesso geral" escolha "Qualquer pessoa com o link" → copie o link. (A opção mais antiga
   "Publicar na Web", em Ficheiro → Partilhar, também funciona, se preferir.)
3. Acrescente uma linha na Google Sheet "índice" com a data, título, resumo, esse link e,
   opcionalmente, uma imagem de capa.
4. No sincronismo seguinte (a cada 2 horas, ou manualmente em **Actions → Publicar notícias
   (Google Docs) → Run workflow**), o Action gera `noticias/<slug-do-artigo>.html` com o texto
   completo e atualiza os cartões da secção *Notícias* em `index.html` — mostra sempre os 9
   artigos mais recentes. Imagens do Doc são gravadas como ficheiros em `noticias/img/`
   automaticamente, para as páginas não ficarem pesadas.

**Formatação suportada:** parágrafos, negrito, itálico, sublinhado, títulos internos, listas,
ligações e imagens. Não suporta tabelas, colunas ou layouts mais complexos do Google Docs — esse
conteúdo aparece só como texto simples.

**Nota:** remover uma linha da Sheet (ou marcar `publicar` como `nao`) tira o artigo da lista, mas
o ficheiro `noticias/<slug>.html` já gerado não é apagado automaticamente (fica só "não listado" —
continua acessível a quem tiver o link direto). Para o remover de vez, apague o ficheiro à mão.

Está sujeita à mesma limitação de *branch* principal descrita acima para o Evangelho/Santo do dia.

## Galeria de Imagens (grid tipo Instagram)

A secção *Galeria* funciona como um grid de fotos ao estilo Instagram: cada "post" é um **Google
Doc** com uma ou várias fotos, listado numa **Google Sheet "índice"**, tal como as *Notícias*. Um
GitHub Action (`.github/workflows/galeria.yml`) descarrega as fotos de cada Doc e gera
`js/galeria.js`. Posts com mais do que uma foto mostram um ícone de "várias fotografias" no
cartão e abrem como carrossel/slideshow na pré-visualização (lightbox).

### Configuração inicial (uma vez)

1. Crie uma Google Sheet nova com estas colunas na primeira linha (por esta ordem):

   | `data` | `legenda` | `link_doc` | `publicar` |
   |--------|-----------|------------|------------|

   - `data`: no formato `AAAA-MM-DD` (ex.: `2026-09-11`) — define a ordem dos posts (mais
     recentes primeiro).
   - `legenda` (opcional): o texto que aparece como legenda ao abrir o post.
   - `link_doc`: o link do Google Doc do post (ver abaixo).
   - `publicar` (opcional): escreva `nao` para esconder um post sem apagar a linha (rascunho).
     Vazio ou `sim` = publicado.

2. Publique a Sheet como CSV: **Ficheiro → Partilhar → Publicar no Web** → escolha a folha certa →
   formato **CSV** → **Publicar**. Copie o URL gerado.
3. Em `.github/workflows/galeria.yml`, substitua `SEU_CSV_URL_AQUI` (variável
   `GALERIA_SHEET_CSV_URL`) por esse URL, e faça *commit*/*push*.

### Publicar um post novo (sempre que houver fotos novas)

1. Crie um **Google Doc** novo e insira dentro dele, por ordem, as fotos desse post (uma foto =
   post simples; várias fotos = carrossel, tal como no Instagram). Não é preciso texto nenhum no
   Doc — só as imagens contam.
2. Partilhe o Doc como **"Qualquer pessoa com o link" → Visualizador**: botão **Partilhar** →
   em "Acesso geral" escolha "Qualquer pessoa com o link" → copie o link. (A opção mais antiga
   "Publicar na Web", em Ficheiro → Partilhar, também funciona, se preferir.)
3. Acrescente uma linha na Google Sheet "índice" da galeria com a data, uma legenda (opcional) e
   esse link.
4. No sincronismo seguinte (a cada 2 horas, ou manualmente em **Actions → Publicar galeria de
   imagens (Google Docs) → Run workflow**), o Action descarrega as fotos do Doc, grava-as em
   `assets/img/galeria/` e atualiza o grid da secção *Galeria* — mostra sempre os 60 posts mais
   recentes.

**Nota:** remover uma linha da Sheet (ou marcar `publicar` como `nao`) tira o post do grid, mas as
fotos já descarregadas em `assets/img/galeria/` não são apagadas automaticamente. Para as remover
de vez, apague os ficheiros à mão.

Está sujeita à mesma limitação de *branch* principal descrita acima para o Evangelho/Santo do dia.

## Instagram (grid de publicações)

Ao lado do feed do Facebook, na secção *Notícias*, há um pequeno grid com as publicações mais
recentes do Instagram da paróquia (`@paroquiasaojoaobaptista.bgc`). Ao contrário do Facebook (que
usa um "plugin" público, sem precisar de credenciais), o Instagram só permite obter as publicações
de uma conta através da **Instagram Graph API**, que exige autenticação. Um GitHub Action
(`.github/workflows/instagram-feed.yml`) chama essa API a cada 3 horas e gera `js/instagram.js`.

### Configuração inicial (uma vez)

Isto exige alguns passos no Meta for Developers, feitos com o login do Facebook/Instagram da
paróquia (não é algo que o assistente consiga fazer por vós — precisa do vosso login):

1. A conta do Instagram tem de ser **profissional** (Empresa ou Criador de conteúdo) — em
   **Definições → Conta → Mudar para conta profissional**, se ainda não for.
2. Essa conta tem de estar **ligada a uma Página de Facebook** (a mesma página já usada no feed do
   Facebook serve) — em **Definições → Conta → Partilhar noutras apps → Facebook**, ou nas
   definições da própria Página de Facebook, em "Contas ligadas".
3. Crie uma app em [developers.facebook.com](https://developers.facebook.com/) → **Minhas Apps →
   Criar App** → tipo "Nenhum"/"Other" → dê um nome (ex.: "Site da Paróquia"). Dentro da app,
   adicione o produto **Instagram Graph API**.
4. Vá a [Graph API Explorer](https://developers.facebook.com/tools/explorer/), escolha a app
   criada, e gere um **Token de Acesso de Utilizador** com as permissões `instagram_basic`,
   `pages_show_list` e `pages_read_engagement`.
5. Troque esse token por um de **longa duração** (válido ~60 dias) — faça um pedido GET a:
   `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=SEU_APP_ID&client_secret=SEU_APP_SECRET&fb_exchange_token=SEU_TOKEN_CURTO`
   (o ID e o *secret* da app estão em **Definições → Básico** da app).
6. Descubra o ID da conta profissional do Instagram: `https://graph.facebook.com/v21.0/me/accounts?access_token=SEU_TOKEN_LONGO`
   para listar as Páginas de Facebook e os seus IDs, e depois
   `https://graph.facebook.com/v21.0/SEU_PAGE_ID?fields=instagram_business_account&access_token=SEU_TOKEN_LONGO`
   para obter o `instagram_business_account.id` — esse é o `INSTAGRAM_USER_ID`.
7. No GitHub, vá a **Settings → Secrets and variables → Actions** deste repositório e crie dois
   *secrets*: `INSTAGRAM_ACCESS_TOKEN` (o token de longa duração) e `INSTAGRAM_USER_ID` (o ID obtido
   no passo anterior). Não há nada a mudar no código — o Action já está pronto, só precisa destes
   dois *secrets*.

**Nota sobre a validade do token:** o token de longa duração expira ao fim de ~60 dias. Repita o
passo 5 antes disso (cada pedido bem-sucedido dá mais 60 dias) e atualize o *secret*
`INSTAGRAM_ACCESS_TOKEN` no GitHub. Se o token expirar, o grid do Instagram simplesmente deixa de
atualizar (mantém as últimas publicações obtidas) até o *secret* ser renovado — não parte o site.

## Missas da Semana (cartazes por dia)

Na secção *Horário das Missas*, ao lado do quadro de horários em texto, há um pequeno slideshow
com os cartazes (imagens já desenhadas) dos horários de cada dia da semana — mostra sempre o dia
de hoje primeiro, avança sozinho a cada 7 segundos, e também se pode navegar com as setas ou os
pontos. Ao contrário da Galeria/Notícias, não há histórico: cada dia da semana tem sempre **um**
cartaz atual, substituído quando a Sheet é atualizada.

### Configuração inicial (uma vez)

1. Crie uma Google Sheet nova com estas colunas na primeira linha (por esta ordem):

   | `dia_semana` | `link_doc` | `publicar` |
   |--------------|------------|------------|

   - `dia_semana`: o dia da semana a que esse cartaz pertence — `segunda`, `terca`, `quarta`,
     `quinta`, `sexta`, `sabado` ou `domingo` (sem acento, em minúsculas; `terça-feira`, `Terça` etc.
     também são aceites).
   - `link_doc`: o link do Google Doc com a imagem desse dia (ver abaixo).
   - `publicar` (opcional): escreva `nao` para esconder um cartaz sem apagar a linha (rascunho).
     Vazio ou `sim` = publicado.

   Uma linha por dia da semana — no máximo 7 linhas (uma por cada dia).
2. Publique a Sheet como CSV: **Ficheiro → Partilhar → Publicar no Web** → escolha a folha certa →
   formato **CSV** → **Publicar**. Copie o URL gerado.
3. Em `.github/workflows/missas-semana.yml`, substitua `SEU_CSV_URL_AQUI` (variável
   `MISSAS_SEMANA_SHEET_CSV_URL`) por esse URL, e faça *commit*/*push*.

### Publicar ou atualizar um cartaz (sempre que mudar algo nos horários)

1. Crie um **Google Doc** novo e insira dentro dele só a imagem do cartaz desse dia (como já faz
   hoje nas suas artes).
2. Partilhe o Doc como **"Qualquer pessoa com o link" → Visualizador**: botão **Partilhar** → em
   "Acesso geral" escolha "Qualquer pessoa com o link" → copie o link.
3. Na Google Sheet "índice" dos cartazes, acrescente uma linha nova para esse dia (ou edite a linha
   já existente desse dia, se só estiver a atualizar a imagem) com esse link.
4. No sincronismo seguinte (a cada 6 horas, ou manualmente em **Actions → Publicar cartazes de
   Missas da Semana (Google Docs) → Run workflow**), o Action descarrega a imagem do Doc, grava-a
   em `assets/img/missas-semana/` e atualiza o slideshow.

**Nota:** remover a linha de um dia da Sheet (ou marcar `publicar` como `nao`) tira esse dia do
slideshow, mas a imagem já descarregada em `assets/img/missas-semana/` não é apagada
automaticamente. Para a remover de vez, apague o ficheiro à mão.

Está sujeita à mesma limitação de *branch* principal descrita acima para o Evangelho/Santo do dia.

## Folha Paroquial (imagem semanal)

Ao lado do Evangelho do Dia há um cartão pequeno com a imagem da Folha Paroquial mais recente (a
folha com "Observando", "Celebrando" e "Realizando" que já produz) — como a Galeria/Notícias, há
histórico: todas as folhas já publicadas ficam guardadas e podem ser consultadas no arquivo
(`folha-paroquial/index.html`, com um link "Ver edições anteriores" no cartão), mas o cartão junto
ao Evangelho mostra sempre só a mais recente.

### Configuração inicial (uma vez)

1. Crie uma Google Sheet nova com estas colunas na primeira linha (por esta ordem):

   | `data` | `link_doc` | `publicar` |
   |--------|------------|------------|

   - `data`: a data dessa folha, no formato `AAAA-MM-DD` (ex.: `2026-11-29`).
   - `link_doc`: o link do Google Doc com a imagem dessa folha (ver abaixo).
   - `publicar` (opcional): escreva `nao` para esconder uma folha sem apagar a linha (rascunho).
     Vazio ou `sim` = publicado.

2. Publique a Sheet como CSV: **Ficheiro → Partilhar → Publicar no Web** → escolha a folha certa →
   formato **CSV** → **Publicar**. Copie o URL gerado.
3. Em `.github/workflows/folha-paroquial.yml`, substitua `SEU_CSV_URL_AQUI` (variável
   `FOLHA_PAROQUIAL_SHEET_CSV_URL`) por esse URL, e faça *commit*/*push*.

### Publicar a folha de cada semana

1. Crie um **Google Doc** novo e insira dentro dele só a imagem da Folha Paroquial dessa semana
   (PNG ou JPG).
2. Partilhe o Doc como **"Qualquer pessoa com o link" → Visualizador**: botão **Partilhar** → em
   "Acesso geral" escolha "Qualquer pessoa com o link" → copie o link.
3. Acrescente uma linha nova na Google Sheet "índice" com a data dessa semana e esse link.
4. No sincronismo seguinte (a cada 6 horas, ou manualmente em **Actions → Publicar Folha Paroquial
   (Google Docs) → Run workflow**), o Action descarrega a imagem do Doc, grava-a em
   `assets/img/folha-paroquial/`, atualiza o cartão junto ao Evangelho do Dia e acrescenta essa
   folha ao arquivo (`folha-paroquial/index.html`).

**Nota:** remover uma linha da Sheet (ou marcar `publicar` como `nao`) tira essa folha do arquivo,
mas a imagem já descarregada em `assets/img/folha-paroquial/` não é apagada automaticamente. Para a
remover de vez, apague o ficheiro à mão.

Está sujeita à mesma limitação de *branch* principal descrita acima para o Evangelho/Santo do dia.

## Slideshow do topo (fotos das igrejas)

A secção inicial (`#inicio`) mostra um slideshow de fotos em fundo, com transição suave (*crossfade*)
a cada ~6,5 segundos — respeita a preferência do sistema "reduzir movimento" (`prefers-reduced-motion`),
caso em que fica só a primeira foto, sem animação.

As imagens estão em `assets/img/hero/` e são listadas em `index.html`, dentro de
`.hero-slideshow` — cada foto é um `<div class="hero-slide">` com `background-image`:

```html
<div class="hero-slideshow" aria-hidden="true">
  <div class="hero-slide active" style="background-image:url('assets/img/hero/se-catedral.jpg')"></div>
  <div class="hero-slide" style="background-image:url('assets/img/hero/catedral-nova.jpg')"></div>
</div>
```

**Para adicionar, remover ou substituir fotos:**

1. Coloque o ficheiro de imagem em `assets/img/hero/` (fotos horizontais, boa luz, idealmente
   ≥1280px de largura para ficarem nítidas em ecrãs grandes).
2. Adicione/edite um `<div class="hero-slide" style="background-image:url('assets/img/hero/NOME.jpg')"></div>`
   dentro de `.hero-slideshow` (mantenha `class="hero-slide active"` só no primeiro).
3. Se a foto não for própria da paróquia, adicione o crédito em `.hero-photo-credit` (mesmo bloco,
   logo a seguir) e confirme a licença antes de usar.

As duas fotos atuais (Sé Catedral de Bragança e Catedral Nova/Nossa Senhora Rainha) são do Wikimedia
Commons, com licença Creative Commons que exige atribuição (CC BY-SA 2.0 e CC BY 2.0, créditos no
rodapé do slideshow) — servem só como ponto de partida até a paróquia ter fotos próprias das suas
igrejas para colocar no lugar.

## Formulário de contacto

O formulário da secção *Contactos* envia as mensagens por email para
**sjbaptistaparoquiacom@gmail.com**, usando o [Formspree](https://formspree.io) — um serviço
gratuito que recebe o envio do formulário e reencaminha por email, sem precisar de servidor
próprio. Já está configurado e ativo (endpoint em `index.html`, no atributo `action` do
`<form id="contactForm" ...>`).

O plano gratuito do Formspree permite 50 mensagens por mês, suficiente para um formulário de
contacto de uma paróquia. Se for necessário mais, é possível ligar a um plano pago, ou trocar por
outro formulário/serviço:

1. Em [formspree.io](https://formspree.io), entre na conta `sjbaptistaparoquiacom@gmail.com` e
   crie ou escolha o formulário a usar.
2. Copie o novo **endpoint** (`https://formspree.io/f/...`) e substitua-o no `action` do
   `<form id="contactForm" ...>` em `index.html`.
3. Faça *commit* e *push* — depois de publicado, teste o formulário no site e confirme que chega
   o email (a mensagem de sucesso/erro aparece por baixo do botão "Enviar Mensagem").

## Velas Virtuais

A funcionalidade de velas guarda os pedidos de oração no `localStorage` do navegador de quem visita o
site — ou seja, cada pessoa só vê as velas que acendeu no seu próprio dispositivo. Para uma lista de
velas partilhada por todos os visitantes é necessário ligar a uma base de dados/backend.

## Publicar o site (GitHub Pages)

1. Faça *push* deste repositório para o GitHub.
2. Em **Settings → Pages**, escolha a branch principal e a pasta `/ (root)`.
3. O site fica disponível em `https://<utilizador>.github.io/<repositorio>/`.

### Domínio próprio

O site já está configurado para o domínio **paroquiasaojoaobaptista.pt** (ficheiro `CNAME` na
raiz do repositório). Para o ligar:

1. No registrador do domínio, configure estes registos DNS:
   - **A** (domínio raiz, `@`) a apontar para os 4 IPs do GitHub Pages:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **CNAME** de `www` a apontar para `nathaliaraquelx.github.io.` (opcional, para
     `www.paroquiasaojoaobaptista.pt` funcionar também).
2. Em **Settings → Pages → Custom domain**, escreva `paroquiasaojoaobaptista.pt` e grave.
3. Aguarde a propagação do DNS (pode levar algumas horas) e depois ative **Enforce HTTPS** na
   mesma página de definições.

### Aparecer no Google (SEO)

Um domínio novo não aparece logo nas pesquisas do Google — pode levar dias a semanas até ser
descoberto e indexado sozinho. Para acelerar:

1. Adicione o site ao [Google Search Console](https://search.google.com/search-console) (verificação
   por registo **TXT** no DNS, igual ao que já foi feito para `paroquiasaojoaobaptista.pt`).
2. Submeta o `sitemap.xml` (já existe na raiz do site, `https://paroquiasaojoaobaptista.pt/sitemap.xml`
   — é atualizado automaticamente com os artigos de notícias sempre que
   `.github/workflows/noticias.yml` corre) e use **"Pedir indexação"** na página inicial.

O `robots.txt` na raiz do site já aponta para o sitemap, para o Google o encontrar sozinho mesmo
sem submissão manual.

## Desenvolvimento local

Não é necessário qualquer build. Basta abrir `index.html` num navegador, ou correr um servidor local:

```bash
python3 -m http.server 8000
```

e aceder a `http://localhost:8000`.
