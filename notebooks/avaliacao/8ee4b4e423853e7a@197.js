function _1(md){return(
md`# CineTimeline - Avaliações`
)}

function _dados(FileAttachment){return(
FileAttachment('filmes_completos.csv').csv({typed: true})
)}

function _generosFilmes(FileAttachment){return(
FileAttachment('generos.csv').csv({typed: true})
)}

function _listaGeneros(d3){return(
[
  'Ação', 'Aventura', 'Animação', 'Comédia',
  'Crime', 'Documentário', 'Drama', 'Família',
  'Fantasia', 'História', 'Terror', 'Música',
  'Mistério', 'Romance', 'Ficção científica',
  'Cinema TV', 'Thriller', 'Guerra', 'Faroeste'
].sort(d3.ascending)
)}

function _coresGeneros(d3,listaGeneros){return(
d3.scaleOrdinal()
  .domain(listaGeneros)
  .range([
    '#d90429', '#ff8c00', '#eab308',
    '#16a34a', '#0891b2', '#2563eb',
    '#7c3aed', '#db2777', '#854d0e',
    '#0f766e', '#84cc16', '#f43f5e',
    '#475569', '#ca8a04', '#ea580c',
    '#0369a1', '#a16207', '#15803d',
    '#6d28d9'
  ])
)}

