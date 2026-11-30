
function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  no.textContent = texto;
  return no;
}

function hostObservable(nome, classe = '') {
  const host = elemento('div', `economia__host ${classe}`.trim());
  host.dataset.observable = nome;
  return host;
}

export function criarPaginaEconomia(aba) {
  const pagina = elemento('section', 'pagina pagina--economia');
  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento('header', 'economia__intro');
  const titulo = elemento('h2', 'pagina__titulo', aba.chamada);
  titulo.id = `titulo-${aba.id}`;

  intro.append(
    elemento('div', 'eyebrow', '04 / ECONOMIA DO CINEMA'),
    titulo,
    elemento('p', 'pagina__descricao', aba.resumo)
  );

  const scrolly = elemento('section', 'economia__scrolly');
  const fixo = elemento('div', 'economia__fixo');
  const layout = elemento('div', 'economia__layout');

  const timeline = elemento('aside', 'economia__timeline');
  timeline.setAttribute(
    'aria-label',
    'Linha do tempo da economia cinematográfica'
  );

  const trilho = elemento('div', 'economia__trilho');
  const marcador = elemento('div', 'economia__marcador');

  marcador.append(elemento('span', 'economia__ano', '1900'));
  trilho.append(marcador);
  timeline.append(trilho);

  const palco = elemento('section', 'economia__palco');
  const topo = elemento('div', 'economia__topo');
  const identificacao = elemento('div', 'economia__identificacao');

  identificacao.append(
    elemento('strong', 'economia__titulo', 'Panorama econômico'),
    elemento('span', 'economia__periodo', 'Toda a história')
  );

  const acoes = elemento('div', 'economia__acoes');

  const limpar = elemento(
    'button',
    'economia__botao economia__botao--limpar',
    'Limpar filtros'
  );

  const reproduzir = elemento(
    'button',
    'economia__botao economia__botao--play',
    'Reproduzir história'
  );

  limpar.type = 'button';
  reproduzir.type = 'button';
  reproduzir.setAttribute('aria-pressed', 'false');

  acoes.append(limpar, reproduzir);
  topo.append(identificacao, acoes);

  const indicadores = elemento('div', 'economia__indicadores');

  indicadores.setAttribute(
    'aria-label',
    'Indicadores econômicos da seleção'
  );

  const grupos = [
    {
      id: 'financeiro',
      rotulo: 'Orçamento e resultados',
      graficos: [
        [
          'dispersao',
          'Orçamento × bilheteria',
          'graficoDispersaoEconomia'
        ],
        [
          'lucros',
          'Distribuição de lucros e prejuízos',
          'graficoDistribuicaoLucros'
        ]
      ]
    },
    {
      id: 'comparativo',
      rotulo: 'Gêneros, ranking e continentes',
      graficos: [
        [
          'generos',
          'Investimento por gênero',
          'graficoInvestimentoGeneros'
        ],
        [
          'continentes',
          'Participação por continente',
          'graficoContinentes'
        ],
        [
          'ranking',
          'Maiores orçamentos',
          'graficoMaioresOrcamentos'
        ]
      ]
    }
  ];

  const navegacao = elemento('nav', 'economia__navegacao');

  navegacao.setAttribute(
    'aria-label',
    'Grupos de visualizações econômicas'
  );

  const cenas = elemento('div', 'economia__cenas');
  const botoes = new Map();
  const paineis = new Map();

  for (const [indice, grupo] of grupos.entries()) {
    const botao = elemento(
      'button',
      'economia__aba',
      grupo.rotulo
    );

    botao.type = 'button';

    botao.setAttribute(
      'aria-controls',
      `economia-grupo-${grupo.id}`
    );

    botao.setAttribute(
      'aria-pressed',
      String(indice === 0)
    );

    navegacao.append(botao);
    botoes.set(grupo.id, botao);

    const cena = elemento(
      'section',
      `economia__grupo economia__grupo--${grupo.id}`
    );

    cena.id = `economia-grupo-${grupo.id}`;
    cena.setAttribute('aria-label', grupo.rotulo);
    cena.hidden = indice !== 0;

    const grade = elemento(
      'div',
      `economia__grade economia__grade--${grupo.id}`
    );

    for (const [id, rotulo, celula] of grupo.graficos) {
      const visualizacao = elemento(
        'section',
        `economia__visualizacao economia__visualizacao--${id}`
      );

      visualizacao.setAttribute('aria-label', rotulo);

      if (grupo.id === 'comparativo') {
        const ferramentas = elemento(
          'div',
          'economia__ferramentas'
        );

        const ampliar = elemento(
          'button',
          'economia__ampliar',
          'Ampliar'
        );

        ampliar.type = 'button';
        ampliar.setAttribute('aria-label', `Ampliar ${rotulo}`);
        ampliar.setAttribute('aria-pressed', 'false');

        ampliar.addEventListener('click', () => {
          const aberto = grade.dataset.expandido === id;

          if (aberto) {
            delete grade.dataset.expandido;
          } else {
            grade.dataset.expandido = id;
          }

          for (const botao of grade.querySelectorAll('.economia__ampliar')) {
            const ativo = !aberto && botao === ampliar;

            botao.textContent = ativo ? 'Reduzir' : 'Ampliar';
            botao.setAttribute('aria-pressed', String(ativo));
          }

          requestAnimationFrame(() => {
            window.dispatchEvent(new Event('resize'));
          });
        });

        ferramentas.append(ampliar);
        visualizacao.append(ferramentas);
      }

      if (id === 'dispersao') {
        visualizacao.append(
          hostObservable(
            'viewof opcoesDispersaoEconomia',
            'economia__zoom'
          )
        );
      }

      visualizacao.append(
        hostObservable(celula, 'economia__grafico')
      );

      grade.append(visualizacao);
    }

    cena.append(grade);
    cenas.append(cena);
    paineis.set(grupo.id, cena);
  }

  const rodape = elemento(
    'div',
    'economia__rodape',
    'Clique nos gráficos para filtrar. Shift + clique permite selecionar múltiplos itens.'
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

  const historicos = elemento('section', 'economia__historicos');

  historicos.append(
    hostObservable('painelRankingsHistoricos')
  );

  pagina.append(intro, scrolly, historicos);

  pagina._economia = {
    palco,
    botoes,
    paineis,
    indicadores,
    limpar,
    reproduzir,
    periodo: identificacao.querySelector('.economia__periodo'),
    ano: marcador.querySelector('.economia__ano'),
    marcador
  };

  return pagina;
}

function configurarDadosEconomia(modulo) {
  modulo.redefine(
    'regioesEconomia',
    ['continentesPorPais'],
    continentesPorPais => {
      const nomesContinentes = {
        'África': 'Africa',
        'América': 'Americas',
        'Ásia': 'Asia',
        'Europa': 'Europe',
        'Oceania': 'Oceania'
      };

      return Array.from(
        continentesPorPais.entries(),
        ([codigo, continente]) => ({
          'alpha-2': codigo,
          region: nomesContinentes[continente] ?? ''
        })
      );
    }
  );

  modulo.redefine(
    'filtrarEconomia',
    ['obterContinentes', 'intervalosLucro'],
    (obterContinentes, intervalosLucro) => (filmes, filtros = {}) => {
      const {
        generos = [],
        intervalos = [],
        continentes = [],
        filmes: ids = []
      } = filtros;

      const faixas = intervalosLucro.filter(faixa =>
        intervalos.some(id => Number(id) === faixa.id)
      );

      return filmes.filter(filme => {
        if (
          generos.length &&
          !filme.generos.some(g => generos.includes(g))
        ) {
          return false;
        }

        if (
          continentes.length &&
          !obterContinentes(filme).some(c => continentes.includes(c))
        ) {
          return false;
        }

        if (
          faixas.length &&
          !faixas.some(faixa =>
            Number.isFinite(filme.lucro) &&
            filme.lucro >= faixa.min &&
            filme.lucro < faixa.max
          )
        ) {
          return false;
        }

        if (
          ids.length &&
          !ids.some(id =>
            String(id) === String(filme.id_tmdb)
          )
        ) {
          return false;
        }

        return true;
      });
    }
  );
}

function observarIndicadores(modulo, host, limpar) {
  const formatoNumero = new Intl.NumberFormat('pt-BR');

  const formatoMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const formatoExato = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  const formatoPorcentagem = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    maximumFractionDigits: 1
  });

  const dinheiro = valor =>
    Number.isFinite(valor)
      ? formatoMoeda.format(valor)
      : '—';

  modulo.variable({
    fulfilled([indicadores, filmes, filtros]) {
      const bilheterias = filmes.filter(d =>
        Number.isFinite(d.bilheteria)
      );

      const bilheteriaMedia = bilheterias.length
        ? bilheterias.reduce(
            (total, d) => total + d.bilheteria,
            0
          ) / bilheterias.length
        : null;

      const recorde = bilheterias.length
        ? bilheterias.reduce(
            (maior, atual) =>
              atual.bilheteria > maior.bilheteria
                ? atual
                : maior
          )
        : null;

      const itens = [
        [
          'Filmes analisados',
          formatoNumero.format(indicadores.quantidade),
          `${indicadores.quantidade} filmes na seleção`
        ],
        [
          'Orçamento médio',
          dinheiro(indicadores.orcamentoMedio),
          Number.isFinite(indicadores.orcamentoMedio)
            ? formatoExato.format(indicadores.orcamentoMedio)
            : 'Indisponível'
        ],
        [
          'Bilheteria média',
          dinheiro(bilheteriaMedia),
          Number.isFinite(bilheteriaMedia)
            ? formatoExato.format(bilheteriaMedia)
            : 'Indisponível'
        ],
        [
          'Lucro médio',
          dinheiro(indicadores.lucroMedio),
          Number.isFinite(indicadores.lucroMedio)
            ? formatoExato.format(indicadores.lucroMedio)
            : 'Indisponível'
        ],
        [
          'Filmes lucrativos',
          Number.isFinite(indicadores.percentualLucrativos)
            ? formatoPorcentagem.format(
                indicadores.percentualLucrativos
              )
            : '—',
          `${indicadores.quantidadeResultados} filmes com resultado financeiro`
        ],
        [
          'Maior bilheteria',
          dinheiro(recorde?.bilheteria),
          recorde
            ? `${recorde.titulo}: ${formatoExato.format(recorde.bilheteria)}`
            : 'Indisponível'
        ]
      ];

      const grade = elemento('div', 'economia__kpis');

      for (const [titulo, valor, dica] of itens) {
        const cartao = elemento('div', 'economia__kpi');

        cartao.title = dica;

        cartao.append(
          elemento('span', 'economia__kpi-nome', titulo),
          elemento('strong', 'economia__kpi-valor', valor)
        );

        grade.append(cartao);
      }

      const selecionados = [
        'generos',
        'intervalos',
        'continentes',
        'filmes'
      ].reduce(
        (total, campo) =>
          total + (filtros[campo]?.length ?? 0),
        0
      );

      limpar.disabled = selecionados === 0;

      limpar.title = selecionados
        ? `${selecionados} seleções ativas`
        : 'Nenhum filtro ativo';

      host.replaceChildren(grade);
    },

    rejected(erro) {
      console.error(
        'Falha nos indicadores da Economia:',
        erro
      );
    }
  }).define(
    [
      'indicadoresEconomia',
      'dadosFiltradosEconomia',
      'filtrosEconomia'
    ],
    (...valores) => valores
  );
}

