function _1(md){return(
md`# CineTimeline - Economia
`
)}

function _dados(FileAttachment){return(
FileAttachment('filmes_completos.csv').csv({typed: true})
)}

function _generosFilmes(FileAttachment){return(
FileAttachment('generos.csv').csv({typed: true})
)}

function _dadosGeneros(FileAttachment){return(
FileAttachment('estatisticas_completas.csv').csv({typed: true})
)}

function _codigos(FileAttachment){return(
FileAttachment('slim-2.csv').csv({typed: true})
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
    generosFilmes
      .map(d => ({
        id: d.id_tmdb,
        genero: validos.get(normalizar(d.generos))
      }))
      .filter(d => d.genero && d.id != null),
    grupo => [...new Set(grupo.map(d => d.genero))],
    d => d.id
  );
}


function _camposEconomicos()
{
  return {
    orcamento: 'orcamento_usd',
    bilheteria: 'bilheteria_usd',
    orcamentoTotal: 'orcamento_total',
    bilheteriaTotal: 'bilheteria_total'
  };
}


function _dadosEconomia(dados,camposEconomicos,generosPorFilme)
{
  const validar = valor =>
    Number.isFinite(valor) && valor > 0
      ? valor
      : null;

  const filmes = [...new Map(
    dados.map(d => [d.id_tmdb, d])
  ).values()];

  return filmes.map(d => {
    const orcamento = validar(
      d[camposEconomicos.orcamento]
    );

    const bilheteria = validar(
      d[camposEconomicos.bilheteria]
    );

    const lucro =
      orcamento !== null && bilheteria !== null
        ? bilheteria - orcamento
        : null;

    return {
      ...d,
      orcamento,
      bilheteria,
      lucro,
      generos: generosPorFilme.get(d.id_tmdb) ?? []
    };
  }).filter(d =>
    d.ano >= 1900 && d.ano <= 2026
  );
}


