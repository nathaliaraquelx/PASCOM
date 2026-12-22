/* =========================================================
   PASCOM · Paróquia de São João Baptista
   Interações do site
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Ano no rodapé ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Slideshow do topo (fotos das igrejas) ---------- */
  const heroSlides = document.querySelectorAll('.hero-slide');
  if (heroSlides.length > 1) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
      let heroSlideIndex = 0;
      let heroTimer = setInterval(avancarHeroSlide, 6500);

      function avancarHeroSlide() {
        heroSlides[heroSlideIndex].classList.remove('active');
        heroSlideIndex = (heroSlideIndex + 1) % heroSlides.length;
        heroSlides[heroSlideIndex].classList.add('active');
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearInterval(heroTimer);
        } else {
          heroTimer = setInterval(avancarHeroSlide, 6500);
        }
      });
    }
  }

  /* ---------- Menu mobile ---------- */
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const mainNav = document.getElementById('mainNav');

  function fecharMenuMobile() {
    mainNav.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
  }

  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
    navToggle.classList.toggle('open', isOpen);
  });

  navClose.addEventListener('click', fecharMenuMobile);

  // Dropdowns funcionam como acordeões em ecrãs pequenos
  document.querySelectorAll('.has-dropdown > .nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 780) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });

  // Fechar o menu mobile ao escolher uma ligação final
  document.querySelectorAll('.main-nav a').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 780 && !link.parentElement.classList.contains('has-dropdown')) {
        fecharMenuMobile();
      }
    });
  });

  /* ---------- Realce do link ativo ao rolar (scrollspy) ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(sec => spyObserver.observe(sec));

  /* ---------- Botão "Voltar ao topo" ---------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 500);
  });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Tabs (Horário das Missas) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(tabGroup => {
    const buttons = tabGroup.querySelectorAll('.tab-btn');
    const panels = tabGroup.querySelectorAll('.tab-panel');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        tabGroup.querySelector(`[data-panel="${btn.dataset.tab}"]`).classList.add('active');
      });
    });
  });

  /* ---------- Acordeão (Catequese) ---------- */
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- Carrosséis (Grupos, Confissões, Adoração) ---------- */
  function configurarCarrossel(idTrack, idPrev, idNext) {
    const track = document.getElementById(idTrack);
    const prev = document.getElementById(idPrev);
    const next = document.getElementById(idNext);
    if (!track || !prev || !next) return;

    function deslocamento() {
      const item = track.querySelector('.carousel-item');
      if (!item) return 300;
      const estilo = getComputedStyle(track);
      return item.getBoundingClientRect().width + parseFloat(estilo.gap || 20);
    }

    /* Só deixa avançar/recuar enquanto houver mais itens nessa direção
       — sem isto, continuar a clicar no fim/início dava a sensação de
       um carrossel infinito, mesmo sem haver mais nada para mostrar. */
    function atualizarBotoes() {
      const scrollMax = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= scrollMax - 1;
    }

    prev.addEventListener('click', () => {
      track.scrollBy({ left: -deslocamento(), behavior: 'smooth' });
    });
    next.addEventListener('click', () => {
      track.scrollBy({ left: deslocamento(), behavior: 'smooth' });
    });
    track.addEventListener('scroll', atualizarBotoes);
    window.addEventListener('resize', atualizarBotoes);
    atualizarBotoes();
  }

  configurarCarrossel('groupsTrack', 'groupsPrev', 'groupsNext');

  /* ---------- Missas da Semana (cartaz por dia, slideshow) ----------
     Os cartazes vêm de js/missas-semana.js (PASCOM_MISSAS_SEMANA), gerado
     todos os dias por um GitHub Action (.github/workflows/missas-semana.yml)
     a partir da Google Sheet "índice". Se ainda não houver cartazes
     publicados, mostra-se uma mensagem a explicar que a secção está por
     configurar. */
  const missasCard = document.getElementById('missasSlideshowCard');
  const cartazesSemana = (typeof PASCOM_MISSAS_SEMANA !== 'undefined') ? PASCOM_MISSAS_SEMANA : [];

  if (missasCard) {
    if (cartazesSemana.length === 0) {
      missasCard.innerHTML = '<p class="missas-empty">Ainda não há cartazes publicados para os dias da semana. Volte em breve! <i class="fa-regular fa-image"></i></p>';
    } else {
      const missasImg = document.getElementById('missasSlideshowImg');
      const missasBadge = document.getElementById('missasDiaBadge');
      const missasDots = document.getElementById('missasDots');
      const missasPrev = document.getElementById('missasPrev');
      const missasNext = document.getElementById('missasNext');

      const chaveParaDiaSemana = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
      const diaDeHoje = new Date().getDay();
      let indiceAtual = cartazesSemana.findIndex(c => chaveParaDiaSemana[c.dia] === diaDeHoje);
      if (indiceAtual === -1) indiceAtual = 0;

      missasDots.innerHTML = cartazesSemana.map((_, i) => `<button class="missas-dot" aria-label="Cartaz ${i + 1}"></button>`).join('');
      const dots = Array.from(missasDots.querySelectorAll('.missas-dot'));

      function renderMissaAtual() {
        const cartaz = cartazesSemana[indiceAtual];
        missasImg.src = cartaz.imagens[0];
        missasImg.alt = `Horários das missas de ${cartaz.label}`;
        missasBadge.textContent = cartaz.label;
        dots.forEach((dot, i) => dot.classList.toggle('is-active', i === indiceAtual));
      }

      function irParaCartaz(indice) {
        indiceAtual = (indice + cartazesSemana.length) % cartazesSemana.length;
        renderMissaAtual();
      }

      missasPrev.addEventListener('click', () => irParaCartaz(indiceAtual - 1));
      missasNext.addEventListener('click', () => irParaCartaz(indiceAtual + 1));
      dots.forEach((dot, i) => dot.addEventListener('click', () => irParaCartaz(i)));

      renderMissaAtual();

      if (cartazesSemana.length > 1) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduceMotion) {
          let missasTimer = setInterval(() => irParaCartaz(indiceAtual + 1), 7000);
          document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
              clearInterval(missasTimer);
            } else {
              missasTimer = setInterval(() => irParaCartaz(indiceAtual + 1), 7000);
            }
          });
        }
      }
    }
  }

  /* ---------- Folha Paroquial (imagem semanal, com arquivo) ----------
     A lista vem de js/folha-paroquial.js (PASCOM_FOLHA_PAROQUIAL), gerado
     periodicamente por um GitHub Action (.github/workflows/folha-paroquial.yml)
     a partir de uma Google Sheet "índice" (mesmo padrão da Galeria/Notícias).
     Mostra sempre a folha mais recente; as anteriores ficam no arquivo
     (folha-paroquial/index.html). Se ainda não houver nenhuma publicada,
     mantém-se a mensagem placeholder que já está no HTML. */
  const folhaWidget = document.getElementById('folhaParoquialWidget');
  const folhas = (typeof PASCOM_FOLHA_PAROQUIAL !== 'undefined' && Array.isArray(PASCOM_FOLHA_PAROQUIAL)) ? PASCOM_FOLHA_PAROQUIAL : [];

  if (folhaWidget && folhas.length > 0) {
    const atual = folhas[0];
    const dataFormatada = new Date(atual.data + 'T00:00:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
    const arquivoLink = folhas.length > 1
      ? '<a href="folha-paroquial/index.html" class="folha-widget-archive">Ver edições anteriores <i class="fa-solid fa-arrow-right"></i></a>'
      : '';
    folhaWidget.innerHTML = `
      <a href="${atual.imagem}" target="_blank" rel="noopener"><img src="${atual.imagem}" alt="Folha Paroquial de ${dataFormatada}" class="folha-widget-img"></a>
      <p class="folha-widget-date muted">${dataFormatada}</p>
      ${arquivoLink}
    `;
  }

  /* ---------- Evangelho / Santo do dia: data de hoje ---------- */
  const today = new Date();
  const formatted = today.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const gospelDate = document.getElementById('gospelDate');
  const saintDate = document.getElementById('saintDate');
  if (gospelDate) gospelDate.textContent = formatted;
  if (saintDate) saintDate.textContent = formatted;

  /* ---------- Oração do Dia (Passo-a-Rezar) ----------
     Liga sempre à página do dia de hoje nesse site externo
     (passo-a-rezar.net/reprodutor/AAAA-MM-DD) — não precisa de
     sincronismo, é só a data de hoje. */
  const passoRezarLink = document.getElementById('passoRezarLink');
  if (passoRezarLink) {
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    passoRezarLink.href = `https://passo-a-rezar.net/reprodutor/${yyyy}-${mm}-${dd}`;
  }

  /* ---------- Evangelho / Santo do dia: conteúdo automático ----------
     Lido de data/liturgia-hoje.json, gerado todos os dias por um GitHub
     Action (.github/workflows/liturgia-diaria.yml) a partir do feed da
     Evangelizo. Se o ficheiro não existir ou o pedido falhar, mantém-se
     a mensagem placeholder que já está no HTML. */
  fetch('data/liturgia-hoje.json', { cache: 'no-store' })
    .then(res => (res.ok ? res.json() : Promise.reject(new Error('liturgia indisponível'))))
    .then(liturgia => {
      const liturgicalTimeEl = document.getElementById('gospelLiturgicalTime');
      const citationEl = document.getElementById('gospelCitation');
      const textEl = document.getElementById('gospelText');
      const saintNameEl = document.getElementById('saintName');

      if (liturgicalTimeEl && liturgia.tempoLiturgico) {
        liturgicalTimeEl.textContent = liturgia.tempoLiturgico;
      }
      if (citationEl && liturgia.evangelho && liturgia.evangelho.titulo) {
        citationEl.textContent = liturgia.evangelho.titulo;
      }
      if (textEl && liturgia.evangelho && liturgia.evangelho.texto) {
        textEl.innerHTML = '';
        liturgia.evangelho.texto.split('\n').forEach(paragrafo => {
          if (!paragrafo.trim()) return;
          const p = document.createElement('p');
          p.textContent = paragrafo.trim();
          textEl.appendChild(p);
        });
      }
      if (saintNameEl && liturgia.santo) {
        saintNameEl.textContent = liturgia.santo;
      }

      /* O Evangelho do Dia troca um placeholder curto por um texto
         bem mais longo, o que empurra todas as secções seguintes para
         baixo. Se a página foi aberta já com uma âncora (ex.: o botão
         "Voltar às Notícias" de um artigo), esse deslocamento faz o
         scroll ficar na secção errada — por isso volta a aplicar a
         âncora depois do texto entrar. */
      if (location.hash) {
        const alvo = document.querySelector(location.hash);
        if (alvo) {
          requestAnimationFrame(() => requestAnimationFrame(() => {
            alvo.scrollIntoView({ block: 'start' });
          }));
        }
      }
    })
    .catch(() => {
      /* Mantém o texto placeholder já presente no HTML. */
    });

  /* ---------- Galeria de imagens (grid tipo Instagram + lightbox) ----------
     Os posts vêm de js/galeria.js (PASCOM_GALERIA), gerado todos os dias
     por um GitHub Action (.github/workflows/galeria.yml) a partir da
     Google Sheet "índice" da galeria. Se ainda não houver posts, mostra-se
     uma mensagem a explicar que a galeria está por configurar. */
  const galleryGrid = document.getElementById('galleryGrid');
  const posts = (typeof PASCOM_GALERIA !== 'undefined') ? PASCOM_GALERIA : [];

  if (posts.length === 0) {
    galleryGrid.innerHTML = '<p class="gallery-empty">Ainda não há fotografias publicadas na galeria. Volte em breve! <i class="fa-regular fa-images"></i></p>';
  } else {
    posts.forEach((post, index) => {
      const tile = document.createElement('button');
      tile.className = 'gallery-tile';
      tile.dataset.index = index;
      tile.setAttribute('aria-label', post.legenda || 'Ver fotografia');
      const temVariasFotos = post.imagens.length > 1;
      tile.innerHTML = `
        <img src="${post.imagens[0]}" alt="${(post.legenda || '').replace(/"/g, '&quot;')}" loading="lazy">
        ${temVariasFotos ? '<span class="gallery-tile-badge" title="Várias fotografias"><i class="fa-regular fa-images"></i></span>' : ''}
      `;
      galleryGrid.appendChild(tile);
    });
  }

  /* ---------- Grid do Instagram (mini, ao lado do Facebook, nas Notícias) ----------
     As publicações vêm de js/instagram.js (PASCOM_INSTAGRAM), gerado por
     um GitHub Action (.github/workflows/instagram-feed.yml) a partir da
     Instagram Graph API. Se ainda não houver publicações (conta por
     configurar, ver README.md), mantém-se a mensagem placeholder do HTML. */
  const instagramGrid = document.getElementById('instagramGrid');
  const publicacoesInstagram = (typeof PASCOM_INSTAGRAM !== 'undefined') ? PASCOM_INSTAGRAM : [];

  if (instagramGrid && publicacoesInstagram.length > 0) {
    instagramGrid.innerHTML = '';
    publicacoesInstagram.forEach((post) => {
      const tile = document.createElement('a');
      tile.className = 'instagram-tile';
      tile.href = post.permalink || 'https://www.instagram.com/paroquiasaojoaobaptista.bgc/';
      tile.target = '_blank';
      tile.rel = 'noopener';
      tile.setAttribute('aria-label', post.legenda || 'Ver publicação no Instagram');
      const icone = post.video ? 'fa-solid fa-play' : (post.carrossel ? 'fa-regular fa-images' : '');
      tile.innerHTML = `
        <img src="${post.imagem}" alt="${(post.legenda || '').replace(/"/g, '&quot;')}" loading="lazy">
        ${icone ? `<span class="instagram-tile-badge"><i class="${icone}"></i></span>` : ''}
      `;
      instagramGrid.appendChild(tile);
    });
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  let currentPostIndex = 0;
  let currentImageIndex = 0;

  function openLightbox(postIndex) {
    currentPostIndex = postIndex;
    currentImageIndex = 0;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function renderLightbox() {
    const post = posts[currentPostIndex];
    const imagens = post.imagens;
    const temVarias = imagens.length > 1;

    let dotsHTML = '';
    if (temVarias) {
      dotsHTML = '<div class="lightbox-dots">' +
        imagens.map((_, i) => `<span class="lightbox-dot${i === currentImageIndex ? ' active' : ''}"></span>`).join('') +
        '</div>';
    }

    lightboxContent.innerHTML = `
      <img src="${imagens[currentImageIndex]}" alt="${(post.legenda || '').replace(/"/g, '&quot;')}">
      ${dotsHTML}
      ${post.legenda ? `<p class="lightbox-caption">${post.legenda}</p>` : ''}
    `;

    document.getElementById('lightboxPrev').style.display = (posts.length > 1 || temVarias) ? 'flex' : 'none';
    document.getElementById('lightboxNext').style.display = (posts.length > 1 || temVarias) ? 'flex' : 'none';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  function avisarPartilha(texto) {
    const botao = document.getElementById('lightboxShare');
    const iconeOriginal = botao.innerHTML;
    botao.innerHTML = '<i class="fa-solid fa-check"></i>';
    botao.setAttribute('aria-label', texto);
    setTimeout(() => {
      botao.innerHTML = iconeOriginal;
      botao.setAttribute('aria-label', 'Partilhar');
    }, 1800);
  }

  function urlDaFotoAtual() {
    const post = posts[currentPostIndex];
    const nomeFicheiro = post.imagens[currentImageIndex].split('/').pop();
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('foto', nomeFicheiro);
    url.hash = 'galeria';
    return url.href;
  }

  async function partilharImagemAtual() {
    const post = posts[currentPostIndex];
    const urlPagina = urlDaFotoAtual();
    const titulo = post.legenda || 'Galeria da Paróquia de São João Baptista';

    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: titulo, url: urlPagina });
      } catch (e) {
        // Utilizador cancelou a partilha — não faz nada.
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(urlPagina);
        avisarPartilha('Link copiado!');
      } catch (e) {
        // Sem suporte para partilhar ou copiar — ignora silenciosamente.
      }
    }
  }

  function abrirFotoPeloLink() {
    const nomeFicheiro = new URLSearchParams(window.location.search).get('foto');
    if (!nomeFicheiro) return;
    for (let postIndex = 0; postIndex < posts.length; postIndex++) {
      const imageIndex = posts[postIndex].imagens.findIndex(caminho => caminho.endsWith(nomeFicheiro));
      if (imageIndex !== -1) {
        openLightbox(postIndex);
        currentImageIndex = imageIndex;
        renderLightbox();
        document.getElementById('galeria').scrollIntoView();
        break;
      }
    }
  }

  function irParaImagemAnterior() {
    const imagens = posts[currentPostIndex].imagens;
    if (imagens.length > 1) {
      currentImageIndex = (currentImageIndex - 1 + imagens.length) % imagens.length;
    } else {
      currentPostIndex = (currentPostIndex - 1 + posts.length) % posts.length;
      currentImageIndex = 0;
    }
    renderLightbox();
  }

  function irParaImagemSeguinte() {
    const imagens = posts[currentPostIndex].imagens;
    if (currentImageIndex < imagens.length - 1) {
      currentImageIndex += 1;
    } else {
      currentPostIndex = (currentPostIndex + 1) % posts.length;
      currentImageIndex = 0;
    }
    renderLightbox();
  }

  if (posts.length > 0) {
    galleryGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('.gallery-tile');
      if (tile) openLightbox(Number(tile.dataset.index));
    });

    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    document.getElementById('lightboxShare').addEventListener('click', partilharImagemAtual);
    document.getElementById('lightboxPrev').addEventListener('click', irParaImagemAnterior);
    document.getElementById('lightboxNext').addEventListener('click', irParaImagemSeguinte);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') irParaImagemSeguinte();
      if (e.key === 'ArrowLeft') irParaImagemAnterior();
    });

    abrirFotoPeloLink();
  }

  /* ---------- Velas Virtuais ---------- */
  const candleForm = document.getElementById('candleForm');
  const candlesGrid = document.getElementById('candlesGrid');
  const CANDLES_KEY = 'pascom_velas';

  function loadCandles() {
    try {
      return JSON.parse(localStorage.getItem(CANDLES_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCandles(candles) {
    localStorage.setItem(CANDLES_KEY, JSON.stringify(candles));
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderCandles() {
    const candles = loadCandles();
    candlesGrid.innerHTML = '';
    if (candles.length === 0) {
      candlesGrid.innerHTML = '<p class="candles-empty">Ainda não há velas acesas 🕯️</p>';
      return;
    }
    candles.slice().reverse().forEach(candle => {
      const el = document.createElement('div');
      el.className = 'candle-item';
      el.innerHTML = `
        <div class="candle-flame"><i class="fa-solid fa-fire"></i></div>
        <div class="candle-name">${escapeHTML(candle.name)}</div>
        <p class="candle-intention">${escapeHTML(candle.intention)}</p>
      `;
      candlesGrid.appendChild(el);
    });
  }

  candleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('candleName');
    const intentionInput = document.getElementById('candleIntention');
    const name = nameInput.value.trim() || 'Anónimo';
    const intention = intentionInput.value.trim();
    if (!intention) return;

    const candles = loadCandles();
    candles.push({ name, intention, date: new Date().toISOString() });
    saveCandles(candles);
    renderCandles();
    candleForm.reset();
  });

  renderCandles();

  /* ---------- Formulário de contacto (envio via Formspree) ---------- */
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactFormStatus');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (contactForm.action.includes('SEU_FORM_ID')) {
      contactStatus.textContent = 'Formulário ainda não está ligado a um email — falta configurar o Formspree (ver README.md).';
      contactStatus.classList.add('form-status-error');
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    contactStatus.classList.remove('form-status-error', 'form-status-success');
    contactStatus.textContent = 'A enviar...';

    fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' },
    })
      .then((res) => {
        if (res.ok) {
          contactStatus.textContent = 'Mensagem enviada! Obrigado pelo contacto — responderemos assim que possível.';
          contactStatus.classList.add('form-status-success');
          contactForm.reset();
        } else {
          throw new Error('Falha no envio');
        }
      })
      .catch(() => {
        contactStatus.textContent = 'Não foi possível enviar a mensagem. Tente novamente ou contacte-nos diretamente por email.';
        contactStatus.classList.add('form-status-error');
      })
      .finally(() => {
        submitBtn.disabled = false;
      });
  });

});
