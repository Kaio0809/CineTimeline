function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  no.textContent = texto;
  return no;
}

function hostObservable(nome, classe = '') {
  const host = elemento('div', `generos__host ${classe}`.trim());
  host.dataset.observable = nome;
  return host;
}

function painel(titulo, nome, classe) {
  const cartao = elemento('section', `generos__cartao ${classe}`);

  cartao.append(
    elemento('h3', 'generos__cartao-titulo', titulo),
    hostObservable(nome, 'generos__cartao-grafico')
  );

  return cartao;
}

export function criarPaginaGeneros(aba) {
  const pagina = elemento('section', 'pagina pagina--generos');

  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento('header', 'generos__intro');
  const titulo = elemento('h2', 'pagina__titulo', aba.chamada);

  titulo.id = `titulo-${aba.id}`;

  intro.append(
    elemento('div', 'eyebrow', '03 / GÊNEROS CINEMATOGRÁFICOS'),
    titulo,
    elemento('p', 'pagina__descricao', aba.resumo)
  );

  const abertura = elemento('section', 'generos__abertura');
  const topoGrafo = elemento('div', 'generos__abertura-topo');

  topoGrafo.append(
    elemento('h3', '', 'Como os gêneros se conectam'),
    elemento(
      'p',
      '',
      'Clique para filtrar · Shift + clique para selecionar vários'
    )
  );

  abertura.append(
    topoGrafo,
    hostObservable('grafoGeneros', 'generos__grafo')
  );

  const scrolly = elemento('section', 'generos__scrolly');
  const fixo = elemento('div', 'generos__fixo');

  const periodo = elemento(
    'span',
    'generos__periodo',
    'Toda a história'
  );

  const reproduzir = elemento(
    'button',
    'generos__reproduzir',
    '▶ Reproduzir'
  );

  reproduzir.type = 'button';
  reproduzir.setAttribute('aria-pressed', 'false');

  const timeline = elemento('aside', 'generos__timeline');

  timeline.setAttribute(
    'aria-label',
    'Linha do tempo dos gêneros cinematográficos'
  );

  const trilho = elemento('div', 'generos__trilho');
  const marcador = elemento('div', 'generos__marcador');

  marcador.append(
    elemento('span', 'generos__ano', '1900')
  );

  trilho.append(marcador);
  timeline.append(trilho);

  const principal = elemento('div', 'generos__principal');

  principal.append(
    painel(
      '100 bolinhas · Distribuição dos gêneros',
      'graficoBolinhas',
      'generos__cartao--bolinhas'
    ),
    painel(
      'Avaliação média por gênero',
      'graficoNotasGeneros',
      'generos__cartao--notas'
    ),
    painel(
      'Evolução histórica dos gêneros',
      'graficoStreamgraph',
      'generos__cartao--streamgraph'
    )
  );

  const multiplos = elemento('div', 'generos__multiples');
  multiplos.hidden = true;

  multiplos.append(
    painel(
      'Popularidade por gênero · Small Multiples',
      'graficoPopularidadeGeneros',
      'generos__cartao--popularidade'
    )
  );

  const painelUnico = elemento(
    'section',
    'generos__painel-unico'
  );

  const cabecalho = elemento(
    'div',
    'generos__painel-topo'
  );

  const nomeVisualizacao = elemento(
    'strong',
    'generos__nome-visualizacao',
    'Panorama dos gêneros'
  );

  const alternar = elemento(
    'button',
    'generos__alternar',
    'Ver popularidade · Small Multiples →'
  );

  alternar.type = 'button';

  alternar.setAttribute(
    'aria-controls',
    'generos-visualizacao-multiples'
  );

  const identificacao = elemento(
    'div',
    'generos__painel-identificacao'
  );

  identificacao.append(nomeVisualizacao, periodo);

  const acoes = elemento(
    'div',
    'generos__painel-acoes'
  );

  acoes.append(reproduzir, alternar);

  cabecalho.append(identificacao, acoes);

  const grupos = elemento('nav', 'generos__grupos');
  grupos.hidden = true;

  grupos.setAttribute(
    'aria-label',
    'Grupos de popularidade'
  );

  const rotuloGrupos = elemento(
    'span',
    'generos__grupos-rotulo',
    'Popularidade por gênero'
  );

  const botoesGrupos = elemento(
    'div',
    'generos__grupos-botoes'
  );

  const btnGrupo1 = elemento(
    'button',
    'generos__grupo-botao',
    'Grupo 1 · 1–10'
  );

  const btnGrupo2 = elemento(
    'button',
    'generos__grupo-botao',
    'Grupo 2 · 11–19'
  );

  btnGrupo1.type = 'button';
  btnGrupo2.type = 'button';

  botoesGrupos.append(btnGrupo1, btnGrupo2);
  grupos.append(rotuloGrupos, botoesGrupos);

  multiplos.dataset.grupo = '1';

  principal.id = 'generos-visualizacao-principal';
  multiplos.id = 'generos-visualizacao-multiples';

  const corpo = elemento(
    'div',
    'generos__painel-corpo'
  );

  corpo.append(principal, multiplos);

  const legenda = elemento(
    'div',
    'generos__legenda-compartilhada'
  );

  legenda.id = 'generos-legenda-compartilhada';

  painelUnico.append(
    cabecalho,
    grupos,
    corpo,
    legenda
  );

  const layout = elemento('div', 'generos__layout');

  layout.append(timeline, painelUnico);

  fixo.append(layout);
  scrolly.append(fixo);

  const galeria = elemento(
    'section',
    'generos__galeria'
  );

  galeria.append(
    hostObservable('galeriaGeneros', 'generos__galeria-host')
  );

  const controlesInternos = elemento(
    'div',
    'generos__controles-internos'
  );

  controlesInternos.append(
    hostObservable('viewof modoPopularidadeGeneros'),
    hostObservable('viewof generoEmFocoPopularidade')
  );

  pagina.append(
    intro,
    abertura,
    scrolly,
    galeria,
    controlesInternos
  );

  pagina._visualizacoesGeneros = {
    principal,
    multiplos,
    nomeVisualizacao,
    alternar,
    grupos,
    btnGrupo1,
    btnGrupo2,
    rotuloGrupos
  };

  return pagina;
}

