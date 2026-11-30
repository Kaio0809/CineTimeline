function _1(md){return(
md`# Panorama Geral`
)}

function _dadosEstatisticasPanorama(FileAttachment){return(
FileAttachment("estatisticas_completas.csv").csv({typed: true})
)}

function _dadosPaisesPanorama(FileAttachment){return(
FileAttachment("progresso_pais_ano.csv").csv({typed: true})
)}

function _filmesPanorama(FileAttachment){return(
FileAttachment("filmes_completos.csv").csv({typed: true})
)}

function _generosFilmesPanorama(FileAttachment){return(
FileAttachment("generos.csv").csv({typed: true})
)}

function _topoPanorama(FileAttachment){return(
FileAttachment("countries-110m.json").json()
)}

async function _topojsonPanorama(){return(
await import("https://cdn.jsdelivr.net/npm/topojson-client@3/+esm")
)}

function _paisesPanorama(topojsonPanorama,topoPanorama){return(
topojsonPanorama.feature(
  topoPanorama,
  topoPanorama.objects.countries
).features
)}

function _codigosPanorama(FileAttachment){return(
FileAttachment("slim-2.csv").csv({typed: true})
)}

function _listaGenerosPanorama(d3){return(
[
  'Ação',
  'Aventura',
  'Animação',
  'Comédia',
  'Crime',
  'Documentário',
  'Drama',
  'Família',
  'Fantasia',
  'História',
  'Terror',
  'Música',
  'Mistério',
  'Romance',
  'Ficção científica',
  'Cinema TV',
  'Thriller',
  'Guerra',
  'Faroeste'
].sort(d3.ascending)
)}

function _coresGenerosPanorama(d3,listaGenerosPanorama){return(
d3.scaleOrdinal()
  .domain(listaGenerosPanorama)
  .range([
    '#d90429',
    '#ff8c00',
    '#eab308',
    '#16a34a',
    '#0891b2',
    '#2563eb',
    '#7c3aed',
    '#db2777',
    '#854d0e',
    '#0f766e',
    '#84cc16',
    '#f43f5e',
    '#475569',
    '#ca8a04',
    '#ea580c',
    '#0369a1',
    '#a16207',
    '#15803d',
    '#6d28d9'
  ])
)}

