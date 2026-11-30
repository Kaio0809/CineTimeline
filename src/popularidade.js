
function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);

  if (classe) no.className = classe;
  if (texto) no.textContent = texto;

  return no;
}

function hostObservable(nome, classe = '') {
  const no = elemento(
    'div',
    `popularidade__host ${classe}`.trim()
  );

  no.dataset.observable = nome;

  return no;
}

export function criarPaginaPopularidade(aba) {
  const pagina = elemento(
    'section',
    'pagina pagina--popularidade'
  );

  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento(
    'header',
    'popularidade__intro'
  );

  const titulo = elemento(
    'h2',
    'pagina__titulo',
    aba.chamada
  );

  titulo.id = `titulo-${aba.id}`;

  intro.append(
    elemento(
      'div',
      'eyebrow',
      `${aba.numero} / ${aba.nome.toUpperCase()}`
    ),
    titulo,
    elemento(
      'p',
      'pagina__descricao',
      aba.resumo
    )
  );

  const scrolly = elemento(
    'section',
    'popularidade__scrolly'
  );

  const fixo = elemento(
    'div',
    'popularidade__fixo'
  );

  const layout = elemento(
    'div',
    'popularidade__layout'
  );

  const timeline = elemento(
    'aside',
    'popularidade__timeline'
  );

  timeline.setAttribute(
    'aria-label',
    'Linha do tempo de popularidade e avaliação'
  );

  const trilho = elemento(
    'div',
    'popularidade__trilho'
  );

  const marcador = elemento(
    'div',
    'popularidade__marcador'
  );

  const ano = elemento(
    'span',
    'popularidade__ano',
    '1900'
  );

  marcador.append(ano);
  trilho.append(marcador);
  timeline.append(trilho);

  const palco = elemento(
    'section',
    'popularidade__palco'
  );

  const topo = elemento(
    'div',
    'popularidade__topo'
  );

  const identificacao = elemento(
    'div',
    'popularidade__identificacao'
  );

  const periodo = elemento(
    'span',
    'popularidade__periodo',
    'Toda a história'
  );

  identificacao.append(
    elemento(
      'strong',
      '',
      'Popularidade e Avaliação'
    ),
    periodo
  );

  const botoesAcoes = elemento(
    'div',
    'popularidade__acoes'
  );

  const limpar = elemento(
    'button',
    'popularidade__botao popularidade__limpar',
    'Limpar filtros'
  );

  const reproduzir = elemento(
    'button',
    'popularidade__botao popularidade__reproduzir',
    'Reproduzir história'
  );

  limpar.type = 'button';
  reproduzir.type = 'button';

  reproduzir.setAttribute(
    'aria-pressed',
    'false'
  );

  botoesAcoes.append(limpar, reproduzir);
  topo.append(identificacao, botoesAcoes);

  const indicadores = elemento(
    'div',
    'popularidade__indicadores'
  );

  const navegacao = elemento(
    'nav',
    'popularidade__navegacao'
  );

  navegacao.setAttribute(
    'aria-label',
    'Grupos de gráficos'
  );

  const cenas = elemento(
    'div',
    'popularidade__cenas'
  );

  const grupos = [
    {
      id: 'evolucao',
      rotulo: 'Evolução temporal',
      graficos: [
        [
          'notas',
          'graficoNotaMedia'
        ],
        [
          'media',
          'graficoPopularidadeMedia'
        ]
      ]
    },
    {
      id: 'distribuicoes',
      rotulo: 'Distribuições',
      graficos: [
        [
          'boxplot',
          'graficoBoxplotPopularidade'
        ],
        [
          'histograma',
          'graficoDistribuicaoNotas'
        ]
      ]
    },
    {
      id: 'relacoes',
      rotulo: 'Relações e gêneros',
      graficos: [
        [
          'generos',
          'graficoEvolucaoGeneros'
        ],
        [
          'dispersao',
          'graficoDispersaoPopularidade'
        ]
      ]
    }
  ];

  const botoesGrupos = new Map();
  const paineis = new Map();

  for (const [indice, grupo] of grupos.entries()) {
    const botao = elemento(
      'button',
      'popularidade__aba',
      grupo.rotulo
    );

    botao.type = 'button';

    botao.setAttribute(
      'aria-pressed',
      String(indice === 0)
    );

    botao.setAttribute(
      'aria-controls',
      `popularidade-grupo-${grupo.id}`
    );

    botoesGrupos.set(grupo.id, botao);
    navegacao.append(botao);

    const cena = elemento(
      'section',
      `popularidade__grupo popularidade__grupo--${grupo.id}`
    );

    cena.id = `popularidade-grupo-${grupo.id}`;
    cena.hidden = indice !== 0;

    cena.setAttribute(
      'aria-label',
      grupo.rotulo
    );

    const grade = elemento(
      'div',
      `popularidade__grade popularidade__grade--${grupo.id}`
    );

    for (const [id, celula] of grupo.graficos) {
      const item = elemento(
        'section',
        `popularidade__grafico popularidade__grafico--${id}`
      );

      if (id === 'dispersao') {
        item.append(
          hostObservable(
            'viewof opcoesDispersaoPopularidade',
            'popularidade__controles'
          )
        );
      }

      item.append(
        hostObservable(
          celula,
          'popularidade__visualizacao'
        )
      );

      grade.append(item);
    }

    cena.append(grade);
    cenas.append(cena);

    paineis.set(grupo.id, cena);
  }

  const rodape = elemento(
    'p',
    'popularidade__rodape',
    'Clique nos gráficos para filtrar. Shift + clique adiciona outra seleção.'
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

  const historicos = elemento(
    'section',
    'popularidade__historicos'
  );

  historicos.append(
    elemento(
      'h3',
      '',
      'Destaques de toda a história'
    )
  );

  const gradeRankings = elemento(
    'div',
    'popularidade__rankings'
  );

  gradeRankings.append(
    hostObservable('graficoRankingPopularidade'),
    hostObservable('graficoRankingNotas')
  );

  historicos.append(gradeRankings);

  pagina.append(
    intro,
    scrolly,
    historicos
  );

  pagina._popularidade = {
    ano,
    marcador,
    periodo,
    indicadores,
    limpar,
    reproduzir,
    botoesGrupos,
    paineis,
    scrolly,
    fixo
  };

  return pagina;
}

function observarIndicadores(modulo, host, botaoLimpar) {
  const fmt = valor =>
    Number.isFinite(valor)
      ? new Intl.NumberFormat('pt-BR', {
          maximumFractionDigits: 2
        }).format(valor)
      : '—';

  modulo.variable({
    fulfilled([d, filtros]) {
      const itens = [
        [
          'Nota média',
          Number.isFinite(d.notaMedia)
            ? `${fmt(d.notaMedia)} / 10`
            : '—',
          `${d.quantidadeNotas} avaliados`
        ],
        [
          'Popularidade média',
          fmt(d.popularidadeMedia),
          `${d.quantidadePopularidade} filmes`
        ],
        [
          'Filme mais popular',
          d.maisPopular?.titulo || '—',
          d.maisPopular
            ? `Popularidade: ${fmt(d.maisPopular.popularidade)}`
            : 'Sem dados'
        ],
        [
          'Filme mais bem avaliado',
          d.melhorAvaliado?.titulo || '—',
          d.melhorAvaliado
            ? `Nota: ${fmt(d.melhorAvaliado.nota)}`
            : 'Sem dados'
        ]
      ];

      const linha = elemento(
        'div',
        'popularidade__kpis'
      );

      for (const [nome, valor, detalhe] of itens) {
        const cartao = elemento(
          'div',
          'popularidade__kpi'
        );

        cartao.title = detalhe;

        cartao.append(
          elemento(
            'span',
            'popularidade__kpi-nome',
            nome
          ),
          elemento(
            'strong',
            'popularidade__kpi-valor',
            valor
          ),
          elemento(
            'span',
            'popularidade__kpi-detalhe',
            detalhe
          )
        );

        linha.append(cartao);
      }

      host.replaceChildren(linha);

      botaoLimpar.disabled = !Object.values(filtros).some(
        valor =>
          Array.isArray(valor) &&
          valor.length > 0
      );
    },

    rejected(erro) {
      console.error(
        'Indicadores de Popularidade:',
        erro
      );
    }
  }).define(
    [
      'indicadoresPopularidade',
      'filtrosPopularidade'
    ],
    (a, b) => [a, b]
  );
}

export async function configurarScrollytellingPopularidade(modulo) {
  const pagina = document.querySelector(
    '#pagina-popularidade'
  );

  if (
    !pagina ||
    pagina.dataset.scrollyConfigurado === 'true'
  ) {
    return;
  }

  pagina.dataset.scrollyConfigurado = 'true';

  const ui = pagina._popularidade;

  observarIndicadores(
    modulo,
    ui.indicadores,
    ui.limpar
  );

  for (const [id, botao] of ui.botoesGrupos) {
    botao.addEventListener('click', () => {
      for (const [chave, painel] of ui.paineis) {
        painel.hidden = chave !== id;

        ui.botoesGrupos.get(chave).setAttribute(
          'aria-pressed',
          String(chave === id)
        );
      }

      requestAnimationFrame(() => {
        window.dispatchEvent(
          new Event('resize')
        );
      });
    });
  }

  const [
    periodos,
    seletorPeriodo,
    estado
  ] = await Promise.all([
    modulo.value('periodosPopularidade'),
    modulo.value('viewof periodoPopularidade'),
    modulo.value('estadoPopularidade')
  ]);

  const geral = periodos.find(
    p =>
      p.inicio === 1900 &&
      p.fim === 2026
  );

  const etapas = [
    geral,
    ...periodos
      .filter(p => p !== geral)
      .sort(
        (a, b) => a.inicio - b.inicio
      )
  ].filter(Boolean);

  if (!etapas.length) {
    throw new Error(
      'Períodos de Popularidade não encontrados.'
    );
  }

  let indiceAtual = 0;
  let indiceAplicado = -1;
  let reproduzindo = false;
  let quadro = null;
  let inicioAnimacao = null;
  let indicePartida = 0;
  let pendente = false;

  const limitar = (valor, min, max) =>
    Math.max(
      min,
      Math.min(max, valor)
    );

  function geometria() {
    const inicio =
      ui.scrolly.getBoundingClientRect().top +
      window.scrollY;

    const topo =
      parseFloat(
        getComputedStyle(ui.fixo).top
      ) || 0;

    const distancia = Math.max(
      1,
      ui.scrolly.offsetHeight -
      ui.fixo.offsetHeight
    );

    return {
      inicio,
      topo,
      distancia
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
    ui.periodo.textContent =
      etapas[indiceAtual].rotulo;

    ui.ano.textContent =
      indiceAtual === 0
        ? '1900'
        : String(
            etapas[indiceAtual].inicio
          );

    ui.marcador.style.top = `${
      indiceAtual /
      Math.max(1, etapas.length - 1) *
      100
    }%`;

    ui.reproduzir.textContent =
      reproduzindo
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

    if (indiceAtual === indiceAplicado) {
      return;
    }

    indiceAplicado = indiceAtual;

    const anterior = estado.value;

    if (
      anterior.anos?.length ||
      anterior.filmes?.length
    ) {
      estado.value = {
        ...anterior,
        anos: [],
        filmes: []
      };

      estado.dispatchEvent(
        new Event('input', {
          bubbles: true
        })
      );
    }

    seletorPeriodo.value =
      etapas[indiceAtual];

    seletorPeriodo.dispatchEvent(
      new Event('input', {
        bubbles: true
      })
    );
  }

  function pausar() {
    reproduzindo = false;

    if (quadro != null) {
      cancelAnimationFrame(quadro);
    }

    quadro = null;
    inicioAnimacao = null;

    desenhar();
  }

  function atualizarRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) {
        pausar();
      }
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
      atualizarRolagem
    );
  }

  function animar(instante) {
    if (!reproduzindo) {
      return;
    }

    if (pagina.hidden) {
      return pausar();
    }

    if (inicioAnimacao == null) {
      inicioAnimacao = instante;
    }

    const indice =
      indicePartida +
      (instante - inicioAnimacao) / 1000;

    window.scrollTo({
      top: posicao(indice),
      behavior: 'instant'
    });

    if (indice >= etapas.length) {
      return pausar();
    }

    quadro = requestAnimationFrame(
      animar
    );
  }

  ui.limpar.addEventListener('click', () => {
    estado.value = {
      generos: [],
      notas: [],
      anos: [],
      filmes: []
    };

    estado.dispatchEvent(
      new Event('input', {
        bubbles: true
      })
    );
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

    quadro = requestAnimationFrame(
      animar
    );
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

  for (const tipo of [
    'wheel',
    'touchstart'
  ]) {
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

  window.addEventListener(
    'keydown',
    evento => {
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
    }
  );

  definirIndice(0);
  agendar();
}
