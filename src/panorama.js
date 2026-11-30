
function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== '') no.textContent = texto;
  return no;
}

function hostObservable(nome, classe = '') {
  const host = elemento('div', `panorama__host ${classe}`.trim());
  host.dataset.observable = nome;
  return host;
}

export function criarPaginaPanorama(aba) {
  const pagina = elemento('section', 'pagina pagina--panorama');
  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento('header', 'panorama__intro');
  const titulo = elemento('h2', 'pagina__titulo', aba.chamada);
  titulo.id = `titulo-${aba.id}`;

  intro.append(
    elemento(
      'div',
      'eyebrow',
      `${aba.numero ?? '02'} / ${(aba.nome ?? 'PANORAMA DO CINEMA').toUpperCase()}`
    ),
    titulo,
    elemento('p', 'pagina__descricao', aba.resumo)
  );

  const scrolly = elemento('section', 'panorama__scrolly');
  const fixo = elemento('div', 'panorama__fixo');
  const layout = elemento('div', 'panorama__layout');

  const timeline = elemento('aside', 'panorama__timeline');
  timeline.setAttribute(
    'aria-label',
    'Linha do tempo do panorama cinematográfico'
  );

  const trilho = elemento('div', 'panorama__trilho');
  const marcador = elemento('div', 'panorama__marcador');
  const ano = elemento('span', 'panorama__ano', '1900');

  marcador.append(ano);
  trilho.append(marcador);
  timeline.append(trilho);

  const palco = elemento('section', 'panorama__palco');
  const topo = elemento('div', 'panorama__topo');
  const identificacao = elemento('div', 'panorama__identificacao');
  const periodo = elemento(
    'span',
    'panorama__periodo',
    'Toda a história'
  );

  identificacao.append(
    elemento('strong', '', 'Panorama do Cinema'),
    periodo
  );

  const acoes = elemento('div', 'panorama__acoes');

  const limpar = elemento(
    'button',
    'panorama__botao panorama__botao--limpar',
    'Limpar filtros'
  );

  const reproduzir = elemento(
    'button',
    'panorama__botao panorama__botao--play',
    'Reproduzir história'
  );

  limpar.type = 'button';
  reproduzir.type = 'button';
  reproduzir.setAttribute('aria-pressed', 'false');

  acoes.append(limpar, reproduzir);
  topo.append(identificacao, acoes);

  const indicadores = elemento(
    'div',
    'panorama__indicadores'
  );

  indicadores.setAttribute(
    'aria-label',
    'Indicadores do período e dos filtros'
  );

  const navegacao = elemento(
    'div',
    'panorama__navegacao panorama__navegacao--graficos'
  );

  navegacao.setAttribute('role', 'group');
  navegacao.setAttribute(
    'aria-label',
    'Escolha os gráficos para ampliar'
  );

  const tituloSelecao = elemento(
    'span',
    'panorama__selecao-titulo',
    'Ampliar gráficos'
  );

  const opcoes = elemento('div', 'panorama__opcoes');

  const limparSelecao = elemento(
    'button',
    'panorama__limpar-selecao',
    'Mostrar todos'
  );

  limparSelecao.type = 'button';

  const cenas = elemento('div', 'panorama__cenas');

  const grade = elemento(
    'div',
    'panorama__grade panorama__grade--unificada'
  );

  const botoes = new Map();
  const paineis = new Map();
  const selecionados = new Set();

  const graficos = [
    {
      id: 'mapa',
      nome: 'Mapa mundial',
      celula: 'viewof mapaPanorama'
    },
    {
      id: 'treemap',
      nome: 'Gêneros',
      celula: 'graficoTreemapPanorama'
    },
    {
      id: 'evolucao',
      nome: 'Evolução',
      celula: 'graficoEvolucaoGenerosPanorama'
    },
    {
      id: 'dispersao',
      nome: 'Dispersão',
      celula: 'graficoDispersaoPanorama'
    },
    {
      id: 'histograma',
      nome: 'Notas',
      celula: 'graficoHistogramaPanorama'
    }
  ];

  function atualizarSelecao() {
    const quantidade = selecionados.size;
    const ordemSelecao = [...selecionados];

    grade.dataset.selecionados = String(quantidade);

    for (const grafico of graficos) {
      const item = paineis.get(grafico.id);
      const botao = botoes.get(grafico.id);
      const ativo = selecionados.has(grafico.id);

      item.hidden = quantidade > 0 && !ativo;

      botao.setAttribute(
        'aria-pressed',
        String(ativo)
      );

      if (ativo) {
        item.dataset.posicao = String(
          ordemSelecao.indexOf(grafico.id)
        );
      } else {
        delete item.dataset.posicao;
      }
    }

    limparSelecao.disabled = quantidade === 0;

    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }

  for (const grafico of graficos) {
    const botao = elemento(
      'button',
      'panorama__opcao-grafico',
      grafico.nome
    );

    botao.type = 'button';
    botao.setAttribute('aria-pressed', 'false');

    botao.setAttribute(
      'aria-controls',
      `panorama-grafico-${grafico.id}`
    );

    botao.addEventListener('click', () => {
      if (selecionados.has(grafico.id)) {
        selecionados.delete(grafico.id);
      } else {
        selecionados.add(grafico.id);
      }

      atualizarSelecao();
    });

    botoes.set(grafico.id, botao);
    opcoes.append(botao);

    const cartao = elemento(
      'section',
      `panorama__grafico panorama__grafico--${grafico.id}`
    );

    cartao.id = `panorama-grafico-${grafico.id}`;
    cartao.setAttribute('aria-label', grafico.nome);

    if (grafico.id === 'dispersao') {
      cartao.append(
        hostObservable(
          'viewof opcoesDispersaoPanorama',
          'panorama__controles-dispersao'
        )
      );
    }

    cartao.append(
      hostObservable(
        grafico.celula,
        'panorama__visualizacao'
      )
    );

    paineis.set(grafico.id, cartao);
    grade.append(cartao);
  }

  limparSelecao.addEventListener('click', () => {
    selecionados.clear();
    atualizarSelecao();
  });

  navegacao.append(
    tituloSelecao,
    opcoes,
    limparSelecao
  );

  cenas.append(grade);
  atualizarSelecao();

  const rodape = elemento(
    'p',
    'panorama__rodape',
    'Selecione países, gêneros, notas ou filmes para cruzar os filtros entre as visualizações.'
  );

  palco.append(
    topo,
    indicadores,
    navegacao,
    cenas,
    rodape
  );

  layout.append(timeline, palco);
  fixo.append(layout);
  scrolly.append(fixo);

  const recordistas = elemento(
    'section',
    'panorama__recordistas'
  );

  recordistas.append(
    elemento('div', 'eyebrow', 'RECORDISTAS'),
    elemento(
      'h3',
      'panorama__secao-titulo',
      'Destaques do cinema'
    ),
    elemento(
      'p',
      'panorama__secao-descricao',
      'Os rankings respeitam o período e os filtros selecionados. São calculados a partir da base individual de filmes.'
    )
  );

  const escolhaPeriodo = elemento(
    'div',
    'panorama__escolha-periodo'
  );

  const rotuloPeriodo = elemento(
    'label',
    'panorama__periodo-label',
    'Período dos rankings'
  );

  const seletorRankings = elemento(
    'select',
    'panorama__seletor-periodo'
  );

  seletorRankings.id = 'panorama-periodo-rankings';
  rotuloPeriodo.htmlFor = seletorRankings.id;

  escolhaPeriodo.append(
    rotuloPeriodo,
    seletorRankings
  );

  const rankings = elemento(
    'div',
    'panorama__rankings'
  );

  recordistas.append(
    escolhaPeriodo,
    rankings
  );

  pagina.append(
    intro,
    scrolly,
    recordistas
  );

  pagina._panorama = {
    ano,
    marcador,
    periodo,
    indicadores,
    limpar,
    reproduzir,
    botoes,
    paineis,
    scrolly,
    fixo,
    seletorRankings,
    rankings
  };

  return pagina;
}

