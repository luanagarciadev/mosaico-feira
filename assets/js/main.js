/* =========================================================
   Mosaico — Feira Internacional de Artesanato
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     Fundo deslizante
     Move um único .slide-pill até o item indicado, ajustando
     posição, largura e altura. Funciona também quando o grupo
     quebra linha no celular.
     --------------------------------------------------------- */
  function createSlider(group) {
    const pill = group.querySelector('.slide-pill');
    const items = Array.from(group.querySelectorAll('.slide-item'));
    let current = null;
    let placed = false;

    function moveTo(item) {
      current = item;
      items.forEach((el) => el.classList.toggle('is-on', el === item));

      if (!item) {
        pill.style.opacity = '0';
        return;
      }

      // Na primeira vez o fundo aparece direto no lugar, sem deslizar do canto.
      if (!placed) {
        pill.classList.add('no-anim');
      }

      pill.style.width = item.offsetWidth + 'px';
      pill.style.height = item.offsetHeight + 'px';
      pill.style.transform = 'translate(' + item.offsetLeft + 'px, ' + item.offsetTop + 'px)';
      pill.style.opacity = '1';

      if (!placed) {
        pill.getBoundingClientRect(); // força o navegador a aplicar a posição
        pill.classList.remove('no-anim');
        placed = true;
      }
    }

    // Reposiciona sem animação quando a tela muda de tamanho.
    function refresh() {
      if (!current) return;
      pill.classList.add('no-anim');
      moveTo(current);
      pill.getBoundingClientRect();
      pill.classList.remove('no-anim');
    }

    window.addEventListener('resize', refresh);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh); // a largura muda quando a fonte carrega
    }

    return { items, moveTo, get current() { return current; } };
  }

  /* ---------------------------------------------------------
     Menu do cabeçalho
     - Passar o mouse: o fundo desliza até o link.
     - Tirar o mouse: volta para a seção em que a pessoa está.
     - Rolar a página: o fundo acompanha a seção visível.
     --------------------------------------------------------- */
  const navGroup = document.querySelector('[data-nav]');

  if (navGroup) {
    const nav = createSlider(navGroup);
    let activeLink = null;
    let hovering = false;

    nav.items.forEach((link) => {
      link.addEventListener('mouseenter', () => { hovering = true; nav.moveTo(link); });
      link.addEventListener('focus', () => nav.moveTo(link));
      link.addEventListener('blur', () => nav.moveTo(activeLink));
    });

    navGroup.addEventListener('mouseleave', () => {
      hovering = false;
      nav.moveTo(activeLink);
    });

    const sections = nav.items
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    if ('IntersectionObserver' in window) {
      const visible = new Set();

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });

        // A seção mais acima entre as visíveis define o link ativo.
        const first = sections.find((section) => visible.has(section));
        activeLink = first
          ? nav.items.find((link) => link.getAttribute('href') === '#' + first.id)
          : null;

        if (!hovering) nav.moveTo(activeLink);
      }, { rootMargin: '-40% 0px -55% 0px' });

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ---------------------------------------------------------
     Artesãos por região (abas)
     --------------------------------------------------------- */
  const ARTISANS = {
    'americas': [
      { name: 'Ateliê Barro Vivo', craft: 'Cerâmica', country: 'Brasil' },
      { name: 'Tejidos Killa', craft: 'Tecelagem', country: 'Peru' },
      { name: 'Casa Alebrije', craft: 'Madeira pintada', country: 'México' },
      { name: 'Hilo Austral', craft: 'Lã e feltro', country: 'Chile' }
    ],
    'europa': [
      { name: 'Atelier Lin & Lune', craft: 'Linho bordado', country: 'França' },
      { name: 'Bottega Vetri', craft: 'Vidro soprado', country: 'Itália' },
      { name: 'Oficina do Azulejo', craft: 'Azulejaria', country: 'Portugal' },
      { name: 'Koivu Studio', craft: 'Cestaria', country: 'Finlândia' }
    ],
    'africa-asia': [
      { name: 'Casa Kente', craft: 'Tecelagem', country: 'Gana' },
      { name: 'Dar Zellige', craft: 'Mosaico', country: 'Marrocos' },
      { name: 'Studio Aoi', craft: 'Kintsugi', country: 'Japão' },
      { name: 'Batik Sari', craft: 'Batik', country: 'Indonésia' }
    ]
  };

  // Cor de fundo e cor do texto de cada card, na ordem.
  const CARD_LOOKS = [
    { bg: 'var(--pink)', fg: 'var(--ink)' },
    { bg: 'var(--blue)', fg: 'var(--white)' },
    { bg: 'var(--yellow)', fg: 'var(--ink)' },
    { bg: 'var(--green)', fg: 'var(--ink)' }
  ];

  const tabsGroup = document.querySelector('[data-tabs]');
  const artisansGrid = document.querySelector('[data-artisans]');

  function renderArtisans(region) {
    artisansGrid.replaceChildren();

    (ARTISANS[region] || []).forEach((artisan, i) => {
      const look = CARD_LOOKS[i % CARD_LOOKS.length];

      const card = document.createElement('article');
      card.className = 'artisan lift';
      card.style.background = look.bg;
      card.style.color = look.fg;
      card.style.animationDelay = (i * 0.07) + 's';

      const country = document.createElement('span');
      country.className = 'artisan-country';
      country.textContent = artisan.country;

      const name = document.createElement('h3');
      name.textContent = artisan.name;

      const craft = document.createElement('span');
      craft.className = 'artisan-craft';
      craft.textContent = artisan.craft;

      card.append(country, name, craft);
      artisansGrid.appendChild(card);
    });
  }

  if (tabsGroup && artisansGrid) {
    const tabs = createSlider(tabsGroup);

    function selectTab(tab) {
      tabs.items.forEach((el) => el.setAttribute('aria-selected', String(el === tab)));
      tabs.moveTo(tab);
      renderArtisans(tab.dataset.region);
    }

    tabs.items.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));

      // Setas do teclado trocam de aba.
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        const step = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs.items[(index + step + tabs.items.length) % tabs.items.length];
        next.focus();
        selectTab(next);
      });
    });

    const initial = tabs.items.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs.items[0];
    selectTab(initial);
  }
})();