function _generosPorFilme(listaGeneros,d3,generosFilmes)
{
  const normalizar = texto => String(texto ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const validos = new Map(
    listaGeneros.map(g => [normalizar(g), g])
  );

  return d3.rollup(
    generosFilmes.map(d => ({
      id: d.id_tmdb,
      genero: validos.get(normalizar(d.generos))
    })).filter(d => d.genero && d.id != null),
    grupo => [...new Set(grupo.map(d => d.genero))],
    d => d.id
  );
}


function _dadosPopularidade(dados,generosPorFilme)
{
  const filmes = [...new Map(
    dados.filter(d => d.id_tmdb != null)
      .map(d => [d.id_tmdb, d])
  ).values()];

  return filmes
    .filter(d => d.ano >= 1900 && d.ano <= 2026)
    .map(d => ({
      ...d,
      nota: Number.isFinite(d.nota) &&
        d.nota > 0 && d.nota <= 10
          ? d.nota : null,
      popularidade: Number.isFinite(d.popularidade) &&
        d.popularidade >= 0
          ? d.popularidade : null,
      generos: generosPorFilme.get(d.id_tmdb) ?? []
    }));
}


function _periodosPopularidade(d3){return(
[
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
)}

function _estadoPopularidade()
{
  const elemento = document.createElement('div');

  elemento.value = {
    generos: [],
    notas: [],
    anos: [],
    filmes: []
  };

  return elemento;
}


function _filtrosPopularidade(Generators,estadoPopularidade){return(
Generators.input(estadoPopularidade)
)}

function _selecionarPopularidade(estadoPopularidade,Event){return(
(campo, valor, event) => {
  const estado = estadoPopularidade.value;
  const selecao = new Set(estado[campo] ?? []);

  if (event.shiftKey) {
    if (selecao.has(valor)) {
      selecao.delete(valor);
    } else {
      selecao.add(valor);
    }
  } else {
    if (selecao.size === 1 && selecao.has(valor)) {
      selecao.clear();
    } else {
      selecao.clear();
      selecao.add(valor);
    }
  }

  estadoPopularidade.value = {
    ...estado,
    [campo]: [...selecao]
  };

  estadoPopularidade.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _limparFiltroPopularidade(estadoPopularidade,Event){return(
campo => {
  estadoPopularidade.value = {
    ...estadoPopularidade.value,
    [campo]: []
  };

  estadoPopularidade.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _faixaNota(){return(
nota =>
  Number.isFinite(nota)
    ? Math.min(19, Math.max(0, Math.floor(nota * 2)))
    : null
)}

function _filtrarPopularidade(faixaNota){return(
(
  filmes,
  {
    generos = [],
    notas = [],
    anos = [],
    filmes: ids = []
  } = {}
) => filmes.filter(d =>
  (!generos.length ||
    d.generos.some(g => generos.includes(g))) &&
  (!notas.length ||
    notas.includes(faixaNota(d.nota))) &&
  (!anos.length ||
    anos.includes(d.ano)) &&
  (!ids.length ||
    ids.includes(d.id_tmdb))
)
)}

function _dadosPeriodoPopularidade(dadosPopularidade,periodoPopularidade){return(
dadosPopularidade.filter(d =>
  d.ano >= periodoPopularidade.inicio &&
  d.ano <= periodoPopularidade.fim
)
)}

function _dadosFiltradosPopularidade(filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade){return(
filtrarPopularidade(
  dadosPeriodoPopularidade,
  filtrosPopularidade
)
)}

function _redefinirPeriodo(periodoPopularidade,estadoPopularidade,Event)
{
  const periodo = periodoPopularidade;

  const estado = estadoPopularidade.value;

  if (estado.anos.length || estado.filmes.length) {
    estadoPopularidade.value = {
      ...estado,
      anos: [],
      filmes: []
    };

    estadoPopularidade.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  return periodo.rotulo;
}


function _numero(){return(
valor => Number.isFinite(valor)
  ? new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2
    }).format(valor)
  : 'Indisponível'
)}

function _criarGraficoPopularidade(d3){return(
(
  titulo, subtitulo, largura = 928, altura = 550
) => {
  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  function text(x, y, valor, tamanho = 12) {
    return svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('font-size', tamanho)
      .attr('fill', 'currentColor')
      .text(valor);
  }

  text(largura / 2, 25, titulo, 18)
    .attr('font-weight', 'bold');

  text(largura / 2, 46, subtitulo, 13)
    .attr('fill', '#bf4928');

  function vazio() {
    text(
      largura / 2,
      altura / 2,
      'Nenhum dado disponível para a seleção',
      14
    )
      .attr('opacity', 0.6)
      .attr('pointer-events', 'none');
  }

  function rodape(valor) {
    text(largura / 2, altura - 12, valor, 10)
      .attr('opacity', 0.65);
  }

  return {
    svg,
    text,
    vazio,
    rodape,
    largura,
    altura
  };
}
)}

function _criarTooltip(d3){return(
(svg, largura, altura) => {
  const grupo = svg.append('g')
    .attr('pointer-events', 'none')
    .attr('visibility', 'hidden');

  const fundo = grupo.append('rect')
    .attr('fill', '#262626')
    .attr('rx', 6);

  const texto = grupo.append('text')
    .attr('font-size', 12);

  function mostrar(event, linhas) {
    const [x, y] = d3.pointer(event, svg.node());

    texto.selectAll('tspan')
      .data(linhas)
      .join('tspan')
      .attr('x', 12)
      .attr('y', (d, i) => 20 + i * 18)
      .attr('font-weight', (d, i) =>
        i === 0 ? 'bold' : 'normal'
      )
      .attr('fill', (d, i) =>
        i === linhas.length - 1
          ? '#ffce80'
          : '#ffffff'
      )
      .text(d => d);

    const caixa = texto.node().getBBox();

    const w = caixa.width + 24;
    const h = linhas.length * 18 + 12;

    fundo
      .attr('width', w)
      .attr('height', h);

    grupo
      .attr('transform', `translate(
        ${Math.max(4, Math.min(x + 14, largura - w - 4))},
        ${Math.max(4, Math.min(y + 14, altura - h - 4))}
      )`)
      .attr('visibility', 'visible')
      .raise();
  }

  function ocultar() {
    grupo.attr('visibility', 'hidden');
  }

  return {mostrar, ocultar};
}
)}

function _ticksAnos(d3){return(
periodo => {
  const {inicio, fim} = periodo;

  return fim - inicio <= 10
    ? d3.range(inicio, fim + 1)
    : d3.range(
        Math.ceil(inicio / 10) * 10,
        fim + 1,
        10
      );
}
)}

function _dadosEvolucaoPopularidade(filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade,d3,periodoPopularidade)
{
  const filmes = filtrarPopularidade(
    dadosPeriodoPopularidade,
    {
      ...filtrosPopularidade,
      anos: []
    }
  );

  const grupos = d3.group(filmes, d => d.ano);

  return d3.range(
    periodoPopularidade.inicio,
    periodoPopularidade.fim + 1
  ).map(ano => {
    const registros = grupos.get(ano) ?? [];

    const notas = registros.filter(d =>
      Number.isFinite(d.nota)
    );

    const populares = registros.filter(d =>
      Number.isFinite(d.popularidade)
    );

    return {
      ano,
      notaMedia: d3.mean(notas, d => d.nota) ?? null,
      popularidadeMedia:
        d3.mean(populares, d => d.popularidade) ?? null,
      quantidadeNotas: notas.length,
      quantidadePopularidade: populares.length
    };
  });
}


function _criarGraficoEvolucao(criarGraficoPopularidade,periodoPopularidade,filtrosPopularidade,d3,ticksAnos,numero,criarTooltip,selecionarPopularidade,limparFiltroPopularidade){return(
(
  registros,
  campo,
  quantidade,
  titulo,
  rotulo,
  cor,
  tipo
) => {
  const g = criarGraficoPopularidade(
    titulo,
    periodoPopularidade.rotulo
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 75,
    right: 35,
    bottom: 95,
    left: 75
  };

  const inicio = periodoPopularidade.inicio;
  const fim = periodoPopularidade.fim;

  const nomePeriodo = String(periodoPopularidade.rotulo)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const porDecada =
    nomePeriodo.includes('toda a historia') ||
    fim - inicio > 10;

  const selecionados = new Set(
    (filtrosPopularidade.anos ?? []).map(Number)
  );

  const dadosOriginais = registros
    .map(d => ({
      ...d,
      ano: Number(d.ano),
      [campo]:
        d[campo] == null || d[campo] === ''
          ? null
          : Number(d[campo]),
      [quantidade]:
        d[quantidade] == null ||
        d[quantidade] === ''
          ? 0
          : Number(d[quantidade])
    }))
    .filter(d =>
      Number.isInteger(d.ano) &&
      d.ano >= inicio &&
      d.ano <= fim
    )
    .sort((a, b) => a.ano - b.ano);

  let dadosGrafico;

  if (porDecada) {
    const grupos = d3.rollup(
      dadosOriginais.filter(d =>
        Number.isFinite(d[campo]) &&
        Number.isFinite(d[quantidade]) &&
        d[quantidade] > 0
      ),
      valores => {
        const total = d3.sum(
          valores,
          d => d[quantidade]
        );

        const soma = d3.sum(
          valores,
          d => d[campo] * d[quantidade]
        );

        return {
          media: total > 0 ? soma / total : null,
          quantidade: total,
          anosComDados: valores.length
        };
      },
      d => Math.floor(d.ano / 10) * 10
    );

    const primeiraDecada =
      Math.floor(inicio / 10) * 10;

    const ultimaDecada =
      Math.floor(fim / 10) * 10;

    dadosGrafico = d3.range(
      primeiraDecada,
      ultimaDecada + 1,
      10
    ).map(ano => {
      const grupo = grupos.get(ano);

      return {
        ano,
        [campo]: grupo?.media ?? null,
        [quantidade]: grupo?.quantidade ?? 0,
        anosComDados: grupo?.anosComDados ?? 0,
        inicioPeriodo: Math.max(inicio, ano),
        fimPeriodo: Math.min(fim, ano + 9)
      };
    });
  } else {
    dadosGrafico = dadosOriginais.map(d => ({
      ...d,
      inicioPeriodo: d.ano,
      fimPeriodo: d.ano,
      anosComDados: Number.isFinite(d[campo])
        ? 1
        : 0
    }));
  }

  const validos = dadosGrafico.filter(d =>
    Number.isFinite(d[campo])
  );

  const inicioX = porDecada
    ? Math.floor(inicio / 10) * 10
    : inicio;

  const fimX = porDecada
    ? Math.floor(fim / 10) * 10
    : fim;

  const x = d3.scaleLinear()
    .domain(
      inicioX === fimX
        ? [inicioX - 0.5, fimX + 0.5]
        : [inicioX, fimX]
    )
    .range([m.left, largura - m.right]);

  const maximo = campo === 'notaMedia'
    ? 10
    : Math.max(
        1,
        d3.max(validos, d => d[campo]) ?? 0
      );

  const y = d3.scaleLinear()
    .domain([0, maximo])
    .nice()
    .range([altura - m.bottom, m.top]);

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(5))
    .join('line')
    .attr('x1', m.left)
    .attr('x2', largura - m.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('opacity', 0.08)
    .attr('pointer-events', 'none');

  const linha = d3.line()
    .defined(d =>
      Number.isFinite(d[campo])
    )
    .x(d => x(d.ano))
    .y(d => y(d[campo]))
    .curve(d3.curveLinear);

  if (tipo === 'area') {
    const area = d3.area()
      .defined(d =>
        Number.isFinite(d[campo])
      )
      .x(d => x(d.ano))
      .y0(y(0))
      .y1(d => y(d[campo]))
      .curve(d3.curveLinear);

    svg.append('path')
      .datum(dadosGrafico)
      .attr('d', area)
      .attr('fill', cor)
      .attr(
        'opacity',
        selecionados.size ? 0.12 : 0.25
      )
      .attr('pointer-events', 'none');
  }

  svg.append('path')
    .datum(dadosGrafico)
    .attr('d', linha)
    .attr('fill', 'none')
    .attr('stroke', cor)
    .attr('stroke-width', 2.5)
    .attr('stroke-linejoin', 'round')
    .attr(
      'opacity',
      selecionados.size ? 0.35 : 1
    )
    .attr('pointer-events', 'none');

  const caminho = svg.append('path')
    .datum(dadosGrafico)
    .attr('d', linha)
    .attr('fill', 'none')
    .attr('stroke', 'transparent')
    .attr('stroke-width', 12)
    .attr('pointer-events', 'stroke')
    .style('cursor', 'pointer');

  function estaSelecionado(d) {
    if (!porDecada) {
      return selecionados.has(d.ano);
    }

    return d3.range(
      d.inicioPeriodo,
      d.fimPeriodo + 1
    ).some(ano => selecionados.has(ano));
  }

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(validos)
    .join('circle')
    .attr('cx', d => x(d.ano))
    .attr('cy', d => y(d[campo]))
    .attr('r', d =>
      estaSelecionado(d)
        ? 5.5
        : porDecada || fim - inicio <= 10
          ? 4
          : 2.5
    )
    .attr('fill', cor)
    .attr('opacity', d =>
      !selecionados.size || estaSelecionado(d)
        ? 1
        : 0.25
    )
    .attr('stroke', d =>
      estaSelecionado(d)
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 1.5)
    .style('cursor', 'pointer');

  const marcasX = porDecada
    ? d3.range(inicioX, fimX + 1, 10)
    : ticksAnos(periodoPopularidade);

  const eixoX = svg.append('g')
    .attr(
      'transform',
      `translate(0,${y(0)})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(marcasX)
        .tickFormat(d3.format('d'))
    );

  svg.append('g')
    .attr(
      'transform',
      `translate(${m.left},0)`
    )
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(numero)
    );

  g.text(
    largura / 2,
    altura - 52,
    porDecada
      ? 'Década de lançamento'
      : 'Ano de lançamento'
  );

  g.text(
    18,
    (m.top + y(0)) / 2,
    rotulo
  ).attr(
    'transform',
    `rotate(-90,18,${(m.top + y(0)) / 2})`
  );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function mostrar(event, d) {
    const periodo = porDecada
      ? `Década: ${d.inicioPeriodo}–${d.fimPeriodo}`
      : `Ano: ${d.ano}`;

    const informacoes = [
      periodo,
      `Filmes: ${numero(d[quantidade])}`,
      `${rotulo}: ${numero(d[campo])}`
    ];

    if (porDecada) {
      informacoes.push(
        `Anos com dados: ${d.anosComDados}`
      );
    }

    tooltip.mostrar(event, informacoes);
  }

  function selecionar(event, d) {
    event.stopPropagation();
    tooltip.ocultar();

    if (!porDecada) {
      selecionarPopularidade(
        'anos',
        d.ano,
        event
      );

      return;
    }

    const anos = d3.range(
      d.inicioPeriodo,
      d.fimPeriodo + 1
    );

    const todosSelecionados = anos.every(
      ano => selecionados.has(ano)
    );

    const eventoMultiplo = {
      shiftKey: true,
      stopPropagation() {}
    };

    if (event.shiftKey) {
      for (const ano of anos) {
        if (
          todosSelecionados ||
          !selecionados.has(ano)
        ) {
          selecionarPopularidade(
            'anos',
            ano,
            eventoMultiplo
          );
        }
      }

      return;
    }

    if (
      todosSelecionados &&
      selecionados.size === anos.length
    ) {
      limparFiltroPopularidade('anos');
      return;
    }

    limparFiltroPopularidade('anos');

    for (const ano of anos) {
      selecionarPopularidade(
        'anos',
        ano,
        eventoMultiplo
      );
    }
  }

  function obterRegistro(event) {
    const [mouseX] = d3.pointer(
      event,
      svg.node()
    );

    return d3.least(
      validos,
      d => Math.abs(x(d.ano) - mouseX)
    );
  }

  pontos
    .on('pointermove', mostrar)
    .on('pointerleave', tooltip.ocultar)
    .on('click', selecionar);

  caminho
    .on('pointermove', event => {
      const registro = obterRegistro(event);

      if (registro) {
        mostrar(event, registro);
      }
    })
    .on('pointerleave', tooltip.ocultar)
    .on('click', event => {
      const registro = obterRegistro(event);

      if (registro) {
        selecionar(event, registro);
      }
    });

  eixoX.selectAll('.tick')
    .style('cursor', 'pointer')
    .on('click', (event, ano) => {
      const registro = dadosGrafico.find(
        d => d.ano === ano
      );

      if (registro) {
        selecionar(event, registro);
      }
    });

  eixoX.selectAll('.tick text')
    .attr('font-weight', ano => {
      const registro = dadosGrafico.find(
        d => d.ano === ano
      );

      return registro && estaSelecionado(registro)
        ? 'bold'
        : 'normal';
    });

  svg.on('click', () =>
    limparFiltroPopularidade('anos')
  );

  if (!validos.length) {
    g.vazio();
  }

  g.rodape(
    porDecada
      ? 'Base individual · Média ponderada por quantidade de filmes · Clique para selecionar uma década · Shift para seleção múltipla'
      : 'Base individual · Clique para selecionar um ano · Shift para seleção múltipla'
  );

  return svg.node();
}
)}

function _periodoPopularidade(Inputs,periodosPopularidade){return(
Inputs.select(
  periodosPopularidade,
  {
    label: 'Período',
    format: d => d.rotulo,
    value: periodosPopularidade[0]
  }
)
)}

function _graficoNotaMedia(criarGraficoEvolucao,dadosEvolucaoPopularidade){return(
criarGraficoEvolucao(
  dadosEvolucaoPopularidade,
  'notaMedia',
  'quantidadeNotas',
  'Evolução da nota média',
  'Nota média',
  '#bf4928',
  'area'
)
)}

function _graficoPopularidadeMedia(criarGraficoEvolucao,dadosEvolucaoPopularidade){return(
criarGraficoEvolucao(
  dadosEvolucaoPopularidade,
  'popularidadeMedia',
  'quantidadePopularidade',
  'Evolução da popularidade média',
  'Popularidade média',
  '#ee9148',
  'linha'
)
)}

function _dadosDistribuicaoNotas(filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade,d3,faixaNota)
{
  const filmes = filtrarPopularidade(
    dadosPeriodoPopularidade,
    {
      ...filtrosPopularidade,
      notas: []
    }
  ).filter(d => Number.isFinite(d.nota));

  const contagens = d3.rollup(
    filmes,
    grupo => grupo.length,
    d => faixaNota(d.nota)
  );

  return d3.range(20).map(id => ({
    id,
    minimo: id / 2,
    maximo: (id + 1) / 2,
    quantidade: contagens.get(id) ?? 0
  }));
}


function _graficoDistribuicaoNotas(criarGraficoPopularidade,periodoPopularidade,dadosDistribuicaoNotas,filtrosPopularidade,d3,criarTooltip,numero,selecionarPopularidade,limparFiltroPopularidade)
{
  const g = criarGraficoPopularidade(
    'Distribuição das avaliações',
    periodoPopularidade.rotulo
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 75,
    right: 30,
    bottom: 95,
    left: 65
  };

  const registros = dadosDistribuicaoNotas;

  const selecionados = new Set(
    filtrosPopularidade.notas
  );

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([m.left, largura - m.right]);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(1, d3.max(registros, d => d.quantidade))
    ])
    .nice()
    .range([altura - m.bottom, m.top]);

  const cor = d3.scaleLinear()
    .domain([0, 5, 10])
    .range(['#fff3d6', '#ee9148', '#702018'])
    .clamp(true);

  const grupos = svg.append('g')
    .selectAll('g')
    .data(registros)
    .join('g')
    .attr('opacity', d =>
      !selecionados.size || selecionados.has(d.id)
        ? 1 : 0.25
    )
    .style('cursor', 'pointer');

  grupos.append('rect')
    .attr('x', d => x(d.minimo))
    .attr('y', m.top)
    .attr('width', d => x(d.maximo) - x(d.minimo))
    .attr('height', y(0) - m.top)
    .attr('fill', 'transparent');

  grupos.append('rect')
    .attr('x', d => x(d.minimo) + 1)
    .attr('y', d => y(d.quantidade))
    .attr('width', d => x(d.maximo) - x(d.minimo) - 2)
    .attr('height', d => y(0) - y(d.quantidade))
    .attr('rx', 2)
    .attr('fill', d => cor(d.minimo + 0.25))
    .attr('stroke', d =>
      selecionados.has(d.id) ? '#262626' : 'none'
    )
    .attr('stroke-width', 2);

  svg.append('g')
    .attr('transform', `translate(0,${y(0)})`)
    .call(d3.axisBottom(x).ticks(10));

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y)
      .ticks(5)
      .tickFormat(d3.format('d')));

  g.text(largura / 2, altura - 52, 'Nota TMDB');

  g.text(18, (m.top + y(0)) / 2, 'Quantidade de filmes')
    .attr('transform',
      `rotate(-90,18,${(m.top + y(0)) / 2})`);

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .on('pointermove', (event, d) =>
      tooltip.mostrar(event, [
        'Faixa de avaliação',
        `${numero(d.minimo)} ≤ nota ${d.id === 19 ? '≤' : '<'} ${numero(d.maximo)}`,
        `Filmes: ${numero(d.quantidade)}`
      ])
    )
    .on('pointerleave', tooltip.ocultar)
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionarPopularidade('notas', d.id, event);
    });

  svg.on('click', () =>
    limparFiltroPopularidade('notas')
  );

  if (!d3.sum(registros, d => d.quantidade)) {
    g.vazio();
  }

  g.rodape(
    'Base individual · Intervalos de 0,5 ponto · Clique para filtrar'
  );

  return svg.node();
}


function _dadosBoxplotPopularidade(filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade,listaGeneros,d3)
{
  const filmes = filtrarPopularidade(
    dadosPeriodoPopularidade,
    {
      ...filtrosPopularidade,
      generos: []
    }
  );

  return listaGeneros.map(genero => {
    const valores = filmes.filter(d =>
      d.generos.includes(genero) &&
      Number.isFinite(d.popularidade)
    ).map(d => d.popularidade)
      .sort(d3.ascending);

    if (!valores.length) {
      return {
        genero,
        quantidade: 0,
        outliers: []
      };
    }

    const q1 = d3.quantileSorted(valores, 0.25);
    const mediana = d3.quantileSorted(valores, 0.5);
    const q3 = d3.quantileSorted(valores, 0.75);

    const iqr = q3 - q1;

    const inferior = q1 - 1.5 * iqr;
    const superior = q3 + 1.5 * iqr;

    const internos = valores.filter(d =>
      d >= inferior && d <= superior
    );

    return {
      genero,
      quantidade: valores.length,
      q1,
      mediana,
      q3,
      media: d3.mean(valores),
      minimo: d3.min(internos),
      maximo: d3.max(internos),
      outliers: valores.filter(d =>
        d < inferior || d > superior
      )
    };
  }).sort((a, b) =>
    (b.mediana ?? -1) - (a.mediana ?? -1)
  );
}


function _graficoBoxplotPopularidade(criarGraficoPopularidade,periodoPopularidade,filtrosPopularidade,dadosBoxplotPopularidade,d3,dadosPopularidade,coresGeneros,numero,criarTooltip,selecionarPopularidade,limparFiltroPopularidade)
{
  const g = criarGraficoPopularidade(
    'Distribuição da popularidade por gênero',
    periodoPopularidade.rotulo,
    928,
    720
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 75,
    right: 40,
    bottom: 110,
    left: 145
  };

  const selecionados = new Set(
    filtrosPopularidade.generos
  );

  const registros = dadosBoxplotPopularidade;

  const validos = registros.filter(d => d.quantidade > 0);

  const maximo = Math.max(
    1,
    d3.max(dadosPopularidade, d => d.popularidade) ?? 0
  );

  const x = d3.scaleSymlog()
    .constant(1)
    .domain([0, maximo])
    .range([m.left, largura - m.right]);

  const y = d3.scaleBand()
    .domain(registros.map(d => d.genero))
    .range([m.top, altura - m.bottom])
    .padding(0.3);

  const centro = d =>
    y(d.genero) + y.bandwidth() / 2;

  const grupos = svg.append('g')
    .selectAll('g')
    .data(registros)
    .join('g')
    .attr('opacity', d =>
      !selecionados.size || selecionados.has(d.genero)
        ? 1 : 0.25
    )
    .style('cursor', 'pointer');

  grupos.append('rect')
    .attr('y', d => y(d.genero))
    .attr('width', largura)
    .attr('height', y.bandwidth())
    .attr('fill', 'transparent');

  grupos.append('text')
    .attr('x', m.left - 12)
    .attr('y', centro)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .attr('font-weight', d =>
      selecionados.has(d.genero) ? 'bold' : 'normal'
    )
    .text(d => d.genero);

  const caixas = grupos.filter(d => d.quantidade > 0);

  caixas.append('line')
    .attr('x1', d => x(d.minimo))
    .attr('x2', d => x(d.maximo))
    .attr('y1', centro)
    .attr('y2', centro)
    .attr('stroke', d => coresGeneros(d.genero))
    .attr('stroke-width', 1.5);

  for (const campo of ['minimo', 'maximo']) {
    caixas.append('line')
      .attr('x1', d => x(d[campo]))
      .attr('x2', d => x(d[campo]))
      .attr('y1', d => centro(d) - y.bandwidth() * 0.3)
      .attr('y2', d => centro(d) + y.bandwidth() * 0.3)
      .attr('stroke', d => coresGeneros(d.genero))
      .attr('stroke-width', 1.5);
  }

  caixas.append('rect')
    .attr('x', d => x(d.q1))
    .attr('y', d => y(d.genero))
    .attr('width', d => Math.max(1, x(d.q3) - x(d.q1)))
    .attr('height', y.bandwidth())
    .attr('rx', 2)
    .attr('fill', d => coresGeneros(d.genero))
    .attr('fill-opacity', 0.65)
    .attr('stroke', d =>
      selecionados.has(d.genero)
        ? '#262626'
        : coresGeneros(d.genero)
    )
    .attr('stroke-width', d =>
      selecionados.has(d.genero) ? 2 : 1
    );

  caixas.append('line')
    .attr('x1', d => x(d.mediana))
    .attr('x2', d => x(d.mediana))
    .attr('y1', d => y(d.genero))
    .attr('y2', d => y(d.genero) + y.bandwidth())
    .attr('stroke', '#262626')
    .attr('stroke-width', 2);

  const outliers = caixas.selectAll('circle')
    .data(d => d.outliers.map(valor => ({
      genero: d.genero,
      valor
    })))
    .join('circle')
    .attr('cx', d => x(d.valor))
    .attr('cy', d =>
      y(d.genero) + y.bandwidth() / 2
    )
    .attr('r', 2.5)
    .attr('fill', d => coresGeneros(d.genero))
    .attr('fill-opacity', 0.6);

  grupos.filter(d => d.quantidade === 0)
    .append('text')
    .attr('x', m.left + 8)
    .attr('y', centro)
    .attr('dy', '0.35em')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.4)
    .text('Sem dados');

  const ticks = [
    0, 1, 5, 10, 25, 50, 100,
    250, 500, 1000, 2500, 5000
  ].filter(d => d <= maximo);

  svg.append('g')
    .attr('transform', `translate(0,${altura - m.bottom})`)
    .call(d3.axisBottom(x)
      .tickValues(ticks)
      .tickFormat(numero));

  g.text(largura / 2, altura - 65, 'Popularidade');

  g.text(
    largura / 2,
    altura - 36,
    'Caixa: Q1–Q3 · Linha central: mediana · Pontos: valores atípicos',
    11
  );

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .on('pointermove', (event, d) => {
      tooltip.mostrar(event, [
        d.genero,
        `Filmes: ${numero(d.quantidade)}`,
        `Limite inferior: ${numero(d.minimo)}`,
        `Primeiro quartil: ${numero(d.q1)}`,
        `Mediana: ${numero(d.mediana)}`,
        `Terceiro quartil: ${numero(d.q3)}`,
        `Limite superior: ${numero(d.maximo)}`,
        `Valores atípicos: ${d.outliers.length}`,
        `Popularidade média: ${numero(d.media)}`
      ]);
    })
    .on('pointerleave', tooltip.ocultar)
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionarPopularidade('generos', d.genero, event);
    });

  outliers
    .on('pointermove', (event, d) => {
      event.stopPropagation();

      tooltip.mostrar(event, [
        d.genero,
        'Valor atípico',
        `Popularidade: ${numero(d.valor)}`
      ]);
    });

  svg.on('click', () =>
    limparFiltroPopularidade('generos')
  );

  if (!validos.length) g.vazio();

  g.rodape(
    'Base individual · Escala simétrica logarítmica · Regra de 1,5 IQR'
  );

  return svg.node();
}


function _opcoesDispersaoPopularidade(html,Event)
{
  const painel = html`
    <div class="controles-amostra-popularidade">
      <style>
        .controles-amostra-popularidade {
          display: flex;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 12px;
          margin: 12px 0 18px;
          font-family: inherit;
        }

        .controles-amostra-popularidade label {
          display: flex;
          flex-direction: column;
          gap: 6px;
          color: inherit;
          font-size: 12px;
          font-weight: 600;
        }

        .controles-amostra-popularidade select,
        .controles-amostra-popularidade button {
          min-height: 36px;
          padding: 8px 13px;
          border: 1px solid #d6b8a0;
          border-radius: 7px;
          font: inherit;
          font-size: 12px;
          cursor: pointer;
        }

        .controles-amostra-popularidade select {
          background: transparent;
          color: inherit;
        }

        .controles-amostra-popularidade select option {
          background: #fffdf9;
          color: #262626;
        }

        .controles-amostra-popularidade button {
          background: #bf4928;
          border-color: #bf4928;
          color: white;
          font-weight: 600;
        }

        .controles-amostra-popularidade button:hover:not(:disabled) {
          background: #702018;
        }

        .controles-amostra-popularidade button:disabled {
          opacity: 0.4;
          cursor: default;
        }
      </style>

      <label>
        Filmes exibidos
        <select class="modo">
          <option value="amostra">
            Amostra de 5 filmes por ano
          </option>
          <option value="todos">
            Todos os filmes
          </option>
        </select>
      </label>

      <button class="sortear" type="button">
        Sortear novamente
      </button>
    </div>
  `;

  painel.value = {
    modo: 'amostra',
    semente: 1
  };

  const campo = painel.querySelector('.modo');
  const botao = painel.querySelector('.sortear');

  function atualizar(mudancas) {
    painel.value = {
      ...painel.value,
      ...mudancas
    };

    botao.disabled = painel.value.modo !== 'amostra';

    painel.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  campo.addEventListener('change', () => {
    atualizar({
      modo: campo.value
    });
  });

  botao.addEventListener('click', () => {
    atualizar({
      semente: painel.value.semente + 1
    });
  });

  return painel;
}


function _graficoDispersaoPopularidade(criarGraficoPopularidade,periodoPopularidade,opcoesDispersaoPopularidade,filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade,d3,dadosPopularidade,numero,criarTooltip,$0,Event,html,selecionarPopularidade,limparFiltroPopularidade)
{
  const g = criarGraficoPopularidade(
    'Relação entre nota e popularidade',
    periodoPopularidade.rotulo
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 75,
    right: 35,
    bottom: 90,
    left: 85
  };

  const opcoes = opcoesDispersaoPopularidade;

  const filmes = filtrarPopularidade(
    dadosPeriodoPopularidade,
    {
      ...filtrosPopularidade,
      filmes: []
    }
  ).filter(d =>
    Number.isFinite(d.nota) &&
    Number.isFinite(d.popularidade) &&
    d.nota >= 0 &&
    d.nota <= 10 &&
    d.popularidade >= 0
  );

  const selecionados = new Set(
    (filtrosPopularidade.filmes ?? []).map(String)
  );

  function criarAleatorio(semente) {
    let estado = semente >>> 0;

    return () => {
      estado = (
        Math.imul(1664525, estado) + 1013904223
      ) >>> 0;

      return estado / 4294967296;
    };
  }

  function sortearPorAno(dados, quantidade, semente) {
    const grupos = d3.group(dados, d => d.ano);
    const resultado = [];

    for (const [ano, grupo] of grupos) {
      const fixados = grupo.filter(d =>
        selecionados.has(String(d.id_tmdb))
      );

      const restantes = grupo.filter(d =>
        !selecionados.has(String(d.id_tmdb))
      ).sort((a, b) =>
        String(a.id_tmdb).localeCompare(
          String(b.id_tmdb)
        )
      );

      const sorteador = criarAleatorio(
        (
          semente ^
          Math.imul(Number(ano) || 0, 2654435761)
        ) >>> 0
      );

      for (let i = restantes.length - 1; i > 0; i--) {
        const j = Math.floor(
          sorteador() * (i + 1)
        );

        [restantes[i], restantes[j]] = [
          restantes[j],
          restantes[i]
        ];
      }

      resultado.push(...fixados);

      resultado.push(
        ...restantes.slice(
          0,
          Math.max(0, quantidade - fixados.length)
        )
      );
    }

    return resultado;
  }

  const usandoAmostra = opcoes.modo === 'amostra';

  const filmesExibidos = usandoAmostra
    ? sortearPorAno(filmes, 5, opcoes.semente)
    : filmes;

  const maximo = Math.max(
    1,
    d3.max(
      dadosPopularidade.filter(d =>
        Number.isFinite(d.popularidade)
      ),
      d => d.popularidade
    ) ?? 1
  );

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([m.left, largura - m.right]);

  const y = d3.scaleSymlog()
    .constant(1)
    .domain([0, maximo])
    .range([altura - m.bottom, m.top]);

  const ticks = [
    0, 1, 5, 10, 25, 50, 100,
    250, 500, 1000, 2500,
    5000, 10000, 25000, 50000,
    100000, 250000, 500000
  ].filter(d => d <= maximo);

  const medianaNota = d3.median(
    filmes,
    d => d.nota
  );

  const medianaPopularidade = d3.median(
    filmes,
    d => d.popularidade
  );

  svg.append('g')
    .selectAll('line')
    .data(ticks)
    .join('line')
    .attr('x1', m.left)
    .attr('x2', largura - m.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08)
    .attr('pointer-events', 'none');

  if (medianaNota !== undefined) {
    svg.append('line')
      .attr('x1', x(medianaNota))
      .attr('x2', x(medianaNota))
      .attr('y1', m.top)
      .attr('y2', altura - m.bottom)
      .attr('stroke', '#bf4928')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '5 5')
      .attr('stroke-opacity', 0.6)
      .attr('pointer-events', 'none');

    svg.append('text')
      .attr('x', x(medianaNota) + 6)
      .attr('y', m.top + 14)
      .attr('font-size', 10)
      .attr('fill', '#bf4928')
      .text('Nota mediana');
  }

  if (medianaPopularidade !== undefined) {
    svg.append('line')
      .attr('x1', m.left)
      .attr('x2', largura - m.right)
      .attr('y1', y(medianaPopularidade))
      .attr('y2', y(medianaPopularidade))
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '5 5')
      .attr('stroke-opacity', 0.6)
      .attr('pointer-events', 'none');

    svg.append('text')
      .attr('x', largura - m.right - 5)
      .attr('y', y(medianaPopularidade) - 8)
      .attr('text-anchor', 'end')
      .attr('font-size', 10)
      .attr('fill', '#64748b')
      .text('Popularidade mediana');
  }

  function estaSelecionado(d) {
    return selecionados.has(String(d.id_tmdb));
  }

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(filmesExibidos)
    .join('circle')
    .attr('cx', d => x(d.nota))
    .attr('cy', d => y(d.popularidade))
    .attr('r', d =>
      estaSelecionado(d)
        ? 6
        : usandoAmostra ? 4.5 : 3
    )
    .attr('fill', d =>
      estaSelecionado(d)
        ? '#702018'
        : '#bf4928'
    )
    .attr('opacity', d =>
      estaSelecionado(d)
        ? 1
        : selecionados.size ? 0.25 : 0.85
    )
    .attr('stroke', d =>
      estaSelecionado(d)
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 1.5)
    .style('cursor', 'pointer');

  pontos.filter(estaSelecionado).raise();

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - m.bottom})`
    )
    .call(
      d3.axisBottom(x)
        .ticks(10)
        .tickSizeOuter(0)
    );

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(
      d3.axisLeft(y)
        .tickValues(ticks)
        .tickFormat(numero)
    );

  g.text(
    largura / 2,
    altura - 48,
    'Nota TMDB'
  );

  g.text(
    18,
    (m.top + altura - m.bottom) / 2,
    'Popularidade'
  ).attr(
    'transform',
    `rotate(-90,18,${
      (m.top + altura - m.bottom) / 2
    })`
  );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function formatarValor(valor) {
    return valor != null &&
      Number.isFinite(Number(valor))
      ? numero(Number(valor))
      : 'Não informado';
  }

  function formatarGeneros(valor) {
    if (Array.isArray(valor)) {
      return valor.join(', ') || 'Não informado';
    }

    return String(valor || 'Não informado');
  }

  function imagemPoster(filme) {
    const caminho = String(
      filme.poster_url ?? ''
    );

    if (/^https?:\/\//i.test(caminho)) {
      return caminho;
    }

    if (caminho.startsWith('/')) {
      return `https://image.tmdb.org/t/p/w342${caminho}`;
    }

    return '';
  }

  function atualizarPopup(filmeAberto) {
    const controle = $0;

    controle.value = {
      ...controle.value,
      filmeAberto
    };

    controle.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  function mostrarPopup(filme) {
    svg.selectAll('.popup-popularidade').remove();

    const larguraCard = Math.min(680, largura - 30);
    const alturaCard = Math.min(410, altura - 20);

    const cardX = (largura - larguraCard) / 2;
    const cardY = (altura - alturaCard) / 2;

    const popup = svg.append('g')
      .attr('class', 'popup-popularidade');

    popup.append('rect')
      .attr('width', largura)
      .attr('height', altura)
      .attr('fill', '#171717')
      .attr('fill-opacity', 0.78)
      .style('cursor', 'pointer')
      .on('click', event => {
        event.stopPropagation();
        atualizarPopup(null);
      });

    const conteudo = svg.append('foreignObject')
      .attr('class', 'popup-popularidade')
      .attr('x', cardX)
      .attr('y', cardY)
      .attr('width', larguraCard)
      .attr('height', alturaCard);

    const poster = imagemPoster(filme);

    const informacoes = [
      ['Ano', filme.ano ?? 'Não informado'],
      ['Nota TMDB', `${formatarValor(filme.nota)} / 10`],
      ['Popularidade', formatarValor(filme.popularidade)],
      ['Gêneros', formatarGeneros(filme.generos)],
      ['Duração', filme.duracao_min != null
        ? `${formatarValor(filme.duracao_min)} min`
        : 'Não informado'],
      ['País', filme.codigos_paises || 'Não informado']
    ];

    const cartao = html`
      <div class="cartao-popup-popularidade">
        <style>
          .cartao-popup-popularidade {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100%;
            box-sizing: border-box;
            padding: 22px;
            border: 1px solid #bf4928;
            border-radius: 13px;
            background: #fffdf9;
            color: #292524;
            font-family: Arial, sans-serif;
            overflow: auto;
          }

          .cartao-popup-popularidade * {
            box-sizing: border-box;
          }

          .cartao-popup-popularidade .topo {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 15px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eadfd4;
          }

          .cartao-popup-popularidade .subtitulo {
            color: #bf4928;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.2px;
            text-transform: uppercase;
          }

          .cartao-popup-popularidade h3 {
            margin: 7px 0 0;
            color: #702018;
            font-size: 21px;
            line-height: 1.3;
            overflow-wrap: anywhere;
          }

          .cartao-popup-popularidade .fechar {
            flex-shrink: 0;
            width: 32px;
            height: 32px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: #f5ebe5;
            color: #702018;
            font-size: 23px;
            cursor: pointer;
          }

          .cartao-popup-popularidade .corpo {
            display: flex;
            gap: 22px;
            flex: 1;
            padding-top: 19px;
            min-height: 0;
          }

          .cartao-popup-popularidade .poster {
            width: 125px;
            height: 188px;
            flex-shrink: 0;
            border-radius: 7px;
            object-fit: cover;
            background: #f0e2d3;
          }

          .cartao-popup-popularidade .poster-vazio {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 12px;
            color: #78716c;
            font-size: 11px;
            text-align: center;
          }

          .cartao-popup-popularidade .detalhes {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px 20px;
            align-content: start;
            flex: 1;
            min-width: 0;
          }

          .cartao-popup-popularidade .campo {
            min-width: 0;
          }

          .cartao-popup-popularidade .rotulo {
            margin-bottom: 5px;
            color: #78716c;
            font-size: 10px;
          }

          .cartao-popup-popularidade .valor {
            color: #292524;
            font-size: 13px;
            font-weight: 650;
            line-height: 1.5;
            overflow-wrap: anywhere;
          }

          .cartao-popup-popularidade .campo-nota .valor {
            color: #bf4928;
            font-size: 21px;
            font-weight: 750;
          }

          .cartao-popup-popularidade .rodape {
            margin-top: auto;
            padding-top: 14px;
            color: #78716c;
            font-size: 10px;
            line-height: 1.5;
          }

          @media (max-width: 540px) {
            .cartao-popup-popularidade {
              padding: 15px;
            }

            .cartao-popup-popularidade h3 {
              font-size: 17px;
            }

            .cartao-popup-popularidade .corpo {
              gap: 12px;
            }

            .cartao-popup-popularidade .poster {
              width: 85px;
              height: 128px;
            }

            .cartao-popup-popularidade .detalhes {
              grid-template-columns: 1fr;
              gap: 9px;
            }
          }
        </style>

        <div class="topo">
          <div>
            <span class="subtitulo">
              Detalhes do filme
            </span>

            <h3>${filme.titulo ?? 'Filme sem título'}</h3>
          </div>

          <button class="fechar" type="button">
            ×
          </button>
        </div>

        <div class="corpo">
          ${poster
            ? html`
                <img
                  class="poster"
                  src="${poster}"
                  alt="Pôster de ${filme.titulo ?? 'filme'}"
                >
              `
            : html`
                <div class="poster poster-vazio">
                  Pôster indisponível
                </div>
              `
          }

          <div class="detalhes">
            ${informacoes.map(([rotulo, valor]) => html`
              <div class="campo ${rotulo === 'Nota TMDB' ? 'campo-nota' : ''}">
                <div class="rotulo">${rotulo}</div>
                <div class="valor">${valor}</div>
              </div>
            `)}
          </div>
        </div>

        <div class="rodape">
          Nota e popularidade conforme os dados do TMDB.
          A popularidade é um índice da plataforma,
          não uma avaliação de qualidade.
        </div>
      </div>
    `;

    conteudo.node().appendChild(cartao);

    cartao.addEventListener('click', event => {
      event.stopPropagation();
    });

    cartao.querySelector('.fechar')
      .addEventListener('click', event => {
        event.stopPropagation();
        atualizarPopup(null);
      });
  }

  pontos
    .on('pointerenter', function(event, d) {
      d3.select(this)
        .attr('r', estaSelecionado(d) ? 8 : 6.5)
        .attr('stroke', '#262626')
        .attr('stroke-width', 1.5)
        .raise();
    })
    .on('pointermove', (event, d) => {
      const informacoes = [
        d.titulo,
        `Ano: ${d.ano}`,
        `Nota TMDB: ${numero(d.nota)} / 10`,
        `Popularidade: ${numero(d.popularidade)}`
      ];

      if (d.generos) {
        informacoes.push(
          `Gêneros: ${formatarGeneros(d.generos)}`
        );
      }

      tooltip.mostrar(event, informacoes);
    })
    .on('pointerleave', function(event, d) {
      d3.select(this)
        .attr('r', estaSelecionado(d)
          ? 6
          : usandoAmostra ? 4.5 : 3
        )
        .attr('stroke', estaSelecionado(d)
          ? '#262626'
          : 'none'
        );

      tooltip.ocultar();
    })
    .on('click', (event, d) => {
      event.stopPropagation();

      tooltip.ocultar();

      atualizarPopup({
        id: String(d.id_tmdb),
        periodo: String(periodoPopularidade.rotulo)
      });

      selecionarPopularidade(
        'filmes',
        d.id_tmdb,
        event
      );
    });

  svg.on('click', () => {
    limparFiltroPopularidade('filmes');
  });

  if (!filmes.length) {
    g.vazio();
  }

  const mensagemAmostra = usandoAmostra
    ? `Amostra: ${numero(filmesExibidos.length)} de ${numero(filmes.length)} filmes · Até 5 por ano, além dos selecionados`
    : `${numero(filmes.length)} filmes exibidos`;

  g.rodape(
    `${mensagemAmostra} · Clique para detalhes e filtros · Shift + clique para seleção múltipla · Escala symlog`
  );

  const filmeAberto = opcoes.filmeAberto;

  if (
    filmeAberto &&
    filmeAberto.periodo === String(periodoPopularidade.rotulo)
  ) {
    const filme = dadosPeriodoPopularidade.find(d =>
      String(d.id_tmdb) === filmeAberto.id
    );

    if (filme) {
      mostrarPopup(filme);
    }
  }

  return svg.node();
}


function _dadosEvolucaoGeneros(filtrarPopularidade,dadosPeriodoPopularidade,filtrosPopularidade,d3,periodoPopularidade,listaGeneros)
{
  const filmes = filtrarPopularidade(
    dadosPeriodoPopularidade,
    {
      ...filtrosPopularidade,
      generos: []
    }
  ).filter(d => Number.isFinite(d.nota));

  const registros = filmes.flatMap(filme =>
    filme.generos.map(genero => ({
      genero,
      ano: filme.ano,
      nota: filme.nota
    }))
  );

  const agregados = d3.rollup(
    registros,
    grupo => ({
      notaMedia: d3.mean(grupo, d => d.nota),
      quantidade: grupo.length
    }),
    d => d.genero,
    d => d.ano
  );

  const anos = d3.range(
    periodoPopularidade.inicio,
    periodoPopularidade.fim + 1
  );

  return listaGeneros.map(genero => ({
    genero,
    valores: anos.map(ano => ({
      genero,
      ano,
      notaMedia:
        agregados.get(genero)?.get(ano)?.notaMedia ?? null,
      quantidade:
        agregados.get(genero)?.get(ano)?.quantidade ?? 0
    }))
  }));
}


function _dadosAgregadosPanorama(FileAttachment){return(
FileAttachment("estatisticas_completas.csv").csv({typed: true})
)}

function _anoDestaqueEvolucao(html)
{
  const input = html`<input type="hidden">`;
  input.value = '';
  return input;
}


function _graficoEvolucaoGeneros(criarGraficoPopularidade,periodoPopularidade,filtrosPopularidade,d3,dadosAgregadosPanorama,coresGeneros,DOM,criarTooltip,numero,selecionarPopularidade,limparFiltroPopularidade)
{
  const g = criarGraficoPopularidade(
    'Evolução das notas médias por gênero',
    periodoPopularidade.rotulo,
    928,
    680
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 115,
    right: 35,
    bottom: 110,
    left: 185
  };

  const inicio = periodoPopularidade.inicio;
  const fim = periodoPopularidade.fim;

  const nomePeriodo = String(periodoPopularidade.rotulo)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const porDecada =
    nomePeriodo.includes('toda a historia') ||
    fim - inicio > 10;

  const selecionados = new Set(
    filtrosPopularidade.generos ?? []
  );

  let destaqueGenero = null;
  let destaquePeriodo = null;

  const normalizar = valor =>
    String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();

  const paisesSelecionados = new Set(
    (filtrosPopularidade.paises ?? []).map(normalizar)
  );

  const primeiroPeriodo = porDecada
    ? Math.floor(inicio / 10) * 10
    : inicio;

  const ultimoPeriodo = porDecada
    ? Math.floor(fim / 10) * 10
    : fim;

  const intervalo = porDecada ? 10 : 1;

  const periodos = d3.range(
    primeiroPeriodo,
    ultimoPeriodo + 1,
    intervalo
  );

  const estatisticas = dadosAgregadosPanorama;

  const generos = [...new Set(
    estatisticas
      .map(d => String(d.genero ?? '').trim())
      .filter(Boolean)
  )].sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );

  const acumulado = new Map();

  for (const d of estatisticas) {
    const ano = Number(d.ano);

    if (
      !Number.isInteger(ano) ||
      ano < inicio ||
      ano > fim
    ) continue;

    const genero = String(d.genero ?? '').trim();

    if (!genero) continue;

    if (paisesSelecionados.size) {
      const codigo = normalizar(d.codigo_pais);
      const pais = normalizar(d.pais);

      if (
        !paisesSelecionados.has(codigo) &&
        !paisesSelecionados.has(pais)
      ) continue;
    }

    const nota =
      d.nota_media == null || d.nota_media === ''
        ? null
        : Number(d.nota_media);

    const quantidade =
      d.quantidade_com_nota == null ||
      d.quantidade_com_nota === ''
        ? 0
        : Number(d.quantidade_com_nota);

    if (
      !Number.isFinite(nota) ||
      nota < 0 ||
      nota > 10 ||
      !Number.isFinite(quantidade) ||
      quantidade <= 0
    ) continue;

    const periodo = porDecada
      ? Math.floor(ano / 10) * 10
      : ano;

    const chave = `${genero}|${periodo}`;

    if (!acumulado.has(chave)) {
      acumulado.set(chave, {
        somaNotas: 0,
        quantidade: 0,
        anos: new Set()
      });
    }

    const grupo = acumulado.get(chave);

    grupo.somaNotas += nota * quantidade;
    grupo.quantidade += quantidade;
    grupo.anos.add(ano);
  }

  const registros = generos.map(genero => ({
    genero,
    valores: periodos.map(periodo => {
      const grupo = acumulado.get(
        `${genero}|${periodo}`
      );

      return {
        genero,
        periodo,
        inicioPeriodo: Math.max(inicio, periodo),
        fimPeriodo: Math.min(
          fim,
          periodo + intervalo - 1
        ),
        notaMedia: grupo
          ? grupo.somaNotas / grupo.quantidade
          : null,
        quantidade: grupo?.quantidade ?? 0,
        anosComDados: grupo?.anos.size ?? 0
      };
    })
  }));

  const valores = registros.flatMap(d => d.valores);

  const validos = valores.filter(d =>
    Number.isFinite(d.notaMedia)
  );

  const x = d3.scaleBand()
    .domain(periodos)
    .range([m.left, largura - m.right])
    .paddingInner(0.08)
    .paddingOuter(0.02);

  const y = d3.scaleBand()
    .domain(generos)
    .range([m.top, altura - m.bottom])
    .paddingInner(0.12);

  const menorNota = d3.min(
    validos,
    d => d.notaMedia
  ) ?? 0;

  const maiorNota = d3.max(
    validos,
    d => d.notaMedia
  ) ?? 10;

  let minimo = Math.max(
    0,
    Math.floor(menorNota * 2) / 2
  );

  let maximo = Math.min(
    10,
    Math.ceil(maiorNota * 2) / 2
  );

  if (minimo === maximo) {
    minimo = Math.max(0, minimo - 0.5);
    maximo = Math.min(10, maximo + 0.5);
  }

  if (minimo === maximo) {
    minimo = 0;
    maximo = 10;
  }

  const paleta = [
    '#fff3d6',
    '#ffce80',
    '#ee9148',
    '#bf4928',
    '#702018'
  ];

  const escalaCor = d3.scaleSequential()
    .domain([minimo, maximo])
    .interpolator(d3.interpolateRgbBasis(paleta))
    .clamp(true);

  const formatarNota = valor =>
    valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });

  const formatarNotaDetalhada = valor =>
    valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  function corTexto(valor) {
    const cor = d3.color(escalaCor(valor));

    const luminosidade =
      cor.r * 0.299 +
      cor.g * 0.587 +
      cor.b * 0.114;

    return luminosidade > 150
      ? '#262626'
      : '#ffffff';
  }

  function opacidadeCelula(d) {
    const generoAtivo = destaqueGenero !== null;
    const periodoAtivo = destaquePeriodo !== null;

    const mesmoGenero = d.genero === destaqueGenero;
    const mesmoPeriodo = d.periodo === destaquePeriodo;

    if (generoAtivo && periodoAtivo) {
      if (mesmoGenero && mesmoPeriodo) return 1;
      if (mesmoGenero || mesmoPeriodo) return 0.65;
      return 0.12;
    }

    if (generoAtivo) {
      return mesmoGenero ? 1 : 0.18;
    }

    if (periodoAtivo) {
      return mesmoPeriodo ? 1 : 0.18;
    }

    if (selecionados.size) {
      return selecionados.has(d.genero)
        ? 1
        : 0.25;
    }

    return 1;
  }

  function opacidadeRotulo(genero) {
    if (destaqueGenero !== null) {
      return genero === destaqueGenero ? 1 : 0.3;
    }

    if (selecionados.size) {
      return selecionados.has(genero) ? 1 : 0.5;
    }

    return 1;
  }

  const destaqueColuna = svg.append('rect')
    .attr('y', m.top - 3)
    .attr('height', altura - m.bottom - m.top + 6)
    .attr('rx', 4)
    .attr('fill', '#bf4928')
    .attr('fill-opacity', 0.06)
    .attr('stroke', '#bf4928')
    .attr('stroke-width', 1.5)
    .attr('pointer-events', 'none')
    .style('display', 'none');

  const linhas = svg.append('g')
    .selectAll('g')
    .data(registros)
    .join('g');

  const indicadores = linhas.append('rect')
    .attr('x', m.left - 15)
    .attr('y', d => y(d.genero))
    .attr('width', 5)
    .attr('height', y.bandwidth())
    .attr('rx', 2)
    .attr('fill', d => coresGeneros(d.genero));

  const rotulos = linhas.append('text')
    .attr('x', m.left - 23)
    .attr('y', d =>
      y(d.genero) + y.bandwidth() / 2
    )
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .style('cursor', 'pointer')
    .text(d => d.genero);

  const celulas = linhas.selectAll('g')
    .data(d => d.valores)
    .join('g')
    .attr('transform', d =>
      `translate(${x(d.periodo)},${y(d.genero)})`
    )
    .style('cursor', 'pointer');

  const retangulos = celulas.append('rect')
    .attr('width', x.bandwidth())
    .attr('height', y.bandwidth())
    .attr('rx', 3)
    .attr('fill', d =>
      Number.isFinite(d.notaMedia)
        ? escalaCor(d.notaMedia)
        : '#d6d3d1'
    )
    .attr('fill-opacity', d =>
      Number.isFinite(d.notaMedia) ? 1 : 0.35
    )
    .attr('stroke', 'transparent')
    .attr('stroke-width', 2);

  const textosCelulas = celulas.append('text')
    .attr('x', x.bandwidth() / 2)
    .attr('y', y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'middle')
    .attr('font-size', 10.5)
    .attr('fill', d =>
      Number.isFinite(d.notaMedia)
        ? corTexto(d.notaMedia)
        : 'currentColor'
    )
    .attr('pointer-events', 'none')
    .text(d =>
      Number.isFinite(d.notaMedia)
        ? formatarNota(d.notaMedia)
        : '—'
    );

  const eixoX = svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - m.bottom + 6})`
    )
    .call(
      d3.axisBottom(x)
        .tickSizeOuter(0)
        .tickSize(5)
        .tickFormat(d3.format('d'))
    );

  const marcasAnos = eixoX.selectAll('.tick')
    .style('cursor', 'pointer');

  marcasAnos.each(function() {
    d3.select(this)
      .insert('rect', ':first-child')
      .attr('x', -x.bandwidth() / 2)
      .attr('y', -4)
      .attr('width', x.bandwidth())
      .attr('height', 32)
      .attr('fill', 'transparent');
  });

  eixoX.select('.domain')
    .attr('stroke-opacity', 0.25);

  g.text(
    (m.left + largura - m.right) / 2,
    altura - m.bottom + 52,
    porDecada
      ? 'Década de lançamento'
      : 'Ano de lançamento'
  );

  svg.append('text')
    .attr('x', m.left - 23)
    .attr('y', m.top - 15)
    .attr('text-anchor', 'end')
    .attr('font-size', 11)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Gênero');

  const gradienteId = DOM.uid(
    'gradienteNotasGeneros'
  );

  const gradiente = svg.append('defs')
    .append('linearGradient')
    .attr('id', gradienteId.id)
    .attr('x1', '0%')
    .attr('x2', '100%')
    .attr('y1', '0%')
    .attr('y2', '0%');

  gradiente.selectAll('stop')
    .data(d3.range(11))
    .join('stop')
    .attr('offset', d => `${d * 10}%`)
    .attr('stop-color', d =>
      escalaCor(
        minimo + (maximo - minimo) * d / 10
      )
    );

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(${largura - 270},62)`
    );

  legenda.append('text')
    .attr('x', 0)
    .attr('y', -9)
    .attr('font-size', 11)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Nota média TMDB');

  legenda.append('rect')
    .attr('width', 220)
    .attr('height', 12)
    .attr('rx', 3)
    .attr('fill', `url(#${gradienteId.id})`);

  legenda.append('text')
    .attr('x', 0)
    .attr('y', 28)
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .text(formatarNota(minimo));

  legenda.append('text')
    .attr('x', 110)
    .attr('y', 28)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .text(formatarNota((minimo + maximo) / 2));

  legenda.append('text')
    .attr('x', 220)
    .attr('y', 28)
    .attr('text-anchor', 'end')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .text(formatarNota(maximo));

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function atualizarDestaques() {
    destaqueColuna
      .style(
        'display',
        destaquePeriodo === null ? 'none' : null
      );

    if (destaquePeriodo !== null) {
      destaqueColuna
        .attr('x', x(destaquePeriodo) - 3)
        .attr('width', x.bandwidth() + 6);
    }

    celulas
      .attr('opacity', opacidadeCelula);

    retangulos
      .attr('stroke', d =>
        destaqueGenero === d.genero &&
        destaquePeriodo === d.periodo
          ? '#262626'
          : 'transparent'
      );

    textosCelulas
      .attr('font-weight', d =>
        d.genero === destaqueGenero ||
        d.periodo === destaquePeriodo
          ? 'bold'
          : 'normal'
      );

    rotulos
      .attr('opacity', d =>
        opacidadeRotulo(d.genero)
      )
      .attr('font-weight', d =>
        d.genero === destaqueGenero ||
        selecionados.has(d.genero)
          ? 'bold'
          : 'normal'
      )
      .attr('fill', d =>
        d.genero === destaqueGenero
          ? '#bf4928'
          : 'currentColor'
      );

    indicadores
      .attr('opacity', d =>
        opacidadeRotulo(d.genero)
      );

    marcasAnos.selectAll('text')
      .attr('font-size', 11)
      .attr('font-weight', d =>
        d === destaquePeriodo
          ? 'bold'
          : 'normal'
      )
      .attr('fill', d =>
        d === destaquePeriodo
          ? '#bf4928'
          : 'currentColor'
      );
  }

  function destacarGenero(event, d) {
    event.stopPropagation();
    tooltip.ocultar();

    destaqueGenero =
      destaqueGenero === d.genero
        ? null
        : d.genero;

    atualizarDestaques();
  }

  function destacarAno(event, periodo) {
    event.stopPropagation();
    tooltip.ocultar();

    destaquePeriodo =
      destaquePeriodo === periodo
        ? null
        : periodo;

    atualizarDestaques();
  }

  function mostrar(event, d) {
    const informacoes = [
      d.genero,
      porDecada
        ? `Década: ${d.inicioPeriodo}–${d.fimPeriodo}`
        : `Ano: ${d.periodo}`
    ];

    if (Number.isFinite(d.notaMedia)) {
      informacoes.push(
        `Nota média: ${formatarNotaDetalhada(d.notaMedia)} / 10`,
        `Filmes com nota: ${numero(d.quantidade)}`
      );

      if (porDecada) {
        informacoes.push(
          `Anos com dados: ${d.anosComDados}`
        );
      }
    } else {
      informacoes.push(
        'Sem avaliações disponíveis'
      );
    }

    tooltip.mostrar(event, informacoes);
  }

  function selecionarFiltro(event, d) {
    event.stopPropagation();
    tooltip.ocultar();

    selecionarPopularidade(
      'generos',
      d.genero,
      event
    );
  }

  celulas
    .on('pointermove', mostrar)
    .on('pointerenter', function() {
      d3.select(this)
        .select('rect')
        .attr('stroke', '#262626');
    })
    .on('pointerleave', function(event, d) {
      d3.select(this)
        .select('rect')
        .attr(
          'stroke',
          destaqueGenero === d.genero &&
          destaquePeriodo === d.periodo
            ? '#262626'
            : 'transparent'
        );

      tooltip.ocultar();
    })
    .on('click', selecionarFiltro);

  rotulos
    .on('click', destacarGenero)
    .on('pointermove', (event, d) => {
      const validosGenero = d.valores.filter(v =>
        Number.isFinite(v.notaMedia) &&
        v.quantidade > 0
      );

      const quantidade = d3.sum(
        validosGenero,
        v => v.quantidade
      );

      const media = quantidade > 0
        ? d3.sum(
            validosGenero,
            v => v.notaMedia * v.quantidade
          ) / quantidade
        : null;

      tooltip.mostrar(event, [
        d.genero,
        periodoPopularidade.rotulo,
        `Filmes com nota: ${numero(quantidade)}`,
        `Nota média: ${
          media === null
            ? 'Sem dados'
            : `${formatarNotaDetalhada(media)} / 10`
        }`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  marcasAnos
    .on('click', destacarAno);

  svg.on('click', () => {
    tooltip.ocultar();

    destaqueGenero = null;
    destaquePeriodo = null;

    atualizarDestaques();
    limparFiltroPopularidade('generos');
  });

  atualizarDestaques();

  if (!validos.length) {
    g.vazio();
  }

  g.rodape(
    'Base agregada TMDB · Médias ponderadas · Clique nos rótulos para destacar · Clique nas células para filtrar gêneros'
  );

  return svg.node();
}


function _indicadoresPopularidade(dadosFiltradosPopularidade,d3)
{
  const filmes = dadosFiltradosPopularidade;

  const avaliados = filmes.filter(d =>
    Number.isFinite(d.nota)
  );

  const populares = filmes.filter(d =>
    Number.isFinite(d.popularidade)
  );

  return {
    notaMedia: d3.mean(avaliados, d => d.nota),
    popularidadeMedia:
      d3.mean(populares, d => d.popularidade),

    melhorAvaliado: [...avaliados].sort((a, b) =>
      b.nota - a.nota ||
      (b.popularidade ?? -1) - (a.popularidade ?? -1)
    )[0],

    maisPopular: [...populares].sort((a, b) =>
      b.popularidade - a.popularidade ||
      (b.nota ?? -1) - (a.nota ?? -1)
    )[0],

    quantidadeNotas: avaliados.length,
    quantidadePopularidade: populares.length
  };
}


function _painelIndicadoresPopularidade(indicadoresPopularidade,numero,html,periodoPopularidade)
{
  const d = indicadoresPopularidade;

  const itens = [
    {
      titulo: 'Nota média',
      valor: Number.isFinite(d.notaMedia)
        ? `${numero(d.notaMedia)} / 10`
        : '—',
      detalhe: `${numero(d.quantidadeNotas)} filmes avaliados`,
      tipo: 'numero'
    },
    {
      titulo: 'Popularidade média',
      valor: numero(d.popularidadeMedia),
      detalhe: `${numero(d.quantidadePopularidade)} filmes`,
      tipo: 'numero'
    },
    {
      titulo: 'Filme mais popular',
      valor: d.maisPopular?.titulo ?? '—',
      detalhe: d.maisPopular
        ? `Popularidade: ${numero(d.maisPopular.popularidade)}`
        : 'Nenhum filme disponível',
      tipo: 'filme'
    },
    {
      titulo: 'Filme mais bem avaliado',
      valor: d.melhorAvaliado?.titulo ?? '—',
      detalhe: d.melhorAvaliado
        ? `Nota: ${numero(d.melhorAvaliado.nota)} / 10`
        : 'Nenhum filme disponível',
      tipo: 'filme'
    }
  ];

  return html`
    <section class="painel-indicadores-popularidade">
      <style>
        .painel-indicadores-popularidade {
          width: 100%;
          box-sizing: border-box;
          font-family: Arial, sans-serif;
          color: #292524;
        }

        .painel-indicadores-popularidade * {
          box-sizing: border-box;
        }

        .painel-indicadores-popularidade .cabecalho {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 24px;
        }

        .painel-indicadores-popularidade .titulo-painel {
          margin: 0;
          color: #702018;
          font-size: 25px;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .painel-indicadores-popularidade .periodo {
          display: inline-flex;
          align-items: center;
          padding: 8px 15px;
          border: 1px solid #ead6c7;
          border-radius: 30px;
          background: #fff3e8;
          color: #93452e;
          font-size: 12px;
          font-weight: 650;
          white-space: nowrap;
        }

        .painel-indicadores-popularidade .grade {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 225px), 1fr));
          gap: 18px;
        }

        .painel-indicadores-popularidade .card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-height: 190px;
          padding: 24px 22px 20px;
          border: 1px solid #e9d9cb;
          border-radius: 13px;
          background: #fffdf9;
          overflow: hidden;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .painel-indicadores-popularidade .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: #ee9148;
        }

        .painel-indicadores-popularidade .card:hover {
          transform: translateY(-3px);
          border-color: #dba881;
          box-shadow:
            0 8px 25px rgba(112, 32, 24, 0.09);
        }

        .painel-indicadores-popularidade .rotulo {
          margin: 0 0 14px;
          color: #78716c;
          font-size: 12px;
          font-weight: 650;
          letter-spacing: 0.2px;
        }

        .painel-indicadores-popularidade .valor {
          margin: 0;
          color: #702018;
          font-weight: 750;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .painel-indicadores-popularidade .valor-numero {
          font-size: clamp(25px, 2.5vw, 35px);
          letter-spacing: -1px;
        }

        .painel-indicadores-popularidade .valor-filme {
          font-size: clamp(18px, 1.7vw, 23px);
          letter-spacing: -0.4px;
          line-height: 1.35;
        }

        .painel-indicadores-popularidade .rodape-card {
          margin-top: auto;
          padding-top: 17px;
        }

        .painel-indicadores-popularidade .divisor {
          width: 100%;
          height: 1px;
          margin-bottom: 12px;
          background: #f0e5dc;
        }

        .painel-indicadores-popularidade .detalhe {
          margin: 0;
          color: #78716c;
          font-size: 12px;
          line-height: 1.5;
        }

        @media (max-width: 600px) {
          .painel-indicadores-popularidade .titulo-painel {
            font-size: 21px;
          }

          .painel-indicadores-popularidade .grade {
            gap: 12px;
          }

          .painel-indicadores-popularidade .card {
            min-height: 165px;
            padding: 20px 18px 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .painel-indicadores-popularidade .card {
            transition: none;
          }

          .painel-indicadores-popularidade .card:hover {
            transform: none;
          }
        }
      </style>

      <div class="cabecalho">
        <h2 class="titulo-painel">
          Popularidade e Avaliação
        </h2>

        <span class="periodo">
          ${periodoPopularidade.rotulo}
        </span>
      </div>

      <div class="grade">
        ${itens.map(item => html`
          <article class="card">
            <p class="rotulo">
              ${item.titulo}
            </p>

            <h3 class="valor ${
              item.tipo === 'filme'
                ? 'valor-filme'
                : 'valor-numero'
            }">
              ${item.valor}
            </h3>

            <div class="rodape-card">
              <div class="divisor"></div>

              <p class="detalhe">
                ${item.detalhe}
              </p>
            </div>
          </article>
        `)}
      </div>
    </section>
  `;
}


function _rankingMaisPopulares(dadosPopularidade,d3){return(
dadosPopularidade
  .filter(d => Number.isFinite(d.popularidade))
  .sort((a, b) =>
    b.popularidade - a.popularidade ||
    (b.nota ?? -1) - (a.nota ?? -1) ||
    d3.ascending(a.id_tmdb, b.id_tmdb)
  )
  .slice(0, 10)
)}

function _rankingMelhoresAvaliados(dadosPopularidade,d3){return(
dadosPopularidade
  .filter(d => Number.isFinite(d.nota))
  .sort((a, b) =>
    b.nota - a.nota ||
    (b.popularidade ?? -1) - (a.popularidade ?? -1) ||
    d3.ascending(a.id_tmdb, b.id_tmdb)
  )
  .slice(0, 10)
)}

function _criarRankingPopularidade(criarGraficoPopularidade,d3,numero,criarTooltip){return(
(
  ranking,
  campo,
  titulo,
  cor,
  filmesCompletos = ranking
) => {
  const g = criarGraficoPopularidade(
    titulo,
    'Toda a história',
    928,
    550
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 75,
    right: 45,
    bottom: 80,
    left: 275
  };

  const maximo = campo === 'nota'
    ? 10
    : Math.max(
        1,
        d3.max(ranking, d => d[campo]) ?? 0
      );

  const x = d3.scaleLinear()
    .domain([0, maximo])
    .nice()
    .range([m.left, largura - m.right]);

  const y = d3.scaleBand()
    .domain(ranking.map(d => d.id_tmdb))
    .range([m.top, altura - m.bottom])
    .padding(0.35);

  const centro = d =>
    y(d.id_tmdb) + y.bandwidth() / 2;

  const grupos = svg.append('g')
    .selectAll('g')
    .data(ranking)
    .join('g');

  grupos.append('rect')
    .attr('y', d => y(d.id_tmdb))
    .attr('width', largura)
    .attr('height', y.bandwidth())
    .attr('fill', 'transparent');

  grupos.append('text')
    .attr('x', m.left - 12)
    .attr('y', centro)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text((d, i) => {
      const nome = String(
        d.titulo ?? 'Sem título'
      );

      return `${i + 1}. ${
        nome.length > 32
          ? nome.slice(0, 30) + '…'
          : nome
      }`;
    });

  grupos.append('rect')
    .attr('x', x(0))
    .attr('y', d => y(d.id_tmdb))
    .attr('width', d => x(d[campo]) - x(0))
    .attr('height', y.bandwidth())
    .attr('rx', 4)
    .attr('fill', (d, i) =>
      i === 0 ? '#702018' : cor
    );

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - m.bottom})`
    )
    .call(
      d3.axisBottom(x)
        .ticks(5)
        .tickFormat(numero)
    );

  g.text(
    (m.left + largura - m.right) / 2,
    altura - 37,
    campo === 'nota'
      ? 'Nota TMDB'
      : 'Popularidade'
  );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  grupos
    .on('pointermove', (event, d) => {
      tooltip.mostrar(event, [
        d.titulo,
        `Ano: ${d.ano}`,
        `Nota: ${numero(d.nota)} / 10`,
        `Popularidade: ${numero(d.popularidade)}`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  if (!ranking.length) {
    g.vazio();
  }

  g.rodape(
    'Classificação histórica · Base individual do CineTimeline'
  );

  if (campo !== 'nota') {
    return svg.node();
  }

  const todosNotaDez = [
    ...new Map(
      filmesCompletos
        .filter(d =>
          d.nota != null &&
          d.nota !== '' &&
          Number(d.nota) === 10
        )
        .map(d => [
          String(d.id_tmdb),
          d
        ])
    ).values()
  ].sort((a, b) =>
    Number(b.popularidade ?? 0) -
      Number(a.popularidade ?? 0) ||
    String(a.titulo ?? '').localeCompare(
      String(b.titulo ?? ''),
      'pt-BR'
    )
  );

  const container = d3.create('div')
    .style('width', '100%')
    .style('max-width', '928px');

  container.node().appendChild(svg.node());

  const secao = container.append('div')
    .style('margin-top', '22px')
    .style('font-family', 'sans-serif');

  secao.append('div')
    .style('display', 'flex')
    .style('justify-content', 'space-between')
    .style('align-items', 'center')
    .style('gap', '12px')
    .style('margin-bottom', '12px')
    .html(`
      <div>
        <div style="font-size:17px;font-weight:700">
          Filmes com nota máxima (10,0)
        </div>
        <div style="font-size:12px;opacity:0.65;margin-top:5px">
          Todos os filmes com nota 10 na base individual
        </div>
      </div>
    `);

  secao.append('div')
    .style('font-size', '13px')
    .style('font-weight', '700')
    .style('color', '#bf4928')
    .text(
      `${todosNotaDez.length.toLocaleString('pt-BR')} filmes`
    );

  const lista = secao.append('div')
    .style('max-height', '450px')
    .style('overflow-y', 'auto')
    .style('border', '1px solid #a3a3a355')
    .style('border-radius', '8px');

  if (!todosNotaDez.length) {
    lista.append('div')
      .style('padding', '24px')
      .style('text-align', 'center')
      .style('opacity', '0.65')
      .text('Nenhum filme com nota 10 encontrado.');

    return container.node();
  }

  const cabecalho = lista.append('div')
    .style('display', 'grid')
    .style('grid-template-columns', '45px 1fr 75px 100px')
    .style('gap', '12px')
    .style('padding', '12px 15px')
    .style('font-size', '11px')
    .style('font-weight', '700')
    .style('opacity', '0.7')
    .style('border-bottom', '1px solid #a3a3a355');

  cabecalho.append('span').text('#');
  cabecalho.append('span').text('FILME');
  cabecalho.append('span').text('ANO');
  cabecalho.append('span').text('NOTA');

  const itens = lista.append('div')
    .selectAll('div')
    .data(todosNotaDez)
    .join('div')
    .style('display', 'grid')
    .style('grid-template-columns', '45px 1fr 75px 100px')
    .style('gap', '12px')
    .style('align-items', 'center')
    .style('padding', '12px 15px')
    .style('font-size', '12px')
    .style('border-bottom', '1px solid #a3a3a322');

  itens.append('span')
    .style('opacity', '0.55')
    .text((d, i) => i + 1);

  itens.append('span')
    .style('font-weight', '600')
    .text(d => d.titulo ?? 'Sem título');

  itens.append('span')
    .style('opacity', '0.75')
    .text(d => d.ano ?? '—');

  itens.append('span')
    .style('font-weight', '700')
    .style('color', '#bf4928')
    .text('10,0 / 10');

  return container.node();
}
)}

function _graficoRankingPopularidade(criarRankingPopularidade,rankingMaisPopulares){return(
criarRankingPopularidade(
  rankingMaisPopulares,
  'popularidade',
  'Top 10 — Filmes mais populares',
  '#ee9148'
)
)}

function _graficoRankingNotas(criarRankingPopularidade,rankingMelhoresAvaliados){return(
criarRankingPopularidade(
  rankingMelhoresAvaliados,
  'nota',
  'Top 10 — Filmes mais bem avaliados',
  '#bf4928'
)
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["estatisticas_completas.csv", {url: new URL("./files/estatisticas_completas.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dados")).define("dados", ["FileAttachment"], _dados);
  main.variable(observer("generosFilmes")).define("generosFilmes", ["FileAttachment"], _generosFilmes);
  main.variable(observer("listaGeneros")).define("listaGeneros", ["d3"], _listaGeneros);
  main.variable(observer("coresGeneros")).define("coresGeneros", ["d3","listaGeneros"], _coresGeneros);
  main.variable(observer("generosPorFilme")).define("generosPorFilme", ["listaGeneros","d3","generosFilmes"], _generosPorFilme);
  main.variable(observer("dadosPopularidade")).define("dadosPopularidade", ["dados","generosPorFilme"], _dadosPopularidade);
  main.variable(observer("periodosPopularidade")).define("periodosPopularidade", ["d3"], _periodosPopularidade);
  main.variable(observer("estadoPopularidade")).define("estadoPopularidade", _estadoPopularidade);
  main.variable(observer("filtrosPopularidade")).define("filtrosPopularidade", ["Generators","estadoPopularidade"], _filtrosPopularidade);
  main.variable(observer("selecionarPopularidade")).define("selecionarPopularidade", ["estadoPopularidade","Event"], _selecionarPopularidade);
  main.variable(observer("limparFiltroPopularidade")).define("limparFiltroPopularidade", ["estadoPopularidade","Event"], _limparFiltroPopularidade);
  main.variable(observer("faixaNota")).define("faixaNota", _faixaNota);
  main.variable(observer("filtrarPopularidade")).define("filtrarPopularidade", ["faixaNota"], _filtrarPopularidade);
  main.variable(observer("dadosPeriodoPopularidade")).define("dadosPeriodoPopularidade", ["dadosPopularidade","periodoPopularidade"], _dadosPeriodoPopularidade);
  main.variable(observer("dadosFiltradosPopularidade")).define("dadosFiltradosPopularidade", ["filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade"], _dadosFiltradosPopularidade);
  main.variable(observer("redefinirPeriodo")).define("redefinirPeriodo", ["periodoPopularidade","estadoPopularidade","Event"], _redefinirPeriodo);
  main.variable(observer("numero")).define("numero", _numero);
  main.variable(observer("criarGraficoPopularidade")).define("criarGraficoPopularidade", ["d3"], _criarGraficoPopularidade);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("ticksAnos")).define("ticksAnos", ["d3"], _ticksAnos);
  main.variable(observer("dadosEvolucaoPopularidade")).define("dadosEvolucaoPopularidade", ["filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade","d3","periodoPopularidade"], _dadosEvolucaoPopularidade);
  main.variable(observer("criarGraficoEvolucao")).define("criarGraficoEvolucao", ["criarGraficoPopularidade","periodoPopularidade","filtrosPopularidade","d3","ticksAnos","numero","criarTooltip","selecionarPopularidade","limparFiltroPopularidade"], _criarGraficoEvolucao);
  main.variable(observer("viewof periodoPopularidade")).define("viewof periodoPopularidade", ["Inputs","periodosPopularidade"], _periodoPopularidade);
  main.variable(observer("periodoPopularidade")).define("periodoPopularidade", ["Generators", "viewof periodoPopularidade"], (G, _) => G.input(_));
  main.variable(observer("graficoNotaMedia")).define("graficoNotaMedia", ["criarGraficoEvolucao","dadosEvolucaoPopularidade"], _graficoNotaMedia);
  main.variable(observer("graficoPopularidadeMedia")).define("graficoPopularidadeMedia", ["criarGraficoEvolucao","dadosEvolucaoPopularidade"], _graficoPopularidadeMedia);
  main.variable(observer("dadosDistribuicaoNotas")).define("dadosDistribuicaoNotas", ["filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade","d3","faixaNota"], _dadosDistribuicaoNotas);
  main.variable(observer("graficoDistribuicaoNotas")).define("graficoDistribuicaoNotas", ["criarGraficoPopularidade","periodoPopularidade","dadosDistribuicaoNotas","filtrosPopularidade","d3","criarTooltip","numero","selecionarPopularidade","limparFiltroPopularidade"], _graficoDistribuicaoNotas);
  main.variable(observer("dadosBoxplotPopularidade")).define("dadosBoxplotPopularidade", ["filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade","listaGeneros","d3"], _dadosBoxplotPopularidade);
  main.variable(observer("graficoBoxplotPopularidade")).define("graficoBoxplotPopularidade", ["criarGraficoPopularidade","periodoPopularidade","filtrosPopularidade","dadosBoxplotPopularidade","d3","dadosPopularidade","coresGeneros","numero","criarTooltip","selecionarPopularidade","limparFiltroPopularidade"], _graficoBoxplotPopularidade);
  main.variable(observer("viewof opcoesDispersaoPopularidade")).define("viewof opcoesDispersaoPopularidade", ["html","Event"], _opcoesDispersaoPopularidade);
  main.variable(observer("opcoesDispersaoPopularidade")).define("opcoesDispersaoPopularidade", ["Generators", "viewof opcoesDispersaoPopularidade"], (G, _) => G.input(_));
  main.variable(observer("graficoDispersaoPopularidade")).define("graficoDispersaoPopularidade", ["criarGraficoPopularidade","periodoPopularidade","opcoesDispersaoPopularidade","filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade","d3","dadosPopularidade","numero","criarTooltip","viewof opcoesDispersaoPopularidade","Event","html","selecionarPopularidade","limparFiltroPopularidade"], _graficoDispersaoPopularidade);
  main.variable(observer("dadosEvolucaoGeneros")).define("dadosEvolucaoGeneros", ["filtrarPopularidade","dadosPeriodoPopularidade","filtrosPopularidade","d3","periodoPopularidade","listaGeneros"], _dadosEvolucaoGeneros);
  main.variable(observer("dadosAgregadosPanorama")).define("dadosAgregadosPanorama", ["FileAttachment"], _dadosAgregadosPanorama);
  main.variable(observer("viewof anoDestaqueEvolucao")).define("viewof anoDestaqueEvolucao", ["html"], _anoDestaqueEvolucao);
  main.variable(observer("anoDestaqueEvolucao")).define("anoDestaqueEvolucao", ["Generators", "viewof anoDestaqueEvolucao"], (G, _) => G.input(_));
  main.variable(observer("graficoEvolucaoGeneros")).define("graficoEvolucaoGeneros", ["criarGraficoPopularidade","periodoPopularidade","filtrosPopularidade","d3","dadosAgregadosPanorama","coresGeneros","DOM","criarTooltip","numero","selecionarPopularidade","limparFiltroPopularidade"], _graficoEvolucaoGeneros);
  main.variable(observer("indicadoresPopularidade")).define("indicadoresPopularidade", ["dadosFiltradosPopularidade","d3"], _indicadoresPopularidade);
  main.variable(observer("painelIndicadoresPopularidade")).define("painelIndicadoresPopularidade", ["indicadoresPopularidade","numero","html","periodoPopularidade"], _painelIndicadoresPopularidade);
  main.variable(observer("rankingMaisPopulares")).define("rankingMaisPopulares", ["dadosPopularidade","d3"], _rankingMaisPopulares);
  main.variable(observer("rankingMelhoresAvaliados")).define("rankingMelhoresAvaliados", ["dadosPopularidade","d3"], _rankingMelhoresAvaliados);
  main.variable(observer("criarRankingPopularidade")).define("criarRankingPopularidade", ["criarGraficoPopularidade","d3","numero","criarTooltip"], _criarRankingPopularidade);
  main.variable(observer("graficoRankingPopularidade")).define("graficoRankingPopularidade", ["criarRankingPopularidade","rankingMaisPopulares"], _graficoRankingPopularidade);
  main.variable(observer("graficoRankingNotas")).define("graficoRankingNotas", ["criarRankingPopularidade","rankingMelhoresAvaliados"], _graficoRankingNotas);
  return main;
}
