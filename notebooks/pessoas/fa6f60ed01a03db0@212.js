function _1(md){return(
md`# CineTimeline - Pessoas`
)}

function _dados(FileAttachment){return(
FileAttachment('filmes_completos.csv').csv({typed: true})
)}

function _generosFilmes(FileAttachment){return(
FileAttachment('generos.csv').csv({typed: true})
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

function _normalizarNome(){return(
nome => String(nome ?? '')
  .normalize('NFKC')
  .trim()
  .replace(/\s+/g, ' ')
)}

function _separarNomes(normalizarNome){return(
texto => {
  const nomes = String(texto ?? '')
    .split(/[,;|]/)
    .map(normalizarNome)
    .filter(d =>
      d.length > 0 &&
      !['-', 'false', 'null', 'undefined', 'nan']
        .includes(d.toLowerCase())
    );

  return [...new Set(nomes)];
}
)}

function _generosPorFilme(listaGeneros,d3,generosFilmes)
{
  const normalizar = texto => String(texto ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const validos = new Map(
    listaGeneros.map(d => [normalizar(d), d])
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


function _dadosPessoas(dados,separarNomes,generosPorFilme)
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
      diretoresLista: separarNomes(d.diretores),
      atoresLista: separarNomes(d.elenco_principal),
      generos: generosPorFilme.get(d.id_tmdb) ?? [],
      paises: [...new Set(
        String(d.codigos_paises ?? '')
          .toUpperCase()
          .split(/[^A-Z]+/)
          .filter(d => d.length === 2)
          .map(d => d === 'UK' ? 'GB' : d)
      )]
    }));
}


function _relacoesPessoas(dadosPessoas){return(
dadosPessoas.flatMap(filme => [
  ...filme.diretoresLista.map(nome => ({
    id: `diretor:${nome.toLowerCase()}`,
    nome,
    papel: 'Diretor',
    filme
  })),
  ...filme.atoresLista.map(nome => ({
    id: `ator:${nome.toLowerCase()}`,
    nome,
    papel: 'Ator',
    filme
  }))
])
)}

function _profissionais(d3,relacoesPessoas){return(
d3.rollup(
  relacoesPessoas,
  grupo => {
    const filmes = [...new Map(
      grupo.map(d => [d.filme.id_tmdb, d.filme])
    ).values()].sort((a, b) =>
      a.ano - b.ano ||
      d3.ascending(a.titulo, b.titulo)
    );

    return {
      id: grupo[0].id,
      nome: grupo[0].nome,
      papel: grupo[0].papel,
      filmes,
      quantidade: filmes.length,
      inicio: d3.min(filmes, d => d.ano),
      fim: d3.max(filmes, d => d.ano),
      notaMedia: d3.mean(
        filmes.filter(d => Number.isFinite(d.nota)),
        d => d.nota
      )
    };
  },
  d => d.id
)
)}

function _periodosPessoas(d3){return(
[
  {inicio: 1900, fim: 2026, rotulo: 'Toda a história'},
  ...d3.range(1900, 2030, 10).map(inicio => ({
    inicio,
    fim: Math.min(inicio + 9, 2026),
    rotulo: `${inicio}–${Math.min(inicio + 9, 2026)}`
  }))
]
)}

function _paisesPessoas(codigos,dadosPessoas,d3)
{
  const nomes = new Map(
    codigos.map(d => [
      String(d['alpha-2'] ?? '').toUpperCase(),
      d.name
    ])
  );

  return [...new Set(
    dadosPessoas.flatMap(d => d.paises)
  )].map(codigo => ({
    codigo,
    nome: nomes.get(codigo) ?? codigo
  })).sort((a, b) =>
    d3.ascending(a.nome, b.nome)
  );
}


function _dadosPeriodoPessoas(dadosPessoas,periodoPessoas,filtroGeneros,filtroPais){return(
dadosPessoas.filter(d =>
  d.ano >= periodoPessoas.inicio &&
  d.ano <= periodoPessoas.fim &&
  (
    filtroGeneros === 'Todos' ||
    d.generos.includes(filtroGeneros)
  ) &&
  (
    filtroPais.codigo === 'Todos' ||
    d.paises.includes(filtroPais.codigo)
  )
)
)}

function _filtrosPessoas(html)
{
  const elemento = html`<div style="display:none"></div>`;

  elemento.value = {
    quantidade: null,
    notaMedia: null
  };

  return elemento;
}


function _estadoPessoa()
{
  const elemento = document.createElement('div');
  elemento.value = null;
  return elemento;
}


function _atualizarFiltrosPessoas($0,Event){return(
alteracoes => {
  const elemento = $0;

  elemento.value = {
    ...elemento.value,
    ...alteracoes
  };

  elemento.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _estatisticasPessoasFiltradas(filtrosPessoas,estatisticasPessoas)
{
  const {quantidade, notaMedia} = filtrosPessoas;

  return estatisticasPessoas.filter(d => {
    const validoQuantidade = !quantidade || (
      d.quantidade >= quantidade[0] &&
      d.quantidade <= quantidade[1]
    );

    const validoNota = !notaMedia || (
      Number.isFinite(d.notaMedia) &&
      d.notaMedia >= notaMedia[0] &&
      d.notaMedia <= notaMedia[1]
    );

    return validoQuantidade && validoNota;
  });
}


function _pessoaSelecionada(Generators,estadoPessoa){return(
Generators.input(estadoPessoa)
)}

function _selecionarPessoa(estadoPessoa,Event){return(
id => {
  estadoPessoa.value =
    estadoPessoa.value === id ? null : id;

  estadoPessoa.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _profissionalSelecionado(profissionais,pessoaSelecionada){return(
profissionais.get(pessoaSelecionada) ?? null
)}

function _estatisticasPessoas(dadosPeriodoPessoas,relacoesPessoas,d3)
{
  const ids = new Set(
    dadosPeriodoPessoas.map(d => d.id_tmdb)
  );

  const registros = relacoesPessoas.filter(d =>
    ids.has(d.filme.id_tmdb)
  );

  return [...d3.rollup(
    registros,
    grupo => {
      const filmes = [...new Map(
        grupo.map(d => [d.filme.id_tmdb, d.filme])
      ).values()];

      const avaliados = filmes.filter(d =>
        Number.isFinite(d.nota)
      );

      return {
        id: grupo[0].id,
        nome: grupo[0].nome,
        papel: grupo[0].papel,
        quantidade: filmes.length,
        quantidadeAvaliados: avaliados.length,
        notaMedia: d3.mean(avaliados, d => d.nota) ?? null,
        popularidadeMedia: d3.mean(
          filmes.filter(d => Number.isFinite(d.popularidade)),
          d => d.popularidade
        ) ?? null,
        filmes
      };
    },
    d => d.id
  ).values()];
}


function _coresPessoas(d3){return(
d3.scaleOrdinal()
  .domain(['Diretor', 'Ator', 'Filme'])
  .range(['#bf4928', '#2563eb', '#ee9148'])
)}

function _numero(){return(
valor => Number.isFinite(valor)
  ? new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2
    }).format(valor)
  : 'Indisponível'
)}

function _criarGraficoPessoas(d3){return(
(
  titulo, subtitulo, largura = 928, altura = 550
) => {
  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura)
    .style('max-width', '100%')
    .style('height', 'auto');

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  function text(x, y, valor, tamanho = 12) {
    return svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('font-size', tamanho)
      .attr('text-anchor', 'middle')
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
      'Nenhum dado disponível',
      14
    ).attr('opacity', 0.6);
  }

  function rodape(valor) {
    text(largura / 2, altura - 12, valor, 10)
      .attr('opacity', 0.65);
  }

  return {svg, text, vazio, rodape, largura, altura};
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
          ? '#ffce80' : '#ffffff'
      )
      .text(d => d);

    const caixa = texto.node().getBBox();
    const w = caixa.width + 24;
    const h = linhas.length * 18 + 12;

    fundo.attr('width', w).attr('height', h);

    grupo.attr('transform', `translate(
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

function _criarRankingPessoas(criarGraficoPessoas,periodoPessoas,dadosPeriodoPessoas,d3,redePessoas,estatisticasPessoas,pessoaSelecionada,numero,criarTooltip,selecionarPessoa,estadoPessoa){return(
(papel, campo, titulo) => {
  const largura = 928;
  const altura = 570;

  const g = criarGraficoPessoas(
    titulo,
    periodoPessoas.rotulo,
    largura,
    altura
  );

  const {svg} = g;

  const ehDiretor = papel === 'Diretor';
  const ehScore = /score|pontua/i.test(String(campo));

  const cores = ehDiretor
    ? ['#2455a4', '#3279c2', '#419bc1', '#65b8d0', '#91d4de']
    : ['#754a2f', '#8b5e34', '#a57650', '#bc906c', '#d2b092'];

  const corPrincipal = cores[0];

  const fundoBarra = ehDiretor
    ? '#e8f2fb'
    : '#f3ebe4';

  const fundoHover = ehDiretor
    ? '#f1f7fd'
    : '#faf3ed';

  const fundoSelecionado = ehDiretor
    ? '#eaf3fc'
    : '#f5ece3';

  let pontuacoesFilmes = new Map();

  if (ehScore) {
    const elegiveis = dadosPeriodoPessoas.filter(d => {
      const nota = Number(d.nota);
      const popularidade = Number(d.popularidade);
      const orcamento = Number(d.orcamento_usd);
      const bilheteria = Number(d.bilheteria_usd);

      return (
        d.id_tmdb != null &&
        Number.isFinite(nota) &&
        nota >= 0 &&
        nota <= 10 &&
        Number.isFinite(popularidade) &&
        popularidade >= 0 &&
        Number.isFinite(orcamento) &&
        orcamento > 0 &&
        Number.isFinite(bilheteria) &&
        bilheteria > 0
      );
    });

    const notas = elegiveis
      .map(d => Number(d.nota))
      .sort(d3.ascending);

    const popularidades = elegiveis
      .map(d => Number(d.popularidade))
      .sort(d3.ascending);

    const lucros = elegiveis
      .map(d =>
        Number(d.bilheteria_usd) -
        Number(d.orcamento_usd)
      )
      .sort(d3.ascending);

    function percentil(valores, valor) {
      const n = valores.length;

      if (n <= 1) return 50;

      const inicio = d3.bisectLeft(valores, valor);
      const fim = d3.bisectRight(valores, valor);

      return (
        ((inicio + fim - 1) / 2) /
        (n - 1)
      ) * 100;
    }

    pontuacoesFilmes = new Map(
      elegiveis.map(d => {
        const pNota = percentil(
          notas,
          Number(d.nota)
        );

        const pPopularidade = percentil(
          popularidades,
          Number(d.popularidade)
        );

        const lucro =
          Number(d.bilheteria_usd) -
          Number(d.orcamento_usd);

        const pLucro = percentil(
          lucros,
          lucro
        );

        const score = (
          25 * pNota +
          30 * pPopularidade +
          40 * pLucro
        ) / 95;

        return [String(d.id_tmdb), score];
      })
    );
  }

  function obterIdsFilmes(pessoa) {
    const ids = new Set();

    for (const item of pessoa.filmes ?? []) {
      const id = typeof item === 'object' && item !== null
        ? item.id_tmdb ??
          item.id ??
          item.filme?.id_tmdb
        : item;

      if (id != null) {
        ids.add(String(id));
      }
    }

    if (!ids.size && ehScore) {
      const registros =
        redePessoas.porPessoa.get(pessoa.id) ??
        redePessoas.porPessoa.get(String(pessoa.id)) ??
        [];

      for (const registro of registros) {
        const id = registro.filme?.id_tmdb;

        if (id != null) {
          ids.add(String(id));
        }
      }
    }

    return ids;
  }

  const pessoasOrdenadas = estatisticasPessoas
    .filter(d => d.papel === papel)
    .map(d => {
      if (!ehScore) {
        return {
          ...d,
          valorRanking: Number(d[campo]),
          quantidadePontuada: null
        };
      }

      const ids = obterIdsFilmes(d);

      const valores = [...ids]
        .map(id => pontuacoesFilmes.get(id))
        .filter(Number.isFinite);

      const valor = valores.length
        ? d3.mean(valores)
        : NaN;

      return {
        ...d,
        valorRanking: valor,
        quantidadePontuada: valores.length
      };
    })
    .filter(d => Number.isFinite(d.valorRanking))
    .sort((a, b) =>
      d3.descending(a.valorRanking, b.valorRanking) ||
      d3.descending(a.quantidade, b.quantidade) ||
      d3.descending(a.notaMedia ?? -1, b.notaMedia ?? -1) ||
      d3.ascending(a.nome, b.nome)
    );

  const indiceSelecionado = pessoaSelecionada == null
    ? -1
    : pessoasOrdenadas.findIndex(d =>
        String(d.id) === String(pessoaSelecionada)
      );

  const ranking = pessoasOrdenadas
    .slice(0, 5)
    .map((d, i) => ({
      ...d,
      posicaoReal: i + 1,
      selecionado:
        pessoaSelecionada != null &&
        String(d.id) === String(pessoaSelecionada),
      foraTop5: false
    }));

  if (indiceSelecionado >= 5) {
    ranking.push({
      ...pessoasOrdenadas[indiceSelecionado],
      posicaoReal: indiceSelecionado + 1,
      selecionado: true,
      foraTop5: true
    });
  }

  const maximo = Math.max(
    1,
    d3.max(pessoasOrdenadas, d => d.valorRanking) ?? 1
  );

  const x0 = 395;
  const x1 = 755;

  const escala = d3.scaleLinear()
    .domain([0, maximo])
    .range([0, x1 - x0]);

  const inicioY = 123;
  const intervaloY = 62;
  const alturaBarra = 16;

  function posicaoY(d, i) {
    return inicioY +
      i * intervaloY +
      (d.foraTop5 ? 20 : 0);
  }

  function formatarValor(valor) {
    if (!Number.isFinite(valor)) {
      return '—';
    }

    if (campo === 'quantidade') {
      return numero(valor);
    }

    return valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });
  }

  function formatarNome(nome, limite = 32) {
    const texto = String(nome ?? 'Não informado');

    return texto.length > limite
      ? texto.slice(0, limite - 1).trimEnd() + '…'
      : texto;
  }

  const rotuloMetrica = campo === 'quantidade'
    ? 'FILMES'
    : ehScore
      ? 'SCORE MÉDIO'
      : /nota/i.test(String(campo))
        ? 'NOTA MÉDIA'
        : 'VALOR';

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  svg.append('text')
    .attr('x', 104)
    .attr('y', 87)
    .attr('fill', 'currentColor')
    .attr('fill-opacity', 0.5)
    .attr('font-size', 10)
    .attr('font-weight', 700)
    .attr('letter-spacing', 1.2)
    .text(ehDiretor ? 'DIRETORES' : 'ATORES');

  svg.append('text')
    .attr('x', x0)
    .attr('y', 87)
    .attr('fill', 'currentColor')
    .attr('fill-opacity', 0.5)
    .attr('font-size', 10)
    .attr('font-weight', 700)
    .attr('letter-spacing', 1.2)
    .text(rotuloMetrica);

  svg.append('text')
    .attr('x', largura - 55)
    .attr('y', 87)
    .attr('text-anchor', 'end')
    .attr('fill', 'currentColor')
    .attr('fill-opacity', 0.5)
    .attr('font-size', 10)
    .attr('font-weight', 700)
    .attr('letter-spacing', 1.2)
    .text('VALOR');

  svg.append('line')
    .attr('x1', 39)
    .attr('x2', largura - 39)
    .attr('y1', 99)
    .attr('y2', 99)
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.12);

  const grupos = svg.append('g')
    .selectAll('g.ranking-pessoa')
    .data(ranking, d => String(d.id))
    .join('g')
    .attr('class', 'ranking-pessoa')
    .attr('transform', (d, i) =>
      `translate(0,${posicaoY(d, i)})`
    )
    .style('cursor', 'pointer');

  grupos.append('rect')
    .attr('class', 'fundo-linha')
    .attr('x', 39)
    .attr('y', -17)
    .attr('width', largura - 78)
    .attr('height', 54)
    .attr('rx', 10)
    .attr('fill', d =>
      d.selecionado
        ? fundoSelecionado
        : '#fffdf9'
    )
    .attr('stroke', d =>
      d.selecionado
        ? corPrincipal
        : '#e9dfd5'
    )
    .attr('stroke-width', d =>
      d.selecionado ? 1.5 : 1
    )
    .attr('stroke-opacity', d =>
      d.selecionado ? 0.65 : 0.85
    );

  grupos.filter(d => d.selecionado)
    .append('rect')
    .attr('x', 39)
    .attr('y', -10)
    .attr('width', 4)
    .attr('height', 40)
    .attr('rx', 2)
    .attr('fill', corPrincipal);

  grupos.append('circle')
    .attr('cx', 76)
    .attr('cy', 10)
    .attr('r', 17)
    .attr('fill', d =>
      d.posicaoReal === 1 || d.selecionado
        ? corPrincipal
        : fundoBarra
    );

  grupos.append('text')
    .attr('x', 76)
    .attr('y', 14)
    .attr('text-anchor', 'middle')
    .attr('font-size', d =>
      d.posicaoReal >= 100 ? 9 : 11
    )
    .attr('font-weight', 750)
    .attr('fill', d =>
      d.posicaoReal === 1 || d.selecionado
        ? '#ffffff'
        : corPrincipal
    )
    .text(d => `${d.posicaoReal}º`);

  grupos.append('text')
    .attr('x', 108)
    .attr('y', 8)
    .attr('font-size', 13)
    .attr('font-weight', d =>
      d.selecionado || d.posicaoReal === 1
        ? 750
        : 600
    )
    .attr('fill', d =>
      d.selecionado
        ? corPrincipal
        : 'currentColor'
    )
    .text(d => formatarNome(d.nome));

  grupos.append('text')
    .attr('x', 108)
    .attr('y', 26)
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('fill-opacity', 0.55)
    .text(d => {
      if (ehScore) {
        return `${numero(d.quantidadePontuada)} filmes pontuados`;
      }

      return `${numero(d.quantidade)} filmes na base`;
    });

  grupos.append('rect')
    .attr('x', x0)
    .attr('y', 3)
    .attr('width', x1 - x0)
    .attr('height', alturaBarra)
    .attr('rx', 5)
    .attr('fill', fundoBarra);

  grupos.append('rect')
    .attr('class', 'barra-valor')
    .attr('x', x0)
    .attr('y', 3)
    .attr('width', d => Math.max(
      0,
      escala(d.valorRanking)
    ))
    .attr('height', alturaBarra)
    .attr('rx', 5)
    .attr('fill', (d, i) =>
      d.selecionado
        ? corPrincipal
        : cores[Math.min(i, cores.length - 1)]
    );

  grupos.append('text')
    .attr('x', largura - 55)
    .attr('y', 16)
    .attr('text-anchor', 'end')
    .attr('font-size', 15)
    .attr('font-weight', d =>
      d.selecionado || d.posicaoReal === 1
        ? 750
        : 600
    )
    .attr('fill', d =>
      d.selecionado || d.posicaoReal === 1
        ? corPrincipal
        : 'currentColor'
    )
    .text(d => formatarValor(d.valorRanking));

  if (indiceSelecionado >= 5) {
    const ySeparador = inicioY + 5 * intervaloY - 5;

    svg.append('line')
      .attr('x1', 39)
      .attr('x2', largura - 39)
      .attr('y1', ySeparador)
      .attr('y2', ySeparador)
      .attr('stroke', corPrincipal)
      .attr('stroke-opacity', 0.3)
      .attr('stroke-dasharray', '4,5');

    svg.append('rect')
      .attr('x', 41)
      .attr('y', ySeparador - 8)
      .attr('width', 117)
      .attr('height', 16)
      .attr('rx', 4)
      .attr('fill', fundoSelecionado);

    svg.append('text')
      .attr('x', 49)
      .attr('y', ySeparador + 3)
      .attr('font-size', 9)
      .attr('font-weight', 700)
      .attr('fill', corPrincipal)
      .attr('letter-spacing', 0.5)
      .text('PESSOA SELECIONADA');
  }

  grupos
    .on('pointerenter', function(event, d) {
      d3.select(this)
        .select('.fundo-linha')
        .attr('fill', d.selecionado
          ? fundoSelecionado
          : fundoHover
        )
        .attr('stroke', corPrincipal)
        .attr('stroke-opacity', 0.5);
    })
    .on('pointermove', (event, d) => {
      const informacoes = [
        d.nome,
        d.papel,
        `Posição: ${d.posicaoReal}º de ${numero(pessoasOrdenadas.length)}`,
        `${titulo}: ${formatarValor(d.valorRanking)}`,
        `Filmes: ${numero(d.quantidade)}`,
        `Nota média: ${numero(d.notaMedia)} / 10`
      ];

      if (ehScore) {
        informacoes.push(
          `Filmes pontuados: ${numero(d.quantidadePontuada)}`
        );
      }

      tooltip.mostrar(event, informacoes);
    })
    .on('pointerleave', function(event, d) {
      d3.select(this)
        .select('.fundo-linha')
        .attr('fill', d.selecionado
          ? fundoSelecionado
          : '#fffdf9'
        )
        .attr('stroke', d.selecionado
          ? corPrincipal
          : '#e9dfd5'
        )
        .attr('stroke-opacity', d.selecionado
          ? 0.65
          : 0.85
        );

      tooltip.ocultar();
    })
    .on('click', (event, d) => {
      event.stopPropagation();
      tooltip.ocultar();
      selecionarPessoa(d.id);
    });

  svg.on('click', () => {
    if (estadoPessoa.value != null) {
      selecionarPessoa(estadoPessoa.value);
    }
  });

  if (!ranking.length) {
    g.vazio();
  }

  const selecionadoSemPosicao =
    pessoaSelecionada != null &&
    estatisticasPessoas.some(d =>
      d.papel === papel &&
      String(d.id) === String(pessoaSelecionada)
    ) &&
    indiceSelecionado === -1;

  if (selecionadoSemPosicao) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura - 63)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', corPrincipal)
      .text(
        'A pessoa selecionada não possui valor válido para este ranking'
      );
  }

  g.rodape(
    `Top 5${indiceSelecionado >= 5 ? ' + pessoa selecionada' : ''} · Barras proporcionais ao maior valor do período · Clique para abrir a trajetória`
  );

  return svg.node();
}
)}

function _periodoPessoas(Inputs,periodosPessoas){return(
Inputs.select(
  periodosPessoas,
  {
    label: 'Período',
    format: d => d.rotulo,
    value: periodosPessoas[0]
  }
)
)}

function _filtroPais(Inputs,paisesPessoas){return(
Inputs.select(
  [
    {codigo: 'Todos', nome: 'Todos os países'},
    ...paisesPessoas
  ],
  {
    label: 'País',
    format: d => d.nome
  }
)
)}

function _filtroGeneros(Inputs,listaGeneros){return(
Inputs.select(
  ['Todos', ...listaGeneros],
  {
    label: 'Gênero',
    value: 'Todos'
  }
)
)}

function _rankingScoreDiretores(criarRankingPessoas){return(
criarRankingPessoas(
  'Diretor',
  'scoreCineTimeline',
  'Diretores com maior Score CineTimeline'
)
)}

function _rankingScoreAtores(criarRankingPessoas){return(
criarRankingPessoas(
  'Ator',
  'scoreCineTimeline',
  'Atores com maior Score CineTimeline'
)
)}

function _graficoDiretoresQuantidade(criarRankingPessoas){return(
criarRankingPessoas(
  'Diretor',
  'quantidade',
  'Top 5 — Diretores mais produtivos'
)
)}

function _graficoAtoresQuantidade(criarRankingPessoas){return(
criarRankingPessoas(
  'Ator',
  'quantidade',
  'Top 5 — Atores mais recorrentes'
)
)}

function _graficoDiretoresNota(criarRankingPessoas){return(
criarRankingPessoas(
  'Diretor',
  'notaMedia',
  'Top 5 — Diretores com maior nota média'
)
)}

function _graficoAtoresNota(criarRankingPessoas){return(
criarRankingPessoas(
  'Ator',
  'notaMedia',
  'Top 5 — Atores com maior nota média'
)
)}

function _redePessoas(dadosPeriodoPessoas,relacoesPessoas,d3)
{
  const idsFilmes = new Set(
    dadosPeriodoPessoas.map(d => d.id_tmdb)
  );

  const relacoes = relacoesPessoas.filter(d =>
    idsFilmes.has(d.filme.id_tmdb)
  );

  const porPessoa = d3.group(relacoes, d => d.id);

  const porFilme = d3.group(
    relacoes,
    d => d.filme.id_tmdb
  );

  const filmes = new Map(
    dadosPeriodoPessoas.map(d => [d.id_tmdb, d])
  );

  const iniciais = [...dadosPeriodoPessoas]
    .filter(d => porFilme.has(d.id_tmdb))
    .sort((a, b) =>
      (b.popularidade ?? -1) - (a.popularidade ?? -1) ||
      (b.nota ?? -1) - (a.nota ?? -1)
    )
    .slice(0, 3);

  return {
    porPessoa,
    porFilme,
    filmes,
    iniciais
  };
}


function _grafoPessoas(criarGraficoPessoas,periodoPessoas,redePessoas,estadoPessoa,d3,criarTooltip,numero,selecionarPessoa,estatisticasPessoas,invalidation)
{
  const g = criarGraficoPessoas(
    'Conexões entre pessoas e filmes',
    periodoPessoas.rotulo,
    928,
    720
  );

  const {svg, largura, altura} = g;

  const centroX = largura / 2;
  const centroY = 345;
  const raioExterno = 290;

  const limiteFilmes = 100;
  const filmesPorExpansao = 8;
  const atoresIniciais = 2;
  const atoresPorExpansao = 12;

  const cores = {
    Filme: '#3978c6',
    Diretor: '#754a2f',
    Ator: '#bc906c'
  };

  const nos = new Map();
  const arestas = new Map();
  const filmesAtivos = new Map();
  const filmesVisitados = new Map();

  const todosFilmes = new Map(
    [...redePessoas.filmes.entries()]
      .map(([id, filme]) => [String(id), filme])
  );

  let destaque = null;
  let ordemUso = 0;
  let links;
  let grupos;

  const camadaLinks = svg.append('g');
  const camadaNos = svg.append('g');

  function raio(d) {
    if (d.tipo === 'Filme') return 12;
    if (d.tipo === 'Diretor') return 8;
    return 6.5;
  }

  function hash(valor) {
    let resultado = 0;

    for (const caractere of String(valor)) {
      resultado = (
        resultado * 31 +
        caractere.charCodeAt(0)
      ) >>> 0;
    }

    return resultado;
  }

  function raioIdeal(d) {
    const variacao = hash(d.id) % 45;

    if (d.tipo === 'Filme') {
      return 100 + variacao;
    }

    if (d.tipo === 'Diretor') {
      return 215 + variacao;
    }

    return 230 + variacao;
  }

  function posicionar(no) {
    const angulo =
      ((hash(no.id) % 10000) / 10000) *
      Math.PI * 2;

    const distancia = raioIdeal(no);

    no.x = centroX + Math.cos(angulo) * distancia;
    no.y = centroY + Math.sin(angulo) * distancia;
  }

  function registrosFilme(id) {
    return redePessoas.porFilme.get(id) ??
      redePessoas.porFilme.get(String(id)) ??
      redePessoas.porFilme.get(Number(id)) ??
      [];
  }

  function registrosPessoa(id) {
    return redePessoas.porPessoa.get(id) ??
      redePessoas.porPessoa.get(String(id)) ??
      redePessoas.porPessoa.get(Number(id)) ??
      [];
  }

  function removerFilme(id) {
    const chave = `filme:${id}`;

    nos.delete(chave);
    filmesAtivos.delete(String(id));

    for (const [chaveAresta, aresta] of arestas) {
      if (aresta.targetId === chave) {
        arestas.delete(chaveAresta);
      }
    }
  }

  function adicionarFilme(id) {
    id = String(id);

    const filme = todosFilmes.get(id);

    if (!filme) return null;

    const chave = `filme:${id}`;

    if (!nos.has(chave)) {
      if (filmesAtivos.size >= limiteFilmes) {
        const maisAntigo = [...filmesAtivos.entries()]
          .filter(([filmeId]) =>
            `filme:${filmeId}` !== destaque
          )
          .sort((a, b) => a[1] - b[1])[0];

        if (maisAntigo) {
          removerFilme(maisAntigo[0]);
        }
      }

      const no = {
        id: chave,
        filmeId: id,
        nome: filme.titulo,
        tipo: 'Filme',
        filme
      };

      posicionar(no);
      nos.set(chave, no);
    }

    filmesAtivos.set(id, ++ordemUso);

    return chave;
  }

  function adicionarPessoa(registro) {
    const id = String(registro.id);

    if (!nos.has(id)) {
      const no = {
        id,
        pessoaId: registro.id,
        nome: registro.nome,
        tipo: registro.papel
      };

      posicionar(no);
      nos.set(id, no);
    }

    return id;
  }

  function conectar(pessoa, filme) {
    if (!pessoa || !filme) return;

    const id = `${pessoa}|${filme}`;

    if (!arestas.has(id)) {
      arestas.set(id, {
        id,
        sourceId: pessoa,
        targetId: filme
      });
    }
  }

  function expandirFilme(id, inicial = false) {
    const chave = adicionarFilme(id);

    if (!chave) return;

    const registros = registrosFilme(id);

    const diretores = registros.filter(d =>
      d.papel === 'Diretor'
    );

    const atores = registros.filter(d =>
      d.papel === 'Ator'
    );

    const pessoas = [
      ...diretores,
      ...atores.slice(
        0,
        inicial ? atoresIniciais : atoresPorExpansao
      )
    ];

    for (const pessoa of pessoas) {
      const chavePessoa = adicionarPessoa(pessoa);
      conectar(chavePessoa, chave);
    }
  }

  function expandirPessoa(id) {
    const registros = [...registrosPessoa(id)]
      .sort((a, b) =>
        (Number(b.filme.popularidade) || 0) -
        (Number(a.filme.popularidade) || 0)
      );

    const chavePessoa = String(id);

    if (!filmesVisitados.has(chavePessoa)) {
      filmesVisitados.set(chavePessoa, new Set());
    }

    const visitados = filmesVisitados.get(chavePessoa);

    for (const registro of registros) {
      const filmeId = String(registro.filme.id_tmdb);
      const chave = `filme:${filmeId}`;

      if (nos.has(chave)) {
        conectar(chavePessoa, chave);
        visitados.add(filmeId);
      }
    }

    const novos = registros.filter(d => {
      const filmeId = String(d.filme.id_tmdb);

      return (
        !nos.has(`filme:${filmeId}`) &&
        !visitados.has(filmeId) &&
        todosFilmes.has(filmeId)
      );
    }).slice(0, filmesPorExpansao);

    for (const registro of novos) {
      const filmeId = String(registro.filme.id_tmdb);

      visitados.add(filmeId);

      expandirFilme(filmeId, true);
      conectar(chavePessoa, `filme:${filmeId}`);
    }
  }

  function limparOrfaos() {
    const conectados = new Set();

    for (const aresta of arestas.values()) {
      conectados.add(aresta.sourceId);
      conectados.add(aresta.targetId);
    }

    const pessoaAtual = estadoPessoa.value == null
      ? null
      : String(estadoPessoa.value);

    for (const [id, no] of nos) {
      if (
        no.tipo !== 'Filme' &&
        !conectados.has(id) &&
        id !== pessoaAtual
      ) {
        nos.delete(id);
      }
    }
  }

  const filmesIniciais = new Map();

  for (const filme of redePessoas.iniciais ?? []) {
    const id = String(filme.id_tmdb);

    if (todosFilmes.has(id)) {
      filmesIniciais.set(
        id,
        todosFilmes.get(id)
      );
    }

    if (filmesIniciais.size >= limiteFilmes) {
      break;
    }
  }

  const filmesOrdenados = [...todosFilmes.entries()]
    .sort((a, b) =>
      (Number(b[1].popularidade) || 0) -
      (Number(a[1].popularidade) || 0)
    );

  for (const [id, filme] of filmesOrdenados) {
    if (filmesIniciais.size >= limiteFilmes) {
      break;
    }

    filmesIniciais.set(id, filme);
  }

  for (const id of filmesIniciais.keys()) {
    expandirFilme(id, true);
  }

  const simulacao = d3.forceSimulation([])
    .force(
      'link',
      d3.forceLink([])
        .id(d => d.id)
        .distance(85)
        .strength(0.2)
    )
    .force(
      'charge',
      d3.forceManyBody()
        .strength(d =>
          d.tipo === 'Filme' ? -65 : -48
        )
        .distanceMax(190)
    )
    .force(
      'radial',
      d3.forceRadial(
        raioIdeal,
        centroX,
        centroY
      ).strength(d =>
        d.tipo === 'Filme' ? 0.18 : 0.2
      )
    )
    .force(
      'center',
      d3.forceCenter(centroX, centroY)
    )
    .force(
      'collision',
      d3.forceCollide()
        .radius(d => raio(d) + 5)
        .strength(0.8)
    )
    .velocityDecay(0.48)
    .alphaDecay(0.035)
    .stop();

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  const contador = svg.append('text')
    .attr('x', largura - 35)
    .attr('y', 62)
    .attr('text-anchor', 'end')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7);

  function aplicarDestaque() {
    if (!links || !grupos) return;

    const vizinhos = new Set(
      destaque ? [destaque] : []
    );

    if (destaque) {
      for (const aresta of arestas.values()) {
        if (aresta.sourceId === destaque) {
          vizinhos.add(aresta.targetId);
        }

        if (aresta.targetId === destaque) {
          vizinhos.add(aresta.sourceId);
        }
      }
    }

    links
      .attr('stroke', d =>
        destaque && (
          d.sourceId === destaque ||
          d.targetId === destaque
        )
          ? '#3978c6'
          : '#968b80'
      )
      .attr('stroke-opacity', d =>
        !destaque
          ? 0.16
          : d.sourceId === destaque ||
            d.targetId === destaque
              ? 0.9
              : 0.025
      )
      .attr('stroke-width', d =>
        destaque && (
          d.sourceId === destaque ||
          d.targetId === destaque
        ) ? 2.2 : 1
      );

    grupos
      .attr('opacity', d =>
        !destaque || vizinhos.has(d.id)
          ? 1
          : 0.12
      );

    grupos.select('circle')
      .attr('stroke', d =>
        d.id === destaque
          ? '#262626'
          : '#ffffff'
      )
      .attr('stroke-width', d =>
        d.id === destaque ? 3 : 1.5
      )
      .attr('r', d =>
        d.id === destaque
          ? raio(d) + 3
          : raio(d)
      );

    grupos.select('text')
      .attr('display', d =>
        d.id === destaque ? null : 'none'
      );

    grupos.filter(d =>
      d.id === destaque
    ).raise();
  }

  const arrastar = d3.drag()
    .on('start', (event, d) => {
      if (!event.active) {
        simulacao.alphaTarget(0.18).restart();
      }

      d.fx = d.x;
      d.fy = d.y;
    })
    .on('drag', (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on('end', (event, d) => {
      if (!event.active) {
        simulacao.alphaTarget(0);
      }

      d.fx = null;
      d.fy = null;
    });

  function atualizar() {
    limparOrfaos();

    if (destaque && !nos.has(destaque)) {
      destaque = null;
    }

    const nodes = [...nos.values()];

    const edges = [...arestas.values()]
      .filter(d =>
        nos.has(d.sourceId) &&
        nos.has(d.targetId)
      )
      .map(d => ({
        ...d,
        source: d.sourceId,
        target: d.targetId
      }));

    links = camadaLinks.selectAll('line')
      .data(edges, d => d.id)
      .join('line')
      .attr('stroke', '#968b80');

    grupos = camadaNos.selectAll('g')
      .data(nodes, d => d.id)
      .join(
        enter => {
          const grupo = enter.append('g')
            .style('cursor', 'pointer');

          grupo.append('circle');

          grupo.append('text')
            .attr('font-size', 10)
            .attr('font-weight', '500')
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('pointer-events', 'none')
            .attr('paint-order', 'stroke')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 3)
            .attr('stroke-linejoin', 'round');

          return grupo;
        },
        update => update,
        exit => exit.remove()
      );

    grupos.select('circle')
      .attr('r', raio)
      .attr('fill', d =>
        cores[d.tipo] ?? '#999999'
      );

    grupos.select('text')
      .attr('y', d => raio(d) + 17)
      .text(d => {
        const nome = String(d.nome ?? '');

        return nome.length > 25
          ? nome.slice(0, 23) + '…'
          : nome;
      });

    grupos.call(arrastar);

    grupos
      .on('pointermove', (event, d) => {
        if (d.tipo === 'Filme') {
          tooltip.mostrar(event, [
            d.nome,
            `Ano: ${d.filme.ano}`,
            `Nota: ${numero(d.filme.nota)}`,
            `Popularidade: ${numero(d.filme.popularidade)}`
          ]);
        } else {
          const registros = registrosPessoa(
            d.pessoaId ?? d.id
          );

          tooltip.mostrar(event, [
            d.nome,
            d.tipo,
            `Filmes no período: ${new Set(
              registros.map(v =>
                String(v.filme.id_tmdb)
              )
            ).size}`
          ]);
        }
      })
      .on('pointerleave', tooltip.ocultar)
      .on('click', (event, d) => {
        event.stopPropagation();
        tooltip.ocultar();

        if (d.tipo === 'Filme') {
          destaque = d.id;

          expandirFilme(d.filmeId);
          atualizar();

          return;
        }

        destaque = d.id;

        expandirPessoa(d.pessoaId ?? d.id);
        atualizar();

        const idAtual = estadoPessoa.value;

        if (
          idAtual == null ||
          String(idAtual) !== String(d.id)
        ) {
          selecionarPessoa(d.pessoaId ?? d.id);
        }
      });

    simulacao.nodes(nodes);
    simulacao.force('link').links(edges);

    contador.text(
      `${numero(filmesAtivos.size)} filmes · ${
        numero(nodes.length - filmesAtivos.size)
      } profissionais`
    );

    aplicarDestaque();

    simulacao.on('tick', () => {
      for (const d of nodes) {
        const dx = d.x - centroX;
        const dy = d.y - centroY;
        const distancia = Math.hypot(dx, dy);

        const limite = raioExterno - raio(d) - 4;

        if (distancia > limite && distancia > 0) {
          const fator = limite / distancia;

          d.x = centroX + dx * fator;
          d.y = centroY + dy * fator;
        }
      }

      links
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      grupos.attr('transform', d =>
        `translate(${d.x},${d.y})`
      );
    });

    simulacao.alpha(0.75).restart();
  }

  function sincronizarPessoaSelecionada() {
    const id = estadoPessoa.value == null
      ? null
      : String(estadoPessoa.value);

    if (id === null) {
      destaque = null;
      aplicarDestaque();
      return;
    }

    destaque = id;

    if (!nos.has(id)) {
      const pessoa = estatisticasPessoas.find(d =>
        String(d.id) === id
      );

      if (pessoa) {
        adicionarPessoa(pessoa);
        expandirPessoa(pessoa.id);
        atualizar();
        return;
      }
    }

    const possuiConexoes = [...arestas.values()]
      .some(d => d.sourceId === id);

    if (!possuiConexoes && nos.has(id)) {
      expandirPessoa(id);
      atualizar();
      return;
    }

    aplicarDestaque();
  }

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(255,${altura - 65})`
    );

  const itens = legenda.selectAll('g')
    .data(['Diretor', 'Filme', 'Ator'])
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 155},0)`
    );

  itens.append('circle')
    .attr('r', d =>
      d === 'Filme' ? 8 : 5
    )
    .attr('fill', d => cores[d]);

  itens.append('text')
    .attr('x', 17)
    .attr('y', 4)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(d => d);

  svg.on('click', () => {
    tooltip.ocultar();

    if (estadoPessoa.value != null) {
      selecionarPessoa(estadoPessoa.value);
    } else {
      destaque = null;
      aplicarDestaque();
    }
  });

  g.rodape(
    '100 filmes por vez · Clique para explorar e selecionar profissionais · Arraste os nós'
  );

  if (!nos.size) {
    g.vazio();
  }

  atualizar();

  sincronizarPessoaSelecionada();

  estadoPessoa.addEventListener(
    'input',
    sincronizarPessoaSelecionada
  );

  invalidation.then(() => {
    estadoPessoa.removeEventListener(
      'input',
      sincronizarPessoaSelecionada
    );

    simulacao.stop();
  });

  return svg.node();
}


function _redePessoasFiltrada(filtrosPessoas,redePessoas,estatisticasPessoasFiltradas)
{
  const filtroAtivo =
    filtrosPessoas.quantidade !== null ||
    filtrosPessoas.notaMedia !== null;

  if (!filtroAtivo) {
    return redePessoas;
  }

  const ids = new Set(
    estatisticasPessoasFiltradas.map(d => String(d.id))
  );

  const porPessoa = new Map(
    [...redePessoas.porPessoa.entries()]
      .filter(([id]) => ids.has(String(id)))
  );

  const idsFilmes = new Set();

  for (const registros of porPessoa.values()) {
    for (const registro of registros) {
      if (registro.filme?.id_tmdb != null) {
        idsFilmes.add(String(registro.filme.id_tmdb));
      }
    }
  }

  const filmes = new Map(
    [...redePessoas.filmes.entries()]
      .filter(([id]) => idsFilmes.has(String(id)))
  );

  const porFilme = new Map(
    [...redePessoas.porFilme.entries()]
      .filter(([id]) => idsFilmes.has(String(id)))
      .map(([id, registros]) => [
        id,
        registros.filter(d => ids.has(String(d.id)))
      ])
  );

  const iniciais = (redePessoas.iniciais ?? [])
    .filter(d => idsFilmes.has(String(d.id_tmdb)));

  return {
    ...redePessoas,
    filmes,
    porPessoa,
    porFilme,
    iniciais
  };
}


function _dadosCarreira(profissionalSelecionado,d3)
{
  if (!profissionalSelecionado) return [];

  const filmes = profissionalSelecionado.filmes;

  const grupos = d3.group(filmes, d => d.ano);

  return d3.range(
    profissionalSelecionado.inicio,
    profissionalSelecionado.fim + 1
  ).map(ano => {
    const registros = grupos.get(ano) ?? [];

    return {
      ano,
      quantidade: registros.length,
      notaMedia: d3.mean(
        registros.filter(d => Number.isFinite(d.nota)),
        d => d.nota
      ) ?? null,
      filmes: registros
    };
  });
}


function _graficoCarreira(profissionalSelecionado,criarGraficoPessoas,dadosCarreira,d3,coresPessoas,periodoPessoas,numero,criarTooltip)
{
  const pessoa = profissionalSelecionado;

  const g = criarGraficoPessoas(
    pessoa ? `Trajetória de ${pessoa.nome}` : 'Trajetória profissional',
    pessoa
      ? `${pessoa.papel} · ${pessoa.inicio}–${pessoa.fim}`
      : 'Selecione um ator ou diretor',
    928,
    400
  );

  const {svg, largura, altura} = g;

  if (!pessoa) {
    g.text(
      largura / 2,
      altura / 2,
      'Nenhum profissional selecionado',
      14
    ).attr('opacity', 0.6);

    return svg.node();
  }

  const m = {
    top: 75,
    right: 40,
    bottom: 80,
    left: 65
  };

  const registros = dadosCarreira;

  const x = d3.scaleBand()
    .domain(registros.map(d => d.ano))
    .range([m.left, largura - m.right])
    .padding(0.18);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(1, d3.max(registros, d => d.quantidade) ?? 1)
    ])
    .nice()
    .range([altura - m.bottom, m.top]);

  const cor = coresPessoas(pessoa.papel);

  const periodoCompleto =
    periodoPessoas.inicio === 1900 &&
    periodoPessoas.fim === 2026;

  const barras = svg.append('g')
    .selectAll('rect')
    .data(registros)
    .join('rect')
    .attr('x', d => x(d.ano))
    .attr('y', d => y(d.quantidade))
    .attr('width', x.bandwidth())
    .attr('height', d => Math.max(2, y(0) - y(d.quantidade)))
    .attr('rx', 2)
    .attr('fill', cor)
    .attr('opacity', d =>
      periodoCompleto ||
      (
        d.ano >= periodoPessoas.inicio &&
        d.ano <= periodoPessoas.fim
      ) ? 1 : 0.25
    );

  const passo = Math.max(
    1, Math.ceil(registros.length / 15)
  );

  const ticks = registros
    .filter((d, i) => i % passo === 0)
    .map(d => d.ano);

  svg.append('g')
    .attr('transform', `translate(0,${y(0)})`)
    .call(d3.axisBottom(x).tickValues(ticks));

  svg.append('g')
    .attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y)
      .ticks(5)
      .tickFormat(d => Number.isInteger(d) ? numero(d) : ''));

  g.text(largura / 2, altura - 40, 'Ano de lançamento');

  g.text(18, (m.top + y(0)) / 2, 'Quantidade de filmes')
    .attr('transform',
      `rotate(-90,18,${(m.top + y(0)) / 2})`);

  const tooltip = criarTooltip(svg, largura, altura);

  barras
    .on('pointermove', (event, d) =>
      tooltip.mostrar(event, [
        pessoa.nome,
        `Ano: ${d.ano}`,
        `Filmes: ${d.quantidade}`,
        `Nota média: ${numero(d.notaMedia)}`
      ])
    )
    .on('pointerleave', tooltip.ocultar);

  g.rodape(
    'Filmografia disponível na base · Destaque para o período atual'
  );

  return svg.node();
}


function _criarCardFilmografia(coresPessoas,html,numero){return(
(filme, pessoa) => {
  const cor = coresPessoas(pessoa.papel);

  const url = String(filme.poster_url ?? '').trim();

  function posterVazio() {
    return html`
      <div style="
        width: 100%;
        aspect-ratio: 2 / 3;
        background: #262626;
        color: white;
        display: grid;
        place-items: center;
        border-radius: 6px;
      ">
        Sem pôster
      </div>
    `;
  }

  const valido = /^https?:\/\//i.test(url);

  const poster = valido
    ? html`
      <img
        src="${url}"
        alt="${filme.titulo}"
        loading="lazy"
        style="
          width: 100%;
          aspect-ratio: 2 / 3;
          object-fit: contain;
          background: #262626;
          border-radius: 6px;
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
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    ">
      ${poster}

      <div style="
        height: 3px;
        background: ${cor};
        border-radius: 3px;
      "></div>

      <strong>${filme.titulo}</strong>

      <small>${filme.ano} · ${pessoa.papel}</small>

      <span style="color: ${cor}; font-weight: bold;">
        ${numero(filme.nota)} / 10
      </span>

      <details style="
        font-size: 12px;
        line-height: 1.5;
      ">
        <summary style="cursor: pointer;">
          Ver detalhes
        </summary>

        <p>
          <strong>Popularidade:</strong>
          ${numero(filme.popularidade)}
        </p>

        <p>
          <strong>Gêneros:</strong>
          ${filme.generos.join(', ') || 'Indisponível'}
        </p>

        <p>
          <strong>Direção:</strong>
          ${filme.diretoresLista.join(', ') || 'Indisponível'}
        </p>

        <p>
          <strong>Elenco:</strong>
          ${filme.atoresLista.join(', ') || 'Indisponível'}
        </p>

        <p>
          <strong>Duração:</strong>
          ${Number.isFinite(filme.duracao_min)
            ? `${filme.duracao_min} min`
            : 'Indisponível'}
        </p>

        <p>
          <strong>Sinopse:</strong>
          ${filme.sinopse || 'Indisponível'}
        </p>
      </details>
    </article>
  `;
}
)}

function _galeriaFilmografia(profissionalSelecionado,html,criarCardFilmografia,coresPessoas,numero)
{
  const pessoa = profissionalSelecionado;

  if (!pessoa) {
    return html`
      <section style="
        text-align: center;
        padding: 40px 0;
        opacity: 0.65;
      ">
        <h2>Filmografia</h2>

        <p>
          Selecione um ator ou diretor
          para explorar sua trajetória no cinema.
        </p>
      </section>
    `;
  }

  const cards = pessoa.filmes.map(filme =>
    criarCardFilmografia(filme, pessoa)
  );

  return html`
    <section style="padding: 24px 0;">

      <h2 style="
        color: ${coresPessoas(pessoa.papel)};
        text-align: center;
      ">
        ${pessoa.nome}
      </h2>

      <p style="text-align: center;">
        ${pessoa.papel} · ${pessoa.inicio}–${pessoa.fim}
      </p>

      <div style="
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 40px;
        margin: 30px 0;
      ">

        <div style="text-align: center;">
          <small>Filmes na base</small>
          <h2>${pessoa.quantidade}</h2>
        </div>

        <div style="text-align: center;">
          <small>Nota média</small>
          <h2>${numero(pessoa.notaMedia)}</h2>
        </div>

        <div style="text-align: center;">
          <small>Primeiro filme na base</small>
          <h2>${pessoa.inicio}</h2>
        </div>

        <div style="text-align: center;">
          <small>Último filme na base</small>
          <h2>${pessoa.fim}</h2>
        </div>

      </div>

      <h3>Filmografia em ordem cronológica</h3>

      <div style="
        display: grid;
        grid-template-columns:
          repeat(auto-fill, minmax(min(100%, 165px), 1fr));
        gap: 25px 16px;
        align-items: start;
      ">
        ${cards}
      </div>

      <p style="
        font-size: 11px;
        text-align: center;
        opacity: 0.65;
        margin-top: 30px;
      ">
        Filmografia histórica disponível no CineTimeline.
      </p>

    </section>
  `;
}


function _indicadoresPessoas(estatisticasPessoas,d3,dadosPeriodoPessoas)
{
  const atores = estatisticasPessoas.filter(d =>
    d.papel === 'Ator'
  );

  const diretores = estatisticasPessoas.filter(d =>
    d.papel === 'Diretor'
  );

  const melhor = registros =>
    [...registros].sort((a, b) =>
      b.quantidade - a.quantidade ||
      (b.notaMedia ?? -1) - (a.notaMedia ?? -1) ||
      d3.ascending(a.nome, b.nome)
    )[0];

  return {
    atores: atores.length,
    diretores: diretores.length,
    filmes: dadosPeriodoPessoas.length,
    diretorDestaque: melhor(diretores),
    atorDestaque: melhor(atores)
  };
}


function _painelIndicadoresPessoas(indicadoresPessoas,numero,html,periodoPessoas,selecionarPessoa)
{
  const d = indicadoresPessoas;

  const itens = [
    {
      titulo: 'Atores',
      valor: numero(d.atores),
      detalhe: 'Atores no período',
      tipo: 'numero'
    },
    {
      titulo: 'Diretores',
      valor: numero(d.diretores),
      detalhe: 'Diretores no período',
      tipo: 'numero'
    },
    {
      titulo: 'Filmes',
      valor: numero(d.filmes),
      detalhe: 'Produções no período',
      tipo: 'numero'
    },
    {
      titulo: 'Diretor mais produtivo',
      valor: d.diretorDestaque?.nome ?? '—',
      detalhe: d.diretorDestaque?.id != null
        ? 'Clique para abrir a trajetória'
        : 'Nenhum diretor disponível',
      id: d.diretorDestaque?.id,
      tipo: 'pessoa'
    },
    {
      titulo: 'Ator mais recorrente',
      valor: d.atorDestaque?.nome ?? '—',
      detalhe: d.atorDestaque?.id != null
        ? 'Clique para abrir a trajetória'
        : 'Nenhum ator disponível',
      id: d.atorDestaque?.id,
      tipo: 'pessoa'
    }
  ];

  function conteudoCard(item) {
    return html`
      <span class="rotulo">
        ${item.titulo}
      </span>

      <span class="valor ${
        item.tipo === 'pessoa'
          ? 'valor-pessoa'
          : 'valor-numero'
      }">
        ${item.valor}
      </span>

      <span class="rodape-card">
        <span class="divisor"></span>

        <span class="detalhe ${
          item.id != null ? 'detalhe-interativo' : ''
        }">
          ${item.detalhe}
        </span>
      </span>
    `;
  }

  return html`
    <section class="painel-indicadores-pessoas">
      <style>
        .painel-indicadores-pessoas {
          width: 100%;
          box-sizing: border-box;
          font-family: Arial, sans-serif;
          color: #292524;
        }

        .painel-indicadores-pessoas * {
          box-sizing: border-box;
        }

        .painel-indicadores-pessoas .cabecalho {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 24px;
        }

        .painel-indicadores-pessoas .titulo-painel {
          margin: 0;
          color: #702018;
          font-size: 25px;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .painel-indicadores-pessoas .periodo {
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

        .painel-indicadores-pessoas .grade {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 18px;
        }

        .painel-indicadores-pessoas .card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          grid-column: span 2;
          min-width: 0;
          min-height: 175px;
          padding: 23px 22px 20px;
          border: 1px solid #e9d9cb;
          border-radius: 13px;
          background: #fffdf9;
          color: inherit;
          font: inherit;
          text-align: left;
          overflow: hidden;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .painel-indicadores-pessoas .card:nth-child(n+4) {
          grid-column: span 3;
        }

        .painel-indicadores-pessoas .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: #ee9148;
        }

        .painel-indicadores-pessoas .card-interativo {
          cursor: pointer;
        }

        .painel-indicadores-pessoas .card-interativo:hover {
          transform: translateY(-3px);
          border-color: #dba881;
          box-shadow:
            0 8px 25px rgba(112, 32, 24, 0.09);
        }

        .painel-indicadores-pessoas .card-interativo:focus-visible {
          outline: 2px solid #bf4928;
          outline-offset: 3px;
        }

        .painel-indicadores-pessoas .rotulo {
          display: block;
          margin-bottom: 15px;
          color: #78716c;
          font-size: 12px;
          font-weight: 650;
          letter-spacing: 0.2px;
        }

        .painel-indicadores-pessoas .valor {
          display: block;
          margin: 0;
          color: #702018;
          font-weight: 750;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .painel-indicadores-pessoas .valor-numero {
          font-size: clamp(28px, 3vw, 38px);
          letter-spacing: -1px;
        }

        .painel-indicadores-pessoas .valor-pessoa {
          font-size: clamp(19px, 2vw, 25px);
          letter-spacing: -0.5px;
          line-height: 1.35;
        }

        .painel-indicadores-pessoas .rodape-card {
          display: block;
          margin-top: auto;
          padding-top: 18px;
        }

        .painel-indicadores-pessoas .divisor {
          display: block;
          width: 100%;
          height: 1px;
          margin-bottom: 12px;
          background: #f0e5dc;
        }

        .painel-indicadores-pessoas .detalhe {
          display: block;
          color: #78716c;
          font-size: 12px;
          line-height: 1.5;
        }

        .painel-indicadores-pessoas .detalhe-interativo {
          color: #bf4928;
          font-weight: 650;
        }

        .painel-indicadores-pessoas .card-interativo:hover
        .valor-pessoa {
          color: #bf4928;
        }

        @media (max-width: 700px) {
          .painel-indicadores-pessoas .grade {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .painel-indicadores-pessoas .card,
          .painel-indicadores-pessoas .card:nth-child(n+4) {
            grid-column: span 1;
          }

          .painel-indicadores-pessoas .card {
            min-height: 160px;
            padding: 19px 17px;
          }

          .painel-indicadores-pessoas .titulo-painel {
            font-size: 21px;
          }
        }

        @media (max-width: 420px) {
          .painel-indicadores-pessoas .grade {
            grid-template-columns: 1fr;
          }

          .painel-indicadores-pessoas .card {
            min-height: 145px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .painel-indicadores-pessoas .card {
            transition: none;
          }

          .painel-indicadores-pessoas .card-interativo:hover {
            transform: none;
          }
        }
      </style>

      <div class="cabecalho">
        <h2 class="titulo-painel">
          Pessoas e Produções
        </h2>

        <span class="periodo">
          ${periodoPessoas.rotulo}
        </span>
      </div>

      <div class="grade">
        ${itens.map(item =>
          item.id != null
            ? html`
                <button
                  type="button"
                  class="card card-interativo"
                  onclick=${() => selecionarPessoa(item.id)}
                >
                  ${conteudoCard(item)}
                </button>
              `
            : html`
                <article class="card">
                  ${conteudoCard(item)}
                </article>
              `
        )}
      </div>
    </section>
  `;
}


export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["slim-2.csv", {url: new URL("./files/slim-2.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dados")).define("dados", ["FileAttachment"], _dados);
  main.variable(observer("generosFilmes")).define("generosFilmes", ["FileAttachment"], _generosFilmes);
  main.variable(observer("codigos")).define("codigos", ["FileAttachment"], _codigos);
  main.variable(observer("listaGeneros")).define("listaGeneros", ["d3"], _listaGeneros);
  main.variable(observer("normalizarNome")).define("normalizarNome", _normalizarNome);
  main.variable(observer("separarNomes")).define("separarNomes", ["normalizarNome"], _separarNomes);
  main.variable(observer("generosPorFilme")).define("generosPorFilme", ["listaGeneros","d3","generosFilmes"], _generosPorFilme);
  main.variable(observer("dadosPessoas")).define("dadosPessoas", ["dados","separarNomes","generosPorFilme"], _dadosPessoas);
  main.variable(observer("relacoesPessoas")).define("relacoesPessoas", ["dadosPessoas"], _relacoesPessoas);
  main.variable(observer("profissionais")).define("profissionais", ["d3","relacoesPessoas"], _profissionais);
  main.variable(observer("periodosPessoas")).define("periodosPessoas", ["d3"], _periodosPessoas);
  main.variable(observer("paisesPessoas")).define("paisesPessoas", ["codigos","dadosPessoas","d3"], _paisesPessoas);
  main.variable(observer("dadosPeriodoPessoas")).define("dadosPeriodoPessoas", ["dadosPessoas","periodoPessoas","filtroGeneros","filtroPais"], _dadosPeriodoPessoas);
  main.variable(observer("viewof filtrosPessoas")).define("viewof filtrosPessoas", ["html"], _filtrosPessoas);
  main.variable(observer("filtrosPessoas")).define("filtrosPessoas", ["Generators", "viewof filtrosPessoas"], (G, _) => G.input(_));
  main.variable(observer("estadoPessoa")).define("estadoPessoa", _estadoPessoa);
  main.variable(observer("atualizarFiltrosPessoas")).define("atualizarFiltrosPessoas", ["viewof filtrosPessoas","Event"], _atualizarFiltrosPessoas);
  main.variable(observer("estatisticasPessoasFiltradas")).define("estatisticasPessoasFiltradas", ["filtrosPessoas","estatisticasPessoas"], _estatisticasPessoasFiltradas);
  main.variable(observer("pessoaSelecionada")).define("pessoaSelecionada", ["Generators","estadoPessoa"], _pessoaSelecionada);
  main.variable(observer("selecionarPessoa")).define("selecionarPessoa", ["estadoPessoa","Event"], _selecionarPessoa);
  main.variable(observer("profissionalSelecionado")).define("profissionalSelecionado", ["profissionais","pessoaSelecionada"], _profissionalSelecionado);
  main.variable(observer("estatisticasPessoas")).define("estatisticasPessoas", ["dadosPeriodoPessoas","relacoesPessoas","d3"], _estatisticasPessoas);
  main.variable(observer("coresPessoas")).define("coresPessoas", ["d3"], _coresPessoas);
  main.variable(observer("numero")).define("numero", _numero);
  main.variable(observer("criarGraficoPessoas")).define("criarGraficoPessoas", ["d3"], _criarGraficoPessoas);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("criarRankingPessoas")).define("criarRankingPessoas", ["criarGraficoPessoas","periodoPessoas","dadosPeriodoPessoas","d3","redePessoas","estatisticasPessoas","pessoaSelecionada","numero","criarTooltip","selecionarPessoa","estadoPessoa"], _criarRankingPessoas);
  main.variable(observer("viewof periodoPessoas")).define("viewof periodoPessoas", ["Inputs","periodosPessoas"], _periodoPessoas);
  main.variable(observer("periodoPessoas")).define("periodoPessoas", ["Generators", "viewof periodoPessoas"], (G, _) => G.input(_));
  main.variable(observer("viewof filtroPais")).define("viewof filtroPais", ["Inputs","paisesPessoas"], _filtroPais);
  main.variable(observer("filtroPais")).define("filtroPais", ["Generators", "viewof filtroPais"], (G, _) => G.input(_));
  main.variable(observer("viewof filtroGeneros")).define("viewof filtroGeneros", ["Inputs","listaGeneros"], _filtroGeneros);
  main.variable(observer("filtroGeneros")).define("filtroGeneros", ["Generators", "viewof filtroGeneros"], (G, _) => G.input(_));
  main.variable(observer("rankingScoreDiretores")).define("rankingScoreDiretores", ["criarRankingPessoas"], _rankingScoreDiretores);
  main.variable(observer("rankingScoreAtores")).define("rankingScoreAtores", ["criarRankingPessoas"], _rankingScoreAtores);
  main.variable(observer("graficoDiretoresQuantidade")).define("graficoDiretoresQuantidade", ["criarRankingPessoas"], _graficoDiretoresQuantidade);
  main.variable(observer("graficoAtoresQuantidade")).define("graficoAtoresQuantidade", ["criarRankingPessoas"], _graficoAtoresQuantidade);
  main.variable(observer("graficoDiretoresNota")).define("graficoDiretoresNota", ["criarRankingPessoas"], _graficoDiretoresNota);
  main.variable(observer("graficoAtoresNota")).define("graficoAtoresNota", ["criarRankingPessoas"], _graficoAtoresNota);
  main.variable(observer("redePessoas")).define("redePessoas", ["dadosPeriodoPessoas","relacoesPessoas","d3"], _redePessoas);
  main.variable(observer("grafoPessoas")).define("grafoPessoas", ["criarGraficoPessoas","periodoPessoas","redePessoas","estadoPessoa","d3","criarTooltip","numero","selecionarPessoa","estatisticasPessoas","invalidation"], _grafoPessoas);
  main.variable(observer("redePessoasFiltrada")).define("redePessoasFiltrada", ["filtrosPessoas","redePessoas","estatisticasPessoasFiltradas"], _redePessoasFiltrada);
  main.variable(observer("dadosCarreira")).define("dadosCarreira", ["profissionalSelecionado","d3"], _dadosCarreira);
  main.variable(observer("graficoCarreira")).define("graficoCarreira", ["profissionalSelecionado","criarGraficoPessoas","dadosCarreira","d3","coresPessoas","periodoPessoas","numero","criarTooltip"], _graficoCarreira);
  main.variable(observer("criarCardFilmografia")).define("criarCardFilmografia", ["coresPessoas","html","numero"], _criarCardFilmografia);
  main.variable(observer("galeriaFilmografia")).define("galeriaFilmografia", ["profissionalSelecionado","html","criarCardFilmografia","coresPessoas","numero"], _galeriaFilmografia);
  main.variable(observer("indicadoresPessoas")).define("indicadoresPessoas", ["estatisticasPessoas","d3","dadosPeriodoPessoas"], _indicadoresPessoas);
  main.variable(observer("painelIndicadoresPessoas")).define("painelIndicadoresPessoas", ["indicadoresPessoas","numero","html","periodoPessoas","selecionarPessoa"], _painelIndicadoresPessoas);
  return main;
}