function observarIndicadores(modulo, host, botaoLimpar) {
  const inteiro = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 0
  });

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const formatar = (valor, tipo = 'numero') =>
    Number.isFinite(valor)
      ? (
          tipo === 'moeda'
            ? moeda
            : tipo === 'inteiro'
              ? inteiro
              : numero
        ).format(valor)
      : '—';

  modulo.variable({
    fulfilled([dados, filtros]) {
      const itens = [
        [
          dados.quantidadeRotulo || 'Filmes contabilizados',
          formatar(dados.quantidade, 'inteiro')
        ],
        [
          'Países',
          formatar(dados.paises, 'inteiro')
        ],
        [
          'Gêneros',
          formatar(dados.generos, 'inteiro')
        ],
        [
          'Nota média',
          formatar(dados.notaMedia)
        ],
        [
          'Orçamento médio',
          formatar(dados.orcamentoMedio, 'moeda')
        ],
        [
          'Bilheteria somada',
          formatar(dados.bilheteriaTotal, 'moeda')
        ]
      ];

      const grade = elemento(
        'div',
        'panorama__kpis'
      );

      for (const [rotulo, valor] of itens) {
        const cartao = elemento(
          'div',
          'panorama__kpi'
        );

        cartao.append(
          elemento(
            'span',
            'panorama__kpi-nome',
            rotulo
          ),
          elemento(
            'strong',
            'panorama__kpi-valor',
            valor
          )
        );

        grade.append(cartao);
      }

      const aviso = elemento(
        'p',
        'panorama__fonte',
        `${dados.fonte ?? ''} · ${dados.observacao ?? ''}`
      );

      host.replaceChildren(grade, aviso);

      botaoLimpar.disabled = !(
        (filtros.paises?.length ?? 0) ||
        (filtros.generos?.length ?? 0) ||
        (filtros.filmes?.length ?? 0) ||
        (filtros.pessoas?.length ?? 0) ||
        Array.isArray(filtros.notas) ||
        filtros.areaDispersao
      );
    },

    rejected(erro) {
      console.error(
        'Falha nos indicadores do Panorama:',
        erro
      );
    }
  }).define(
    [
      'indicadoresPanorama',
      'filtrosAtivosPanorama'
    ],
    (indicadores, filtros) => [
      indicadores,
      filtros
    ]
  );
}