function _periodosEconomia(d3){return(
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

function _regioesEconomia(d3){return(
d3.csv(
  'https://raw.githubusercontent.com/lukes/ISO-3166-Countries-with-Regional-Codes/master/all/all.csv'
)
)}

function _estadoEconomia()
{
  const elemento = document.createElement('div');

  elemento.value = {
    generos: [],
    intervalos: [],
    continentes: [],
    filmes: []
  };

  return elemento;
}


function _filtrosEconomia(Generators,estadoEconomia){return(
Generators.input(estadoEconomia)
)}

function _selecionarEconomia(estadoEconomia,Event){return(
(campo, valor, event) => {
  const estado = estadoEconomia.value;

  const selecao = new Set(estado[campo]);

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

  estadoEconomia.value = {
    ...estado,
    [campo]: [...selecao]
  };

  estadoEconomia.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _limparFiltroEconomia(estadoEconomia,Event){return(
campo => {
  estadoEconomia.value = {
    ...estadoEconomia.value,
    [campo]: []
  };

  estadoEconomia.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _dadosPeriodoEconomia(dadosEconomia,periodoEconomia){return(
dadosEconomia.filter(d =>
  d.ano >= periodoEconomia.inicio &&
  d.ano <= periodoEconomia.fim
)
)}

function _intervalosLucro(){return(
[
  {id: 0, min: -Infinity, max: -100e6, rotulo: 'Abaixo de −100 mi'},
  {id: 1, min: -100e6, max: -10e6, rotulo: '−100 a −10 mi'},
  {id: 2, min: -10e6, max: -1e6, rotulo: '−10 a −1 mi'},
  {id: 3, min: -1e6, max: 0, rotulo: '−1 mi a 0'},
  {id: 4, min: 0, max: 1e6, rotulo: '0 a 1 mi'},
  {id: 5, min: 1e6, max: 10e6, rotulo: '1 a 10 mi'},
  {id: 6, min: 10e6, max: 100e6, rotulo: '10 a 100 mi'},
  {id: 7, min: 100e6, max: 500e6, rotulo: '100 a 500 mi'},
  {id: 8, min: 500e6, max: Infinity, rotulo: '500 mi ou mais'}
]
)}

function _filtrarEconomia(obterContinentes){return(
(
  filmes,
  {
    generos = [],
    intervalos = [],
    continentes = [],
    filmes: ids = []
  } = {}
) => {
  return filmes.filter(d => {
    if (
      generos.length &&
      !d.generos.some(g => generos.includes(g))
    ) return false;

    if (
      continentes.length &&
      !obterContinentes(d).some(c =>
        continentes.includes(c)
      )
    ) return false;

    if (intervalos.length === 2) {
      const [minimo, maximo] = intervalos;

      if (
        !Number.isFinite(d.lucro) ||
        d.lucro < minimo ||
        d.lucro > maximo
      ) return false;
    }

    if (
      ids.length &&
      !ids.some(id =>
        String(id) === String(d.id_tmdb)
      )
    ) return false;

    return true;
  });
}
)}

function _dadosFiltradosEconomia(filtrarEconomia,dadosPeriodoEconomia,filtrosEconomia){return(
filtrarEconomia(
  dadosPeriodoEconomia,
  filtrosEconomia
)
)}

function _moeda(){return(
valor => Number.isFinite(valor)
  ? new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(valor)
  : 'Indisponível'
)}

function _moedaCompacta(){return(
valor => Number.isFinite(valor)
  ? new Intl.NumberFormat('pt-BR', {
      notation: 'compact',
      maximumFractionDigits: 1,
      style: 'currency',
      currency: 'USD'
    }).format(valor)
  : '—'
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
    .attr('font-size', 12)
    .attr('fill', '#ffffff');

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

    fundo.attr('width', w).attr('height', h);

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

function _criarGraficoEconomia(d3){return(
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

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 25)
    .attr('text-anchor', 'middle')
    .attr('font-size', 18)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(titulo);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 46)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('fill', '#bf4928')
    .text(subtitulo);

  function text(x, y, valor, tamanho = 12) {
    return svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('font-size', tamanho)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .text(valor);
  }

  function vazio() {
    text(
      largura / 2,
      altura / 2,
      'Nenhum dado disponível para a seleção',
      14
    )
      .attr('pointer-events', 'none')
      .attr('opacity', 0.6);
  }

  function rodape(valor) {
    text(largura / 2, altura - 10, valor, 10)
      .attr('opacity', 0.65);
  }

  return {
    svg,
    text,
    texto: text,
    vazio,
    rodape,
    largura,
    altura
  };
}
)}

function _periodoEconomia(Inputs,periodosEconomia){return(
Inputs.select(
  periodosEconomia,
  {
    label: 'Período',
    format: d => d.rotulo,
    value: periodosEconomia[0]
  }
)
)}

function _mostrarPopupFilmeEconomia(moeda){return(
(svg, filme, largura, altura) => {
  svg.selectAll('.popup-filme-economia').remove();

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const formatar = valor =>
    Number.isFinite(Number(valor)) && valor != null
      ? numero.format(Number(valor))
      : 'Indisponível';

  const formatoMoeda = valor =>
    Number.isFinite(Number(valor)) && valor != null
      ? moeda(Number(valor))
      : 'Indisponível';

  const generos = Array.isArray(filme.generos)
    ? filme.generos.join(', ')
    : String(filme.generos ?? 'Não informado');

  const resultado = filme.lucro > 0
    ? 'Lucro aproximado'
    : filme.lucro < 0
      ? 'Prejuízo aproximado'
      : 'Resultado aproximado';

  const corResultado = filme.lucro > 0
    ? '#a52a18'
    : filme.lucro < 0
      ? '#475569'
      : '#ca8a04';

  const larguraCard = Math.min(650, largura - 30);
  const alturaCard = Math.min(380, altura - 20);

  const x = (largura - larguraCard) / 2;
  const y = (altura - alturaCard) / 2;

  const popup = svg.append('g')
    .attr('class', 'popup-filme-economia');

  popup.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', '#171717')
    .attr('fill-opacity', 0.75)
    .style('cursor', 'pointer')
    .on('click', () => popup.remove());

  const cartao = popup.append('g')
    .style('cursor', 'default')
    .on('click', event => event.stopPropagation());

  cartao.append('rect')
    .attr('x', x)
    .attr('y', y)
    .attr('width', larguraCard)
    .attr('height', alturaCard)
    .attr('rx', 12)
    .attr('fill', '#fffdf9')
    .attr('stroke', '#bf4928')
    .attr('stroke-width', 1.5);

  cartao.append('rect')
    .attr('x', x)
    .attr('y', y)
    .attr('width', 6)
    .attr('height', alturaCard)
    .attr('rx', 3)
    .attr('fill', corResultado);

  const poster = String(filme.poster_url ?? '');

  const possuiPoster = /^https?:\/\//i.test(poster);

  if (possuiPoster) {
    cartao.append('image')
      .attr('href', poster)
      .attr('x', x + 22)
      .attr('y', y + 95)
      .attr('width', 135)
      .attr('height', 200)
      .attr('preserveAspectRatio', 'xMidYMid meet');
  }

  const textoX = possuiPoster ? x + 180 : x + 28;

  function limitar(texto, tamanho = 48) {
    const valor = String(texto ?? '');

    return valor.length > tamanho
      ? valor.slice(0, tamanho - 1) + '…'
      : valor;
  }

  const titulo = String(filme.titulo ?? 'Filme sem título');

  const limiteTitulo = possuiPoster ? 34 : 55;

  const palavras = titulo.split(/\s+/);
  const linhas = [];
  let linha = '';

  for (const palavra of palavras) {
    const tentativa = linha
      ? `${linha} ${palavra}`
      : palavra;

    if (tentativa.length > limiteTitulo && linha) {
      linhas.push(linha);
      linha = palavra;
    } else {
      linha = tentativa;
    }
  }

  if (linha) linhas.push(linha);

  const tituloLinhas = linhas.slice(0, 2);

  if (linhas.length > 2) {
    tituloLinhas[1] = limitar(
      tituloLinhas[1],
      limiteTitulo - 1
    ) + '…';
  }

  const tituloSvg = cartao.append('text')
    .attr('x', x + 28)
    .attr('y', y + 35)
    .attr('fill', '#702018')
    .attr('font-size', 19)
    .attr('font-weight', '700');

  tituloLinhas.forEach((linha, i) => {
    tituloSvg.append('tspan')
      .attr('x', x + 28)
      .attr('dy', i === 0 ? 0 : 23)
      .text(linha);
  });

  cartao.append('text')
    .attr('x', textoX)
    .attr('y', y + 102)
    .attr('font-size', 12)
    .attr('font-weight', '600')
    .attr('fill', '#bf4928')
    .text(`Ano: ${filme.ano ?? 'Indisponível'}`);

  cartao.append('text')
    .attr('x', textoX)
    .attr('y', y + 128)
    .attr('font-size', 12)
    .attr('fill', '#262626')
    .text(`Gêneros: ${limitar(generos, possuiPoster ? 40 : 65)}`);

  const informacoes = [
    ['Nota TMDB', formatar(filme.nota)],
    ['Popularidade', formatar(filme.popularidade)],
    ['Orçamento', formatoMoeda(filme.orcamento)],
    ['Bilheteria', formatoMoeda(filme.bilheteria)]
  ];

  informacoes.forEach(([rotulo, valor], i) => {
    const posY = y + 158 + i * 31;

    cartao.append('text')
      .attr('x', textoX)
      .attr('y', posY)
      .attr('font-size', 12)
      .attr('fill', '#78716c')
      .text(`${rotulo}:`);

    cartao.append('text')
      .attr('x', textoX + 105)
      .attr('y', posY)
      .attr('font-size', 12)
      .attr('font-weight', '600')
      .attr('fill', '#262626')
      .text(valor);
  });

  cartao.append('line')
    .attr('x1', textoX)
    .attr('x2', x + larguraCard - 25)
    .attr('y1', y + 288)
    .attr('y2', y + 288)
    .attr('stroke', '#d6d3d1');

  cartao.append('text')
    .attr('x', textoX)
    .attr('y', y + 318)
    .attr('font-size', 13)
    .attr('font-weight', '700')
    .attr('fill', corResultado)
    .text(resultado);

  cartao.append('text')
    .attr('x', textoX)
    .attr('y', y + 345)
    .attr('font-size', 20)
    .attr('font-weight', '700')
    .attr('fill', corResultado)
    .text(formatoMoeda(Math.abs(filme.lucro)));

  const fechar = cartao.append('g')
    .attr('transform', `translate(${x + larguraCard - 27},${y + 25})`)
    .style('cursor', 'pointer')
    .on('click', event => {
      event.stopPropagation();
      popup.remove();
    });

  fechar.append('circle')
    .attr('r', 15)
    .attr('fill', '#f5ebe5');

  fechar.append('path')
    .attr('d', 'M-5,-5L5,5M5,-5L-5,5')
    .attr('fill', 'none')
    .attr('stroke', '#702018')
    .attr('stroke-width', 2)
    .attr('stroke-linecap', 'round');

  popup.raise();

  return popup.node();
}
)}

function _opcoesDispersaoEconomia(html,Event)
{
  const painel = html`
    <div class="controles-dispersao">
      <style>
        .controles-dispersao {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          width: 100%;
          max-width: 928px;
          margin: 12px auto 16px;
          font-family: inherit;
        }

        .controles-dispersao .instrucao {
          font-size: 12px;
          opacity: 0.7;
        }

        .controles-dispersao button {
          padding: 9px 16px;
          border: 1px solid #bf4928;
          border-radius: 7px;
          background: #bf4928;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: background 150ms ease;
        }

        .controles-dispersao button:hover:not(:disabled) {
          background: #702018;
        }

        .controles-dispersao button:disabled {
          opacity: 0.35;
          cursor: default;
        }
      </style>

      <span class="instrucao">
        Arraste sobre o gráfico para ampliar uma região
      </span>

      <button type="button" class="restaurar">
        Restaurar zoom
      </button>
    </div>
  `;

  let estado = {
    ferramenta: 'zoom',
    zoom: null
  };

  const botao = painel.querySelector('.restaurar');

  Object.defineProperty(painel, 'value', {
    get() {
      return estado;
    },
    set(novo) {
      estado = {
        ...estado,
        ...novo,
        ferramenta: 'zoom'
      };

      botao.disabled = !estado.zoom;
    }
  });

  botao.addEventListener('click', () => {
    painel.value = {
      zoom: null
    };

    painel.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  botao.disabled = true;

  return painel;
}


function _graficoDispersaoEconomia(criarGraficoEconomia,periodoEconomia,opcoesDispersaoEconomia,dadosPeriodoEconomia,dadosEconomia,filtrosEconomia,filtrarEconomia,d3,moedaCompacta,criarTooltip,$0,Event,html,moeda)
{
  const g = criarGraficoEconomia(
    'Orçamento e bilheteria',
    periodoEconomia.rotulo
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 70,
    right: 35,
    bottom: 110,
    left: 100
  };

  const opcoes = opcoesDispersaoEconomia;

  const chavePeriodo =
    `${periodoEconomia.inicio}-${periodoEconomia.fim}`;

  const filmes = dadosPeriodoEconomia.filter(d =>
    Number.isFinite(d.lucro) &&
    Number.isFinite(d.orcamento) &&
    Number.isFinite(d.bilheteria) &&
    d.orcamento > 0 &&
    d.bilheteria > 0
  );

  const historico = dadosEconomia.filter(d =>
    Number.isFinite(d.lucro) &&
    Number.isFinite(d.orcamento) &&
    Number.isFinite(d.bilheteria) &&
    d.orcamento > 0 &&
    d.bilheteria > 0
  );

  const selecionados = new Set(
    (filtrosEconomia.filmes ?? []).map(String)
  );

  const filtrosExternos = [
    'generos',
    'intervalos',
    'continentes'
  ].some(campo =>
    (filtrosEconomia[campo] ?? []).length > 0
  );

  const compativeis = new Set(
    filtrarEconomia(filmes, {
      ...filtrosEconomia,
      filmes: [],
      areaDispersao: null
    }).map(d => String(d.id_tmdb))
  );

  const valores = historico.flatMap(d => [
    d.orcamento,
    d.bilheteria
  ]);

  const minimo = d3.min(valores) ?? 1e5;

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

  const pontosVisiveis = filmes.filter(d =>
    compativeis.has(String(d.id_tmdb)) &&
    d.orcamento >= dominioX[0] &&
    d.orcamento <= dominioX[1] &&
    d.bilheteria >= dominioY[0] &&
    d.bilheteria <= dominioY[1]
  );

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
    );

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(
      d3.axisLeft(y)
        .tickValues(ticksY)
        .tickFormat(moedaCompacta)
        .tickSize(0)
        .tickPadding(8)
    );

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
    const id = String(d.id_tmdb);

    if (selecionados.size) {
      return selecionados.has(id) ? 1 : 0.12;
    }

    if (filtrosExternos) {
      return compativeis.has(id) ? 0.95 : 0.12;
    }

    return 0.85;
  }

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(pontosVisiveis)
    .join('circle')
    .attr('cx', d => x(d.orcamento))
    .attr('cy', d => y(d.bilheteria))
    .attr('r', d =>
      selecionados.has(String(d.id_tmdb))
        ? 6
        : zoomValido ? 4.5 : 3
    )
    .attr('fill', cor)
    .attr('opacity', opacidade)
    .attr('stroke', d =>
      selecionados.has(String(d.id_tmdb))
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 1.5)
    .attr('pointer-events', 'none');

  pontos.filter(d =>
    selecionados.has(String(d.id_tmdb))
  ).raise();

  g.text(
    largura / 2,
    altura - 67,
    'Orçamento (USD)'
  );

  g.text(
    20,
    (m.top + altura - m.bottom) / 2,
    'Bilheteria (USD)'
  ).attr(
    'transform',
    `rotate(-90,20,${
      (m.top + altura - m.bottom) / 2
    })`
  );

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(100,${altura - 36})`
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

  if (zoomValido) {
    svg.append('text')
      .attr('x', largura - m.right)
      .attr('y', m.top - 14)
      .attr('text-anchor', 'end')
      .attr('font-size', 11)
      .attr('font-weight', '600')
      .attr('fill', '#bf4928')
      .text('Região ampliada');
  }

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

  function formatarIdioma(valor) {
    const codigo = String(valor ?? '')
      .trim()
      .replace(/_/g, '-');

    if (!codigo) {
      return 'Não informado';
    }

    try {
      const idiomas = new Intl.DisplayNames(
        ['pt-BR'],
        {type: 'language'}
      );

      return idiomas.of(codigo) || 'Não informado';
    } catch {
      return codigo;
    }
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
    svg.selectAll('.popup-economia').remove();

    const larguraCard = Math.min(680, largura - 30);
    const alturaCard = Math.min(410, altura - 20);

    const cardX = (largura - larguraCard) / 2;
    const cardY = (altura - alturaCard) / 2;

    const popup = svg.append('g')
      .attr('class', 'popup-economia');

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
    .attr('class', 'brush-dispersao')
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
      id: String(proximo.filme.id_tmdb),
      periodo: chavePeriodo
    });
  });

  if (!filmes.length) {
    g.vazio();
  }

  g.rodape(
    `${pontosVisiveis.length} de ${filmes.length} filmes visíveis · Arraste para ampliar · Clique em um ponto para detalhes · Use Restaurar zoom para voltar`
  );

  const filmeAberto = opcoes.filmeAberto;

  if (
    filmeAberto &&
    filmeAberto.periodo === chavePeriodo
  ) {
    const filme = dadosPeriodoEconomia.find(d =>
      String(d.id_tmdb) === filmeAberto.id
    );

    if (filme) {
      mostrarPopup(filme);
    }
  }

  return svg.node();
}


function _dadosDistribuicaoLucros(filtrarEconomia,dadosPeriodoEconomia,filtrosEconomia,intervalosLucro)
{
  const filmes = filtrarEconomia(
    dadosPeriodoEconomia,
    {
      ...filtrosEconomia,
      intervalos: []
    }
  ).filter(d => Number.isFinite(d.lucro));

  return intervalosLucro.map(i => ({
    ...i,
    quantidade: filmes.filter(d =>
      d.lucro >= i.min && d.lucro < i.max
    ).length
  }));
}


function _graficoDistribuicaoLucros(criarGraficoEconomia,periodoEconomia,dadosDistribuicaoLucros,filtrosEconomia,d3,estadoEconomia,Event,criarTooltip)
{
  const g = criarGraficoEconomia(
    'Distribuição de lucros e prejuízos',
    periodoEconomia.rotulo
  );

  const {svg, largura, altura} = g;

  const m = {
    top: 70,
    right: 30,
    bottom: 145,
    left: 65
  };

  const registros = dadosDistribuicaoLucros;

  const selecionados = new Set(
    (filtrosEconomia.intervalos ?? []).map(Number)
  );

  const x = d3.scaleBand()
    .domain(registros.map(d => d.rotulo))
    .range([m.left, largura - m.right])
    .padding(0.15);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(registros, d => d.quantidade) ?? 0
      )
    ])
    .nice()
    .range([altura - m.bottom, m.top]);

  function alternarIntervalo(d, event) {
    event.stopPropagation();

    const id = Number(d.id);

    const atuais = new Set(
      (estadoEconomia.value.intervalos ?? []).map(Number)
    );

    let novos;

    if (event.shiftKey) {
      if (atuais.has(id)) {
        atuais.delete(id);
      } else {
        atuais.add(id);
      }

      novos = [...atuais];
    } else {
      novos = atuais.size === 1 && atuais.has(id)
        ? []
        : [id];
    }

    estadoEconomia.value = {
      ...estadoEconomia.value,
      intervalos: novos
    };

    estadoEconomia.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  const barras = svg.append('g')
    .selectAll('g')
    .data(registros)
    .join('g')
    .attr('opacity', d =>
      !selecionados.size ||
      selecionados.has(Number(d.id))
        ? 1
        : 0.2
    )
    .style('cursor', 'pointer');

  barras.append('rect')
    .attr('x', d => x(d.rotulo))
    .attr('y', m.top)
    .attr('width', x.bandwidth())
    .attr('height', altura - m.bottom - m.top)
    .attr('fill', 'transparent');

  barras.append('rect')
    .attr('x', d => x(d.rotulo))
    .attr('y', d => y(d.quantidade))
    .attr('width', x.bandwidth())
    .attr('height', d => y(0) - y(d.quantidade))
    .attr('rx', 4)
    .attr('fill', d =>
      d.max <= 0 ? '#475569' : '#a52a18'
    )
    .attr('stroke', d =>
      selecionados.has(Number(d.id))
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 2);

  const eixoX = svg.append('g')
    .attr('transform', `translate(0,${y(0)})`)
    .call(
      d3.axisBottom(x).tickSizeOuter(0)
    );

  eixoX.selectAll('text')
    .attr('transform', 'rotate(-35)')
    .attr('text-anchor', 'end')
    .attr('font-size', 10);

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(d3.format('d'))
    );

  g.text(
    largura / 2,
    altura - 56,
    'Resultado financeiro (USD)'
  );

  g.text(
    17,
    (m.top + y(0)) / 2,
    'Filmes'
  ).attr(
    'transform',
    `rotate(-90,17,${(m.top + y(0)) / 2})`
  );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  barras
    .on('click', (event, d) => {
      tooltip.ocultar();
      alternarIntervalo(d, event);
    })
    .on('pointermove', (event, d) => {
      tooltip.mostrar(event, [
        d.max <= 0 ? 'Prejuízo' : 'Lucro ou equilíbrio',
        `Faixa: ${d.rotulo} USD`,
        `Filmes: ${d.quantidade.toLocaleString('pt-BR')}`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  eixoX.selectAll('.tick')
    .style('cursor', 'pointer')
    .on('click', (event, rotulo) => {
      const intervalo = registros.find(d =>
        d.rotulo === rotulo
      );

      if (intervalo) {
        tooltip.ocultar();
        alternarIntervalo(intervalo, event);
      }
    });

  svg.on('click', () => {
    estadoEconomia.value = {
      ...estadoEconomia.value,
      intervalos: []
    };

    estadoEconomia.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  if (!d3.sum(registros, d => d.quantidade)) {
    g.vazio();
  }

  g.text(
    largura / 2,
    altura - 32,
    'Azul-acinzentado: prejuízo · Terracota: lucro ou equilíbrio',
    11
  );

  g.rodape(
    'Clique para filtrar · Shift + clique para múltiplas faixas · Clique fora para limpar'
  );

  return svg.node();
}


function _dadosInvestimentoGeneros(dadosGeneros,periodoEconomia,listaGeneros,filtrosEconomia,filtrarEconomia,dadosPeriodoEconomia,camposEconomicos,d3)
{
  const registros = dadosGeneros.filter(d =>
    d.ano >= periodoEconomia.inicio &&
    d.ano <= periodoEconomia.fim &&
    listaGeneros.includes(d.genero)
  );

  const usaAgregado =
    filtrosEconomia.intervalos.length === 0 &&
    filtrosEconomia.continentes.length === 0 &&
    registros.length > 0;

  const filmes = filtrarEconomia(
    dadosPeriodoEconomia,
    {
      ...filtrosEconomia,
      generos: []
    }
  );

  const valores = listaGeneros.map(genero => {
    if (usaAgregado) {
      const grupo = registros.filter(d =>
        d.genero === genero &&
        Number.isFinite(d[camposEconomicos.orcamentoTotal]) &&
        d[camposEconomicos.orcamentoTotal] > 0 &&
        d.quantidade_com_orcamento > 0
      );

      const quantidade = d3.sum(
        grupo,
        d => d.quantidade_com_orcamento
      );

      const total = d3.sum(
        grupo,
        d => d[camposEconomicos.orcamentoTotal]
      );

      return {
        genero,
        quantidade,
        total: quantidade > 0 ? total : null
      };
    }

    const grupo = filmes.filter(d =>
      d.generos.includes(genero) &&
      Number.isFinite(d.orcamento) &&
      d.orcamento > 0
    );

    return {
      genero,
      quantidade: grupo.length,
      total: grupo.length > 0
        ? d3.sum(grupo, d => d.orcamento)
        : null
    };
  });

  return {
    fonte: usaAgregado
      ? 'Base agregada do TMDB'
      : 'Base individual',
    valores: valores.sort((a, b) =>
      (b.total ?? -1) - (a.total ?? -1)
    )
  };
}


function _graficoInvestimentoGeneros(criarGraficoEconomia,periodoEconomia,dadosInvestimentoGeneros,filtrosEconomia,d3,coresGeneros,moedaCompacta,criarTooltip,selecionarEconomia,moeda,limparFiltroEconomia)
{
  const g = criarGraficoEconomia(
    'Investimento total por gênero',
    periodoEconomia.rotulo,
    928,
    680
  );

  const {svg, largura, altura} = g;

  const m = {top: 70, right: 40, bottom: 100, left: 155};

  const registros = dadosInvestimentoGeneros.valores;

  const selecionados = new Set(filtrosEconomia.generos);

  const x = d3.scaleLinear()
    .domain([0, Math.max(1, d3.max(registros, d => d.total) ?? 0)])
    .nice()
    .range([m.left, largura - m.right]);

  const y = d3.scaleBand()
    .domain(registros.map(d => d.genero))
    .range([m.top, altura - m.bottom])
    .padding(0.25);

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
    .attr('y', d => y(d.genero) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('font-weight', d =>
      selecionados.has(d.genero) ? 'bold' : 'normal'
    )
    .attr('fill', 'currentColor')
    .text(d => d.genero);

  grupos.filter(d => Number.isFinite(d.total))
    .append('rect')
    .attr('x', x(0))
    .attr('y', d => y(d.genero))
    .attr('width', d => x(d.total) - x(0))
    .attr('height', y.bandwidth())
    .attr('rx', 4)
    .attr('fill', d => coresGeneros(d.genero))
    .attr('stroke', d =>
      selecionados.has(d.genero) ? '#262626' : 'none'
    )
    .attr('stroke-width', 2);

  grupos.filter(d => !Number.isFinite(d.total))
    .append('text')
    .attr('x', m.left + 8)
    .attr('y', d => y(d.genero) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.4)
    .text('Sem dados');

  svg.append('g')
    .attr('transform', `translate(0,${altura - m.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(moedaCompacta));

  g.text(
    (m.left + largura - m.right) / 2,
    altura - 55,
    'Orçamento total (USD)'
  );

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionarEconomia('generos', d.genero, event);
    })
    .on('pointermove', (event, d) =>
      tooltip.mostrar(event, [
        d.genero,
        `Registros com orçamento: ${d.quantidade.toLocaleString('pt-BR')}`,
        `Investimento total: ${moeda(d.total)}`
      ])
    )
    .on('pointerleave', tooltip.ocultar);

  svg.on('click', () => limparFiltroEconomia('generos'));

  g.rodape(
    `${dadosInvestimentoGeneros.fonte} · Cores por gênero · Dólares nominais`
  );

  return svg.node();
}


function _criarRankingEconomia(d3,criarGraficoEconomia,moedaCompacta,criarTooltip,moeda){return(
(
  filmes,
  campo,
  titulo,
  periodo
) => {
  const ranking = filmes
    .filter(d => Number.isFinite(d[campo]))
    .sort((a, b) =>
      b[campo] - a[campo] ||
      (b.nota ?? 0) - (a.nota ?? 0) ||
      d3.ascending(a.id_tmdb, b.id_tmdb)
    )
    .slice(0, 5);

  const g = criarGraficoEconomia(
    titulo, periodo, 928, 355
  );

  const {svg, largura, altura} = g;

  const m = {top: 70, right: 40, bottom: 85, left: 235};

  const minimo = Math.min(
    0, d3.min(ranking, d => d[campo]) ?? 0
  );

  const maximo = Math.max(
    0, d3.max(ranking, d => d[campo]) ?? 0
  );

  const x = d3.scaleLinear()
    .domain([
      minimo,
      maximo === minimo ? minimo + 1 : maximo
    ])
    .nice()
    .range([m.left, largura - m.right]);

  const y = d3.scaleBand()
    .domain(d3.range(5))
    .range([m.top, altura - m.bottom])
    .padding(0.3);

  const centroY = i => y(i) + y.bandwidth() / 2;

  const grupos = svg.append('g')
    .selectAll('g')
    .data(ranking)
    .join('g');

  grupos.append('text')
    .attr('x', m.left - 12)
    .attr('y', (d, i) => centroY(i))
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text((d, i) => {
      const titulo = String(d.titulo ?? 'Sem título');

      const curto = titulo.length > 27
        ? titulo.slice(0, 25) + '…'
        : titulo;

      return `${i + 1}. ${curto}`;
    });

  grupos.append('line')
    .attr('x1', x(0))
    .attr('x2', d => x(d[campo]))
    .attr('y1', (d, i) => centroY(i))
    .attr('y2', (d, i) => centroY(i))
    .attr('stroke', (d, i) =>
      i === 0 ? '#bf4928' : '#ee9148'
    )
    .attr('stroke-width', 3)
    .attr('stroke-linecap', 'round');

  grupos.append('circle')
    .attr('cx', d => x(d[campo]))
    .attr('cy', (d, i) => centroY(i))
    .attr('r', (d, i) => i === 0 ? 8 : 6)
    .attr('fill', (d, i) =>
      i === 0 ? '#bf4928' : '#ee9148'
    );

  svg.append('g')
    .attr('transform', `translate(0,${altura - m.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(moedaCompacta));

  g.text(
    (m.left + largura - m.right) / 2,
    altura - 40,
    'Valor em dólares'
  );

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .on('pointermove', (event, d) =>
      tooltip.mostrar(event, [
        d.titulo,
        `Ano: ${d.ano}`,
        `Orçamento: ${moeda(d.orcamento)}`,
        `Bilheteria: ${moeda(d.bilheteria)}`,
        `${d.lucro < 0 ? 'Prejuízo' : 'Lucro'}: ${moeda(
          Number.isFinite(d.lucro) ? Math.abs(d.lucro) : null
        )}`
      ])
    )
    .on('pointerleave', tooltip.ocultar);

  if (!ranking.length) g.vazio();

  g.rodape('Base individual · Âmbar escuro: primeiro colocado · Dólares nominais');

  return svg.node();
}
)}

function _graficoMaioresOrcamentos(criarRankingEconomia,dadosFiltradosEconomia,periodoEconomia){return(
criarRankingEconomia(
  dadosFiltradosEconomia,
  'orcamento',
  'Top 5 — Maiores investimentos',
  periodoEconomia.rotulo
)
)}

function _continentesPorPais()
{
  const grupos = {
    'África': 'DZ AO BJ BW BF BI CM CV CF TD KM CG CD DJ EG GQ ER SZ ET GA GM GH GN GW CI KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW EH RE YT SH IO',

    'América': 'AG AR BS BB BZ BO BR CA CL CO CR CU DM DO EC SV GD GT GY HT HN JM MX NI PA PY PE KN LC VC SR TT US UY VE AI AW BM BQ KY CW FK GF GL GP MQ MS PR BL MF PM SX TC VG VI',

    'Ásia': 'AF AM AZ BH BD BT BN KH CN CY GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE',

    'Europa': 'AL AD AT BY BE BA BG HR CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA AX FO GG GI IM JE SJ',

    'Oceania': 'AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU AS CK GU NC NU NF MP PN PF TK WF CX CC UM'
  };

  return new Map(
    Object.entries(grupos).flatMap(
      ([continente, paises]) =>
        paises.split(/\s+/).map(
          codigo => [codigo, continente]
        )
    )
  );
}


function _coresContinentes(d3){return(
d3.scaleOrdinal()
  .domain([
    'África',
    'América',
    'Ásia',
    'Europa',
    'Oceania'
  ])
  .range([
    '#ea580c',
    '#2563eb',
    '#d90429',
    '#16a34a',
    '#7c3aed'
  ])
)}

function _dadosTreemapContinentes(regioesEconomia,filtrosEconomia,dadosGeneros,periodoEconomia,camposEconomicos,d3)
{
  const mapaContinentes = new Map();

  const nomes = {
    Africa: 'África',
    Americas: 'América',
    Asia: 'Ásia',
    Europe: 'Europa',
    Oceania: 'Oceania'
  };

  for (const d of regioesEconomia) {
    const continente = nomes[d.region];

    if (!continente) continue;

    for (const campo of ['alpha-2', 'alpha-3']) {
      const codigo = String(d[campo] ?? '')
        .trim()
        .toUpperCase();

      if (codigo) {
        mapaContinentes.set(codigo, continente);
      }
    }
  }

  const generosSelecionados = new Set(
    filtrosEconomia.generos ?? []
  );

  const continentes = [
    'África',
    'América',
    'Ásia',
    'Europa',
    'Oceania'
  ];

  const acumulado = new Map(
    continentes.map(continente => [
      continente,
      {
        continente,
        bilheteria: 0,
        quantidade: 0,
        registros: 0,
        paises: new Set()
      }
    ])
  );

  for (const d of dadosGeneros) {
    const ano = Number(d.ano);

    if (
      !Number.isInteger(ano) ||
      ano < periodoEconomia.inicio ||
      ano > periodoEconomia.fim
    ) continue;

    if (
      generosSelecionados.size &&
      !generosSelecionados.has(d.genero)
    ) continue;

    const codigo = String(d.codigo_pais ?? '')
      .trim()
      .toUpperCase();

    const continente = mapaContinentes.get(codigo);

    if (!continente) continue;

    const valor = d[camposEconomicos.bilheteriaTotal];

    const bilheteria =
      valor == null || valor === ''
        ? null
        : Number(valor);

    const quantidade = Number(
      d.quantidade_com_bilheteria
    );

    if (
      !Number.isFinite(bilheteria) ||
      bilheteria < 0 ||
      !Number.isFinite(quantidade) ||
      quantidade <= 0
    ) continue;

    const grupo = acumulado.get(continente);

    grupo.bilheteria += bilheteria;
    grupo.quantidade += quantidade;
    grupo.registros++;
    grupo.paises.add(codigo);
  }

  const valores = [...acumulado.values()]
    .map(d => ({
      continente: d.continente,
      bilheteria: d.bilheteria,
      quantidade: d.quantidade,
      registros: d.registros,
      paises: d.paises.size
    }))
    .filter(d =>
      d.registros > 0 &&
      d.bilheteria > 0
    )
    .sort((a, b) =>
      b.bilheteria - a.bilheteria
    );

  const total = d3.sum(
    valores,
    d => d.bilheteria
  );

  return {
    valores: valores.map(d => ({
      ...d,
      percentual: total > 0
        ? d.bilheteria / total * 100
        : 0
    })),
    total,
    fonte: 'Base agregada do TMDB'
  };
}


function _obterContinentes(continentesPorPais){return(
filme => {
  const paises = String(filme.codigos_paises ?? '')
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter(d => d.length === 2)
    .map(d => d === 'UK' ? 'GB' : d);

  return [...new Set(
    paises
      .map(d => continentesPorPais.get(d))
      .filter(Boolean)
  )];
}
)}

function _graficoContinentes(criarGraficoEconomia,periodoEconomia,dadosTreemapContinentes,filtrosEconomia,d3,criarTooltip,selecionarEconomia,moeda,limparFiltroEconomia)
{
  const g = criarGraficoEconomia(
    'Participação da bilheteria por continente',
    periodoEconomia.rotulo,
    928,
    600
  );

  const {svg, largura, altura} = g;

  const dados = dadosTreemapContinentes;
  const registros = dados.valores;

  const selecionados = new Set(
    filtrosEconomia.continentes ?? []
  );

  const paleta = new Map([
    ['África', '#d97706'],
    ['América', '#bf4928'],
    ['Ásia', '#eab308'],
    ['Europa', '#0f766e'],
    ['Oceania', '#6366f1']
  ]);

  const percentual = valor =>
    `${valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    })}%`;

  if (!registros.length || dados.total <= 0) {
    g.vazio();
    return svg.node();
  }

  const distribuicao = registros.map(d => {
    const valor = d.bilheteria / dados.total * 100;

    return {
      ...d,
      exato: valor,
      bolinhas: Math.floor(valor),
      resto: valor - Math.floor(valor)
    };
  });

  const faltantes = 100 - d3.sum(
    distribuicao,
    d => d.bolinhas
  );

  const prioridades = [...distribuicao]
    .sort((a, b) =>
      b.resto - a.resto ||
      b.bilheteria - a.bilheteria
    );

  for (let i = 0; i < faltantes; i++) {
    prioridades[i].bolinhas++;
  }

  const bolinhas = distribuicao.flatMap(d =>
    d3.range(d.bolinhas).map(() => ({
      continente: d.continente,
      percentual: d.percentual,
      bilheteria: d.bilheteria,
      quantidade: d.quantidade,
      paises: d.paises
    }))
  );

  const inicioX = 125;
  const inicioY = 145;
  const espacamentoX = 37;
  const espacamentoY = 36;
  const raio = 13.5;

  const grupo = svg.append('g');

  const circulos = grupo.selectAll('circle')
    .data(bolinhas)
    .join('circle')
    .attr('cx', (d, i) =>
      inicioX + (i % 10) * espacamentoX
    )
    .attr('cy', (d, i) =>
      inicioY + Math.floor(i / 10) * espacamentoY
    )
    .attr('r', raio)
    .attr('fill', d =>
      paleta.get(d.continente)
    )
    .attr('opacity', d =>
      !selecionados.size ||
      selecionados.has(d.continente)
        ? 1
        : 0.20
    )
    .attr('stroke', d =>
      selecionados.has(d.continente)
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 2)
    .style('cursor', 'pointer');

  svg.append('text')
    .attr('x', 292)
    .attr('y', 105)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Cada bolinha representa 1% da bilheteria');

  const legenda = svg.append('g')
    .attr('transform', 'translate(570,135)');

  const itens = legenda.selectAll('g')
    .data(distribuicao)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(0,${i * 73})`
    )
    .attr('opacity', d =>
      !selecionados.size ||
      selecionados.has(d.continente)
        ? 1
        : 0.25
    )
    .style('cursor', 'pointer');

  itens.append('rect')
    .attr('x', -12)
    .attr('y', -20)
    .attr('width', 315)
    .attr('height', 61)
    .attr('rx', 7)
    .attr('fill', 'transparent');

  itens.append('circle')
    .attr('cx', 2)
    .attr('cy', 7)
    .attr('r', 9)
    .attr('fill', d =>
      paleta.get(d.continente)
    );

  itens.append('text')
    .attr('x', 25)
    .attr('y', 3)
    .attr('font-size', 15)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(d => d.continente);

  itens.append('text')
    .attr('x', 25)
    .attr('y', 27)
    .attr('font-size', 24)
    .attr('font-weight', 'bold')
    .attr('fill', d =>
      paleta.get(d.continente)
    )
    .text(d => percentual(d.percentual));

  itens.append('text')
    .attr('x', 170)
    .attr('y', 25)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(d => `${d.bolinhas} bolinhas`);

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function selecionar(event, continente) {
    event.stopPropagation();
    tooltip.ocultar();

    selecionarEconomia(
      'continentes',
      continente,
      event
    );
  }

  function mostrar(event, d) {
    tooltip.mostrar(event, [
      d.continente,
      `Participação: ${percentual(d.percentual)}`,
      `Bilheteria total: ${moeda(d.bilheteria)}`,
      `Países com bilheteria: ${d.paises}`,
      `Registros com bilheteria: ${d.quantidade.toLocaleString('pt-BR')}`
    ]);
  }

  circulos
    .on('click', (event, d) =>
      selecionar(event, d.continente)
    )
    .on('pointermove', mostrar)
    .on('pointerleave', tooltip.ocultar);

  itens
    .on('click', (event, d) =>
      selecionar(event, d.continente)
    )
    .on('pointermove', mostrar)
    .on('pointerleave', tooltip.ocultar);

  svg.on('click', () => {
    tooltip.ocultar();
    limparFiltroEconomia('continentes');
  });

  g.rodape(
    'Base agregada do TMDB · 100 bolinhas = 100% da bilheteria · Dólares nominais'
  );

  return svg.node();
}


function _indicadoresEconomia(dadosFiltradosEconomia,d3)
{
  const filmes = dadosFiltradosEconomia;

  const orcamentos = filmes.filter(d =>
    Number.isFinite(d.orcamento)
  );

  const bilheterias = filmes.filter(d =>
    Number.isFinite(d.bilheteria)
  );

  const resultados = filmes.filter(d =>
    Number.isFinite(d.lucro)
  );

  const lucrativos = resultados.filter(d => d.lucro > 0);

  return {
    quantidade: filmes.length,
    orcamentoMedio: d3.mean(orcamentos, d => d.orcamento),
    bilheteriaTotal: bilheterias.length
      ? d3.sum(bilheterias, d => d.bilheteria)
      : null,
    lucroMedio: d3.mean(resultados, d => d.lucro),
    percentualLucrativos: resultados.length
      ? lucrativos.length / resultados.length
      : null,
    quantidadeResultados: resultados.length
  };
}


function _painelIndicadoresEconomia(indicadoresEconomia,moedaCompacta,html,periodoEconomia)
{
  const d = indicadoresEconomia;

  const numero = new Intl.NumberFormat('pt-BR');

  const percentual = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    maximumFractionDigits: 1
  });

  const valido = valor =>
    valor != null && Number.isFinite(Number(valor));

  const formatarNumero = valor =>
    valido(valor)
      ? numero.format(Number(valor))
      : '—';

  const formatarMoeda = valor =>
    valido(valor)
      ? moedaCompacta(Number(valor))
      : '—';

  const formatarPercentual = valor =>
    valido(valor)
      ? percentual.format(Number(valor))
      : '—';

  const proporcao = valido(d.percentualLucrativos)
    ? Number(d.percentualLucrativos)
    : null;

  const percentualBarra = proporcao === null
    ? 0
    : Math.max(0, Math.min(100, proporcao * 100));

  const itens = [
    {
      titulo: 'Filmes da seleção',
      valor: formatarNumero(d.quantidade),
      descricao: 'Quantidade de filmes analisados'
    },
    {
      titulo: 'Orçamento médio',
      valor: formatarMoeda(d.orcamentoMedio),
      descricao: 'Investimento médio por filme'
    },
    {
      titulo: 'Bilheteria total',
      valor: formatarMoeda(d.bilheteriaTotal),
      descricao: 'Arrecadação acumulada'
    },
    {
      titulo: 'Lucro médio',
      valor: formatarMoeda(d.lucroMedio),
      descricao: 'Resultado financeiro aproximado'
    },
    {
      titulo: 'Filmes lucrativos',
      valor: formatarPercentual(d.percentualLucrativos),
      descricao: `${formatarNumero(d.quantidadeResultados)} filmes com dados financeiros`,
      barra: true
    }
  ];

  return html`
    <section class="painel-indicadores-economia">
      <style>
        .painel-indicadores-economia {
          width: 100%;
          box-sizing: border-box;
          font-family: inherit;
          margin: 16px 0 24px;
        }

        .painel-indicadores-economia * {
          box-sizing: border-box;
        }

        .painel-indicadores-economia .cabecalho {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 22px;
        }

        .painel-indicadores-economia .titulo {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.7px;
          color: #702018;
        }

        .painel-indicadores-economia .periodo {
          padding: 8px 15px;
          border: 1px solid rgba(191,73,40,0.25);
          border-radius: 20px;
          background: #fff3d6;
          color: #702018;
          font-size: 12px;
          font-weight: 600;
        }

        .painel-indicadores-economia .grade {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(100%, 165px), 1fr)
          );
          gap: 14px;
        }

        .painel-indicadores-economia .cartao {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 174px;
          padding: 21px 18px;
          border: 1px solid #eadfd4;
          border-radius: 13px;
          background: #fffdf9;
          overflow: hidden;
          transition:
            transform 180ms ease,
            border-color 180ms ease,
            box-shadow 180ms ease;
        }

        .painel-indicadores-economia .cartao::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: #ee9148;
        }

        .painel-indicadores-economia .cartao:hover {
          transform: translateY(-3px);
          border-color: #ee9148;
          box-shadow: 0 8px 24px rgba(112,32,24,0.08);
        }

        .painel-indicadores-economia .rotulo {
          margin-bottom: 23px;
          color: #57534e;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.4;
        }

        .painel-indicadores-economia .valor {
          margin-bottom: 10px;
          color: #702018;
          font-size: clamp(21px, 2.2vw, 29px);
          font-weight: 750;
          line-height: 1.15;
          letter-spacing: -0.8px;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .painel-indicadores-economia .descricao {
          margin-top: auto;
          color: #78716c;
          font-size: 11px;
          line-height: 1.5;
        }

        .painel-indicadores-economia .barra-externa {
          width: 100%;
          height: 6px;
          margin: 1px 0 13px;
          background: #eee5db;
          border-radius: 10px;
          overflow: hidden;
        }

        .painel-indicadores-economia .barra-interna {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(
            90deg,
            #ee9148,
            #bf4928
          );
        }

        .painel-indicadores-economia .rodape {
          margin-top: 16px;
          color: #78716c;
          font-size: 11px;
          line-height: 1.6;
        }

        @media (max-width: 600px) {
          .painel-indicadores-economia .grade {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .painel-indicadores-economia .cartao {
            min-height: 155px;
            padding: 17px 13px;
          }

          .painel-indicadores-economia .valor {
            font-size: 23px;
          }

          .painel-indicadores-economia .titulo {
            font-size: 24px;
          }

          .painel-indicadores-economia .cartao:last-child {
            grid-column: 1 / -1;
          }
        }
      </style>

      <div class="cabecalho">
        <h2 class="titulo">
          Economia do Cinema
        </h2>

        <span class="periodo">
          ${periodoEconomia.rotulo}
        </span>
      </div>

      <div class="grade">
        ${itens.map(item => html`
          <div class="cartao">
            <div class="rotulo">
              ${item.titulo}
            </div>

            <div class="valor">
              ${item.valor}
            </div>

            ${item.barra ? html`
              <div class="barra-externa">
                <div
                  class="barra-interna"
                  style="width: ${percentualBarra}%;"
                ></div>
              </div>
            ` : ''}

            <div class="descricao">
              ${item.descricao}
            </div>
          </div>
        `)}
      </div>

      <div class="rodape">
        Base individual do CineTimeline.
        Lucro aproximado calculado pela diferença
        entre bilheteria e orçamento.
        Valores monetários conforme a base processada.
      </div>
    </section>
  `;
}


function _rankingBilheteriaHistorica(dadosEconomia){return(
dadosEconomia
  .filter(d => Number.isFinite(d.bilheteria))
  .sort((a, b) => b.bilheteria - a.bilheteria)
  .slice(0, 5)
)}

function _rankingLucroHistorico(dadosEconomia){return(
dadosEconomia
  .filter(d => Number.isFinite(d.lucro))
  .sort((a, b) => b.lucro - a.lucro)
  .slice(0, 5)
)}

function _criarCardEconomia(html,moedaCompacta,moeda){return(
(filme, titulo, campo) => {
  const posterVazio = () => html`
    <div style="
      width: 180px;
      height: 270px;
      border-radius: 8px;
      background: #262626;
      color: white;
      display: grid;
      place-items: center;
    ">
      Sem pôster
    </div>
  `;

  const url = String(filme?.poster_url ?? '');

  const valido = /^https?:\/\//i.test(url);

  const poster = valido
    ? html`
      <img
        src="${url}"
        alt="${filme.titulo}"
        style="
          width: 180px;
          height: 270px;
          object-fit: contain;
          border-radius: 8px;
          background: #262626;
        "
      >
    `
    : posterVazio();

  if (valido) {
    poster.addEventListener('error', () =>
      poster.replaceWith(posterVazio()),
      {once: true}
    );
  }

  return html`
    <article style="
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px;
      padding: 20px 0;
    ">
      ${poster}

      <div style="flex: 1; min-width: 180px;">

        <small style="color: #bf4928;">
          ${titulo}
        </small>

        <h2>${filme?.titulo ?? 'Sem filme disponível'}</h2>

        <p>${filme?.ano ?? '—'}</p>

        <h1 style="color: #bf4928;">
          ${moedaCompacta(filme?.[campo])}
        </h1>

        <p>Orçamento: ${moeda(filme?.orcamento)}</p>

        <p>Bilheteria: ${moeda(filme?.bilheteria)}</p>

        <p>Resultado: ${moeda(filme?.lucro)}</p>

        <p>Nota TMDB: ${filme?.nota ?? '—'}</p>

      </div>
    </article>
  `;
}
)}

function _painelRankingsHistoricos(moedaCompacta,moeda,html,d3,rankingBilheteriaHistorica,rankingLucroHistorico)
{
  const formatarValor = valor =>
    Number.isFinite(Number(valor))
      ? moedaCompacta(Number(valor))
      : '—';

  const formatarCompleto = valor =>
    Number.isFinite(Number(valor))
      ? moeda(Number(valor))
      : 'Indisponível';

  const nomeFilme = filme =>
    String(
      filme?.titulo ??
      filme?.titulo_original ??
      'Título não informado'
    );

  const anoFilme = filme =>
    filme?.ano ?? 'Ano não informado';

  function prepararRanking(dados, campo) {
    return (Array.isArray(dados) ? dados : [])
      .filter(d =>
        d &&
        d[campo] != null &&
        Number.isFinite(Number(d[campo]))
      )
      .sort((a, b) =>
        Number(b[campo]) - Number(a[campo])
      )
      .slice(0, 5);
  }

  function criarRanking(dados, configuracao) {
    const {
      titulo,
      subtitulo,
      campo,
      cor,
      etiqueta
    } = configuracao;

    const registros = prepararRanking(dados, campo);

    if (!registros.length) {
      return html`
        <article class="ranking-economia">
          <div class="ranking-cabecalho">
            <h3>${titulo}</h3>
            <p>${subtitulo}</p>
          </div>

          <div class="ranking-vazio">
            Não há filmes com valores disponíveis.
          </div>
        </article>
      `;
    }

    const vencedor = registros[0];
    const valorVencedor = Number(vencedor[campo]);

    const poster = String(
      vencedor.poster_url ?? ''
    );

    const posterValido = /^https?:\/\//i.test(poster);

    const imagem = posterValido
      ? html`
          <img
            class="poster-vencedor"
            src="${poster}"
            alt="Pôster de ${nomeFilme(vencedor)}"
            loading="lazy"
          >
        `
      : html`
          <div class="poster-vencedor poster-vazio">
            Pôster indisponível
          </div>
        `;

    const maiorValor = Math.max(
      1,
      d3.max(registros, d =>
        Number(d[campo])
      ) ?? 1
    );

    const escala = d3.scaleLinear()
      .domain([0, maiorValor])
      .range([0, 100])
      .clamp(true);

    const grafico = html`
      <div class="grafico-ranking"></div>
    `;

    registros.forEach((filme, i) => {
      const valor = Number(filme[campo]);
      const porcentagem = escala(Math.max(0, valor));

      const linha = html`
        <div class="linha-ranking"
          title="${nomeFilme(filme)} (${anoFilme(filme)}) — ${formatarCompleto(valor)}">

          <div class="linha-informacoes">
            <div class="filme-identificacao">
              <span class="posicao">
                ${String(i + 1).padStart(2, '0')}
              </span>

              <span class="nome-filme">
                ${nomeFilme(filme)}
              </span>

              <span class="ano-filme">
                ${anoFilme(filme)}
              </span>
            </div>

            <strong class="valor-filme">
              ${formatarValor(valor)}
            </strong>
          </div>

          <div class="trilho-ranking">
            <div class="barra-ranking"></div>
          </div>
        </div>
      `;

      const barra = linha.querySelector(
        '.barra-ranking'
      );

      barra.style.width = `${porcentagem}%`;
      barra.style.background = cor;

      grafico.appendChild(linha);
    });

    return html`
      <article class="ranking-economia">
        <div class="ranking-cabecalho">
          <div>
            <span class="ranking-etiqueta">
              ${etiqueta}
            </span>

            <h3>${titulo}</h3>

            <p>${subtitulo}</p>
          </div>

          <span class="top-cinco">
            TOP 5
          </span>
        </div>

        <div class="filme-destaque">
          ${imagem}

          <div class="destaque-conteudo">
            <span class="primeiro-lugar">
              1º LUGAR
            </span>

            <h4>
              ${nomeFilme(vencedor)}
            </h4>

            <span class="destaque-ano">
              ${anoFilme(vencedor)}
            </span>

            <div class="destaque-valor"
              style="color: ${cor};">
              ${formatarValor(valorVencedor)}
            </div>

            <span class="destaque-descricao">
              ${campo === 'bilheteria'
                ? 'Maior arrecadação registrada'
                : 'Maior resultado financeiro aproximado'}
            </span>
          </div>
        </div>

        <div class="grafico-cabecalho">
          <span>CLASSIFICAÇÃO HISTÓRICA</span>
          <span>USD</span>
        </div>

        ${grafico}
      </article>
    `;
  }

  const rankingBilheteria = criarRanking(
    rankingBilheteriaHistorica,
    {
      titulo: 'Maiores bilheterias',
      subtitulo: 'Os filmes que mais arrecadaram',
      campo: 'bilheteria',
      cor: '#bf4928',
      etiqueta: 'ARRECADAÇÃO'
    }
  );

  const rankingLucro = criarRanking(
    rankingLucroHistorico,
    {
      titulo: 'Maiores lucros',
      subtitulo: 'Os maiores retornos financeiros aproximados',
      campo: 'lucro',
      cor: '#ee9148',
      etiqueta: 'RESULTADO FINANCEIRO'
    }
  );

  return html`
    <section class="rankings-historicos-economia">
      <style>
        .rankings-historicos-economia {
          width: 100%;
          box-sizing: border-box;
          margin: 36px 0;
          font-family: inherit;
          color: inherit;
        }

        .rankings-historicos-economia * {
          box-sizing: border-box;
        }

        .rankings-historicos-economia .cabecalho-geral {
          margin-bottom: 28px;
        }

        .rankings-historicos-economia .sobretitulo-geral {
          display: block;
          margin-bottom: 9px;
          color: #bf4928;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.8px;
          text-transform: uppercase;
        }

        .rankings-historicos-economia .titulo-geral {
          margin: 0 0 10px;
          color: #702018;
          font-size: clamp(24px, 3vw, 34px);
          font-weight: 700;
          letter-spacing: -0.8px;
          line-height: 1.2;
        }

        .rankings-historicos-economia .descricao-geral {
          margin: 0;
          color: #78716c;
          font-size: 13px;
          line-height: 1.6;
        }

        .rankings-historicos-economia .grade-rankings {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          align-items: start;
        }

        .rankings-historicos-economia .ranking-economia {
          min-width: 0;
          padding: 23px;
          border: 1px solid #eadfd4;
          border-radius: 14px;
          background: #fffdf9;
          box-shadow: 0 4px 20px rgba(112,32,24,0.035);
        }

        .rankings-historicos-economia .ranking-cabecalho {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 22px;
        }

        .rankings-historicos-economia .ranking-etiqueta {
          display: block;
          margin-bottom: 8px;
          color: #bf4928;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .rankings-historicos-economia .ranking-cabecalho h3 {
          margin: 0;
          color: #702018;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .rankings-historicos-economia .ranking-cabecalho p {
          margin: 6px 0 0;
          color: #78716c;
          font-size: 12px;
          line-height: 1.5;
        }

        .rankings-historicos-economia .top-cinco {
          flex-shrink: 0;
          padding: 7px 10px;
          border: 1px solid #f0d1b5;
          border-radius: 6px;
          background: #fff3d6;
          color: #702018;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .rankings-historicos-economia .filme-destaque {
          display: flex;
          gap: 18px;
          align-items: center;
          min-width: 0;
          padding: 15px;
          margin-bottom: 27px;
          border: 1px solid #f0e2d3;
          border-radius: 10px;
          background: #fff7ed;
        }

        .rankings-historicos-economia .poster-vencedor {
          flex-shrink: 0;
          width: 92px;
          height: 138px;
          border-radius: 6px;
          object-fit: cover;
          background: #e7d6c5;
        }

        .rankings-historicos-economia .poster-vazio {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 10px;
          color: #78716c;
          font-size: 11px;
          text-align: center;
        }

        .rankings-historicos-economia .destaque-conteudo {
          flex: 1;
          min-width: 0;
        }

        .rankings-historicos-economia .primeiro-lugar {
          display: inline-block;
          margin-bottom: 9px;
          color: #bf4928;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .rankings-historicos-economia .destaque-conteudo h4 {
          margin: 0 0 5px;
          color: #292524;
          font-size: 17px;
          font-weight: 700;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .rankings-historicos-economia .destaque-ano {
          color: #78716c;
          font-size: 12px;
        }

        .rankings-historicos-economia .destaque-valor {
          margin-top: 15px;
          font-size: clamp(22px, 2.5vw, 29px);
          font-weight: 750;
          letter-spacing: -0.7px;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .rankings-historicos-economia .destaque-descricao {
          display: block;
          margin-top: 5px;
          color: #78716c;
          font-size: 10px;
          line-height: 1.4;
        }

        .rankings-historicos-economia .grafico-cabecalho {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding-bottom: 10px;
          margin-bottom: 15px;
          border-bottom: 1px solid #eee5db;
          color: #a8a29e;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .rankings-historicos-economia .grafico-ranking {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .rankings-historicos-economia .linha-ranking {
          min-width: 0;
        }

        .rankings-historicos-economia .linha-informacoes {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 9px;
        }

        .rankings-historicos-economia .filme-identificacao {
          display: flex;
          align-items: baseline;
          gap: 9px;
          flex: 1;
          min-width: 0;
        }

        .rankings-historicos-economia .posicao {
          flex-shrink: 0;
          color: #bf4928;
          font-size: 11px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .rankings-historicos-economia .nome-filme {
          min-width: 0;
          color: #292524;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .rankings-historicos-economia .ano-filme {
          flex-shrink: 0;
          color: #a8a29e;
          font-size: 10px;
        }

        .rankings-historicos-economia .valor-filme {
          flex-shrink: 0;
          color: #57534e;
          font-size: 12px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }

        .rankings-historicos-economia .trilho-ranking {
          width: 100%;
          height: 13px;
          border-radius: 4px;
          background: #f3ede6;
          overflow: hidden;
        }

        .rankings-historicos-economia .barra-ranking {
          height: 100%;
          min-width: 2px;
          border-radius: 4px;
          transition:
            opacity 180ms ease,
            filter 180ms ease;
        }

        .rankings-historicos-economia .linha-ranking:hover .barra-ranking {
          filter: brightness(0.85);
        }

        .rankings-historicos-economia .linha-ranking:hover .nome-filme {
          color: #bf4928;
        }

        .rankings-historicos-economia .ranking-vazio {
          padding: 35px 15px;
          color: #78716c;
          text-align: center;
          font-size: 13px;
        }

        .rankings-historicos-economia .rodape-geral {
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid #eadfd4;
          color: #78716c;
          font-size: 11px;
          line-height: 1.7;
        }

        @media (max-width: 950px) {
          .rankings-historicos-economia .grade-rankings {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 520px) {
          .rankings-historicos-economia .ranking-economia {
            padding: 16px;
          }

          .rankings-historicos-economia .filme-destaque {
            gap: 13px;
            padding: 12px;
          }

          .rankings-historicos-economia .poster-vencedor {
            width: 78px;
            height: 117px;
          }

          .rankings-historicos-economia .destaque-conteudo h4 {
            font-size: 15px;
          }

          .rankings-historicos-economia .destaque-valor {
            font-size: 21px;
          }

          .rankings-historicos-economia .ano-filme {
            display: none;
          }
        }
      </style>

      <header class="cabecalho-geral">
        <span class="sobretitulo-geral">
          Recordes históricos
        </span>

        <h2 class="titulo-geral">
          Os grandes sucessos financeiros do cinema
        </h2>

        <p class="descricao-geral">
          Conheça os filmes que lideram os rankings
          de arrecadação e resultado financeiro
          em toda a base do CineTimeline.
        </p>
      </header>

      <div class="grade-rankings">
        ${rankingBilheteria}
        ${rankingLucro}
      </div>

      <footer class="rodape-geral">
        Classificação histórica da base individual,
        independente da década selecionada.
        O lucro é aproximado, calculado como bilheteria
        menos orçamento. Os valores monetários seguem
        o tratamento aplicado à base de dados.
      </footer>
    </section>
  `;
}


export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["estatisticas_completas.csv", {url: new URL("./files/estatisticas_completas.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["slim-2.csv", {url: new URL("./files/slim-2.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dados")).define("dados", ["FileAttachment"], _dados);
  main.variable(observer("generosFilmes")).define("generosFilmes", ["FileAttachment"], _generosFilmes);
  main.variable(observer("dadosGeneros")).define("dadosGeneros", ["FileAttachment"], _dadosGeneros);
  main.variable(observer("codigos")).define("codigos", ["FileAttachment"], _codigos);
  main.variable(observer("listaGeneros")).define("listaGeneros", ["d3"], _listaGeneros);
  main.variable(observer("coresGeneros")).define("coresGeneros", ["d3","listaGeneros"], _coresGeneros);
  main.variable(observer("generosPorFilme")).define("generosPorFilme", ["listaGeneros","d3","generosFilmes"], _generosPorFilme);
  main.variable(observer("camposEconomicos")).define("camposEconomicos", _camposEconomicos);
  main.variable(observer("dadosEconomia")).define("dadosEconomia", ["dados","camposEconomicos","generosPorFilme"], _dadosEconomia);
  main.variable(observer("periodosEconomia")).define("periodosEconomia", ["d3"], _periodosEconomia);
  main.variable(observer("regioesEconomia")).define("regioesEconomia", ["d3"], _regioesEconomia);
  main.variable(observer("estadoEconomia")).define("estadoEconomia", _estadoEconomia);
  main.variable(observer("filtrosEconomia")).define("filtrosEconomia", ["Generators","estadoEconomia"], _filtrosEconomia);
  main.variable(observer("selecionarEconomia")).define("selecionarEconomia", ["estadoEconomia","Event"], _selecionarEconomia);
  main.variable(observer("limparFiltroEconomia")).define("limparFiltroEconomia", ["estadoEconomia","Event"], _limparFiltroEconomia);
  main.variable(observer("dadosPeriodoEconomia")).define("dadosPeriodoEconomia", ["dadosEconomia","periodoEconomia"], _dadosPeriodoEconomia);
  main.variable(observer("intervalosLucro")).define("intervalosLucro", _intervalosLucro);
  main.variable(observer("filtrarEconomia")).define("filtrarEconomia", ["obterContinentes"], _filtrarEconomia);
  main.variable(observer("dadosFiltradosEconomia")).define("dadosFiltradosEconomia", ["filtrarEconomia","dadosPeriodoEconomia","filtrosEconomia"], _dadosFiltradosEconomia);
  main.variable(observer("moeda")).define("moeda", _moeda);
  main.variable(observer("moedaCompacta")).define("moedaCompacta", _moedaCompacta);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("criarGraficoEconomia")).define("criarGraficoEconomia", ["d3"], _criarGraficoEconomia);
  main.variable(observer("viewof periodoEconomia")).define("viewof periodoEconomia", ["Inputs","periodosEconomia"], _periodoEconomia);
  main.variable(observer("periodoEconomia")).define("periodoEconomia", ["Generators", "viewof periodoEconomia"], (G, _) => G.input(_));
  main.variable(observer("mostrarPopupFilmeEconomia")).define("mostrarPopupFilmeEconomia", ["moeda"], _mostrarPopupFilmeEconomia);
  main.variable(observer("viewof opcoesDispersaoEconomia")).define("viewof opcoesDispersaoEconomia", ["html","Event"], _opcoesDispersaoEconomia);
  main.variable(observer("opcoesDispersaoEconomia")).define("opcoesDispersaoEconomia", ["Generators", "viewof opcoesDispersaoEconomia"], (G, _) => G.input(_));
  main.variable(observer("graficoDispersaoEconomia")).define("graficoDispersaoEconomia", ["criarGraficoEconomia","periodoEconomia","opcoesDispersaoEconomia","dadosPeriodoEconomia","dadosEconomia","filtrosEconomia","filtrarEconomia","d3","moedaCompacta","criarTooltip","viewof opcoesDispersaoEconomia","Event","html","moeda"], _graficoDispersaoEconomia);
  main.variable(observer("dadosDistribuicaoLucros")).define("dadosDistribuicaoLucros", ["filtrarEconomia","dadosPeriodoEconomia","filtrosEconomia","intervalosLucro"], _dadosDistribuicaoLucros);
  main.variable(observer("graficoDistribuicaoLucros")).define("graficoDistribuicaoLucros", ["criarGraficoEconomia","periodoEconomia","dadosDistribuicaoLucros","filtrosEconomia","d3","estadoEconomia","Event","criarTooltip"], _graficoDistribuicaoLucros);
  main.variable(observer("dadosInvestimentoGeneros")).define("dadosInvestimentoGeneros", ["dadosGeneros","periodoEconomia","listaGeneros","filtrosEconomia","filtrarEconomia","dadosPeriodoEconomia","camposEconomicos","d3"], _dadosInvestimentoGeneros);
  main.variable(observer("graficoInvestimentoGeneros")).define("graficoInvestimentoGeneros", ["criarGraficoEconomia","periodoEconomia","dadosInvestimentoGeneros","filtrosEconomia","d3","coresGeneros","moedaCompacta","criarTooltip","selecionarEconomia","moeda","limparFiltroEconomia"], _graficoInvestimentoGeneros);
  main.variable(observer("criarRankingEconomia")).define("criarRankingEconomia", ["d3","criarGraficoEconomia","moedaCompacta","criarTooltip","moeda"], _criarRankingEconomia);
  main.variable(observer("graficoMaioresOrcamentos")).define("graficoMaioresOrcamentos", ["criarRankingEconomia","dadosFiltradosEconomia","periodoEconomia"], _graficoMaioresOrcamentos);
  main.variable(observer("continentesPorPais")).define("continentesPorPais", _continentesPorPais);
  main.variable(observer("coresContinentes")).define("coresContinentes", ["d3"], _coresContinentes);
  main.variable(observer("dadosTreemapContinentes")).define("dadosTreemapContinentes", ["regioesEconomia","filtrosEconomia","dadosGeneros","periodoEconomia","camposEconomicos","d3"], _dadosTreemapContinentes);
  main.variable(observer("obterContinentes")).define("obterContinentes", ["continentesPorPais"], _obterContinentes);
  main.variable(observer("graficoContinentes")).define("graficoContinentes", ["criarGraficoEconomia","periodoEconomia","dadosTreemapContinentes","filtrosEconomia","d3","criarTooltip","selecionarEconomia","moeda","limparFiltroEconomia"], _graficoContinentes);
  main.variable(observer("indicadoresEconomia")).define("indicadoresEconomia", ["dadosFiltradosEconomia","d3"], _indicadoresEconomia);
  main.variable(observer("painelIndicadoresEconomia")).define("painelIndicadoresEconomia", ["indicadoresEconomia","moedaCompacta","html","periodoEconomia"], _painelIndicadoresEconomia);
  main.variable(observer("rankingBilheteriaHistorica")).define("rankingBilheteriaHistorica", ["dadosEconomia"], _rankingBilheteriaHistorica);
  main.variable(observer("rankingLucroHistorico")).define("rankingLucroHistorico", ["dadosEconomia"], _rankingLucroHistorico);
  main.variable(observer("criarCardEconomia")).define("criarCardEconomia", ["html","moedaCompacta","moeda"], _criarCardEconomia);
  main.variable(observer("painelRankingsHistoricos")).define("painelRankingsHistoricos", ["moedaCompacta","moeda","html","d3","rankingBilheteriaHistorica","rankingLucroHistorico"], _painelRankingsHistoricos);
  return main;
}