function adaptarGraficosOriginais(pagina) {
  const configuracoes = [
    {
      nome: 'graficoBolinhas',
      largura: 928,
      altura: 680,
      recorte: '0 76 928 424',
      legenda: 'translate(28,515)'
    },
    {
      nome: 'graficoNotasGeneros',
      largura: 928,
      altura: 760,
      recorte: '220 90 488 465',
      legenda: 'translate(45,580)'
    },
    {
      nome: 'graficoStreamgraph',
      largura: 928,
      altura: 680,
      recorte: '0 72 928 423',
      legenda: 'translate(45,552)'
    }
  ];

  for (const {
    nome,
    largura,
    altura,
    recorte,
    legenda
  } of configuracoes) {
    const host = pagina.querySelector(
      `[data-observable="${nome}"]`
    );

    if (!host) continue;

    function ajustar() {
      for (const svg of host.querySelectorAll('svg')) {
        if (svg.dataset.generosAdaptado === '1') {
          continue;
        }

        const original = (
          svg.getAttribute('viewBox') ?? ''
        )
          .replace(/,/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (original !== `0 0 ${largura} ${altura}`) {
          continue;
        }

        for (const grupo of [...svg.children]) {
          if (grupo.localName !== 'g') continue;

          const posicao = (
            grupo.getAttribute('transform') ?? ''
          ).replace(/\s+/g, '');

          if (posicao === legenda) {
            grupo.remove();
          }
        }

        svg.setAttribute('viewBox', recorte);

        svg.setAttribute(
          'preserveAspectRatio',
          'xMidYMid meet'
        );

        svg.dataset.generosAdaptado = '1';
      }
    }

    new MutationObserver(ajustar).observe(host, {
      childList: true,
      subtree: true
    });

    ajustar();
  }
}

function configurarLegenda(modulo, pagina) {
  const host = pagina.querySelector(
    '#generos-legenda-compartilhada'
  );

  modulo.variable({
    fulfilled({
      lista,
      cores,
      selecionados,
      selecionar,
      estado
    }) {
      const ativos = new Set(selecionados ?? []);

      const topo = elemento(
        'div',
        'generos__legenda-cabecalho'
      );

      topo.append(
        elemento(
          'strong',
          'generos__legenda-titulo',
          'Gêneros'
        )
      );

      const dica = elemento(
        'span',
        'generos__legenda-dica',
        'Clique para filtrar · Shift + clique para selecionar vários'
      );

      const limpar = elemento(
        'button',
        'generos__limpar-filtros',
        'Limpar seleção'
      );

      limpar.type = 'button';
      limpar.disabled = ativos.size === 0;

      limpar.onclick = () => {
        estado.value = [];

        estado.dispatchEvent(
          new Event('input', {
            bubbles: true
          })
        );
      };

      topo.append(dica, limpar);

      const itens = elemento(
        'div',
        'generos__legenda-itens'
      );

      for (const genero of lista) {
        const botao = elemento(
          'button',
          'generos__legenda-item'
        );

        botao.type = 'button';

        botao.setAttribute(
          'aria-pressed',
          String(ativos.has(genero))
        );

        botao.classList.toggle(
          'generos__legenda-item--apagado',
          ativos.size > 0 && !ativos.has(genero)
        );

        const cor = elemento(
          'span',
          'generos__legenda-cor'
        );

        cor.style.backgroundColor = cores(genero);

        botao.append(
          cor,
          elemento(
            'span',
            'generos__legenda-nome',
            genero
          )
        );

        botao.title = `${genero} · clique para filtrar`;

        botao.onclick = evento => {
          selecionar(genero, evento);
        };

        itens.append(botao);
      }

      host.replaceChildren(topo, itens);
    },

    rejected(erro) {
      console.error(
        'Erro na legenda de Gêneros:',
        erro
      );
    }
  }).define(
    [
      'listaGeneros',
      'coresGeneros',
      'generosSelecionados',
      'selecionarGenero',
      'estadoGeneros'
    ],
    (
      lista,
      cores,
      selecionados,
      selecionar,
      estado
    ) => ({
      lista,
      cores,
      selecionados,
      selecionar,
      estado
    })
  );
}

export async function configurarScrollytellingGeneros(modulo) {
  const pagina = document.querySelector('#pagina-generos');

  if (
    !pagina ||
    pagina.dataset.scrollyConfigurado === 'true'
  ) {
    return;
  }

  pagina.dataset.scrollyConfigurado = 'true';

  adaptarGraficosOriginais(pagina);
  configurarLegenda(modulo, pagina);

  const scrolly = pagina.querySelector('.generos__scrolly');
  const fixo = pagina.querySelector('.generos__fixo');
  const marcador = pagina.querySelector('.generos__marcador');
  const anoVisivel = pagina.querySelector('.generos__ano');
  const periodoVisivel = pagina.querySelector('.generos__periodo');
  const botao = pagina.querySelector('.generos__reproduzir');

  const {
    principal,
    multiplos,
    nomeVisualizacao,
    alternar,
    grupos,
    btnGrupo1,
    btnGrupo2,
    rotuloGrupos
  } = pagina._visualizacoesGeneros;

  const [
    periodos,
    controlePeriodo,
    modoPopularidade,
    focoPopularidade
  ] = await Promise.all([
    modulo.value('periodosGeneros'),
    modulo.value('viewof periodoGeneros'),
    modulo.value('viewof modoPopularidadeGeneros'),
    modulo.value('viewof generoEmFocoPopularidade')
  ]);

  const geral = periodos.find(
    p => p.inicio === 1900 && p.fim === 2026
  );

  const etapas = [
    geral,
    ...periodos
      .filter(p => p !== geral)
      .sort((a, b) => a.inicio - b.inicio)
  ].filter(Boolean);

  if (!etapas.length) {
    throw new Error(
      'Períodos de Gêneros não encontrados.'
    );
  }

  function selecionarGrupo(indice) {
    multiplos.dataset.grupo = String(indice);

    btnGrupo1.setAttribute(
      'aria-pressed',
      String(indice === 1)
    );

    btnGrupo2.setAttribute(
      'aria-pressed',
      String(indice === 2)
    );

    rotuloGrupos.textContent = indice === 1
      ? 'Popularidade · gêneros 1 a 10 de 19'
      : 'Popularidade · gêneros 11 a 19 de 19';

    if (focoPopularidade.value !== '') {
      focoPopularidade.value = '';

      focoPopularidade.dispatchEvent(
        new Event('input', {
          bubbles: true
        })
      );
    }
  }

  btnGrupo1.addEventListener(
    'click',
    () => selecionarGrupo(1)
  );

  btnGrupo2.addEventListener(
    'click',
    () => selecionarGrupo(2)
  );

  selecionarGrupo(1);

  function abrirVisualizacao(mostrarMultiplos) {
    principal.hidden = mostrarMultiplos;
    multiplos.hidden = !mostrarMultiplos;
    grupos.hidden = !mostrarMultiplos;

    nomeVisualizacao.textContent = mostrarMultiplos
      ? 'Popularidade dos gêneros'
      : 'Panorama dos gêneros';

    alternar.textContent = mostrarMultiplos
      ? '← Voltar aos gráficos gerais'
      : 'Ver popularidade · Small Multiples →';

    alternar.setAttribute(
      'aria-controls',
      mostrarMultiplos
        ? principal.id
        : multiplos.id
    );

    alternar.setAttribute(
      'aria-expanded',
      String(mostrarMultiplos)
    );

    if (mostrarMultiplos) {
      if (focoPopularidade.value !== '') {
        focoPopularidade.value = '';

        focoPopularidade.dispatchEvent(
          new Event('input', {
            bubbles: true
          })
        );
      }

      if (modoPopularidade.value !== 'multiplos') {
        modoPopularidade.value = 'multiplos';

        modoPopularidade.dispatchEvent(
          new Event('input', {
            bubbles: true
          })
        );
      }
    }
  }

  alternar.addEventListener('click', () => {
    abrirVisualizacao(multiplos.hidden);
  });

  abrirVisualizacao(false);

  let indiceAtual = 0;
  let indiceAplicado = -1;
  let reproduzindo = false;
  let quadro = null;
  let inicioAnimacao = null;
  let indicePartida = 0;
  let pendente = false;

  const limitar = (valor, minimo, maximo) =>
    Math.max(minimo, Math.min(maximo, valor));

  function geometria() {
    const inicio = (
      scrolly.getBoundingClientRect().top +
      window.scrollY
    );

    const topo = (
      parseFloat(getComputedStyle(fixo).top) || 0
    );

    const distancia = Math.max(
      1,
      scrolly.offsetHeight - fixo.offsetHeight
    );

    return {inicio, topo, distancia};
  }

  function posicao(indice) {
    const {
      inicio,
      topo,
      distancia
    } = geometria();

    return (
      inicio -
      topo +
      limitar(
        indice / etapas.length,
        0,
        1
      ) * distancia
    );
  }

  function atualizarInterface() {
    const periodo = etapas[indiceAtual];

    periodoVisivel.textContent = periodo.rotulo;
    anoVisivel.textContent = String(periodo.inicio);

    marcador.style.top = (
      `${
        indiceAtual /
        Math.max(1, etapas.length - 1) *
        100
      }%`
    );

    botao.textContent = reproduzindo
      ? '❚❚ Pausar'
      : '▶ Reproduzir';

    botao.setAttribute(
      'aria-pressed',
      String(reproduzindo)
    );
  }

  function definirIndice(indice) {
    indiceAtual = limitar(
      indice,
      0,
      etapas.length - 1
    );

    atualizarInterface();

    if (indiceAplicado === indiceAtual) return;

    indiceAplicado = indiceAtual;

    controlePeriodo.value = etapas[indiceAtual];

    controlePeriodo.dispatchEvent(
      new Event('input', {
        bubbles: true
      })
    );
  }

  function pausar() {
    reproduzindo = false;

    if (quadro !== null) {
      cancelAnimationFrame(quadro);
    }

    quadro = null;
    inicioAnimacao = null;

    atualizarInterface();
  }

  function atualizarPelaRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) pausar();
      return;
    }

    const {
      inicio,
      topo,
      distancia
    } = geometria();

    const progresso = limitar(
      (
        window.scrollY +
        topo -
        inicio
      ) / distancia,
      0,
      1
    );

    definirIndice(
      Math.min(
        etapas.length - 1,
        Math.floor(progresso * etapas.length)
      )
    );
  }

  function agendar() {
    if (pendente) return;

    pendente = true;

    requestAnimationFrame(atualizarPelaRolagem);
  }

  function animar(instante) {
    if (!reproduzindo) return;

    if (pagina.hidden) {
      pausar();
      return;
    }

    if (inicioAnimacao === null) {
      inicioAnimacao = instante;
    }

    const flutuante = (
      indicePartida +
      (instante - inicioAnimacao) / 1000
    );

    window.scrollTo({
      top: posicao(flutuante),
      behavior: 'instant'
    });

    if (flutuante >= etapas.length) {
      pausar();
      return;
    }

    quadro = requestAnimationFrame(animar);
  }

  botao.addEventListener('click', () => {
    if (reproduzindo) {
      return pausar();
    }

    indicePartida = indiceAtual === etapas.length - 1
      ? 0
      : indiceAtual;

    reproduzindo = true;
    inicioAnimacao = null;

    atualizarInterface();

    quadro = requestAnimationFrame(animar);
  });

  window.addEventListener(
    'scroll',
    agendar,
    {passive: true}
  );

  window.addEventListener(
    'resize',
    agendar
  );

  window.addEventListener(
    'wheel',
    () => {
      if (reproduzindo) pausar();
    },
    {passive: true}
  );

  window.addEventListener(
    'touchstart',
    () => {
      if (reproduzindo) pausar();
    },
    {passive: true}
  );

  window.addEventListener('keydown', evento => {
    if (
      reproduzindo &&
      [
        'PageDown',
        'PageUp',
        'ArrowDown',
        'ArrowUp',
        'Home',
        'End',
        ' '
      ].includes(evento.key)
    ) {
      pausar();
    }
  });

  definirIndice(0);
  agendar();
}