export async function configurarScrollytellingEconomia(modulo) {
  const pagina = document.querySelector('#pagina-economia');

  if (
    !pagina ||
    pagina.dataset.scrollyConfigurado === 'true'
  ) {
    return;
  }

  pagina.dataset.scrollyConfigurado = 'true';

  configurarDadosEconomia(modulo);

  const ui = pagina._economia;
  const scrolly = pagina.querySelector('.economia__scrolly');
  const fixo = pagina.querySelector('.economia__fixo');

  observarIndicadores(
    modulo,
    ui.indicadores,
    ui.limpar
  );

  for (const [id, botao] of ui.botoes) {
    botao.addEventListener('click', () => {
      for (const [chave, cena] of ui.paineis) {
        cena.hidden = chave !== id;

        ui.botoes.get(chave).setAttribute(
          'aria-pressed',
          String(chave === id)
        );
      }

      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
      });
    });
  }

  const [
    periodos,
    seletorPeriodo,
    estado,
    opcoes
  ] = await Promise.all([
    modulo.value('periodosEconomia'),
    modulo.value('viewof periodoEconomia'),
    modulo.value('estadoEconomia'),
    modulo.value('viewof opcoesDispersaoEconomia')
  ]);

  ui.limpar.addEventListener('click', () => {
    estado.value = {
      generos: [],
      intervalos: [],
      continentes: [],
      filmes: []
    };

    estado.dispatchEvent(
      new Event('input', {bubbles: true})
    );

    opcoes.value = {
      zoom: null,
      filmeAberto: null
    };

    opcoes.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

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
    throw new Error('Períodos da Economia não encontrados.');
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
    const inicio =
      scrolly.getBoundingClientRect().top + window.scrollY;

    const topo = parseFloat(getComputedStyle(fixo).top) || 0;

    const distancia = Math.max(
      1,
      scrolly.offsetHeight - fixo.offsetHeight
    );

    return {inicio, topo, distancia};
  }

  function posicao(indice) {
    const {inicio, topo, distancia} = geometria();

    return inicio - topo +
      limitar(indice / etapas.length, 0, 1) * distancia;
  }

  function atualizarInterface() {
    const periodo = etapas[indiceAtual];

    ui.periodo.textContent = periodo.rotulo;

    ui.ano.textContent = indiceAtual === 0
      ? '1900'
      : String(periodo.inicio);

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

    atualizarInterface();

    if (indiceAplicado === indiceAtual) return;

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
    atualizarInterface();
  }

  function atualizarPelaRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) pausar();
      return;
    }

    const {inicio, topo, distancia} = geometria();

    const progresso = limitar(
      (window.scrollY + topo - inicio) / distancia,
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
    if (pagina.hidden) return pausar();

    if (inicioAnimacao === null) {
      inicioAnimacao = instante;
    }

    const flutuante =
      indicePartida + (instante - inicioAnimacao) / 1000;

    window.scrollTo({
      top: posicao(flutuante),
      behavior: 'instant'
    });

    if (flutuante >= etapas.length) {
      return pausar();
    }

    quadro = requestAnimationFrame(animar);
  }

  ui.reproduzir.addEventListener('click', () => {
    if (reproduzindo) return pausar();

    indicePartida =
      indiceAtual === etapas.length - 1
        ? 0
        : indiceAtual;

    reproduzindo = true;
    inicioAnimacao = null;
    atualizarInterface();

    quadro = requestAnimationFrame(animar);
  });

  window.addEventListener('scroll', agendar, {passive: true});
  window.addEventListener('resize', agendar);

  window.addEventListener('wheel', () => {
    if (reproduzindo) pausar();
  }, {passive: true});

  window.addEventListener('touchstart', () => {
    if (reproduzindo) pausar();
  }, {passive: true});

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