function observarRankings(modulo, host) {
  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const categorias = [
    {
      id: 'bilheteria',
      titulo: 'Maiores bilheterias',
      campo: 'bilheteria',
      formatar: valor => moeda.format(valor)
    },
    {
      id: 'lucro',
      titulo: 'Maiores lucros',
      campo: 'lucro',
      formatar: valor => moeda.format(valor)
    },
    {
      id: 'nota',
      titulo: 'Melhores avaliações',
      campo: 'nota',
      formatar: valor => `${numero.format(valor)} / 10`
    },
    {
      id: 'popularidade',
      titulo: 'Mais populares',
      campo: 'popularidade',
      formatar: valor => numero.format(valor)
    }
  ];

  function posterUrl(filme) {
    const caminho = String(
      filme.poster_url ?? ''
    ).trim();

    if (/^https?:\/\//i.test(caminho)) {
      return caminho;
    }

    if (caminho.startsWith('/')) {
      return `https://image.tmdb.org/t/p/w342${caminho}`;
    }

    return '';
  }

  modulo.variable({
    fulfilled([filmes, periodo]) {
      const titulo = elemento(
        'p',
        'panorama__rankings-periodo',
        periodo.rotulo
      );

      const grade = elemento(
        'div',
        'panorama__rankings-grade'
      );

      for (const categoria of categorias) {
        const valores = filmes
          .filter(d =>
            Number.isFinite(d[categoria.campo])
          )
          .sort(
            (a, b) =>
              b[categoria.campo] -
              a[categoria.campo] ||
              String(a.titulo).localeCompare(
                String(b.titulo),
                'pt-BR'
              )
          )
          .slice(0, 5);

        const cartao = elemento(
          'article',
          'panorama__ranking'
        );

        cartao.append(
          elemento(
            'h4',
            'panorama__ranking-titulo',
            categoria.titulo
          )
        );

        const lista = elemento(
          'ol',
          'panorama__ranking-lista'
        );

        for (const [indice, filme] of valores.entries()) {
          const item = elemento(
            'li',
            'panorama__ranking-item'
          );

          const posicao = elemento(
            'span',
            'panorama__ranking-posicao',
            String(indice + 1)
          );

          const info = elemento(
            'div',
            'panorama__ranking-info'
          );

          info.append(
            elemento(
              'strong',
              'panorama__ranking-nome',
              filme.titulo ||
                filme.titulo_original ||
                'Sem título'
            ),
            elemento(
              'span',
              'panorama__ranking-detalhe',
              `${filme.ano} · ${categoria.formatar(
                filme[categoria.campo]
              )}`
            )
          );

          if (indice === 0 && posterUrl(filme)) {
            const poster = document.createElement('img');

            poster.className = 'panorama__ranking-poster';
            poster.src = posterUrl(filme);
            poster.alt = `Pôster de ${filme.titulo ?? 'filme'}`;
            poster.loading = 'lazy';
            poster.onerror = () => poster.remove();

            item.append(poster);
          }

          item.append(posicao, info);
          lista.append(item);
        }

        if (!valores.length) {
          lista.append(
            elemento(
              'li',
              'panorama__ranking-vazio',
              'Nenhum filme disponível para esta seleção.'
            )
          );
        }

        cartao.append(lista);
        grade.append(cartao);
      }

      host.replaceChildren(titulo, grade);
    },

    rejected(erro) {
      console.error(
        'Falha nos rankings do Panorama:',
        erro
      );
    }
  }).define(
    [
      'filmesFiltradosPanorama',
      'periodoPanorama'
    ],
    (filmes, periodo) => [
      filmes,
      periodo
    ]
  );
}