function _generosPorFilmePanorama(listaGenerosPanorama,generosFilmesPanorama)
{
  const normalizar = valor => String(valor ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const nomes = new Map(
    listaGenerosPanorama.map(g => [
      normalizar(g),
      g
    ])
  );

  const mapa = new Map();

  for (const d of generosFilmesPanorama) {
    if (d.id_tmdb == null) continue;

    const id = String(d.id_tmdb);

    const generos = String(d.generos ?? '')
      .split(/[,;|]/)
      .map(g => nomes.get(normalizar(g)))
      .filter(Boolean);

    if (!mapa.has(id)) {
      mapa.set(id, new Set());
    }

    for (const genero of generos) {
      mapa.get(id).add(genero);
    }
  }

  return new Map(
    [...mapa].map(([id, generos]) => [
      id,
      [...generos]
    ])
  );
}


function _periodosPanorama(d3){return(
[
  {
    inicio: 1900,
    fim: 2026,
    rotulo: 'Toda a história'
  },
  ...d3.range(1900, 2027).map(ano => ({
    inicio: ano,
    fim: ano,
    rotulo: String(ano)
  }))
]
)}

function _quantidadePorPaisPanorama(dadosPaisesPanorama,periodoPanorama,d3)
{
  const registros = dadosPaisesPanorama.filter(d =>
    d.ano >= periodoPanorama.inicio &&
    d.ano <= periodoPanorama.fim
  );

  return d3.rollup(
    registros.filter(d => d.codigo_pais != null),
    grupo => d3.sum(
      grupo,
      d => Number(d.quantidade_total) || 0
    ),
    d => String(d.codigo_pais)
      .trim()
      .toUpperCase()
  );
}


function _paisesMapaPanorama(codigosPanorama,paisesPanorama,quantidadePorPaisHistoricaPanorama)
{
  const mapa = new Map();
  const nomes = new Map();

  const normalizar = valor => String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

  for (const d of codigosPanorama) {
    const codigo = String(
      d['alpha-2'] ?? d.alpha2 ?? ''
    ).trim().toUpperCase();

    const numerico =
      d['country-code'] ??
      d.numeric ??
      d['numeric-code'];

    if (!/^[A-Z]{2}$/.test(codigo)) continue;

    if (
      numerico != null &&
      numerico !== '' &&
      Number.isFinite(Number(numerico))
    ) {
      mapa.set(Number(numerico), codigo);
    }

    if (d.name) {
      nomes.set(normalizar(d.name), codigo);
    }
  }

  return paisesPanorama.map(d => {
    const codigo =
      mapa.get(Number(d.id)) ??
      nomes.get(normalizar(d.properties?.name)) ??
      null;

    return {
      ...d,
      codigo,
      quantidade: codigo
        ? quantidadePorPaisHistoricaPanorama.get(codigo) ?? null
        : null
    };
  });
}


function _verificacaoPaisesPanorama(paisesMapaPanorama,quantidadePorPaisPanorama,periodoPanorama)
{
  const identificados = paisesMapaPanorama.filter(d =>
    d.codigo != null
  );

  const comDados = paisesMapaPanorama.filter(d =>
    d.codigo != null &&
    quantidadePorPaisPanorama.has(d.codigo)
  );

  return {
    periodo: periodoPanorama.rotulo,
    totalGeometrias: paisesMapaPanorama.length,
    paisesIdentificados: identificados.length,
    paisesComDados: comDados.length,
    paisesNoDataset: quantidadePorPaisPanorama.size,
    exemplos: paisesMapaPanorama.slice(0, 10).map(d => ({
      nome: d.properties?.name,
      codigo: d.codigo,
      quantidade: d.quantidade
    }))
  };
}


function _corDestaquePanorama(){return(
'#262626'
)}

function _quantidadePorPaisHistoricaPanorama(d3,dadosPaisesPanorama){return(
d3.rollup(
  dadosPaisesPanorama.filter(d =>
    d.ano >= 1900 &&
    d.ano <= 2026 &&
    d.codigo_pais != null
  ),
  registros => d3.sum(
    registros,
    d => Number(d.quantidade_total) || 0
  ),
  d => String(d.codigo_pais).trim().toUpperCase()
)
)}

function _criarTooltip(d3){return(
(svg, largura, altura) => {
  const tooltip = svg.append('g')
    .attr('pointer-events', 'none')
    .attr('visibility', 'hidden');

  const fundo = tooltip.append('rect')
    .attr('fill', '#262626')
    .attr('rx', 5);

  const texto = tooltip.append('text')
    .attr('font-size', 12)
    .attr('fill', '#ffffff');

  function mostrar(event, linhas) {
    const [mouseX, mouseY] = d3.pointer(event, svg.node());

    texto.selectAll('tspan')
      .data(linhas)
      .join('tspan')
      .attr('x', 10)
      .attr('y', (d, i) => 18 + i * 18)
      .attr('font-weight', (d, i) => i === 0 ? 'bold' : 'normal')
      .attr('fill', (d, i) =>
        i === linhas.length - 1 && i > 1
          ? '#ffce80'
          : '#ffffff'
      )
      .text(d => d);

    const caixa = texto.node().getBBox();

    const larguraTooltip = caixa.width + 20;
    const alturaTooltip = linhas.length * 18 + 10;

    fundo
      .attr('width', larguraTooltip)
      .attr('height', alturaTooltip);

    const posicaoX = Math.max(
      4,
      Math.min(mouseX + 15, largura - larguraTooltip - 4)
    );

    const posicaoY = Math.max(
      4,
      Math.min(mouseY + 15, altura - alturaTooltip - 4)
    );

    tooltip
      .attr('transform', `translate(${posicaoX}, ${posicaoY})`)
      .attr('visibility', 'visible')
      .raise();
  }

  function ocultar() {
    tooltip.attr('visibility', 'hidden');
  }

  return {mostrar, ocultar};
}
)}

function _mapaPanorama(quantidadePorPaisHistoricaPanorama,d3,paisesMapaPanorama,corDestaquePanorama,criarTooltip,invalidation)
{
  const largura = 928;
  const altura = 550;
  const alturaLegenda = 110;

  let selecionado = null;
  let quantidades = quantidadePorPaisHistoricaPanorama;
  let periodoAtual = 'Toda a história';

  const maximo = d3.max(
    paisesMapaPanorama,
    d => d.quantidade
  ) ?? 0;

  const limite = Math.max(2, maximo);

  const projecao = d3.geoEqualEarth()
    .fitSize(
      [largura, altura],
      {type: 'Sphere'}
    );

  const caminho = d3.geoPath(projecao);

  const cor = d3.scaleSequentialLog(
    d3.interpolateRgbBasis([
      '#fff3d6',
      '#ffce80',
      '#ee9148',
      '#bf4928',
      '#702018'
    ])
  ).domain([1, limite]);

  const quantidadePais = d =>
    quantidades.get(d.codigo) ?? null;

  const corPais = d => {
    const quantidade = quantidadePais(d);

    if (quantidade == null) return '#ffffff';
    if (quantidade === 0) return '#ffffff';

    return cor(quantidade);
  };

  const svg = d3.create('svg')
    .attr('viewBox', [
      0,
      0,
      largura,
      altura + alturaLegenda
    ])
    .attr('width', largura)
    .attr('height', altura + alturaLegenda);

  svg.node().value = null;

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent')
    .on('click', () => selecionar(null));

  const paisesSvg = svg.append('g')
    .selectAll('path')
    .data(paisesMapaPanorama)
    .join('path')
    .attr('d', caminho)
    .attr('fill', corPais)
    .attr('stroke', '#999999')
    .attr('stroke-width', 0.4)
    .style('cursor', 'pointer')
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(selecionado === d ? null : d);
    });

  function selecionar(pais) {
    tooltip.ocultar();

    selecionado = pais;

    paisesSvg
      .attr('stroke', d =>
        d === selecionado
          ? corDestaquePanorama
          : '#999999'
      )
      .attr('stroke-width', d =>
        d === selecionado ? 2.5 : 0.4
      )
      .interrupt('destaque')
      .transition('destaque')
      .duration(350)
      .attr('fill-opacity', d =>
        selecionado == null || d === selecionado
          ? 1
          : 0.25
      );

    if (selecionado) {
      paisesSvg
        .filter(d => d === selecionado)
        .raise();
    }

    const centro = pais
      ? d3.geoCentroid(pais)
      : [0, 0];

    const destino = [-centro[0], 0, 0];

    svg.interrupt('rotacao');

    const atual = projecao.rotate();

    const deltaLongitude =
      ((destino[0] - atual[0] + 540) % 360) - 180;

    const interpolacao = d3.interpolateArray(
      atual,
      [atual[0] + deltaLongitude, 0, 0]
    );

    svg.transition('rotacao')
      .duration(900)
      .ease(d3.easeCubicInOut)
      .tween('projecao', () => t => {
        projecao.rotate(interpolacao(t));
        paisesSvg.attr('d', caminho);
      });

    svg.node().value = selecionado;

    svg.dispatch('input', {bubbles: true});
  }

  const larguraLegenda = 420;

  const escalaLegenda = d3.scaleLog()
    .domain([1, limite])
    .range([0, larguraLegenda]);

  const gradienteId =
    `gradiente-panorama-${Math.random().toString(36).slice(2)}`;

  const gradiente = svg.append('defs')
    .append('linearGradient')
    .attr('id', gradienteId);

  gradiente.selectAll('stop')
    .data(d3.range(101))
    .join('stop')
    .attr('offset', d => `${d}%`)
    .attr('stop-color', d =>
      cor(
        escalaLegenda.invert(
          d / 100 * larguraLegenda
        )
      )
    );

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(24, ${altura + 25})`
    );

  legenda.append('text')
    .attr('y', -10)
    .attr('font-size', 13)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Quantidade de filmes — escala logarítmica');

  legenda.append('rect')
    .attr('width', larguraLegenda)
    .attr('height', 15)
    .attr('fill', `url(#${gradienteId})`);

  const marcas = d3.range(
    0,
    Math.floor(Math.log10(limite)) + 1
  ).map(d => Math.pow(10, d));

  legenda.append('g')
    .attr('transform', 'translate(0, 15)')
    .call(
      d3.axisBottom(escalaLegenda)
        .tickValues(marcas)
        .tickFormat(d =>
          d.toLocaleString('pt-BR')
        )
    );

  const textoPeriodo = legenda.append('text')
    .attr('x', larguraLegenda + 20)
    .attr('y', -10)
    .attr('font-size', 13)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(periodoAtual);

  const textoMaximo = legenda.append('text')
    .attr('x', larguraLegenda + 20)
    .attr('y', 12)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(
      `Máximo no período: ${maximo.toLocaleString('pt-BR')}`
    );

  const categorias = [
    {
      cor: '#ffffff',
      texto: 'Zero filmes',
      borda: '#999999'
    },
    {
      cor: 'none',
      texto: 'Selecionado',
      borda: corDestaquePanorama
    }
  ];

  const itens = legenda.append('g')
    .attr('transform', 'translate(0, 48)')
    .selectAll('g')
    .data(categorias)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 180}, 0)`
    );

  itens.append('rect')
    .attr('width', 14)
    .attr('height', 14)
    .attr('fill', d => d.cor)
    .attr('stroke', d => d.borda)
    .attr('stroke-width', 1.5);

  itens.append('text')
    .attr('x', 22)
    .attr('y', 11)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(d => d.texto);

  const tooltip = criarTooltip(
    svg,
    largura,
    altura + alturaLegenda
  );

  paisesSvg
    .on('pointermove.tooltip', (event, d) => {
      const quantidade = quantidadePais(d);

      tooltip.mostrar(event, [
        d.properties.name,
        `Período: ${periodoAtual}`,
        `Filmes: ${
          quantidade?.toLocaleString('pt-BR') ??
          'Sem dados'
        }`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

  function atualizarPeriodo(novasQuantidades, rotulo) {
    quantidades = novasQuantidades;
    periodoAtual = rotulo;

    tooltip.ocultar();

    paisesSvg
      .interrupt('periodo')
      .transition('periodo')
      .duration(500)
      .ease(d3.easeCubicInOut)
      .attr('fill', corPais);

    const maximoPeriodo = d3.max(
      paisesMapaPanorama,
      quantidadePais
    ) ?? 0;

    textoPeriodo.text(periodoAtual);

    textoMaximo.text(
      `Máximo no período: ${
        maximoPeriodo.toLocaleString('pt-BR')
      }`
    );
  }

  svg.node().atualizarPeriodo = atualizarPeriodo;

  invalidation.then(() => {
    svg.interrupt('rotacao');
    paisesSvg.interrupt('destaque');
    paisesSvg.interrupt('periodo');
  });

  return svg.node();
}


function _periodoPanorama(Inputs,periodosPanorama){return(
Inputs.select(
  periodosPanorama,
  {
    label: 'Ano',
    format: d => d.rotulo,
    value: periodosPanorama[0]
  }
)
)}

function _atualizacaoMapaPeriodoPanorama($0,filtrosAtivosPanorama,quantidadesMapaAtivasPanorama,periodoPanorama)
{
  const elemento = $0;

  const fonte =
    (filtrosAtivosPanorama.filmes ?? []).length ||
    (filtrosAtivosPanorama.pessoas ?? []).length ||
    Array.isArray(filtrosAtivosPanorama.notas) ||
    filtrosAtivosPanorama.areaDispersao
      ? 'Base individual'
      : (filtrosAtivosPanorama.generos ?? []).length
        ? 'Gêneros agregados'
        : 'Contagem por país';

  elemento.atualizarPeriodo(
    quantidadesMapaAtivasPanorama,
    `${periodoPanorama.rotulo} · ${fonte}`
  );
}


function _codigoPaisSelecionadoPanorama(mapaPanorama){return(
mapaPanorama?.codigo ?? null
)}

function _estadoFiltrosPanorama()
{
  const elemento = document.createElement('div');

  elemento.value = {
    generos: [],
    filmes: [],
    pessoas: [],
    notas: null,
    areaDispersao: null
  };

  return elemento;
}


function _filtrosPanorama(Generators,estadoFiltrosPanorama){return(
Generators.input(estadoFiltrosPanorama)
)}

function _selecionarPanorama(estadoFiltrosPanorama,Event){return(
(campo, valor, event) => {
  const filtros = estadoFiltrosPanorama.value;

  const selecionados = new Set(
    filtros[campo] ?? []
  );

  if (event?.shiftKey) {
    if (selecionados.has(valor)) {
      selecionados.delete(valor);
    } else {
      selecionados.add(valor);
    }
  } else if (
    selecionados.size === 1 &&
    selecionados.has(valor)
  ) {
    selecionados.clear();
  } else {
    selecionados.clear();
    selecionados.add(valor);
  }

  estadoFiltrosPanorama.value = {
    ...filtros,
    [campo]: [...selecionados]
  };

  estadoFiltrosPanorama.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _atualizarFiltroPanorama(estadoFiltrosPanorama,Event){return(
(campo, valor) => {
  estadoFiltrosPanorama.value = {
    ...estadoFiltrosPanorama.value,
    [campo]: valor
  };

  estadoFiltrosPanorama.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _filmesPreparadosPanorama(filmesPanorama,generosPorFilmePanorama)
{
  const filmes = new Map();

  const numero = valor => {
    if (valor == null || valor === '') return null;

    const n = Number(valor);

    return Number.isFinite(n) ? n : null;
  };

  const financeiro = valor => {
    const n = numero(valor);
    return n !== null && n > 0 ? n : null;
  };

  const separarPessoas = valor => [...new Set(
    String(valor ?? '')
      .split(/[,;|]/)
      .map(d => d.trim())
      .filter(Boolean)
  )];

  for (const d of filmesPanorama) {
    if (d.id_tmdb == null) continue;

    const id = String(d.id_tmdb);
    const ano = numero(d.ano);

    if (
      !Number.isInteger(ano) ||
      ano < 1900 ||
      ano > 2026
    ) continue;

    const orcamento = financeiro(d.orcamento_usd);
    const bilheteria = financeiro(d.bilheteria_usd);

    const notaOriginal = numero(d.nota);
    const popularidadeOriginal = numero(d.popularidade);

    const nota =
      notaOriginal !== null &&
      notaOriginal > 0 &&
      notaOriginal <= 10
        ? notaOriginal
        : null;

    const popularidade =
      popularidadeOriginal !== null &&
      popularidadeOriginal >= 0
        ? popularidadeOriginal
        : null;

    const paises = [...new Set(
      String(d.codigos_paises ?? '')
        .toUpperCase()
        .match(/\b[A-Z]{2}\b/g) ?? []
    )];

    const diretores = separarPessoas(d.diretores);
    const atores = separarPessoas(d.elenco_principal);

    filmes.set(id, {
      ...d,
      id,
      ano,
      nota,
      popularidade,
      orcamento,
      bilheteria,
      lucro: orcamento !== null && bilheteria !== null
        ? bilheteria - orcamento
        : null,
      paises,
      generos: generosPorFilmePanorama.get(id) ?? [],
      diretoresLista: diretores,
      atoresLista: atores,
      pessoas: [
        ...diretores.map(nome =>
          `diretor:${nome.toLowerCase()}`
        ),
        ...atores.map(nome =>
          `ator:${nome.toLowerCase()}`
        )
      ]
    });
  }

  return [...filmes.values()];
}


function _filtrarFilmesPanorama(){return(
(filmes, filtros = {}) => {
  const paises = filtros.paises ?? [];
  const generos = filtros.generos ?? [];
  const pessoas = filtros.pessoas ?? [];
  const ids = new Set(
    (filtros.filmes ?? []).map(String)
  );

  const notas = filtros.notas;
  const area = filtros.areaDispersao;

  return filmes.filter(d => {
    if (
      paises.length &&
      !d.paises.some(p => paises.includes(p))
    ) return false;

    if (
      generos.length &&
      !d.generos.some(g => generos.includes(g))
    ) return false;

    if (
      pessoas.length &&
      !d.pessoas.some(p => pessoas.includes(p))
    ) return false;

    if (
      ids.size &&
      !ids.has(d.id)
    ) return false;

    if (Array.isArray(notas) && notas.length === 2) {
      if (
        d.nota === null ||
        d.nota < notas[0] ||
        d.nota > notas[1]
      ) return false;
    }

    if (area) {
      if (
        d.orcamento === null ||
        d.bilheteria === null
      ) return false;

      if (
        d.orcamento < area.orcamentoMin ||
        d.orcamento > area.orcamentoMax ||
        d.bilheteria < area.bilheteriaMin ||
        d.bilheteria > area.bilheteriaMax
      ) return false;
    }

    return true;
  });
}
)}

function _filtrosAtivosPanorama(filtrosPanorama,codigoPaisSelecionadoPanorama)
{
  return {
    ...filtrosPanorama,
    paises: codigoPaisSelecionadoPanorama
      ? [codigoPaisSelecionadoPanorama]
      : []
  };
}


function _filmesPeriodoPanorama(filmesPreparadosPanorama,periodoPanorama){return(
filmesPreparadosPanorama.filter(d =>
  d.ano >= periodoPanorama.inicio &&
  d.ano <= periodoPanorama.fim
)
)}

function _filmesFiltradosPanorama(filtrarFilmesPanorama,filmesPeriodoPanorama,filtrosAtivosPanorama){return(
filtrarFilmesPanorama(
  filmesPeriodoPanorama,
  filtrosAtivosPanorama
)
)}

function _estatisticasFiltradasPanorama(filtrosAtivosPanorama,dadosEstatisticasPanorama,periodoPanorama)
{
  const paises = filtrosAtivosPanorama.paises ?? [];
  const generos = filtrosAtivosPanorama.generos ?? [];

  const normalizar = valor => String(valor ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const selecionados = new Set(
    generos.map(normalizar)
  );

  return dadosEstatisticasPanorama.filter(d => {
    const ano = Number(d.ano);

    if (
      !Number.isInteger(ano) ||
      ano < periodoPanorama.inicio ||
      ano > periodoPanorama.fim
    ) return false;

    const codigo = String(d.codigo_pais ?? '')
      .trim()
      .toUpperCase();

    if (
      paises.length &&
      !paises.includes(codigo)
    ) return false;

    if (
      selecionados.size &&
      !selecionados.has(normalizar(d.genero))
    ) return false;

    return true;
  });
}


function _indicadoresPanorama(filtrosAtivosPanorama,estatisticasFiltradasPanorama,filmesFiltradosPanorama,quantidadePorPaisPanorama,d3)
{
  const filtros = filtrosAtivosPanorama;

  const filtrosIndividuais =
    (filtros.filmes ?? []).length > 0 ||
    (filtros.pessoas ?? []).length > 0 ||
    Array.isArray(filtros.notas) ||
    filtros.areaDispersao != null;

  const registros = estatisticasFiltradasPanorama;
  const filmes = filmesFiltradosPanorama;

  if (!filtrosIndividuais && registros.length) {
    const generosSelecionados =
      (filtros.generos ?? []).length > 0;

    const contagens = generosSelecionados
      ? registros.map(d => Number(d.quantidade_filmes) || 0)
      : [...quantidadePorPaisPanorama]
          .filter(([codigo]) =>
            !(filtros.paises ?? []).length ||
            filtros.paises.includes(codigo)
          )
          .map(([, quantidade]) => quantidade);

    const avaliados = registros.filter(d =>
      Number(d.quantidade_com_nota) > 0 &&
      Number.isFinite(Number(d.nota_media))
    );

    const quantidadeNotas = d3.sum(
      avaliados,
      d => Number(d.quantidade_com_nota)
    );

    const somaNotas = d3.sum(
      avaliados,
      d =>
        Number(d.nota_media) *
        Number(d.quantidade_com_nota)
    );

    const orcamentos = registros.filter(d =>
      Number(d.quantidade_com_orcamento) > 0 &&
      Number.isFinite(Number(d.orcamento_total))
    );

    const quantidadeOrcamentos = d3.sum(
      orcamentos,
      d => Number(d.quantidade_com_orcamento)
    );

    const somaOrcamentos = d3.sum(
      orcamentos,
      d => Number(d.orcamento_total)
    );

    const bilheterias = registros.filter(d =>
      Number(d.quantidade_com_bilheteria) > 0 &&
      Number.isFinite(Number(d.bilheteria_total))
    );

    const paisesComDados = generosSelecionados
      ? new Set(
          registros
            .filter(d => Number(d.quantidade_filmes) > 0)
            .map(d => d.codigo_pais)
        )
      : new Set(
          [...quantidadePorPaisPanorama]
            .filter(([codigo, quantidade]) =>
              quantidade > 0 &&
              (
                !(filtros.paises ?? []).length ||
                filtros.paises.includes(codigo)
              )
            )
            .map(([codigo]) => codigo)
        );

    const generosComDados = new Set(
      registros
        .filter(d => Number(d.quantidade_filmes) > 0)
        .map(d => d.genero)
    );

    return {
      quantidade: d3.sum(contagens),
      quantidadeRotulo: generosSelecionados
        ? 'Associações filme–país–gênero'
        : 'Associações filme–país',
      paises: paisesComDados.size,
      generos: generosComDados.size,
      notaMedia: quantidadeNotas > 0
        ? somaNotas / quantidadeNotas
        : null,
      orcamentoMedio: quantidadeOrcamentos > 0
        ? somaOrcamentos / quantidadeOrcamentos
        : null,
      bilheteriaTotal: bilheterias.length
        ? d3.sum(bilheterias, d =>
            Number(d.bilheteria_total)
          )
        : null,
      fonte: 'Bases agregadas',
      observacao: 'Contagens por país ou país–gênero; coproduções e múltiplos gêneros podem aparecer mais de uma vez.'
    };
  }

  const avaliados = filmes.filter(d =>
    Number.isFinite(d.nota)
  );

  const orcamentos = filmes.filter(d =>
    Number.isFinite(d.orcamento)
  );

  const bilheterias = filmes.filter(d =>
    Number.isFinite(d.bilheteria)
  );

  return {
    quantidade: filmes.length,
    quantidadeRotulo: 'Filmes da amostra',
    paises: new Set(
      filmes.flatMap(d => d.paises)
    ).size,
    generos: new Set(
      filmes.flatMap(d => d.generos)
    ).size,
    notaMedia: d3.mean(avaliados, d => d.nota) ?? null,
    orcamentoMedio: d3.mean(
      orcamentos,
      d => d.orcamento
    ) ?? null,
    bilheteriaTotal: bilheterias.length
      ? d3.sum(bilheterias, d => d.bilheteria)
      : null,
    fonte: 'Base individual',
    observacao: 'Filmes únicos da amostra com todos os filtros aplicados.'
  };
}


function _painelIndicadoresPanorama(indicadoresPanorama,html,periodoPanorama)
{
  const dados = indicadoresPanorama;

  const numero = valor => Number.isFinite(valor)
    ? valor.toLocaleString('pt-BR', {
        maximumFractionDigits: 1
      })
    : '—';

  const inteiro = valor => Number.isFinite(valor)
    ? valor.toLocaleString('pt-BR', {
        maximumFractionDigits: 0
      })
    : '—';

  const moeda = valor => Number.isFinite(valor)
    ? `US$ ${valor.toLocaleString('pt-BR', {
        notation: 'compact',
        maximumFractionDigits: 1
      })}`
    : '—';

  const indicadores = [
    {
      titulo: dados.quantidadeRotulo ?? 'Filmes',
      valor: inteiro(dados.quantidade),
      detalhe: 'Produções contabilizadas'
    },
    {
      titulo: 'Países',
      valor: inteiro(dados.paises),
      detalhe: 'Países representados'
    },
    {
      titulo: 'Gêneros',
      valor: inteiro(dados.generos),
      detalhe: 'Gêneros cinematográficos'
    },
    {
      titulo: 'Nota média',
      valor: numero(dados.notaMedia),
      detalhe: 'Avaliação média no TMDB',
      unidade: '/ 10'
    },
    {
      titulo: 'Orçamento médio',
      valor: moeda(dados.orcamentoMedio),
      detalhe: 'Investimento por filme'
    },
    {
      titulo: 'Bilheteria somada',
      valor: moeda(dados.bilheteriaTotal),
      detalhe: 'Arrecadação total'
    }
  ];

  return html`
    <section class="painel-indicadores-panorama">
      <style>
        .painel-indicadores-panorama {
          width: 100%;
          box-sizing: border-box;
          font-family: Arial, sans-serif;
          color: #292524;
        }

        .painel-indicadores-panorama * {
          box-sizing: border-box;
        }

        .painel-indicadores-panorama .cabecalho {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 22px;
        }

        .painel-indicadores-panorama .titulo-painel {
          margin: 0;
          color: #702018;
          font-size: 25px;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .painel-indicadores-panorama .periodo {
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

        .painel-indicadores-panorama .grade {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .painel-indicadores-panorama .card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 170px;
          padding: 23px 22px 19px;
          border: 1px solid #e9d9cb;
          border-radius: 13px;
          background: #fffdf9;
          overflow: hidden;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .painel-indicadores-panorama .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: #ee9148;
        }

        .painel-indicadores-panorama .card:hover {
          transform: translateY(-2px);
          border-color: #dba881;
          box-shadow:
            0 7px 22px rgba(112, 32, 24, 0.08);
        }

        .painel-indicadores-panorama .rotulo {
          display: block;
          margin: 0 0 17px;
          color: #78716c;
          font-size: 12px;
          font-weight: 650;
          letter-spacing: 0.2px;
          line-height: 1.4;
        }

        .painel-indicadores-panorama .linha-valor {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 8px;
          min-width: 0;
        }

        .painel-indicadores-panorama .valor {
          margin: 0;
          color: #702018;
          font-size: clamp(25px, 2.7vw, 34px);
          font-weight: 750;
          letter-spacing: -0.9px;
          line-height: 1.25;
          overflow-wrap: anywhere;
          font-variant-numeric: tabular-nums;
        }

        .painel-indicadores-panorama .unidade {
          color: #a16250;
          font-size: 14px;
          font-weight: 600;
        }

        .painel-indicadores-panorama .rodape-card {
          margin-top: auto;
          padding-top: 20px;
        }

        .painel-indicadores-panorama .divisor {
          width: 100%;
          height: 1px;
          margin-bottom: 12px;
          background: #f0e5dc;
        }

        .painel-indicadores-panorama .detalhe {
          margin: 0;
          color: #78716c;
          font-size: 11px;
          line-height: 1.5;
        }

        .painel-indicadores-panorama .informacoes {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 17px;
          padding: 0 12px;
          color: #78716c;
          font-size: 11px;
          line-height: 1.6;
          text-align: center;
        }

        .painel-indicadores-panorama .separador {
          color: #c5a894;
        }

        @media (max-width: 800px) {
          .painel-indicadores-panorama .grade {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .painel-indicadores-panorama .card {
            min-height: 155px;
            padding: 20px 18px 17px;
          }
        }

        @media (max-width: 480px) {
          .painel-indicadores-panorama .titulo-painel {
            font-size: 21px;
          }

          .painel-indicadores-panorama .grade {
            grid-template-columns: 1fr;
          }

          .painel-indicadores-panorama .card {
            min-height: 135px;
          }

          .painel-indicadores-panorama .valor {
            font-size: 29px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .painel-indicadores-panorama .card {
            transition: none;
          }

          .painel-indicadores-panorama .card:hover {
            transform: none;
          }
        }
      </style>

      <div class="cabecalho">
        <h2 class="titulo-painel">
          Panorama do Cinema
        </h2>

        <span class="periodo">
          ${periodoPanorama.rotulo}
        </span>
      </div>

      <div class="grade">
        ${indicadores.map(item => html`
          <article class="card">
            <span class="rotulo">
              ${item.titulo}
            </span>

            <div class="linha-valor">
              <h3 class="valor">
                ${item.valor}
              </h3>

              ${item.unidade
                ? html`
                    <span class="unidade">
                      ${item.unidade}
                    </span>
                  `
                : ''
              }
            </div>

            <div class="rodape-card">
              <div class="divisor"></div>

              <p class="detalhe">
                ${item.detalhe}
              </p>
            </div>
          </article>
        `)}
      </div>

      <div class="informacoes">
        ${[
          dados.fonte,
          dados.observacao
        ].filter(Boolean).map((texto, i) => html`
          ${i > 0
            ? html`<span class="separador">·</span>`
            : ''
          }
          <span>${texto}</span>
        `)}
      </div>
    </section>
  `;
}


function _quantidadesMapaAtivasPanorama(filtrosAtivosPanorama,quantidadePorPaisPanorama,dadosPaisesPanorama,dadosEstatisticasPanorama,periodoPanorama,filtrarFilmesPanorama,filmesPeriodoPanorama,d3)
{
  const filtros = filtrosAtivosPanorama;

  const usarIndividual =
    (filtros.filmes ?? []).length > 0 ||
    (filtros.pessoas ?? []).length > 0 ||
    Array.isArray(filtros.notas) ||
    filtros.areaDispersao != null;

  const generos = filtros.generos ?? [];

  if (!usarIndividual && !generos.length) {
    return quantidadePorPaisPanorama;
  }

  const codigosConhecidos = new Set(
    dadosPaisesPanorama
      .map(d => String(d.codigo_pais ?? '')
        .trim()
        .toUpperCase()
      )
      .filter(Boolean)
  );

  const quantidades = new Map(
    [...codigosConhecidos].map(codigo => [
      codigo,
      0
    ])
  );

  if (!usarIndividual) {
    const normalizar = valor => String(valor ?? '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    const selecionados = new Set(
      generos.map(normalizar)
    );

    for (const d of dadosEstatisticasPanorama) {
      const ano = Number(d.ano);

      if (
        ano < periodoPanorama.inicio ||
        ano > periodoPanorama.fim ||
        !selecionados.has(normalizar(d.genero))
      ) continue;

      const codigo = String(d.codigo_pais ?? '')
        .trim()
        .toUpperCase();

      const quantidade = Number(d.quantidade_filmes);

      if (!codigo || !Number.isFinite(quantidade)) {
        continue;
      }

      quantidades.set(
        codigo,
        (quantidades.get(codigo) ?? 0) + quantidade
      );
    }

    return quantidades;
  }

  const filmes = filtrarFilmesPanorama(
    filmesPeriodoPanorama,
    {
      ...filtros,
      paises: []
    }
  );

  const contagens = d3.rollup(
    filmes.flatMap(d =>
      d.paises.map(codigo => ({
        codigo,
        id: d.id
      }))
    ),
    grupo => new Set(
      grupo.map(d => d.id)
    ).size,
    d => d.codigo
  );

  for (const [codigo, quantidade] of contagens) {
    quantidades.set(codigo, quantidade);
  }

  return quantidades;
}


function _dadosTreemapPanorama(filtrosAtivosPanorama,listaGenerosPanorama,dadosEstatisticasPanorama,periodoPanorama,filtrarFilmesPanorama,filmesPeriodoPanorama,d3)
{
  const filtros = filtrosAtivosPanorama;

  const usarIndividual =
    (filtros.filmes ?? []).length > 0 ||
    (filtros.pessoas ?? []).length > 0 ||
    (Array.isArray(filtros.notas) && filtros.notas.length === 2) ||
    filtros.areaDispersao != null;

  const normalizar = valor => String(valor ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  let registros;
  let fonte;
  let unidade;

  if (!usarIndividual) {
    const paises = filtros.paises ?? [];

    const nomes = new Map(
      listaGenerosPanorama.map(g => [
        normalizar(g),
        g
      ])
    );

    const contagens = new Map(
      listaGenerosPanorama.map(g => [g, 0])
    );

    const dados = dadosEstatisticasPanorama.filter(d => {
      const ano = Number(d.ano);
      const codigo = String(d.codigo_pais ?? '')
        .trim()
        .toUpperCase();

      return (
        ano >= periodoPanorama.inicio &&
        ano <= periodoPanorama.fim &&
        (!paises.length || paises.includes(codigo))
      );
    });

    for (const d of dados) {
      const genero = nomes.get(normalizar(d.genero));
      const quantidade = Number(d.quantidade_filmes);

      if (
        !genero ||
        !Number.isFinite(quantidade) ||
        quantidade < 0
      ) continue;

      contagens.set(
        genero,
        contagens.get(genero) + quantidade
      );
    }

    registros = [...contagens].map(([genero, quantidade]) => ({
      genero,
      quantidade
    }));

    fonte = 'Base agregada';
    unidade = 'Associações filme–país–gênero';

  } else {
    const filmes = filtrarFilmesPanorama(
      filmesPeriodoPanorama,
      {
        ...filtros,
        generos: []
      }
    );

    registros = listaGenerosPanorama.map(genero => ({
      genero,
      quantidade: filmes.filter(d =>
        d.generos.includes(genero)
      ).length
    }));

    fonte = 'Base individual';
    unidade = 'Filmes associados a cada gênero';
  }

  registros = registros
    .filter(d => d.quantidade > 0)
    .sort((a, b) =>
      b.quantidade - a.quantidade
    );

  return {
    registros,
    fonte,
    unidade,
    total: d3.sum(registros, d => d.quantidade)
  };
}


function _graficoTreemapPanorama(dadosTreemapPanorama,filtrosAtivosPanorama,d3,atualizarFiltroPanorama,periodoPanorama,coresGenerosPanorama,criarTooltip,selecionarPanorama)
{
  const largura = 928;
  const altura = 580;

  const dados = dadosTreemapPanorama;
  const registros = dados.registros;

  const selecionados = new Set(
    filtrosAtivosPanorama.generos ?? []
  );

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent')
    .on('click', () => {
      atualizarFiltroPanorama('generos', []);
    });

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .attr('font-size', 20)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Distribuição dos gêneros cinematográficos');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 52)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', '#bf4928')
    .text(periodoPanorama.rotulo);

  if (!registros.length) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 15)
      .attr('fill', 'currentColor')
      .text('Nenhum gênero disponível para esta seleção');

    return svg.node();
  }

  const raiz = d3.hierarchy({
    children: registros
  })
    .sum(d => d.quantidade ?? 0)
    .sort((a, b) => b.value - a.value);

  d3.treemap()
    .size([
      largura - 60,
      altura - 155
    ])
    .paddingInner(4)
    .paddingOuter(2)
    .round(true)(raiz);

  const grupo = svg.append('g')
    .attr('transform', 'translate(30,75)');

  const nos = grupo.selectAll('g')
    .data(raiz.leaves())
    .join('g')
    .attr('transform', d =>
      `translate(${d.x0},${d.y0})`
    )
    .attr('opacity', d =>
      !selecionados.size ||
      selecionados.has(d.data.genero)
        ? 1
        : 0.25
    )
    .style('cursor', 'pointer');

  nos.append('rect')
    .attr('width', d =>
      Math.max(0, d.x1 - d.x0)
    )
    .attr('height', d =>
      Math.max(0, d.y1 - d.y0)
    )
    .attr('rx', 5)
    .attr('fill', d =>
      coresGenerosPanorama(d.data.genero)
    )
    .attr('stroke', d =>
      selecionados.has(d.data.genero)
        ? '#262626'
        : '#ffffff'
    )
    .attr('stroke-width', d =>
      selecionados.has(d.data.genero)
        ? 3
        : 1
    );

  nos.filter(d =>
    d.x1 - d.x0 > 75 &&
    d.y1 - d.y0 > 35
  )
    .append('text')
    .attr('x', 9)
    .attr('y', 20)
    .attr('font-size', 12)
    .attr('font-weight', 'bold')
    .attr('fill', d =>
      d3.lab(coresGenerosPanorama(d.data.genero)).l > 70
        ? '#262626'
        : '#ffffff'
    )
    .text(d => {
      const larguraBloco = d.x1 - d.x0;
      const maximo = Math.max(
        3,
        Math.floor((larguraBloco - 18) / 7)
      );

      const nome = d.data.genero;

      return nome.length > maximo
        ? `${nome.slice(0, maximo - 1)}…`
        : nome;
    });

  nos.filter(d =>
    d.x1 - d.x0 > 75 &&
    d.y1 - d.y0 > 60
  )
    .append('text')
    .attr('x', 9)
    .attr('y', 40)
    .attr('font-size', 12)
    .attr('fill', d =>
      d3.lab(coresGenerosPanorama(d.data.genero)).l > 70
        ? '#262626'
        : '#ffffff'
    )
    .text(d =>
      d.data.quantidade.toLocaleString('pt-BR')
    );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  nos
    .on('pointermove', (event, d) => {
      const quantidade = d.data.quantidade;

      const percentual = dados.total > 0
        ? quantidade / dados.total * 100
        : 0;

      tooltip.mostrar(event, [
        d.data.genero,
        `Quantidade: ${quantidade.toLocaleString('pt-BR')}`,
        `Participação nas associações: ${percentual.toFixed(1)}%`,
        `Fonte: ${dados.fonte}`
      ]);
    })
    .on('pointerleave', tooltip.ocultar)
    .on('click', (event, d) => {
      event.stopPropagation();

      tooltip.ocultar();

      selecionarPanorama(
        'generos',
        d.data.genero,
        event
      );
    });

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 47)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(
      `${dados.fonte} · Total: ${dados.total.toLocaleString('pt-BR')} associações`
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 27)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text(dados.unidade);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 9)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text('Clique para filtrar · Shift para múltiplos gêneros · Clique fora para limpar');

  return svg.node();
}


function _dadosStreamgraphPanorama(filtrosAtivosPanorama,listaGenerosPanorama,dadosEstatisticasPanorama,d3)
{
  const paisesSelecionados = filtrosAtivosPanorama.paises ?? [];

  const normalizar = valor => String(valor ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const nomes = new Map(
    listaGenerosPanorama.map(g => [
      normalizar(g),
      g
    ])
  );

  const contagens = new Map();
  const anosDisponiveis = new Set();

  for (const d of dadosEstatisticasPanorama) {
    const ano = Number(d.ano);

    if (
      !Number.isInteger(ano) ||
      ano < 1900 ||
      ano > 2026
    ) continue;

    const codigo = String(d.codigo_pais ?? '')
      .trim()
      .toUpperCase();

    if (
      paisesSelecionados.length &&
      !paisesSelecionados.includes(codigo)
    ) continue;

    const genero = nomes.get(normalizar(d.genero));
    const quantidade = Number(d.quantidade_filmes);

    if (
      !genero ||
      !Number.isFinite(quantidade) ||
      quantidade < 0
    ) continue;

    anosDisponiveis.add(ano);

    const chave = `${ano}|${genero}`;

    contagens.set(
      chave,
      (contagens.get(chave) ?? 0) + quantidade
    );
  }

  const registros = d3.range(1900, 2027).map(ano => ({
    ano,
    disponivel: anosDisponiveis.has(ano),
    ...Object.fromEntries(
      listaGenerosPanorama.map(genero => [
        genero,
        contagens.get(`${ano}|${genero}`) ?? 0
      ])
    )
  }));

  return {
    registros,
    fonte: 'Base agregada',
    unidade: 'Associações filme–país–gênero',
    paises: paisesSelecionados,
    anosDisponiveis: anosDisponiveis.size
  };
}


function _destaqueGeneroStreamPanorama(listaGenerosPanorama)
{
  const seletor = document.createElement('select');

  seletor.style.padding = '8px 12px';
  seletor.style.borderRadius = '6px';
  seletor.style.fontSize = '13px';
  seletor.style.cursor = 'pointer';

  const opcoes = [
    {
      valor: 'Todos',
      texto: 'Destacar gênero: todos'
    },
    ...listaGenerosPanorama.map(genero => ({
      valor: genero,
      texto: genero
    }))
  ];

  for (const opcao of opcoes) {
    const elemento = document.createElement('option');

    elemento.value = opcao.valor;
    elemento.textContent = opcao.texto;

    seletor.appendChild(elemento);
  }

  seletor.value = 'Todos';

  return seletor;
}


function _graficoEvolucaoGenerosPanorama(periodoPanorama,dadosStreamgraphPanorama,listaGenerosPanorama,d3,filtrosAtivosPanorama,destaqueGeneroStreamPanorama,atualizarFiltroPanorama,criarTooltip,selecionarPanorama,$0,Event,DOM)
{
  const largura = 928;
  const altura = 630;

  const m = {
    top: 80,
    right: 45,
    bottom: 125,
    left: 155
  };

  const inicio = periodoPanorama.inicio;
  const fim = periodoPanorama.fim;

  const registros = dadosStreamgraphPanorama.registros
    .filter(d =>
      d.ano >= inicio &&
      d.ano <= fim
    );

  const generos = listaGenerosPanorama;
  const anos = d3.range(inicio, fim + 1);

  const selecionados = new Set(
    filtrosAtivosPanorama.generos ?? []
  );

  const destaque = destaqueGeneroStreamPanorama;

  const x = d3.scaleBand()
    .domain(anos)
    .range([m.left, largura - m.right])
    .paddingInner(0.04);

  const y = d3.scaleBand()
    .domain(generos)
    .range([m.top, altura - m.bottom])
    .paddingInner(0.12);

  const valores = registros
    .filter(d => d.disponivel)
    .flatMap(d => generos.map(g => d[g]))
    .filter(d => Number.isFinite(d) && d > 0)
    .sort(d3.ascending);

  const limite = Math.max(
    1,
    d3.quantile(valores, 0.95) ?? 1
  );

  const cores = d3.scaleSequentialSqrt(
    d3.interpolateRgbBasis([
      '#fff3d6',
      '#ffce80',
      '#ee9148',
      '#bf4928',
      '#702018'
    ])
  ).domain([0, limite]);

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent')
    .on('click', () => {
      atualizarFiltroPanorama('generos', []);
    });

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 29)
    .attr('text-anchor', 'middle')
    .attr('font-size', 20)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Evolução histórica dos gêneros');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 52)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', '#bf4928')
    .text(periodoPanorama.rotulo);

  function opacidade(genero) {
    if (destaque !== 'Todos') {
      return genero === destaque ? 1 : 0.15;
    }

    if (selecionados.size) {
      return selecionados.has(genero) ? 1 : 0.25;
    }

    return 1;
  }

  function corCelula(d) {
    if (!d.disponivel) return '#bdbdbd';
    if (d.quantidade === 0) return '#ffffff';

    return cores(Math.min(d.quantidade, limite));
  }

  const linhas = svg.append('g')
    .selectAll('g')
    .data(generos)
    .join('g')
    .attr('opacity', opacidade);

  const celulas = linhas.selectAll('rect')
    .data(genero =>
      registros.map(d => ({
        genero,
        ano: d.ano,
        quantidade: d[genero],
        disponivel: d.disponivel
      }))
    )
    .join('rect')
    .attr('x', d => x(d.ano))
    .attr('y', d => y(d.genero))
    .attr('width', x.bandwidth())
    .attr('height', y.bandwidth())
    .attr('rx', anos.length <= 15 ? 2 : 0)
    .attr('fill', corCelula)
    .style('cursor', 'pointer');

  const nomes = svg.append('g')
    .selectAll('text')
    .data(generos)
    .join('text')
    .attr('x', m.left - 12)
    .attr('y', d =>
      y(d) + y.bandwidth() / 2 + 4
    )
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('font-weight', d =>
      selecionados.has(d) || d === destaque
        ? 'bold'
        : 'normal'
    )
    .attr('fill', 'currentColor')
    .attr('opacity', opacidade)
    .text(d => d)
    .style('cursor', 'pointer');

  const intervalo = anos.length <= 15
    ? 1
    : anos.length <= 40
      ? 5
      : 10;

  const ticks = anos.filter(ano =>
    ano % intervalo === 0 ||
    ano === inicio ||
    ano === fim
  );

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - m.bottom + 7})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(ticks)
        .tickFormat(d3.format('d'))
        .tickSize(5)
    )
    .selectAll('text')
    .attr('font-size', anos.length <= 15 ? 12 : 10);

  svg.append('text')
    .attr('x', (m.left + largura - m.right) / 2)
    .attr('y', altura - m.bottom + 45)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Ano de lançamento');

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  celulas
    .on('pointermove', (event, d) => {
      tooltip.mostrar(event, [
        d.genero,
        `Ano: ${d.ano}`,
        d.disponivel
          ? `Quantidade: ${d.quantidade.toLocaleString('pt-BR')}`
          : 'Sem dados para este ano',
        'Fonte: Base agregada'
      ]);
    })
    .on('pointerleave', tooltip.ocultar)
    .on('click', (event, d) => {
      event.stopPropagation();

      tooltip.ocultar();

      selecionarPanorama(
        'generos',
        d.genero,
        event
      );
    });

  nomes.on('click', (event, genero) => {
    event.stopPropagation();

    const seletor =
      $0;

    seletor.value =
      destaqueGeneroStreamPanorama === genero
        ? 'Todos'
        : genero;

    seletor.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  const larguraLegenda = 300;

  const gradienteId = DOM.uid(
    'gradiente-heatmap-panorama'
  );

  const gradiente = svg.append('defs')
    .append('linearGradient')
    .attr('id', gradienteId.id);

  gradiente.selectAll('stop')
    .data(d3.range(101))
    .join('stop')
    .attr('offset', d => `${d}%`)
    .attr('stop-color', d =>
      cores(limite * d / 100)
    );

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(${m.left},${altura - 62})`
    );

  legenda.append('text')
    .attr('y', -9)
    .attr('font-size', 12)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Quantidade de filmes associados');

  legenda.append('rect')
    .attr('width', larguraLegenda)
    .attr('height', 13)
    .attr('fill', `url(#${gradienteId.id})`);

  legenda.append('text')
    .attr('y', 29)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text('0');

  legenda.append('text')
    .attr('x', larguraLegenda)
    .attr('y', 29)
    .attr('text-anchor', 'end')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(
      `${Math.round(limite).toLocaleString('pt-BR')}+`
    );

  const categorias = [
    ['#ffffff', 'Zero'],
    ['#bdbdbd', 'Sem dados']
  ];

  const itens = svg.append('g')
    .attr(
      'transform',
      `translate(${largura - 280},${altura - 55})`
    )
    .selectAll('g')
    .data(categorias)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 115},0)`
    );

  itens.append('rect')
    .attr('width', 12)
    .attr('height', 12)
    .attr('fill', d => d[0])
    .attr('stroke', '#999999');

  itens.append('text')
    .attr('x', 18)
    .attr('y', 10)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(d => d[1]);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 8)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text(
      'Clique nas células para filtrar · Clique nos nomes para destacar · Shift para múltipla seleção'
    );

  return svg.node();
}


function _dadosDispersaoPanorama(filmesPeriodoPanorama,filmesPreparadosPanorama,filtrarFilmesPanorama,filtrosAtivosPanorama)
{
  const valido = d =>
    Number.isFinite(d.orcamento) &&
    Number.isFinite(d.bilheteria) &&
    Number.isFinite(d.lucro) &&
    d.orcamento > 0 &&
    d.bilheteria > 0;

  const filmes = filmesPeriodoPanorama.filter(valido);

  const historico = filmesPreparadosPanorama.filter(valido);

  const filtrados = filtrarFilmesPanorama(
    filmes,
    {
      ...filtrosAtivosPanorama,
      areaDispersao: null
    }
  );

  const compativeis = new Set(
    filtrados.map(d => d.id)
  );

  return {
    filmes,
    historico,
    compativeis
  };
}


function _opcoesDispersaoPanorama(html,Event)
{
  const painel = html`
    <div class="controles-dispersao-panorama">
      <style>
        .controles-dispersao-panorama {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding: 12px 16px;
          border: 1px solid #ead6c7;
          border-radius: 10px;
          background: #fffdf9;
          font-family: Arial, sans-serif;
        }

        .controles-dispersao-panorama .instrucao {
          color: #78716c;
          font-size: 12px;
        }

        .controles-dispersao-panorama .restaurar {
          padding: 8px 14px;
          border: 1px solid #bf4928;
          border-radius: 7px;
          background: #fffdf9;
          color: #702018;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }

        .controles-dispersao-panorama .restaurar:hover:not(:disabled) {
          background: #fff3e8;
        }

        .controles-dispersao-panorama .restaurar:disabled {
          opacity: 0.4;
          cursor: default;
        }
      </style>

      <span class="instrucao">
        Arraste sobre o gráfico para ampliar uma região
      </span>

      <button class="restaurar" type="button">
        Restaurar zoom
      </button>
    </div>
  `;

  let estado = {
    zoom: null,
    filmeAberto: null
  };

  const botao = painel.querySelector('.restaurar');

  Object.defineProperty(painel, 'value', {
    get() {
      return estado;
    },
    set(novo) {
      estado = {
        ...estado,
        ...novo
      };

      botao.disabled = !estado.zoom;
    }
  });

  botao.addEventListener('click', () => {
    painel.value = {
      zoom: null,
      filmeAberto: null
    };

    painel.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  botao.disabled = true;

  return painel;
}


function _graficoDispersaoPanorama(dadosDispersaoPanorama,opcoesDispersaoPanorama,periodoPanorama,filtrosAtivosPanorama,d3,criarTooltip,$0,Event,html)
{
  const largura = 928;
  const altura = 575;

  const m = {
    top: 75,
    right: 35,
    bottom: 115,
    left: 105
  };

  const dados = dadosDispersaoPanorama;
  const opcoes = opcoesDispersaoPanorama;

  const chavePeriodo =
    `${periodoPanorama.inicio}-${periodoPanorama.fim}`;

  function idFilme(d) {
    return String(d.id ?? d.id_tmdb ?? '');
  }

  const filmes = (dados.filmes ?? []).filter(d =>
    Number.isFinite(d.orcamento) &&
    Number.isFinite(d.bilheteria) &&
    d.orcamento > 0 &&
    d.bilheteria > 0
  );

  const historico = (dados.historico ?? []).filter(d =>
    Number.isFinite(d.orcamento) &&
    Number.isFinite(d.bilheteria) &&
    d.orcamento > 0 &&
    d.bilheteria > 0
  );

  const compativeis = new Set(
    [...(dados.compativeis ?? filmes)].map(d =>
      typeof d === 'object'
        ? idFilme(d)
        : String(d)
    )
  );

  const areaAtual = filtrosAtivosPanorama.areaDispersao;

  const valores = (
    historico.length ? historico : filmes
  ).flatMap(d => [
    d.orcamento,
    d.bilheteria
  ]);

  const minimo = d3.min(valores) ?? 1;

  const maximo = Math.max(
    minimo * 10,
    d3.max(valores) ?? 1e9
  );

  const dominioCompleto = [
    10 ** Math.floor(Math.log10(minimo)),
    10 ** Math.ceil(Math.log10(maximo))
  ];

  const zoom = opcoes.zoom;

  const zoomValido = Boolean(
    zoom &&
    zoom.periodo === chavePeriodo &&
    Number.isFinite(zoom.orcamentoMin) &&
    Number.isFinite(zoom.orcamentoMax) &&
    Number.isFinite(zoom.bilheteriaMin) &&
    Number.isFinite(zoom.bilheteriaMax) &&
    zoom.orcamentoMin > 0 &&
    zoom.bilheteriaMin > 0 &&
    zoom.orcamentoMax > zoom.orcamentoMin &&
    zoom.bilheteriaMax > zoom.bilheteriaMin
  );

  const dominioX = zoomValido
    ? [zoom.orcamentoMin, zoom.orcamentoMax]
    : dominioCompleto;

  const dominioY = zoomValido
    ? [zoom.bilheteriaMin, zoom.bilheteriaMax]
    : dominioCompleto;

  const x = d3.scaleLog()
    .domain(dominioX)
    .range([m.left, largura - m.right]);

  const y = d3.scaleLog()
    .domain(dominioY)
    .range([altura - m.bottom, m.top]);

  function gerarTicks(escala) {
    const [inicio, fim] = escala.domain();

    const marcas = escala.ticks(6).filter(d =>
      d >= inicio && d <= fim
    );

    if (marcas.length <= 8) {
      return marcas;
    }

    const passo = Math.ceil(marcas.length / 8);

    return marcas.filter((d, i) =>
      i % passo === 0
    );
  }

  const ticksX = gerarTicks(x);
  const ticksY = gerarTicks(y);

  const moedaCompacta = valor =>
    `US$ ${valor.toLocaleString('pt-BR', {
      notation: 'compact',
      maximumFractionDigits: 1
    })}`;

  const moeda = valor => Number.isFinite(valor)
    ? valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      })
    : 'Não informado';

  function dentroDaArea(d) {
    if (!areaAtual) return true;

    return (
      d.orcamento >= areaAtual.orcamentoMin &&
      d.orcamento <= areaAtual.orcamentoMax &&
      d.bilheteria >= areaAtual.bilheteriaMin &&
      d.bilheteria <= areaAtual.bilheteriaMax
    );
  }

  function selecionado(d) {
    return (
      compativeis.has(idFilme(d)) &&
      dentroDaArea(d)
    );
  }

  const pontosVisiveis = filmes.filter(d =>
    d.orcamento >= dominioX[0] &&
    d.orcamento <= dominioX[1] &&
    d.bilheteria >= dominioY[0] &&
    d.bilheteria <= dominioY[1]
  );

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 28)
    .attr('text-anchor', 'middle')
    .attr('font-size', 20)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Orçamento e bilheteria');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 50)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', '#bf4928')
    .text(periodoPanorama.rotulo);

  svg.append('g')
    .selectAll('line')
    .data(ticksY)
    .join('line')
    .attr('x1', m.left)
    .attr('x2', largura - m.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08)
    .attr('pointer-events', 'none');

  svg.append('g')
    .selectAll('line')
    .data(ticksX)
    .join('line')
    .attr('x1', d => x(d))
    .attr('x2', d => x(d))
    .attr('y1', m.top)
    .attr('y2', altura - m.bottom)
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08)
    .attr('pointer-events', 'none');

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - m.bottom})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(ticksX)
        .tickFormat(moedaCompacta)
        .tickSize(0)
        .tickPadding(8)
    )
    .selectAll('text')
    .attr('font-size', 10);

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(
      d3.axisLeft(y)
        .tickValues(ticksY)
        .tickFormat(moedaCompacta)
        .tickSize(0)
        .tickPadding(8)
    )
    .selectAll('text')
    .attr('font-size', 10);

  const inicioEquilibrio = Math.max(
    dominioX[0],
    dominioY[0]
  );

  const fimEquilibrio = Math.min(
    dominioX[1],
    dominioY[1]
  );

  if (inicioEquilibrio < fimEquilibrio) {
    svg.append('line')
      .attr('x1', x(inicioEquilibrio))
      .attr('x2', x(fimEquilibrio))
      .attr('y1', y(inicioEquilibrio))
      .attr('y2', y(fimEquilibrio))
      .attr('stroke', 'currentColor')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,5')
      .attr('stroke-opacity', 0.45)
      .attr('pointer-events', 'none');
  }

  const coresResultado = {
    lucro: '#a52a18',
    prejuizo: '#475569',
    equilibrio: '#ca8a04'
  };

  function cor(d) {
    return d.lucro > 0
      ? coresResultado.lucro
      : d.lucro < 0
        ? coresResultado.prejuizo
        : coresResultado.equilibrio;
  }

  function opacidade(d) {
    if (!selecionado(d)) {
      return 0.12;
    }

    return areaAtual ? 0.95 : 0.85;
  }

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(pontosVisiveis)
    .join('circle')
    .attr('cx', d => x(d.orcamento))
    .attr('cy', d => y(d.bilheteria))
    .attr('r', d =>
      areaAtual && selecionado(d)
        ? 6
        : zoomValido ? 4.5 : 3
    )
    .attr('fill', cor)
    .attr('opacity', opacidade)
    .attr('stroke', d =>
      areaAtual && selecionado(d)
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 1.5)
    .attr('pointer-events', 'none');

  pontos.filter(selecionado).raise();

  if (zoomValido) {
    svg.append('text')
      .attr('x', largura - m.right)
      .attr('y', m.top - 14)
      .attr('text-anchor', 'end')
      .attr('font-size', 11)
      .attr('font-weight', 600)
      .attr('fill', '#bf4928')
      .text('Região ampliada');
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 68)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Orçamento (USD)');

  svg.append('text')
    .attr('x', 20)
    .attr('y', (m.top + altura - m.bottom) / 2)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .attr(
      'transform',
      `rotate(-90,20,${
        (m.top + altura - m.bottom) / 2
      })`
    )
    .text('Bilheteria (USD)');

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(115,${altura - 40})`
    );

  const itens = legenda.selectAll('g')
    .data([
      ['Lucro', coresResultado.lucro],
      ['Prejuízo', coresResultado.prejuizo],
      ['Equilíbrio', coresResultado.equilibrio]
    ])
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 175},0)`
    );

  itens.append('circle')
    .attr('r', 6)
    .attr('fill', d => d[1]);

  itens.append('text')
    .attr('x', 14)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(d => d[0]);

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  const indice = d3.quadtree()
    .x(d => d.px)
    .y(d => d.py)
    .addAll(
      pontosVisiveis.map(filme => ({
        filme,
        px: x(filme.orcamento),
        py: y(filme.bilheteria)
      }))
    );

  function formatarValor(valor) {
    return valor != null &&
      Number.isFinite(Number(valor))
      ? Number(valor).toLocaleString('pt-BR', {
          maximumFractionDigits: 2
        })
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
    ).trim();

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
    svg.selectAll('.popup-panorama').remove();

    const larguraCard = Math.min(680, largura - 30);
    const alturaCard = Math.min(410, altura - 20);

    const cardX = (largura - larguraCard) / 2;
    const cardY = (altura - alturaCard) / 2;

    const popup = svg.append('g')
      .attr('class', 'popup-panorama');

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

    const conteudo = popup.append('foreignObject')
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
      ['País', filme.codigos_paises]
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

    popup.raise();
  }

  let arrastando = false;

  const brush = d3.brush()
    .extent([
      [m.left, m.top],
      [largura - m.right, altura - m.bottom]
    ])
    .on('start', event => {
      if (!event.sourceEvent) return;

      arrastando = true;
      tooltip.ocultar();
    })
    .on('end', event => {
      if (!event.sourceEvent) return;

      arrastando = false;
      tooltip.ocultar();

      if (!event.selection) return;

      const [
        [x0, y0],
        [x1, y1]
      ] = event.selection;

      if (
        x1 - x0 < 10 ||
        y1 - y0 < 10
      ) {
        camadaBrush.call(brush.move, null);
        return;
      }

      const area = {
        orcamentoMin: x.invert(x0),
        orcamentoMax: x.invert(x1),
        bilheteriaMin: y.invert(y1),
        bilheteriaMax: y.invert(y0)
      };

      const controle = $0;

      controle.value = {
        ...controle.value,
        zoom: {
          ...area,
          periodo: chavePeriodo
        },
        filmeAberto: null
      };

      controle.dispatchEvent(
        new Event('input', {bubbles: true})
      );
    });

  const camadaBrush = svg.append('g')
    .attr('class', 'brush-panorama')
    .call(brush);

  camadaBrush.select('.overlay')
    .style('cursor', 'crosshair');

  camadaBrush.select('.selection')
    .attr('fill', '#ee9148')
    .attr('fill-opacity', 0.17)
    .attr('stroke', '#702018')
    .attr('stroke-width', 2);

  camadaBrush.selectAll('.handle')
    .attr('fill', '#bf4928')
    .attr('stroke', '#262626');

  camadaBrush.on('pointermove.tooltip', event => {
    if (
      arrastando ||
      opcoes.filmeAberto
    ) {
      tooltip.ocultar();
      return;
    }

    const [mouseX, mouseY] = d3.pointer(
      event,
      svg.node()
    );

    const proximo = indice.find(
      mouseX,
      mouseY,
      14
    );

    if (!proximo) {
      tooltip.ocultar();
      return;
    }

    const filme = proximo.filme;

    tooltip.mostrar(event, [
      filme.titulo,
      `Ano: ${filme.ano}`,
      `Orçamento: ${moeda(filme.orcamento)}`,
      `Bilheteria: ${moeda(filme.bilheteria)}`,
      `${
        filme.lucro < 0
          ? 'Prejuízo'
          : filme.lucro > 0
            ? 'Lucro'
            : 'Equilíbrio'
      }: ${moeda(Math.abs(filme.lucro))}`
    ]);
  });

  camadaBrush.on(
    'pointerleave.tooltip',
    tooltip.ocultar
  );

  camadaBrush.on('click.popup', event => {
    if (
      event.defaultPrevented ||
      arrastando
    ) {
      return;
    }

    const [mouseX, mouseY] = d3.pointer(
      event,
      svg.node()
    );

    if (
      mouseX < m.left ||
      mouseX > largura - m.right ||
      mouseY < m.top ||
      mouseY > altura - m.bottom
    ) {
      return;
    }

    const proximo = indice.find(
      mouseX,
      mouseY,
      15
    );

    if (!proximo) return;

    tooltip.ocultar();

    atualizarPopup({
      id: idFilme(proximo.filme),
      periodo: chavePeriodo
    });
  });

  const quantidadeSelecionada = pontosVisiveis.filter(
    selecionado
  ).length;

  svg.append('text')
    .attr('x', largura - m.right)
    .attr('y', altura - 37)
    .attr('text-anchor', 'end')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(
      `Filmes destacados: ${quantidadeSelecionada.toLocaleString('pt-BR')}`
    );

  if (!filmes.length) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .text('Nenhum filme disponível neste período');
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 10)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      'Arraste para ampliar · Clique em um ponto para detalhes · Use Restaurar zoom para voltar'
    );

  const filmeAberto = opcoes.filmeAberto;

  if (
    filmeAberto &&
    filmeAberto.periodo === chavePeriodo
  ) {
    const filme = filmes.find(d =>
      idFilme(d) === filmeAberto.id
    );

    if (filme) {
      mostrarPopup(filme);
    }
  }

  return svg.node();
}


function _dadosHistogramaPanorama(filtrarFilmesPanorama,filmesPeriodoPanorama,filtrosAtivosPanorama,d3,periodoPanorama)
{
  const filmes = filtrarFilmesPanorama(
    filmesPeriodoPanorama,
    {
      ...filtrosAtivosPanorama,
      notas: null
    }
  ).filter(d =>
    Number.isFinite(d.nota) &&
    d.nota > 0 &&
    d.nota <= 10
  );

  const limites = d3.range(0.5, 10, 0.5);

  const bins = d3.bin()
    .domain([0, 10])
    .thresholds(limites)
    .value(d => d.nota)(filmes);

  return {
    bins,
    total: filmes.length,
    media: d3.mean(filmes, d => d.nota) ?? null,
    fonte: 'Base individual',
    periodo: periodoPanorama.rotulo
  };
}


function _graficoHistogramaPanorama(dadosHistogramaPanorama,filtrosAtivosPanorama,d3,periodoPanorama,criarTooltip,atualizarFiltroPanorama)
{
  const largura = 928;
  const altura = 550;

  const m = {
    top: 75,
    right: 35,
    bottom: 115,
    left: 85
  };

  const dados = dadosHistogramaPanorama;
  const bins = dados.bins;

  const intervaloAtual = filtrosAtivosPanorama.notas;

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([m.left, largura - m.right]);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(bins, d => d.length) ?? 0
      )
    ])
    .nice()
    .range([altura - m.bottom, m.top]);

  const cores = d3.scaleSequential(
    d3.interpolateRgbBasis([
      '#fff3d6',
      '#ffce80',
      '#ee9148',
      '#bf4928',
      '#702018'
    ])
  ).domain([0, 10]);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 29)
    .attr('text-anchor', 'middle')
    .attr('font-size', 20)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Distribuição das avaliações');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 52)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', '#bf4928')
    .text(periodoPanorama.rotulo);

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(5))
    .join('line')
    .attr('x1', m.left)
    .attr('x2', largura - m.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08)
    .attr('pointer-events', 'none');

  const barras = svg.append('g')
    .selectAll('rect')
    .data(bins)
    .join('rect')
    .attr('x', d => x(d.x0) + 1)
    .attr('y', d => y(d.length))
    .attr('width', d =>
      Math.max(0, x(d.x1) - x(d.x0) - 2)
    )
    .attr('height', d => y(0) - y(d.length))
    .attr('rx', 2)
    .attr('fill', d =>
      cores((d.x0 + d.x1) / 2)
    )
    .attr('opacity', d => {
      if (
        !Array.isArray(intervaloAtual) ||
        intervaloAtual.length !== 2
      ) return 0.9;

      return (
        d.x1 > intervaloAtual[0] &&
        d.x0 <= intervaloAtual[1]
      ) ? 1 : 0.25;
    })
    .attr('pointer-events', 'none');

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${y(0)})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(d3.range(0, 11))
        .tickFormat(d3.format('d'))
    );

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(d3.format('d'))
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 67)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', 'currentColor')
    .text('Nota TMDB');

  svg.append('text')
    .attr('x', 22)
    .attr('y', (m.top + y(0)) / 2)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', 'currentColor')
    .attr(
      'transform',
      `rotate(-90,22,${(m.top + y(0)) / 2})`
    )
    .text('Quantidade de filmes');

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  let arrastando = false;

  const brush = d3.brushX()
    .extent([
      [m.left, m.top],
      [largura - m.right, y(0)]
    ])
    .on('start', event => {
      if (!event.sourceEvent) return;

      arrastando = true;
      tooltip.ocultar();
    })
    .on('end', event => {
      if (!event.sourceEvent) return;

      arrastando = false;
      tooltip.ocultar();

      if (!event.selection) {
        atualizarFiltroPanorama('notas', null);
        return;
      }

      const intervalo = event.selection
        .map(posicao =>
          Math.max(
            0,
            Math.min(10, x.invert(posicao))
          )
        )
        .sort(d3.ascending);

      atualizarFiltroPanorama(
        'notas',
        intervalo
      );
    });

  const camadaBrush = svg.append('g')
    .attr('class', 'brush-notas-panorama')
    .call(brush);

  camadaBrush.select('.overlay')
    .style('cursor', 'crosshair');

  camadaBrush.select('.selection')
    .attr('fill', '#ee9148')
    .attr('fill-opacity', 0.20)
    .attr('stroke', '#bf4928')
    .attr('stroke-width', 1.5);

  camadaBrush.selectAll('.handle')
    .attr('fill', '#bf4928')
    .attr('stroke', '#262626');

  if (
    Array.isArray(intervaloAtual) &&
    intervaloAtual.length === 2 &&
    intervaloAtual.every(Number.isFinite)
  ) {
    camadaBrush.call(
      brush.move,
      intervaloAtual.map(valor => x(
        Math.max(0, Math.min(10, valor))
      ))
    );
  }

  camadaBrush.on('pointermove.tooltip', event => {
    if (arrastando) return;

    const [mouseX] = d3.pointer(
      event,
      svg.node()
    );

    const nota = x.invert(mouseX);

    const bin = bins.find((d, i) =>
      nota >= d.x0 &&
      (
        nota < d.x1 ||
        (i === bins.length - 1 && nota <= d.x1)
      )
    );

    if (!bin) {
      tooltip.ocultar();
      return;
    }

    tooltip.mostrar(event, [
      'Distribuição de notas',
      `Intervalo: ${bin.x0.toFixed(1)} a ${bin.x1.toFixed(1)}`,
      `Filmes: ${bin.length.toLocaleString('pt-BR')}`
    ]);
  });

  camadaBrush.on(
    'pointerleave.tooltip',
    tooltip.ocultar
  );

  const formatoNota = valor =>
    valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2
    });

  svg.append('text')
    .attr('x', m.left)
    .attr('y', altura - 39)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(
      `Filmes avaliados: ${dados.total.toLocaleString('pt-BR')}`
    );

  svg.append('text')
    .attr('x', largura - m.right)
    .attr('y', altura - 39)
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(
      intervaloAtual?.length === 2
        ? `Selecionado: ${formatoNota(intervaloAtual[0])} a ${formatoNota(intervaloAtual[1])}`
        : `Nota média: ${
            dados.media == null
              ? '—'
              : formatoNota(dados.media)
          }`
    );

  if (!dados.total) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 15)
      .attr('fill', 'currentColor')
      .text('Nenhum filme avaliado nesta seleção');
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 10)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text(
      'Base individual · Arraste para selecionar notas · Clique fora para limpar'
    );

  return svg.node();
}


export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["estatisticas_completas.csv", {url: new URL("./files/estatisticas_completas.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["progresso_pais_ano.csv", {url: new URL("./files/progresso_pais_ano.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["countries-110m.json", {url: new URL("./files/countries-110m.json", import.meta.url), mimeType: "application/json", toString}],
    ["slim-2.csv", {url: new URL("./files/slim-2.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dadosEstatisticasPanorama")).define("dadosEstatisticasPanorama", ["FileAttachment"], _dadosEstatisticasPanorama);
  main.variable(observer("dadosPaisesPanorama")).define("dadosPaisesPanorama", ["FileAttachment"], _dadosPaisesPanorama);
  main.variable(observer("filmesPanorama")).define("filmesPanorama", ["FileAttachment"], _filmesPanorama);
  main.variable(observer("generosFilmesPanorama")).define("generosFilmesPanorama", ["FileAttachment"], _generosFilmesPanorama);
  main.variable(observer("topoPanorama")).define("topoPanorama", ["FileAttachment"], _topoPanorama);
  main.variable(observer("topojsonPanorama")).define("topojsonPanorama", _topojsonPanorama);
  main.variable(observer("paisesPanorama")).define("paisesPanorama", ["topojsonPanorama","topoPanorama"], _paisesPanorama);
  main.variable(observer("codigosPanorama")).define("codigosPanorama", ["FileAttachment"], _codigosPanorama);
  main.variable(observer("listaGenerosPanorama")).define("listaGenerosPanorama", ["d3"], _listaGenerosPanorama);
  main.variable(observer("coresGenerosPanorama")).define("coresGenerosPanorama", ["d3","listaGenerosPanorama"], _coresGenerosPanorama);
  main.variable(observer("generosPorFilmePanorama")).define("generosPorFilmePanorama", ["listaGenerosPanorama","generosFilmesPanorama"], _generosPorFilmePanorama);
  main.variable(observer("periodosPanorama")).define("periodosPanorama", ["d3"], _periodosPanorama);
  main.variable(observer("quantidadePorPaisPanorama")).define("quantidadePorPaisPanorama", ["dadosPaisesPanorama","periodoPanorama","d3"], _quantidadePorPaisPanorama);
  main.variable(observer("paisesMapaPanorama")).define("paisesMapaPanorama", ["codigosPanorama","paisesPanorama","quantidadePorPaisHistoricaPanorama"], _paisesMapaPanorama);
  main.variable(observer("verificacaoPaisesPanorama")).define("verificacaoPaisesPanorama", ["paisesMapaPanorama","quantidadePorPaisPanorama","periodoPanorama"], _verificacaoPaisesPanorama);
  main.variable(observer("corDestaquePanorama")).define("corDestaquePanorama", _corDestaquePanorama);
  main.variable(observer("quantidadePorPaisHistoricaPanorama")).define("quantidadePorPaisHistoricaPanorama", ["d3","dadosPaisesPanorama"], _quantidadePorPaisHistoricaPanorama);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("viewof mapaPanorama")).define("viewof mapaPanorama", ["quantidadePorPaisHistoricaPanorama","d3","paisesMapaPanorama","corDestaquePanorama","criarTooltip","invalidation"], _mapaPanorama);
  main.variable(observer("mapaPanorama")).define("mapaPanorama", ["Generators", "viewof mapaPanorama"], (G, _) => G.input(_));
  main.variable(observer("viewof periodoPanorama")).define("viewof periodoPanorama", ["Inputs","periodosPanorama"], _periodoPanorama);
  main.variable(observer("periodoPanorama")).define("periodoPanorama", ["Generators", "viewof periodoPanorama"], (G, _) => G.input(_));
  main.variable(observer("atualizacaoMapaPeriodoPanorama")).define("atualizacaoMapaPeriodoPanorama", ["viewof mapaPanorama","filtrosAtivosPanorama","quantidadesMapaAtivasPanorama","periodoPanorama"], _atualizacaoMapaPeriodoPanorama);
  main.variable(observer("codigoPaisSelecionadoPanorama")).define("codigoPaisSelecionadoPanorama", ["mapaPanorama"], _codigoPaisSelecionadoPanorama);
  main.variable(observer("estadoFiltrosPanorama")).define("estadoFiltrosPanorama", _estadoFiltrosPanorama);
  main.variable(observer("filtrosPanorama")).define("filtrosPanorama", ["Generators","estadoFiltrosPanorama"], _filtrosPanorama);
  main.variable(observer("selecionarPanorama")).define("selecionarPanorama", ["estadoFiltrosPanorama","Event"], _selecionarPanorama);
  main.variable(observer("atualizarFiltroPanorama")).define("atualizarFiltroPanorama", ["estadoFiltrosPanorama","Event"], _atualizarFiltroPanorama);
  main.variable(observer("filmesPreparadosPanorama")).define("filmesPreparadosPanorama", ["filmesPanorama","generosPorFilmePanorama"], _filmesPreparadosPanorama);
  main.variable(observer("filtrarFilmesPanorama")).define("filtrarFilmesPanorama", _filtrarFilmesPanorama);
  main.variable(observer("filtrosAtivosPanorama")).define("filtrosAtivosPanorama", ["filtrosPanorama","codigoPaisSelecionadoPanorama"], _filtrosAtivosPanorama);
  main.variable(observer("filmesPeriodoPanorama")).define("filmesPeriodoPanorama", ["filmesPreparadosPanorama","periodoPanorama"], _filmesPeriodoPanorama);
  main.variable(observer("filmesFiltradosPanorama")).define("filmesFiltradosPanorama", ["filtrarFilmesPanorama","filmesPeriodoPanorama","filtrosAtivosPanorama"], _filmesFiltradosPanorama);
  main.variable(observer("estatisticasFiltradasPanorama")).define("estatisticasFiltradasPanorama", ["filtrosAtivosPanorama","dadosEstatisticasPanorama","periodoPanorama"], _estatisticasFiltradasPanorama);
  main.variable(observer("indicadoresPanorama")).define("indicadoresPanorama", ["filtrosAtivosPanorama","estatisticasFiltradasPanorama","filmesFiltradosPanorama","quantidadePorPaisPanorama","d3"], _indicadoresPanorama);
  main.variable(observer("painelIndicadoresPanorama")).define("painelIndicadoresPanorama", ["indicadoresPanorama","html","periodoPanorama"], _painelIndicadoresPanorama);
  main.variable(observer("quantidadesMapaAtivasPanorama")).define("quantidadesMapaAtivasPanorama", ["filtrosAtivosPanorama","quantidadePorPaisPanorama","dadosPaisesPanorama","dadosEstatisticasPanorama","periodoPanorama","filtrarFilmesPanorama","filmesPeriodoPanorama","d3"], _quantidadesMapaAtivasPanorama);
  main.variable(observer("dadosTreemapPanorama")).define("dadosTreemapPanorama", ["filtrosAtivosPanorama","listaGenerosPanorama","dadosEstatisticasPanorama","periodoPanorama","filtrarFilmesPanorama","filmesPeriodoPanorama","d3"], _dadosTreemapPanorama);
  main.variable(observer("graficoTreemapPanorama")).define("graficoTreemapPanorama", ["dadosTreemapPanorama","filtrosAtivosPanorama","d3","atualizarFiltroPanorama","periodoPanorama","coresGenerosPanorama","criarTooltip","selecionarPanorama"], _graficoTreemapPanorama);
  main.variable(observer("dadosStreamgraphPanorama")).define("dadosStreamgraphPanorama", ["filtrosAtivosPanorama","listaGenerosPanorama","dadosEstatisticasPanorama","d3"], _dadosStreamgraphPanorama);
  main.variable(observer("viewof destaqueGeneroStreamPanorama")).define("viewof destaqueGeneroStreamPanorama", ["listaGenerosPanorama"], _destaqueGeneroStreamPanorama);
  main.variable(observer("destaqueGeneroStreamPanorama")).define("destaqueGeneroStreamPanorama", ["Generators", "viewof destaqueGeneroStreamPanorama"], (G, _) => G.input(_));
  main.variable(observer("graficoEvolucaoGenerosPanorama")).define("graficoEvolucaoGenerosPanorama", ["periodoPanorama","dadosStreamgraphPanorama","listaGenerosPanorama","d3","filtrosAtivosPanorama","destaqueGeneroStreamPanorama","atualizarFiltroPanorama","criarTooltip","selecionarPanorama","viewof destaqueGeneroStreamPanorama","Event","DOM"], _graficoEvolucaoGenerosPanorama);
  main.variable(observer("dadosDispersaoPanorama")).define("dadosDispersaoPanorama", ["filmesPeriodoPanorama","filmesPreparadosPanorama","filtrarFilmesPanorama","filtrosAtivosPanorama"], _dadosDispersaoPanorama);
  main.variable(observer("viewof opcoesDispersaoPanorama")).define("viewof opcoesDispersaoPanorama", ["html","Event"], _opcoesDispersaoPanorama);
  main.variable(observer("opcoesDispersaoPanorama")).define("opcoesDispersaoPanorama", ["Generators", "viewof opcoesDispersaoPanorama"], (G, _) => G.input(_));
  main.variable(observer("graficoDispersaoPanorama")).define("graficoDispersaoPanorama", ["dadosDispersaoPanorama","opcoesDispersaoPanorama","periodoPanorama","filtrosAtivosPanorama","d3","criarTooltip","viewof opcoesDispersaoPanorama","Event","html"], _graficoDispersaoPanorama);
  main.variable(observer("dadosHistogramaPanorama")).define("dadosHistogramaPanorama", ["filtrarFilmesPanorama","filmesPeriodoPanorama","filtrosAtivosPanorama","d3","periodoPanorama"], _dadosHistogramaPanorama);
  main.variable(observer("graficoHistogramaPanorama")).define("graficoHistogramaPanorama", ["dadosHistogramaPanorama","filtrosAtivosPanorama","d3","periodoPanorama","criarTooltip","atualizarFiltroPanorama"], _graficoHistogramaPanorama);
  return main;
}