export async function configurarScrollytellingPanorama(modulo) {
  const pagina = document.querySelector('#pagina-panorama');

  if (
    !pagina ||
    pagina.dataset.scrollyConfigurado === 'true'
  ) {
    return;
  }

  pagina.dataset.scrollyConfigurado = 'true';

  modulo.redefine(
    'periodosPanorama',
    ['d3'],
    d3 => [
      {
        inicio: 1900,
        fim: 2026,
        rotulo: 'Toda a história'
      },
      ...d3.range(1900, 2030, 10).map(inicio => ({
        inicio,
        fim: Math.min(inicio + 9, 2026),
        rotulo: `${inicio}–${Math.min(inicio + 9, 2026)}`
      }))
    ]
  );

  const ui = pagina._panorama;

  observarIndicadores(
    modulo,
    ui.indicadores,
    ui.limpar
  );

  observarRankings(
    modulo,
    ui.rankings
  );

  modulo.variable({
    fulfilled() {},

    rejected(erro) {
      console.error(
        'Falha na atualização do mapa do Panorama:',
        erro
      );
    }
  }).define(
    ['atualizacaoMapaPeriodoPanorama'],
    valor => valor
  );

  const [
    periodos,
    seletorPeriodo,
    estado,
    mapa,
    zoom,
    genero
  ] = await Promise.all([
    modulo.value('periodosPanorama'),
    modulo.value('viewof periodoPanorama'),
    modulo.value('estadoFiltrosPanorama'),
    modulo.value('viewof mapaPanorama'),
    modulo.value('viewof opcoesDispersaoPanorama'),
    modulo.value('viewof destaqueGeneroStreamPanorama')
  ]);

  const etapas = [
    ...periodos.filter(p =>
      p.inicio === 1900 &&
      p.fim === 2026
    ),
    ...periodos
      .filter(p =>
        !(p.inicio === 1900 && p.fim === 2026)
      )
      .sort((a, b) => a.inicio - b.inicio)
  ];

  if (!etapas.length) {
    throw new Error(
      'Períodos do Panorama não encontrados.'
    );
  }

  for (const [indice, faixa] of etapas.entries()) {
    const opcao = document.createElement('option');

    opcao.value = String(indice);
    opcao.textContent = faixa.rotulo;

    ui.seletorRankings.append(opcao);
  }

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
    return {
      inicio:
        ui.scrolly.getBoundingClientRect().top +
        window.scrollY,

      topo:
        parseFloat(getComputedStyle(ui.fixo).top) || 0,

      distancia: Math.max(
        1,
        ui.scrolly.offsetHeight -
        ui.fixo.offsetHeight
      )
    };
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

  function desenhar() {
    const atual = etapas[indiceAtual];

    ui.periodo.textContent = atual.rotulo;
    ui.seletorRankings.value = String(indiceAtual);

    ui.ano.textContent = indiceAtual === 0
      ? '1900'
      : String(atual.inicio);

    ui.marcador.style.top = `${
      indiceAtual /
      Math.max(1, etapas.length - 1) *
      100
    }%`;

    ui.reproduzir.textContent = reproduzindo
      ? 'Pausar'
      : 'Reproduzir história';

    ui.reproduzir.setAttribute(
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

    desenhar();

    if (indiceAplicado === indiceAtual) {
      return;
    }

    indiceAplicado = indiceAtual;

    seletorPeriodo.value = etapas[indiceAtual];

    seletorPeriodo.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  function pausar() {
    reproduzindo = false;

    if (quadro !== null) {
      cancelAnimationFrame(quadro);
    }

    quadro = null;
    inicioAnimacao = null;
    desenhar();
  }

  function atualizarPelaRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) {
        pausar();
      }
      return;
    }

    if (
      window.matchMedia('(max-width: 760px)').matches
    ) {
      return;
    }

    const {
      inicio,
      topo,
      distancia
    } = geometria();

    const deslocamento =
      window.scrollY + topo - inicio;

    if (deslocamento > distancia + 2) {
      return;
    }

    const progresso = limitar(
      deslocamento / distancia,
      0,
      1
    );

    definirIndice(
      Math.min(
        etapas.length - 1,
        Math.floor(
          progresso * etapas.length
        )
      )
    );
  }

  function agendar() {
    if (pendente) {
      return;
    }

    pendente = true;

    requestAnimationFrame(
      atualizarPelaRolagem
    );
  }

  function animar(instante) {
    if (!reproduzindo) {
      return;
    }

    if (pagina.hidden) {
      return pausar();
    }

    if (inicioAnimacao === null) {
      inicioAnimacao = instante;
    }

    const indice =
      indicePartida +
      (instante - inicioAnimacao) / 1000;

    if (indice >= etapas.length) {
      definirIndice(etapas.length - 1);
      return pausar();
    }

    if (
      window.matchMedia('(max-width: 760px)').matches
    ) {
      definirIndice(Math.floor(indice));
    } else {
      window.scrollTo({
        top: posicao(indice),
        behavior: 'instant'
      });
    }

    quadro = requestAnimationFrame(animar);
  }

  ui.limpar.addEventListener('click', () => {
    estado.value = {
      generos: [],
      filmes: [],
      pessoas: [],
      notas: null,
      areaDispersao: null
    };

    estado.dispatchEvent(
      new Event('input', {bubbles: true})
    );

    mapa.querySelector('rect')?.dispatchEvent(
      new MouseEvent('click', {bubbles: true})
    );

    zoom.value = {
      zoom: null,
      filmeAberto: null
    };

    zoom.dispatchEvent(
      new Event('input', {bubbles: true})
    );

    genero.value = 'Todos';

    genero.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  ui.seletorRankings.addEventListener('change', () => {
    if (reproduzindo) {
      pausar();
    }

    definirIndice(
      Number(ui.seletorRankings.value)
    );
  });

  seletorPeriodo.addEventListener('input', () => {
    const indice = etapas.findIndex(p =>
      p.inicio === seletorPeriodo.value?.inicio &&
      p.fim === seletorPeriodo.value?.fim
    );

    if (indice >= 0) {
      indiceAtual = indice;
      indiceAplicado = indice;
      desenhar();
    }
  });

  ui.reproduzir.addEventListener('click', () => {
    if (reproduzindo) {
      return pausar();
    }

    indicePartida =
      indiceAtual === etapas.length - 1
        ? 0
        : indiceAtual;

    reproduzindo = true;
    inicioAnimacao = null;
    desenhar();

    quadro = requestAnimationFrame(animar);
  });

  window.addEventListener(
    'scroll',
    agendar,
    {passive: true}
  );

  window.addEventListener('resize', agendar);

  for (const tipo of ['wheel', 'touchstart']) {
    window.addEventListener(
      tipo,
      () => {
        if (reproduzindo) {
          pausar();
        }
      },
      {passive: true}
    );
  }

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
