function _1(md){return(
md`# CineTimeline - Geografia`
)}

function _dadosPaises(FileAttachment){return(
FileAttachment("progresso_pais_ano.csv").csv({typed: true})
)}

function _dados(FileAttachment){return(
FileAttachment('filmes_completos.csv').csv({typed: true})
)}

function _topo(FileAttachment){return(
FileAttachment('countries-110m.json').json()
)}

function _paises(topojson,topo){return(
topojson.feature(topo, topo.objects.countries).features
)}

function _codigos(FileAttachment){return(
FileAttachment('slim-2.csv').csv({typed: true})
)}

function _dadosGeneros(completas){return(
completas
)}

function _corDestaque(){return(
'#262626'
)}

function _completas(FileAttachment){return(
FileAttachment('estatisticas_completas.csv').csv({typed: true})
)}

function _quantidadePorPaisPeriodo(d3,dadosPaises,periodoGeografia){return(
d3.rollup(
  dadosPaises.filter(d =>
    d.ano >= periodoGeografia.inicio &&
    d.ano <= periodoGeografia.fim
  ),
  registros => d3.sum(registros, d => d.quantidade_total),
  d => String(d.codigo_pais).trim().toUpperCase()
)
)}

function _atualizacaoMapaPeriodo($0,quantidadePorPaisPeriodo,periodoGeografia)
{
  const elemento = $0;

  elemento.atualizarPeriodo(
    quantidadePorPaisPeriodo,
    periodoGeografia.rotulo
  );
}


function _periodoGeografia(Inputs,periodosGeografia){return(
Inputs.select(
  periodosGeografia,
  {
    label: 'Período',
    format: d => d.rotulo,
    value: periodosGeografia[0]
  }
)
)}

function _mapa(quantidadePorPais,d3,paisesMapa,corDestaque,DOM,criarTooltip,invalidation)
{
  const largura = 928;
  const altura = 550;
  const alturaLegenda = 110;

  let selecionado = null;
  let quantidades = quantidadePorPais;
  let periodoAtual = 'Toda a história';

  const maximo = d3.max(paisesMapa, d => d.quantidade) ?? 0;
  const limite = Math.max(2, maximo);

  const projecao = d3.geoEqualEarth()
    .fitSize([largura, altura], {type: 'Sphere'});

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
    .attr('viewBox', [0, 0, largura, altura + alturaLegenda])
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
    .data(paisesMapa)
    .join('path')
    .attr('d', caminho)
    .attr('fill', corPais)
    .attr('stroke', '#999999')
    .attr('stroke-width', 0.4)
    .style('cursor', 'pointer')
    .on('click', (event, d) => {
      selecionar(selecionado === d ? null : d);
    });

  function selecionar(pais) {
    tooltip.ocultar();

    selecionado = pais;

    paisesSvg
      .attr('stroke', d =>
        d === selecionado ? corDestaque : '#999999'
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
      paisesSvg.filter(d => d === selecionado).raise();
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

  const gradienteId = DOM.uid('gradiente');

  const gradiente = svg.append('defs')
    .append('linearGradient')
    .attr('id', gradienteId.id);

  gradiente.selectAll('stop')
    .data(d3.range(101))
    .join('stop')
    .attr('offset', d => `${d}%`)
    .attr('stop-color', d =>
      cor(escalaLegenda.invert(d / 100 * larguraLegenda))
    );

  const legenda = svg.append('g')
    .attr('transform', `translate(24, ${altura + 25})`);

  legenda.append('text')
    .attr('y', -10)
    .attr('font-size', 13)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Quantidade de filmes — escala logarítmica');

  legenda.append('rect')
    .attr('width', larguraLegenda)
    .attr('height', 15)
    .attr('fill', `url(#${gradienteId.id})`);

  const marcas = d3.range(
    0,
    Math.floor(Math.log10(limite)) + 1
  ).map(d => Math.pow(10, d));

  legenda.append('g')
    .attr('transform', 'translate(0, 15)')
    .call(
      d3.axisBottom(escalaLegenda)
        .tickValues(marcas)
        .tickFormat(d => d.toLocaleString('pt-BR'))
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
    .text(`Máximo no período: ${maximo.toLocaleString('pt-BR')}`);

  const categorias = [
    {
      cor: '#ffffff',
      texto: 'Zero filmes',
      borda: '#999999'
    },
    {
      cor: 'none',
      texto: 'Selecionado',
      borda: corDestaque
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
        `Filmes: ${quantidade?.toLocaleString('pt-BR') ?? 'Sem dados'}`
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
      paisesMapa,
      quantidadePais
    ) ?? 0;

    textoPeriodo.text(periodoAtual);

    textoMaximo.text(
      `Máximo no período: ${maximoPeriodo.toLocaleString('pt-BR')}`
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


function _codigoIso(codigos){return(
new Map(
  codigos.map(d => [
    String(d['country-code']).padStart(3, '0'),
    d['alpha-2']
  ])
)
)}

function _quantidadePorPais(d3,dadosPaises){return(
d3.rollup(
  dadosPaises,
  registros => d3.sum(registros, d => d.quantidade_total),
  d => d.codigo_pais
)
)}

function _paisesMapa(paises,codigoIso,quantidadePorPais){return(
paises.map(d => {
  const codigo = codigoIso.get(d.id);

  return {
    ...d,
    codigo,
    quantidade: quantidadePorPais.get(codigo) ?? null
  };
})
)}

function _paisSelecionado(mapa){return(
mapa
)}

function _distribuicaoGeneros(paisSelecionado,d3,dadosGenerosPeriodo,dadosGeneros,dadosPaisHistorico,generosPorFilme,usaAmostraGeneros,filtrarFilmes,dadosPais,notasSelecionadas,selecaoEconomica)
{
  if (!paisSelecionado) return [];

  const contagemAgregada = d3.rollup(
    dadosGenerosPeriodo,
    registros => d3.sum(
      registros,
      d => d.quantidade_filmes
    ),
    d => d.genero
  );

  const generosHistoricos = new Set([
    ...dadosGeneros
      .filter(d =>
        d.codigo_pais === paisSelecionado.codigo &&
        d.quantidade_filmes > 0
      )
      .map(d => d.genero),
    ...dadosPaisHistorico.flatMap(filme =>
      (generosPorFilme.get(filme.id_tmdb) ?? [])
        .map(g => g.generos)
    )
  ]);

  if (!usaAmostraGeneros) {
    return [...generosHistoricos]
      .map(genero => ({
        genero,
        quantidade: contagemAgregada.get(genero) ?? 0
      }))
      .sort((a, b) =>
        b.quantidade - a.quantidade ||
        a.genero.localeCompare(b.genero)
      );
  }

  const filmes = filtrarFilmes(dadosPais, {
    notas: notasSelecionadas,
    economia: selecaoEconomica
  });

  const associacoes = filmes.flatMap(filme =>
    (generosPorFilme.get(filme.id_tmdb) ?? []).map(g => ({
      id: filme.id_tmdb,
      genero: g.generos
    }))
  );

  const contagemIndividual = d3.rollup(
    associacoes,
    registros => new Set(registros.map(d => d.id)).size,
    d => d.genero
  );

  return [...generosHistoricos]
    .map(genero => ({
      genero,
      quantidade: contagemIndividual.get(genero) ?? 0
    }))
    .sort((a, b) =>
      b.quantidade - a.quantidade ||
      a.genero.localeCompare(b.genero)
    );
}

function _graficoGeneros(distribuicaoGeneros,estadoFiltros,d3,paisSelecionado,atualizarFiltro,criarTooltip,invalidation)
{
  const largura = 600;
  const margem = {top: 45, right: 80, bottom: 75, left: 130};

  const altura = Math.max(
    200,
    distribuicaoGeneros.length * 26 + margem.top + margem.bottom
  );

  const selecionados = new Set(estadoFiltros.generos.value);

  const total = d3.sum(
    distribuicaoGeneros,
    d => d.quantidade
  );

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.node().value = [...selecionados];

  if (!paisSelecionado) {
    svg.style('display', 'none');
    return svg.node();
  }

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  if (distribuicaoGeneros.length === 0) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .text('Nenhum registro disponível');

    svg.on('click', () => {
      selecionados.clear();
      svg.node().value = [];
      atualizarFiltro(estadoFiltros.generos, []);
      svg.dispatch('input', {bubbles: true});
    });

    return svg.node();
  }

  const x = d3.scaleLinear()
    .domain([
      0,
      Math.max(1, d3.max(distribuicaoGeneros, d => d.quantidade))
    ])
    .range([margem.left, largura - margem.right])
    .nice();

  const y = d3.scaleBand()
    .domain(distribuicaoGeneros.map(d => d.genero))
    .range([margem.top, altura - margem.bottom])
    .padding(0.25);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 22)
    .attr('text-anchor', 'middle')
    .attr('font-size', 16)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Distribuição dos gêneros');

  svg.append('g')
    .attr('transform', `translate(${margem.left}, 0)`)
    .call(d3.axisLeft(y).tickSize(0));

  svg.append('g')
    .attr('transform', `translate(0, ${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickValues(x.ticks(5).filter(Number.isInteger))
        .tickFormat(d => d.toLocaleString('pt-BR'))
    );

  const barras = svg.append('g')
    .selectAll('rect')
    .data(distribuicaoGeneros)
    .join('rect')
    .attr('x', x(0))
    .attr('y', d => y(d.genero))
    .attr('width', d => x(d.quantidade) - x(0))
    .attr('height', y.bandwidth())
    .attr('fill', '#ee9148')
    .attr('rx', 2)
    .style('cursor', 'pointer')
    .on('click', (event, d) => {
      event.stopPropagation();

      if (selecionados.has(d.genero)) {
        selecionados.delete(d.genero);
      } else {
        selecionados.add(d.genero);
      }

      atualizar();
    });

  svg.append('g')
    .selectAll('text')
    .data(distribuicaoGeneros)
    .join('text')
    .attr('x', d => x(d.quantidade) + 6)
    .attr('y', d => y(d.genero) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('font-size', 11)
    .attr('fill', 'currentColor');

  svg.append('text')
    .attr('x', (margem.left + largura - margem.right) / 2)
    .attr('y', altura - 38)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Quantidade de filmes');

  const legenda = svg.append('g')
    .attr('transform', `translate(${margem.left}, ${altura - 20})`);

  legenda.append('rect')
    .attr('width', 12)
    .attr('height', 12)
    .attr('fill', '#ee9148');

  legenda.append('text')
    .attr('x', 18)
    .attr('y', 10)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text('Filmes associados ao gênero');

  const tooltip = criarTooltip(svg, largura, altura);

  barras
    .on('pointermove.tooltip', (event, d) => {
      const percentual = total > 0
        ? d.quantidade / total
        : 0;

      tooltip.mostrar(event, [
        d.genero,
        `Filmes: ${d.quantidade.toLocaleString('pt-BR')}`,
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

  svg.on('click', () => {
    selecionados.clear();
    tooltip.ocultar();
    atualizar();
  });

  function atualizar(notificar = true) {
    barras.interrupt('destaque');

    const elementos = notificar
      ? barras.transition('destaque').duration(250)
      : barras;

    elementos
      .attr('fill-opacity', d =>
        selecionados.size === 0 || selecionados.has(d.genero)
          ? 1
          : 0.25
      )
      .attr('stroke', d =>
        selecionados.has(d.genero) ? '#262626' : 'none'
      );

    const valor = [...selecionados];

    svg.node().value = valor;

    if (notificar) {
      atualizarFiltro(estadoFiltros.generos, valor);
      svg.dispatch('input', {bubbles: true});
    }
  }

  atualizar(false);

  invalidation.then(() => barras.interrupt('destaque'));

  return svg.node();
}


function _usaAmostraGeneros(notasSelecionadas,selecaoEconomica){return(
  notasSelecionadas.length > 0 || selecaoEconomica != null
)}

function _dadosGenerosPeriodo(paisSelecionado,dadosGeneros,periodoGeografia)
{
  if (!paisSelecionado) return [];

  return dadosGeneros.filter(d =>
    d.codigo_pais === paisSelecionado.codigo &&
    d.ano >= periodoGeografia.inicio &&
    d.ano <= periodoGeografia.fim
  );
}


function _quantidadePeriodoPais(paisSelecionado,dadosPaises,periodoGeografia,d3)
{
  if (!paisSelecionado) return null;

  const registros = dadosPaises.filter(d =>
    d.codigo_pais === paisSelecionado.codigo &&
    d.ano >= periodoGeografia.inicio &&
    d.ano <= periodoGeografia.fim
  );

  return registros.length
    ? d3.sum(registros, d => d.quantidade_total)
    : null;
}


function _generosSelecionados(Generators,estadoFiltros){return(
Generators.input(estadoFiltros.generos)
)}

function _dadosPais(dadosPaisHistorico,periodoGeografia){return(
dadosPaisHistorico.filter(d =>
  d.ano >= periodoGeografia.inicio &&
  d.ano <= periodoGeografia.fim
)
)}

function _generosFilmes(FileAttachment){return(
FileAttachment('generos.csv').csv({typed: true})
)}

function _generosPorFilme(d3,generosFilmes){return(
d3.group(
  generosFilmes,
  d => d.id_tmdb
)
)}

function _dadosNotas(filtrarFilmes,dadosPais,generosSelecionados,selecaoEconomica){return(
  filtrarFilmes(dadosPais, {
    generos: generosSelecionados,
    economia: selecaoEconomica
  }).filter(d =>
    Number.isFinite(d.nota) &&
    d.nota > 0 &&
    d.nota <= 10
  )
)}

function _intervalosNotas(d3,dadosNotas){return(
d3.bin()
  .domain([0, 10])
  .thresholds(d3.range(1, 10))(
    dadosNotas.map(d => d.nota)
  )
)}

function _graficoNotas(d3,estadoFiltros,paisSelecionado,dadosNotas,intervalosNotas,periodoGeografia,DOM,criarTooltip,corDestaque,atualizarFiltro)
{
  const largura = 600;
  const altura = 420;

  const margem = {
    top: 95,
    right: 25,
    bottom: 85,
    left: 65
  };

  let restaurando = false;

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  svg.node().value = estadoFiltros.notas.value;

  if (!paisSelecionado) {
    svg.style('display', 'none');
    return svg.node();
  }

  const total = dadosNotas.length;

  const notaMedia = d3.mean(dadosNotas, d => {
    const valor = typeof d === 'number'
      ? d
      : d?.nota;

    if (valor == null || valor === '') {
      return undefined;
    }

    const numero = Number(valor);

    return Number.isFinite(numero) &&
      numero >= 0 &&
      numero <= 10
        ? numero
        : undefined;
  });

  const formatarNota = valor =>
    valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([margem.left, largura - margem.right]);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(intervalosNotas, d => d.length) ?? 0
      )
    ])
    .nice()
    .range([altura - margem.bottom, margem.top]);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 17)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(
      `Distribuição das notas — ${paisSelecionado.properties.name}`
    );

  const textoSelecao = svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 46)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', '#bf4928')
    .text(periodoGeografia.rotulo);

  svg.append('text')
    .attr('x', largura - margem.right)
    .attr('y', 75)
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('font-weight', 'bold')
    .attr('fill', '#bf4928')
    .text(
      `Nota média: ${
        notaMedia == null
          ? '—'
          : formatarNota(notaMedia)
      }`
    );

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(5))
    .join('line')
    .attr('x1', margem.left)
    .attr('x2', largura - margem.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08)
    .attr('pointer-events', 'none');

  function desenharBarras(grupo, cor) {
    return grupo.selectAll('rect')
      .data(intervalosNotas)
      .join('rect')
      .attr('x', d => x(d.x0) + 1)
      .attr('y', d => y(d.length))
      .attr('width', d =>
        Math.max(0, x(d.x1) - x(d.x0) - 2)
      )
      .attr('height', d =>
        y(0) - y(d.length)
      )
      .attr('rx', 2)
      .attr('fill', cor)
      .attr('pointer-events', 'none');
  }

  const barras = desenharBarras(
    svg.append('g'),
    '#ee9148'
  );

  const recorteId = DOM.uid('recorteNotas');

  const recorte = svg.append('defs')
    .append('clipPath')
    .attr('id', recorteId.id)
    .append('rect')
    .attr('x', margem.left)
    .attr('y', margem.top)
    .attr('width', 0)
    .attr(
      'height',
      altura - margem.top - margem.bottom
    );

  desenharBarras(
    svg.append('g')
      .attr('clip-path', `url(#${recorteId.id})`),
    '#bf4928'
  );

  if (Number.isFinite(notaMedia)) {
    svg.append('line')
      .attr('x1', x(notaMedia))
      .attr('x2', x(notaMedia))
      .attr('y1', margem.top)
      .attr('y2', altura - margem.bottom)
      .attr('stroke', '#702018')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5 4')
      .attr('pointer-events', 'none');
  }

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${altura - margem.bottom})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(d3.range(0, 11))
        .tickFormat(d3.format('d'))
    );

  svg.append('g')
    .attr(
      'transform',
      `translate(${margem.left},0)`
    )
    .call(
      d3.axisLeft(y)
        .tickValues(
          y.ticks(5).filter(Number.isInteger)
        )
        .tickFormat(d =>
          d.toLocaleString('pt-BR')
        )
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 48)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Nota TMDB');

  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr(
      'x',
      -(margem.top + altura - margem.bottom) / 2
    )
    .attr('y', 17)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Quantidade de filmes');

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function arredondar(valor) {
    return Math.max(
      0,
      Math.min(
        10,
        Math.round(valor * 2) / 2
      )
    );
  }

  function desenharSelecao(selecao) {
    if (!selecao) {
      barras.attr('opacity', 1);

      recorte.attr('width', 0);

      textoSelecao.text(periodoGeografia.rotulo);

      svg.node().value = [];

      return;
    }

    const [inicio, fim] = selecao;

    const min = arredondar(x.invert(inicio));
    const max = arredondar(x.invert(fim));

    barras.attr('opacity', 0.25);

    recorte
      .attr('x', inicio)
      .attr('width', Math.max(0, fim - inicio));

    textoSelecao.text(
      `${periodoGeografia.rotulo} — Notas entre ${formatarNota(min)} e ${formatarNota(max)}`
    );

    svg.node().value = [{
      min,
      max,
      incluiMaximo: true
    }];
  }

  const brush = d3.brushX()
    .extent([
      [margem.left, margem.top],
      [largura - margem.right, altura - margem.bottom]
    ])
    .on('brush end', atualizar);

  const grupoBrush = svg.append('g')
    .call(brush);

  grupoBrush.select('.overlay')
    .style('cursor', 'crosshair');

  grupoBrush.select('.selection')
    .attr('fill', '#bf4928')
    .attr('fill-opacity', 0.07)
    .attr('stroke', corDestaque)
    .attr('stroke-width', 1.5);

  grupoBrush.selectAll('.handle')
    .attr('fill', '#bf4928')
    .attr('stroke', '#262626');

  grupoBrush
    .on('pointermove.tooltip', event => {
      if (event.buttons || total === 0) {
        tooltip.ocultar();
        return;
      }

      const [mouseX, mouseY] = d3.pointer(
        event,
        svg.node()
      );

      if (
        mouseX < margem.left ||
        mouseX > largura - margem.right ||
        mouseY < margem.top ||
        mouseY > altura - margem.bottom
      ) {
        tooltip.ocultar();
        return;
      }

      const nota = x.invert(mouseX);

      const intervalo = intervalosNotas.find(d =>
        nota >= d.x0 &&
        (
          nota < d.x1 ||
          (d.x1 === 10 && nota <= 10)
        )
      );

      if (!intervalo) {
        tooltip.ocultar();
        return;
      }

      const participacao = total > 0
        ? intervalo.length / total * 100
        : 0;

      const faixa = intervalo.x1 === 10
        ? `${formatarNota(intervalo.x0)} ≤ nota ≤ ${formatarNota(intervalo.x1)}`
        : `${formatarNota(intervalo.x0)} ≤ nota < ${formatarNota(intervalo.x1)}`;

      tooltip.mostrar(event, [
        faixa,
        `Filmes: ${intervalo.length.toLocaleString('pt-BR')}`,
        `Participação: ${participacao.toLocaleString('pt-BR', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        })}%`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar)
    .on('pointerdown.tooltip', tooltip.ocultar);

  brush.on('start.tooltip', tooltip.ocultar);

  function atualizar(event) {
    tooltip.ocultar();

    desenharSelecao(event.selection);

    if (event.type !== 'end' || restaurando) {
      return;
    }

    if (event.selection) {
      const limites = event.selection.map(posicao =>
        arredondar(x.invert(posicao))
      );

      const selecaoAjustada =
        limites[0] === limites[1]
          ? null
          : limites.map(valor => x(valor));

      restaurando = true;

      grupoBrush.call(
        brush.move,
        selecaoAjustada
      );

      restaurando = false;

      desenharSelecao(selecaoAjustada);
    }

    atualizarFiltro(
      estadoFiltros.notas,
      svg.node().value
    );

    svg.dispatch('input', {
      bubbles: true
    });
  }

  svg.on('click', event => {
    if (!grupoBrush.node().contains(event.target)) {
      grupoBrush.call(brush.move, null);
    }
  });

  const selecaoAnterior =
    estadoFiltros.notas.value?.[0];

  if (
    selecaoAnterior &&
    Number.isFinite(selecaoAnterior.min) &&
    Number.isFinite(selecaoAnterior.max) &&
    selecaoAnterior.min < selecaoAnterior.max
  ) {
    restaurando = true;

    const selecao = [
      x(selecaoAnterior.min),
      x(selecaoAnterior.max)
    ];

    grupoBrush.call(brush.move, selecao);

    restaurando = false;

    desenharSelecao(selecao);
  }

  if (total === 0) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', (margem.top + y(0)) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.65)
      .attr('pointer-events', 'none')
      .text('Nenhuma avaliação disponível');
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 16)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text(
      'Arraste para filtrar · Intervalos de 0,5 · Linha tracejada = nota média'
    );

  return svg.node();
}


function _notasSelecionadas(Generators,estadoFiltros){return(
Generators.input(estadoFiltros.notas)
)}

function _dadosEconomicos(dadosPais,generosSelecionados,generosPorFilme,notasSelecionadas){return(
dadosPais.filter(d => {
  if (!Number.isFinite(d.orcamento_usd) || d.orcamento_usd <= 0)
    return false;

  if (!Number.isFinite(d.bilheteria_usd) || d.bilheteria_usd <= 0)
    return false;

  if (generosSelecionados.length > 0) {
    const generos = generosPorFilme.get(d.id_tmdb) ?? [];

    if (!generos.some(g => generosSelecionados.includes(g.generos)))
      return false;
  }

  if (notasSelecionadas.length > 0) {
    if (!Number.isFinite(d.nota)) return false;

    if (!notasSelecionadas.some(n => d.nota >= n.min && d.nota <= n.max))
      return false;
  }

  return true;
})
)}

function _graficoEconomico(d3,paisSelecionado,dadosPaisHistorico,periodoGeografia,dadosEconomicos,criarTooltip,corDestaque,estadoFiltros,atualizarFiltro,abrirPopupFilme)
{
  const largura = 640;
  const altura = 440;

  const margem = {
    top: 60,
    right: 35,
    bottom: 100,
    left: 80
  };

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  if (!paisSelecionado) {
    svg.style('display', 'none');
    return svg.node();
  }

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  const valores = dadosPaisHistorico
    .filter(d =>
      Number.isFinite(d.orcamento_usd) &&
      Number.isFinite(d.bilheteria_usd) &&
      d.orcamento_usd > 0 &&
      d.bilheteria_usd > 0
    )
    .flatMap(d => [
      d.orcamento_usd,
      d.bilheteria_usd
    ]);

  const [minimo, maximo] = valores.length
    ? d3.extent(valores)
    : [1, 1000000000];

  const dominio = minimo === maximo
    ? [minimo / 10, maximo * 10]
    : [minimo, maximo];

  const x = d3.scaleLog()
    .domain(dominio)
    .range([margem.left, largura - margem.right])
    .nice();

  const y = d3.scaleLog()
    .domain(x.domain())
    .range([altura - margem.bottom, margem.top]);

  const formato = new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  const marcas = d3.range(
    Math.ceil(Math.log10(x.domain()[0])),
    Math.floor(Math.log10(x.domain()[1])) + 1
  ).map(d => Math.pow(10, d));

  const cor = d => {
    if (d.bilheteria_usd > d.orcamento_usd) return '#bf4928';
    if (d.bilheteria_usd < d.orcamento_usd) return '#78716c';

    return '#ffce80';
  };

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 24)
    .attr('font-size', 16)
    .attr('font-weight', 'bold')
    .attr('text-anchor', 'middle')
    .attr('fill', 'currentColor')
    .text(`Orçamento × Bilheteria — ${paisSelecionado.properties.name}`);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 44)
    .attr('font-size', 12)
    .attr('text-anchor', 'middle')
    .attr('fill', 'currentColor')
    .text(`${periodoGeografia.rotulo} — ${dadosEconomicos.length.toLocaleString('pt-BR')} filmes`);

  svg.append('g')
    .attr('transform', `translate(0, ${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickValues(marcas)
        .tickFormat(d => formato.format(d))
    );

  svg.append('g')
    .attr('transform', `translate(${margem.left}, 0)`)
    .call(
      d3.axisLeft(y)
        .tickValues(marcas)
        .tickFormat(d => formato.format(d))
    );

  svg.append('line')
    .attr('x1', x(x.domain()[0]))
    .attr('y1', y(y.domain()[0]))
    .attr('x2', x(x.domain()[1]))
    .attr('y2', y(y.domain()[1]))
    .attr('stroke', '#999999')
    .attr('stroke-dasharray', '5,5')
    .attr('stroke-width', 1.5);

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(dadosEconomicos)
    .join('circle')
    .attr('cx', d => x(d.orcamento_usd))
    .attr('cy', d => y(d.bilheteria_usd))
    .attr('r', 4)
    .attr('fill', cor)
    .attr('opacity', 0.8);

  if (dadosEconomicos.length === 0) {
    svg.append('text')
      .attr('x', (margem.left + largura - margem.right) / 2)
      .attr('y', (margem.top + altura - margem.bottom) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.6)
      .text('Nenhum dado financeiro disponível');

    svg.append('text')
      .attr('x', (margem.left + largura - margem.right) / 2)
      .attr('y', (margem.top + altura - margem.bottom) / 2 + 22)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.5)
      .text('Para o período e os filtros atuais');
  }

  svg.append('text')
    .attr('x', (margem.left + largura - margem.right) / 2)
    .attr('y', altura - 55)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Orçamento (USD)');

  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -(margem.top + altura - margem.bottom) / 2)
    .attr('y', 16)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Bilheteria (USD)');

  const categorias = [
    {cor: '#bf4928', texto: 'Lucro'},
    {cor: '#78716c', texto: 'Prejuízo'},
    {cor: '#ffce80', texto: 'Equilíbrio'}
  ];

  const legenda = svg.append('g')
    .attr('transform', `translate(${margem.left}, ${altura - 30})`);

  const itens = legenda.selectAll('g')
    .data(categorias)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 100}, 0)`
    );

  itens.append('circle')
    .attr('r', 5)
    .attr('fill', d => d.cor);

  itens.append('text')
    .attr('x', 10)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(d => d.texto);

  legenda.append('line')
    .attr('x1', 300)
    .attr('x2', 325)
    .attr('stroke', '#999999')
    .attr('stroke-dasharray', '5,5');

  legenda.append('text')
    .attr('x', 332)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text('Bilheteria = orçamento');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 7)
    .attr('font-size', 10)
    .attr('text-anchor', 'middle')
    .attr('fill', 'currentColor')
    .text('Escalas logarítmicas · Valores nominais em USD');

  const tooltip = criarTooltip(svg, largura, altura);

  const delaunay = dadosEconomicos.length > 0
    ? d3.Delaunay.from(
        dadosEconomicos,
        d => x(d.orcamento_usd),
        d => y(d.bilheteria_usd)
      )
    : null;

  function limparDestaque() {
    pontos
      .attr('r', 4)
      .attr('opacity', d =>
        dentro(d, estadoFiltros.economia.value) ? 0.8 : 0.15
      )
      .attr('stroke', 'none');

    tooltip.ocultar();
  }

  svg.on('pointermove.tooltip', event => {
    if (event.buttons || !delaunay) {
      tooltip.ocultar();
      return;
    }

    const [mouseX, mouseY] = d3.pointer(
      event,
      svg.node()
    );

    if (
      mouseX < margem.left ||
      mouseX > largura - margem.right ||
      mouseY < margem.top ||
      mouseY > altura - margem.bottom
    ) {
      limparDestaque();
      return;
    }

    const indice = delaunay.find(mouseX, mouseY);
    const filme = dadosEconomicos[indice];

    if (!filme) {
      limparDestaque();
      return;
    }

    const distancia = Math.hypot(
      mouseX - x(filme.orcamento_usd),
      mouseY - y(filme.bilheteria_usd)
    );

    if (distancia > 10) {
      limparDestaque();
      return;
    }

    pontos
      .attr('r', d => d === filme ? 6 : 4)
      .attr('opacity', d =>
        d === filme
          ? 1
          : dentro(d, estadoFiltros.economia.value)
            ? 0.25
            : 0.15
      )
      .attr('stroke', d => d === filme ? corDestaque : 'none');

    pontos.filter(d => d === filme).raise();

    const lucro = filme.bilheteria_usd - filme.orcamento_usd;

    const resultado = lucro > 0
      ? 'Lucro'
      : lucro < 0
        ? 'Prejuízo'
        : 'Equilíbrio';

    tooltip.mostrar(event, [
      `${filme.titulo} (${filme.ano})`,
      `Orçamento: ${moeda.format(filme.orcamento_usd)}`,
      `Bilheteria: ${moeda.format(filme.bilheteria_usd)}`,
      `${resultado}: ${moeda.format(Math.abs(lucro))}`
    ]);
  });

    svg.on('pointerleave.tooltip', limparDestaque);

    let restaurando = false;
    let inicio = null;
    let anterior = null;

    function dentro(d, filtro) {
      return !filtro || (
        d.orcamento_usd >= filtro.orcamentoMinimo &&
        d.orcamento_usd <= filtro.orcamentoMaximo &&
        d.bilheteria_usd >= filtro.bilheteriaMinima &&
        d.bilheteria_usd <= filtro.bilheteriaMaxima
      );
    }

    function limites(selecao) {
      if (!selecao) return null;

      const [[x0, y0], [x1, y1]] = selecao;

      return {
        orcamentoMinimo: x.invert(x0),
        orcamentoMaximo: x.invert(x1),
        bilheteriaMinima: y.invert(y1),
        bilheteriaMaxima: y.invert(y0)
      };
    }

    function pixels(filtro) {
      return filtro ? [
        [
          x(filtro.orcamentoMinimo),
          y(filtro.bilheteriaMaxima)
        ],
        [
          x(filtro.orcamentoMaximo),
          y(filtro.bilheteriaMinima)
        ]
      ] : null;
    }

    function destacar(filtro) {
      pontos
        .attr('r', 4)
        .attr('stroke', 'none')
        .attr('opacity', d =>
          dentro(d, filtro) ? 0.8 : 0.15
        );
    }

    function posicao(event) {
      const e = event.changedTouches?.[0] ?? event;
      return d3.pointer(e, svg.node());
    }

    const brush = d3.brush()
      .extent([
        [margem.left, margem.top],
        [largura - margem.right, altura - margem.bottom]
      ])
      .on('start', event => {
        if (restaurando) return;

        tooltip.ocultar();

        anterior = estadoFiltros.economia.value;

        inicio = event.sourceEvent
          ? posicao(event.sourceEvent)
          : null;
      })
      .on('brush', event => {
        tooltip.ocultar();
        destacar(limites(event.selection));
      })
      .on('end', event => {
        if (restaurando) return;

        if (inicio && event.sourceEvent && delaunay) {
          const [mx, my] = posicao(event.sourceEvent);

          const deslocamento = Math.hypot(
            mx - inicio[0],
            my - inicio[1]
          );

          if (deslocamento < 4) {
            const filme = dadosEconomicos[
              delaunay.find(mx, my)
            ];

            if (filme) {
              const distancia = Math.hypot(
                mx - x(filme.orcamento_usd),
                my - y(filme.bilheteria_usd)
              );

              if (distancia <= 10) {
                restaurando = true;

                grupoBrush.call(
                  brush.move,
                  pixels(anterior)
                );

                restaurando = false;

                destacar(anterior);
                abrirPopupFilme(filme);

                return;
              }
            }
          }
        }

        const filtro = limites(event.selection);

        destacar(filtro);

        atualizarFiltro(
          estadoFiltros.economia,
          filtro
        );
      });

    const grupoBrush = svg.append('g')
      .call(brush);

    grupoBrush.select('.overlay')
      .style('cursor', 'crosshair');

    grupoBrush.select('.selection')
      .attr('fill', '#bf4928')
      .attr('fill-opacity', 0.07)
      .attr('stroke', corDestaque)
      .attr('stroke-width', 1.5);

    grupoBrush.selectAll('.handle')
      .attr('fill', '#bf4928')
      .attr('stroke', '#262626');

    if (estadoFiltros.economia.value) {
      restaurando = true;

      grupoBrush.call(
        brush.move,
        pixels(estadoFiltros.economia.value)
      );

      restaurando = false;

      destacar(estadoFiltros.economia.value);
    }

    svg.on('dblclick.economia', () => {
      grupoBrush.call(brush.move, null);
    });

    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura - 17)
      .attr('font-size', 10)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .attr('opacity', 0.7)
      .attr('pointer-events', 'none')
      .text(
        'Arraste para filtrar · Clique no filme para abrir · Duplo clique para limpar'
      );

    return svg.node();
  };


function _selecaoEconomica(Generators,estadoFiltros){return(
Generators.input(estadoFiltros.economia)
)}

function _filmesSelecionados(selecaoEconomica,dadosEconomicos)
{
  if (!selecaoEconomica) return [];

  return dadosEconomicos.filter(d =>
    d.orcamento_usd >= selecaoEconomica.orcamentoMinimo &&
    d.orcamento_usd <= selecaoEconomica.orcamentoMaximo &&
    d.bilheteria_usd >= selecaoEconomica.bilheteriaMinima &&
    d.bilheteria_usd <= selecaoEconomica.bilheteriaMaxima
  );
}


function _estadoFiltros(paisSelecionado)
{
  const criarEstado = valor => {
    const elemento = document.createElement('div');
    elemento.value = valor;
    return elemento;
  };

  return {
    pais: paisSelecionado?.codigo ?? null,
    generos: criarEstado([]),
    notas: criarEstado([]),

    economia: criarEstado(null)
  };
}


function _atualizarFiltro(Event){return(
(elemento, valor) => {
  elemento.value = valor;
  elemento.dispatchEvent(new Event('input', {bubbles: true}));
}
)}

function _filtrarFilmes(generosPorFilme){return(
(
  filmes,
  {
    generos = [],
    notas = [],
    economia = null
  } = {}
) => {
  return filmes.filter(d => {
    if (generos.length > 0) {
      const associados = generosPorFilme.get(d.id_tmdb) ?? [];

      if (!associados.some(g => generos.includes(g.generos)))
        return false;
    }

    if (notas.length > 0) {
      if (!Number.isFinite(d.nota))
        return false;

      if (!notas.some(n => d.nota >= n.min && d.nota <= n.max))
        return false;
    }

    if (economia) {
      if (!Number.isFinite(d.orcamento_usd) ||
          !Number.isFinite(d.bilheteria_usd))
        return false;

      if (
        d.orcamento_usd < economia.orcamentoMinimo ||
        d.orcamento_usd > economia.orcamentoMaximo ||
        d.bilheteria_usd < economia.bilheteriaMinima ||
        d.bilheteria_usd > economia.bilheteriaMaxima
      ) return false;
    }

    return true;
  });
}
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

function _dadosFiltrados(filtrarFilmes,dadosPais,generosSelecionados,notasSelecionadas,selecaoEconomica){return(
  filtrarFilmes(dadosPais, {
    generos: generosSelecionados,
    notas: notasSelecionadas,
    economia: selecaoEconomica
  })
)}

function _criarRankingFilmes(d3,paisSelecionado,criarTooltip,corDestaque,abrirPopupFilme){return((filmes, campo, titulo, rotuloEixo) => {
  const largura = 640;
  const altura = 340;

  const margem = {
    top: 60,
    right: 35,
    bottom: 80,
    left: 210
  };

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  if (!paisSelecionado) {
    svg.style('display', 'none');
    return svg.node();
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 16)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(titulo);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 44)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(paisSelecionado.properties.name);

  if (filmes.length === 0) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .text('Nenhum filme disponível');

    return svg.node();
  }

  const dadosRanking = filmes.map((filme, i) => ({
    ...filme,
    posicao: i + 1
  }));

  const x = d3.scaleLinear()
    .domain([
      0,
      campo === 'nota'
        ? 10
        : Math.max(1, d3.max(dadosRanking, d => d[campo]))
    ])
    .range([margem.left, largura - margem.right]);

  if (campo !== 'nota') x.nice();

  const y = d3.scaleBand()
    .domain(dadosRanking.map(d => d.posicao))
    .range([margem.top, altura - margem.bottom])
    .padding(0.35);

  const formato = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const cor = d =>
    d.posicao === 1 ? '#bf4928' : '#ee9148';

  const centroY = d =>
    y(d.posicao) + y.bandwidth() / 2;

  const marcas = campo === 'nota'
    ? d3.range(0, 11, 2)
    : x.ticks(5);

  svg.append('g')
    .attr('transform', `translate(0, ${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickValues(marcas)
        .tickFormat(d => formato.format(d))
    );

  svg.append('g')
    .selectAll('line')
    .data(marcas)
    .join('line')
    .attr('x1', d => x(d))
    .attr('x2', d => x(d))
    .attr('y1', margem.top)
    .attr('y2', altura - margem.bottom)
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08);

  const grupos = svg.append('g')
    .selectAll('g')
    .data(dadosRanking)
    .join('g');

  grupos.append('rect')
    .attr('x', 0)
    .attr('y', d => y(d.posicao))
    .attr('width', largura)
    .attr('height', y.bandwidth())
    .attr('fill', 'transparent');

  grupos.append('line')
    .attr('x1', x(0))
    .attr('x2', d => x(d[campo]))
    .attr('y1', centroY)
    .attr('y2', centroY)
    .attr('stroke', cor)
    .attr('stroke-width', 3);

  const pontos = grupos.append('circle')
    .attr('cx', d => x(d[campo]))
    .attr('cy', centroY)
    .attr('r', d => d.posicao === 1 ? 7 : 5)
    .attr('fill', cor);

  grupos.append('text')
    .attr('x', margem.left - 12)
    .attr('y', centroY)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('font-weight', d =>
      d.posicao === 1 ? 'bold' : 'normal'
    )
    .attr('fill', 'currentColor')
    .text(d => {
      const titulo = String(d.titulo ?? 'Sem título');

      const nome = titulo.length > 24
        ? `${titulo.slice(0, 24)}…`
        : titulo;

      return `${d.posicao}º — ${nome}`;
    });

  svg.append('text')
    .attr('x', (margem.left + largura - margem.right) / 2)
    .attr('y', altura - 40)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(rotuloEixo);

  const legenda = svg.append('g')
    .attr('transform', `translate(${margem.left}, ${altura - 17})`);

  const categorias = [
    {cor: '#bf4928', texto: 'Primeiro colocado'},
    {cor: '#ee9148', texto: 'Demais filmes'}
  ];

  const itens = legenda.selectAll('g')
    .data(categorias)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 155}, 0)`
    );

  itens.append('circle')
    .attr('r', 5)
    .attr('fill', d => d.cor);

  itens.append('text')
    .attr('x', 10)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(d => d.texto);

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .style('cursor', 'pointer')
    .on('click', (event, filme) => {
      event.stopPropagation();
      tooltip.ocultar();
      abrirPopupFilme(filme);
    })
    .on('pointermove.tooltip', (event, filme) => {
      grupos.attr('opacity', d =>
        d === filme ? 1 : 0.25
      );

      pontos
        .attr('r', d =>
          d === filme ? 8 : d.posicao === 1 ? 7 : 5
        )
        .attr('stroke', d =>
          d === filme ? corDestaque : 'none'
        );

      tooltip.mostrar(event, [
        `${filme.posicao}º — ${filme.titulo} (${filme.ano})`,
        `Nota: ${Number.isFinite(filme.nota)
          ? formato.format(filme.nota)
          : 'Indisponível'}`,
        `Popularidade: ${Number.isFinite(filme.popularidade)
          ? formato.format(filme.popularidade)
          : 'Indisponível'}`
      ]);
    })
    .on('pointerleave.tooltip', () => {
      grupos.attr('opacity', 1);

      pontos
        .attr('r', d => d.posicao === 1 ? 7 : 5)
        .attr('stroke', 'none');

      tooltip.ocultar();
    });

  return svg.node();
}
)}

function _pontuacaoFilmes(dadosPais,d3)
{
  const filmes = [...new Map(
    dadosPais.map(d => [d.id_tmdb, d])
  ).values()]
    .filter(d =>
      Number.isFinite(d.nota) &&
      Number.isFinite(d.popularidade) &&
      Number.isFinite(d.orcamento_usd) &&
      Number.isFinite(d.bilheteria_usd) &&
      d.nota > 0 &&
      d.nota <= 10 &&
      d.popularidade >= 0 &&
      d.orcamento_usd > 0 &&
      d.bilheteria_usd > 0
    )
    .map(d => ({
      ...d,
      lucro: d.bilheteria_usd - d.orcamento_usd
    }));

  const notas = filmes.map(d => d.nota)
    .sort(d3.ascending);

  const popularidades = filmes.map(d => d.popularidade)
    .sort(d3.ascending);

  const lucros = filmes.map(d => d.lucro)
    .sort(d3.ascending);

  function percentil(valores, valor) {
    if (valores.length <= 1) return 50;

    const inicio = d3.bisectLeft(valores, valor);
    const fim = d3.bisectRight(valores, valor) - 1;

    const posicao = (inicio + fim) / 2;

    return 100 * posicao / (valores.length - 1);
  }

  return filmes.map(d => {
    const percentilNota = percentil(notas, d.nota);
    const percentilPopularidade = percentil(popularidades, d.popularidade);
    const percentilLucro = percentil(lucros, d.lucro);

    const pontuacao =
      0.2 * percentilNota +
      0.4 * percentilPopularidade +
      0.4 * percentilLucro;

    return {
      ...d,
      percentilNota,
      percentilPopularidade,
      percentilLucro,
      pontuacao
    };
  });
}


function _rankingGeral(dadosFiltrados,pontuacaoFilmes)
{
  const ids = new Set(
    dadosFiltrados.map(d => d.id_tmdb)
  );

  return pontuacaoFilmes
    .filter(d => ids.has(d.id_tmdb))
    .sort((a, b) =>
      b.pontuacao - a.pontuacao ||
      b.nota - a.nota ||
      b.popularidade - a.popularidade ||
      b.lucro - a.lucro
    )
    .slice(0, 5);
}


function _graficoRankingGeral(d3,paisSelecionado,periodoGeografia,rankingGeral,criarTooltip,corDestaque,abrirPopupFilme){
  const largura = 640;
  const altura = 340;

  const margem = {
    top: 60,
    right: 35,
    bottom: 80,
    left: 210
  };

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura);

  if (!paisSelecionado) {
    svg.style('display', 'none');
    return svg.node();
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 16)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text(`Melhores filmes — ${paisSelecionado.properties.name}`);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 44)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(periodoGeografia.rotulo);

  const filmes = rankingGeral.map((d, i) => ({
    ...d,
    posicao: i + 1
  }));

  const x = d3.scaleLinear()
    .domain([0, 100])
    .range([margem.left, largura - margem.right]);

  const y = d3.scaleBand()
    .domain(d3.range(1, 6))
    .range([margem.top, altura - margem.bottom])
    .padding(0.35);

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  const cor = d =>
    d.posicao === 1 ? '#bf4928' : '#ee9148';

  const centroY = d =>
    y(d.posicao) + y.bandwidth() / 2;

  const marcas = d3.range(0, 101, 20);

  svg.append('g')
    .selectAll('line')
    .data(marcas)
    .join('line')
    .attr('x1', d => x(d))
    .attr('x2', d => x(d))
    .attr('y1', margem.top)
    .attr('y2', altura - margem.bottom)
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08);

  svg.append('g')
    .attr('transform', `translate(0, ${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickValues(marcas)
    );

  const grupos = svg.append('g')
    .selectAll('g')
    .data(filmes)
    .join('g');

  grupos.append('rect')
    .attr('x', 0)
    .attr('y', d => y(d.posicao))
    .attr('width', largura)
    .attr('height', y.bandwidth())
    .attr('fill', 'transparent');

  grupos.append('line')
    .attr('x1', x(0))
    .attr('x2', d => x(d.pontuacao))
    .attr('y1', centroY)
    .attr('y2', centroY)
    .attr('stroke', cor)
    .attr('stroke-width', 3);

  const pontos = grupos.append('circle')
    .attr('cx', d => x(d.pontuacao))
    .attr('cy', centroY)
    .attr('r', d => d.posicao === 1 ? 7 : 5)
    .attr('fill', cor);

  grupos.append('text')
    .attr('x', margem.left - 12)
    .attr('y', centroY)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'end')
    .attr('font-size', 12)
    .attr('font-weight', d =>
      d.posicao === 1 ? 'bold' : 'normal'
    )
    .attr('fill', 'currentColor')
    .text(d => {
      const titulo = String(d.titulo ?? 'Sem título');

      const nome = titulo.length > 24
        ? `${titulo.slice(0, 24)}…`
        : titulo;

      return `${d.posicao}º — ${nome}`;
    });

  if (filmes.length === 0) {
    svg.append('text')
      .attr('x', (margem.left + largura - margem.right) / 2)
      .attr('y', (margem.top + altura - margem.bottom) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.6)
      .text('Nenhum filme elegível');

    svg.append('text')
      .attr('x', (margem.left + largura - margem.right) / 2)
      .attr('y', (margem.top + altura - margem.bottom) / 2 + 22)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.5)
      .text('Para o período e os filtros atuais');
  }

  svg.append('text')
    .attr('x', (margem.left + largura - margem.right) / 2)
    .attr('y', altura - 40)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Pontuação geral (0–100)');

  const legenda = svg.append('g')
    .attr('transform', `translate(${margem.left}, ${altura - 17})`);

  const categorias = [
    {cor: '#bf4928', texto: 'Primeiro colocado'},
    {cor: '#ee9148', texto: 'Demais filmes'}
  ];

  const itens = legenda.selectAll('g')
    .data(categorias)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${i * 155}, 0)`
    );

  itens.append('circle')
    .attr('r', 5)
    .attr('fill', d => d.cor);

  itens.append('text')
    .attr('x', 10)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(d => d.texto);

  const tooltip = criarTooltip(svg, largura, altura);

  grupos
    .style('cursor', 'pointer')
    .on('click', (event, filme) => {
      event.stopPropagation();
      tooltip.ocultar();
      abrirPopupFilme(filme);
    })
    .on('pointermove.tooltip', (event, filme) => {
      grupos.attr('opacity', d =>
        d === filme ? 1 : 0.25
      );

      pontos
        .attr('r', d =>
          d === filme ? 8 : d.posicao === 1 ? 7 : 5
        )
        .attr('stroke', d =>
          d === filme ? corDestaque : 'none'
        );

      const resultado = filme.lucro > 0
        ? 'Lucro'
        : filme.lucro < 0
          ? 'Prejuízo'
          : 'Equilíbrio';

      tooltip.mostrar(event, [
        `${filme.posicao}º — ${filme.titulo} (${filme.ano})`,
        `Nota: ${numero.format(filme.nota)}`,
        `Popularidade: ${numero.format(filme.popularidade)}`,
        `${resultado}: ${moeda.format(Math.abs(filme.lucro))}`,
        `Pontuação: ${numero.format(filme.pontuacao)} / 100`
      ]);
    })
    .on('pointerleave.tooltip', () => {
      grupos.attr('opacity', 1);

      pontos
        .attr('r', d => d.posicao === 1 ? 7 : 5)
        .attr('stroke', 'none');

      tooltip.ocultar();
    });

  return svg.node();
}


function _periodosGeografia(d3){return(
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

function _dadosPaisHistorico(paisSelecionado,dados)
{
  if (!paisSelecionado) return [];

  return dados.filter(d => {
    const codigos = String(d.codigos_paises ?? '')
      .toUpperCase()
      .match(/\b[A-Z]{2}\b/g) ?? [];

    return codigos.includes(paisSelecionado.codigo);
  });
}


function _rankingPopularidade(dadosFiltrados){return(
dadosFiltrados
  .filter(d =>
    Number.isFinite(d.popularidade) &&
    d.popularidade >= 0
  )
  .sort((a, b) =>
    b.popularidade - a.popularidade ||
    (b.nota ?? 0) - (a.nota ?? 0)
  )
  .slice(0, 5)
)}

function _rankingNotas(dadosFiltrados){return(
dadosFiltrados
  .filter(d =>
    Number.isFinite(d.nota) &&
    d.nota > 0 &&
    d.nota <= 10
  )
  .sort((a, b) =>
    b.nota - a.nota ||
    (b.popularidade ?? 0) - (a.popularidade ?? 0)
  )
  .slice(0, 5)
)}

function _indicadoresPais(paisSelecionado,dadosFiltrados,dadosGenerosPeriodo,generosSelecionados,notasSelecionadas,quantidadePeriodoPais,d3,selecaoEconomica){
  if (!paisSelecionado) return null;

  const filmes = [...new Map(
    dadosFiltrados.map(d => [d.id_tmdb, d])
  ).values()];

  const registros = dadosGenerosPeriodo.filter(d =>
    generosSelecionados.length === 0 ||
    generosSelecionados.includes(d.genero)
  );

  const usaAgregado =
    notasSelecionadas.length === 0 &&
    selecaoEconomica == null &&
    registros.length > 0;

  const notas = filmes.filter(d =>
    Number.isFinite(d.nota) &&
    d.nota > 0 &&
    d.nota <= 10
  );

  const popularidades = filmes.filter(d =>
    Number.isFinite(d.popularidade) &&
    d.popularidade >= 0
  );

  const orcamentos = filmes.filter(d =>
    Number.isFinite(d.orcamento_usd) &&
    d.orcamento_usd > 0
  );

  const bilheterias = filmes.filter(d =>
    Number.isFinite(d.bilheteria_usd) &&
    d.bilheteria_usd > 0
  );

  const resultados = filmes.filter(d =>
    Number.isFinite(d.orcamento_usd) &&
    Number.isFinite(d.bilheteria_usd) &&
    d.orcamento_usd > 0 &&
    d.bilheteria_usd > 0
  );

  const indicadores = {
    quantidadeTotal: paisSelecionado.quantidade,
    quantidadePeriodo: quantidadePeriodoPais,
    quantidadeSelecionada: filmes.length,
    notaMedia: d3.mean(notas, d => d.nota),
    popularidadeMedia: d3.mean(
      popularidades,
      d => d.popularidade
    ),
    orcamentoMedio: d3.mean(
      orcamentos,
      d => d.orcamento_usd
    ),
    bilheteriaTotal: bilheterias.length > 0
      ? d3.sum(bilheterias, d => d.bilheteria_usd)
      : null,
    lucroMedio: d3.mean(
      resultados,
      d => d.bilheteria_usd - d.orcamento_usd
    ),
    quantidadeNotas: notas.length,
    quantidadePopularidades: popularidades.length,
    quantidadeOrcamentos: orcamentos.length,
    quantidadeBilheterias: bilheterias.length,
    quantidadeLucros: resultados.length,
    fonte: 'Base individual',
    usaAgregado: false,
    multiplosGeneros: false
  };

  if (!usaAgregado) return indicadores;

  const registrosNotas = registros.filter(d =>
    Number.isFinite(d.nota_media) &&
    d.quantidade_com_nota > 0
  );

  const registrosPopularidade = registros.filter(d =>
    Number.isFinite(d.popularidade_total) &&
    d.quantidade_filmes_coletados > 0
  );

  const registrosOrcamento = registros.filter(d =>
    Number.isFinite(d.orcamento_total) &&
    d.quantidade_com_orcamento > 0
  );

  const registrosBilheteria = registros.filter(d =>
    Number.isFinite(d.bilheteria_total) &&
    d.quantidade_com_bilheteria > 0
  );

  const quantidadeNotas = d3.sum(
    registrosNotas,
    d => d.quantidade_com_nota
  );

  const quantidadePopularidades = d3.sum(
    registrosPopularidade,
    d => d.quantidade_filmes_coletados
  );

  const quantidadeOrcamentos = d3.sum(
    registrosOrcamento,
    d => d.quantidade_com_orcamento
  );

  const quantidadeBilheterias = d3.sum(
    registrosBilheteria,
    d => d.quantidade_com_bilheteria
  );

  const somaNotas = d3.sum(
    registrosNotas,
    d => d.nota_media * d.quantidade_com_nota
  );

  const somaPopularidades = d3.sum(
    registrosPopularidade,
    d => d.popularidade_total
  );

  const somaOrcamentos = d3.sum(
    registrosOrcamento,
    d => d.orcamento_total
  );

  const somaBilheterias = d3.sum(
    registrosBilheteria,
    d => d.bilheteria_total
  );

  return {
    ...indicadores,
    notaMedia: quantidadeNotas > 0
      ? somaNotas / quantidadeNotas
      : null,
    popularidadeMedia: quantidadePopularidades > 0
      ? somaPopularidades / quantidadePopularidades
      : null,
    orcamentoMedio: quantidadeOrcamentos > 0
      ? somaOrcamentos / quantidadeOrcamentos
      : null,
    bilheteriaTotal: quantidadeBilheterias > 0
      ? somaBilheterias
      : null,
    quantidadeNotas,
    quantidadePopularidades,
    quantidadeOrcamentos,
    quantidadeBilheterias,
    fonte: 'Base agregada do TMDB',
    usaAgregado: true,
    multiplosGeneros: new Set(
      registros.map(d => d.genero)
    ).size > 1,
    primeiroAno: d3.min(registros, d => d.ano),
    ultimoAno: d3.max(registros, d => d.ano),
    coletaIncompleta: registros.some(d =>
      d.coleta_incompleta === true ||
      d.coleta_incompleta === 'True'
    )
  };
}


function _painelIndicadores(indicadoresPais,paisSelecionado,html,generosSelecionados,distribuicaoGeneros,d3,usaAmostraGeneros,periodoGeografia)
{
  if (!indicadoresPais || !paisSelecionado) {
    return html`<div hidden></div>`;
  }

  const dados = indicadoresPais;

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const formatar = valor =>
    Number.isFinite(valor)
      ? numero.format(valor)
      : 'Indisponível';

  const selecionados = generosSelecionados instanceof Set
    ? [...generosSelecionados]
    : Array.isArray(generosSelecionados)
      ? generosSelecionados
      : [];

  const generos = distribuicaoGeneros.filter(d =>
    d.quantidade > 0 &&
    (
      selecionados.length === 0 ||
      selecionados.includes(d.genero)
    )
  );

  const predominante = d3.greatest(
    generos,
    d => d.quantidade
  );

  const unidade = dados.multiplosGeneros
    ? 'associações filme-gênero'
    : 'filmes';

  const fonteGeneros = usaAmostraGeneros
    ? 'Base individual'
    : 'Base agregada do TMDB';

  const pais = paisSelecionado.properties?.name ??
    'País selecionado';

  const itens = [
    {
      titulo: 'Total histórico',
      valor: formatar(dados.quantidadeTotal),
      descricao: 'Toda a história',
      tooltip: 'Quantidade histórica de filmes do país registrada no TMDB',
      cor: '#702018',
      tipo: 'numero'
    },
    {
      titulo: 'Total no período',
      valor: formatar(dados.quantidadePeriodo),
      descricao: `${periodoGeografia.inicio}–${periodoGeografia.fim}`,
      tooltip: `Quantidade de filmes entre ${periodoGeografia.inicio} e ${periodoGeografia.fim}`,
      cor: '#bf4928',
      tipo: 'numero'
    },
    {
      titulo: 'Filmes da seleção',
      valor: formatar(dados.quantidadeSelecionada),
      descricao: 'Filtros ativos',
      tooltip: 'Filmes da base individual que respeitam os filtros ativos',
      cor: '#ee9148',
      tipo: 'numero'
    },
    {
      titulo: 'Nota média',
      valor: formatar(dados.notaMedia),
      descricao: 'Avaliação TMDB · 0 a 10',
      tooltip: `${dados.fonte} — ${formatar(dados.quantidadeNotas)} ${unidade}`,
      cor: '#a45a35',
      tipo: 'numero'
    },
    {
      titulo: 'Popularidade média',
      valor: formatar(dados.popularidadeMedia),
      descricao: 'Índice de popularidade TMDB',
      tooltip: `${dados.fonte} — ${formatar(dados.quantidadePopularidades)} ${unidade}`,
      cor: '#c2813f',
      tipo: 'numero'
    },
    {
      titulo: 'Gênero predominante',
      valor: predominante?.genero ?? 'Indisponível',
      descricao: predominante
        ? `${formatar(predominante.quantidade)} filmes associados`
        : 'Sem registros disponíveis',
      tooltip: predominante
        ? `${fonteGeneros} — ${formatar(predominante.quantidade)} filmes`
        : 'Nenhum gênero disponível',
      cor: '#bf4928',
      tipo: 'texto'
    }
  ];

  return html`
    <section class="painel-indicadores-geo">
      <style>
        .painel-indicadores-geo {
          width: 100%;
          max-width: 928px;
          margin: 0 auto;
          color: inherit;
          font-family: inherit;
        }

        .painel-indicadores-geo * {
          box-sizing: border-box;
        }

        .painel-indicadores-geo .cabecalho {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .painel-indicadores-geo .titulo {
          margin: 0;
          font-size: 23px;
          font-weight: 700;
          letter-spacing: -0.6px;
          line-height: 1.25;
        }

        .painel-indicadores-geo .subtitulo {
          margin: 7px 0 0;
          font-size: 13px;
          opacity: 0.65;
        }

        .painel-indicadores-geo .periodo {
          padding: 7px 13px;
          border: 1px solid rgba(191,73,40,0.25);
          border-radius: 6px;
          background: rgba(191,73,40,0.06);
          color: #bf4928;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .painel-indicadores-geo .grade {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 13px;
        }

        .painel-indicadores-geo .cartao {
          position: relative;
          min-width: 0;
          min-height: 150px;
          padding: 20px 19px 17px;
          border: 1px solid rgba(150,105,66,0.18);
          border-radius: 10px;
          background: rgba(150,105,66,0.035);
          display: flex;
          flex-direction: column;
          transition:
            transform 180ms ease,
            border-color 180ms ease,
            background 180ms ease;
        }

        .painel-indicadores-geo .cartao:hover {
          transform: translateY(-3px);
          border-color: rgba(191,73,40,0.38);
          background: rgba(150,105,66,0.07);
        }

        .painel-indicadores-geo .cartao:focus-visible {
          outline: 2px solid #bf4928;
          outline-offset: 3px;
        }

        .painel-indicadores-geo .marcador {
          width: 27px;
          height: 4px;
          border-radius: 3px;
          background: var(--cor-indicador);
          margin-bottom: 15px;
        }

        .painel-indicadores-geo .rotulo {
          display: block;
          font-size: 12px;
          font-weight: 600;
          opacity: 0.72;
          letter-spacing: 0.1px;
          margin-bottom: 9px;
        }

        .painel-indicadores-geo .valor {
          display: block;
          margin: 0;
          font-size: clamp(23px, 3.2vw, 31px);
          font-weight: 750;
          letter-spacing: -1px;
          line-height: 1.15;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .painel-indicadores-geo .valor-genero {
          font-size: clamp(19px, 2.5vw, 25px);
          letter-spacing: -0.6px;
        }

        .painel-indicadores-geo .valor-indisponivel {
          font-size: 18px;
          font-weight: 500;
          opacity: 0.6;
        }

        .painel-indicadores-geo .descricao {
          display: block;
          margin-top: auto;
          padding-top: 12px;
          font-size: 11px;
          opacity: 0.6;
          line-height: 1.4;
        }

        .painel-indicadores-geo .rodape {
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px solid rgba(150,105,66,0.18);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .painel-indicadores-geo .fonte,
        .painel-indicadores-geo .observacao {
          margin: 0;
          font-size: 11px;
          line-height: 1.6;
          opacity: 0.65;
        }

        @media (max-width: 700px) {
          .painel-indicadores-geo .grade {
            grid-template-columns: repeat(2, minmax(0,1fr));
          }

          .painel-indicadores-geo .cartao {
            min-height: 140px;
          }
        }

        @media (max-width: 420px) {
          .painel-indicadores-geo .grade {
            grid-template-columns: 1fr;
          }

          .painel-indicadores-geo .cartao {
            min-height: 125px;
          }
        }
      </style>

      <div class="cabecalho">
        <div>
          <h3 class="titulo">
            Indicadores cinematográficos
          </h3>

          <p class="subtitulo">
            ${pais} · Panorama da produção cinematográfica
          </p>
        </div>

        <span class="periodo">
          ${periodoGeografia.rotulo}
        </span>
      </div>

      <div class="grade">
        ${itens.map(item => html`
          <div
            class="cartao"
            style="--cor-indicador:${item.cor}"
            title="${item.tooltip}"
            tabindex="0"
            aria-label="${item.titulo}: ${item.valor}. ${item.tooltip}"
          >
            <div class="marcador"></div>

            <small class="rotulo">
              ${item.titulo}
            </small>

            <strong class="${
              'valor ' +
              (item.tipo === 'texto' ? 'valor-genero ' : '') +
              (item.valor === 'Indisponível' ? 'valor-indisponivel' : '')
            }">
              ${item.valor}
            </strong>

            <span class="descricao">
              ${item.descricao}
            </span>
          </div>
        `)}
      </div>

      <footer class="rodape">
        <p class="fonte">
          Fonte das estatísticas: ${dados.fonte}.
          Fonte dos gêneros: ${fonteGeneros}.
        </p>

        ${dados.multiplosGeneros
          ? html`
            <p class="observacao">
              As médias agregadas consideram associações
              filme-gênero. Um mesmo filme pode contribuir
              para mais de um gênero.
            </p>
          `
          : null}

        ${dados.usaAgregado
          ? html`
            <p class="observacao">
              Os dados agregados ainda estão em coleta.
              Algumas estatísticas podem estar incompletas.
            </p>
          `
          : null}
      </footer>
    </section>
  `;
}


function _rankingProdutores(dadosPaises,periodoGeografia,d3,paisSelecionado,$0,MouseEvent)
{
  const largura = 928;
  const altura = 620;

  const numero = new Intl.NumberFormat('pt-BR');

  const normalizar = texto => String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const registros = dadosPaises.filter(d =>
    Number(d.ano) >= periodoGeografia.inicio &&
    Number(d.ano) <= periodoGeografia.fim &&
    d.codigo_pais &&
    Number.isFinite(Number(d.quantidade_total))
  );

  const ranking = d3.rollups(
    registros,
    valores => ({
      quantidade: d3.sum(
        valores,
        d => Number(d.quantidade_total)
      ),
      pais: valores.find(d => d.pais)?.pais ?? 'Desconhecido'
    }),
    d => String(d.codigo_pais).trim().toUpperCase()
  )
    .map(([codigo, dados]) => ({
      codigo,
      pais: dados.pais,
      quantidade: dados.quantidade
    }))
    .filter(d => d.quantidade > 0)
    .sort((a, b) =>
      d3.descending(a.quantidade, b.quantidade)
    );

  const top10 = ranking.slice(0, 10);

  const codigoSelecionado = String(
    paisSelecionado?.codigo ??
    paisSelecionado?.codigo_pais ??
    paisSelecionado?.properties?.ISO_A2 ??
    paisSelecionado?.properties?.iso_a2 ??
    ''
  ).toUpperCase();

  const nomeSelecionado = normalizar(
    paisSelecionado?.properties?.name ??
    paisSelecionado?.properties?.ADMIN ??
    ''
  );

  function estaSelecionado(d) {
    return (
      codigoSelecionado &&
      codigoSelecionado === d.codigo
    ) || (
      nomeSelecionado &&
      nomeSelecionado === normalizar(d.pais)
    );
  }

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura)
    .style('max-width', '100%')
    .style('height', 'auto')
    .style('display', 'block');

  svg.append('text')
    .attr('x', 35)
    .attr('y', 37)
    .attr('font-size', 21)
    .attr('font-weight', '700')
    .attr('fill', 'currentColor')
    .text('Maiores produtores de filmes');

  svg.append('text')
    .attr('x', 35)
    .attr('y', 60)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(`Top 10 países · ${periodoGeografia.rotulo}`);

  if (!top10.length) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', altura / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .text('Nenhum registro disponível no período');

    return svg.node();
  }

  const inicioX = 268;
  const fimX = 785;
  const inicioY = 103;
  const intervalo = 43;
  const alturaBarra = 23;

  const maximo = d3.max(
    top10,
    d => d.quantidade
  ) ?? 1;

  const escala = d3.scaleLinear()
    .domain([0, maximo])
    .range([0, fimX - inicioX]);

  const cores = [
    '#702018',
    '#bf4928',
    '#ee9148'
  ];

  const corBarra = i =>
    i < 3 ? cores[i] : '#d7a174';

  const grupos = svg.append('g')
    .selectAll('g')
    .data(top10)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(0,${inicioY + i * intervalo})`
    )
    .style('cursor', 'pointer');

  grupos.append('rect')
    .attr('x', 28)
    .attr('y', -9)
    .attr('width', largura - 56)
    .attr('height', 39)
    .attr('rx', 5)
    .attr('fill', d =>
      estaSelecionado(d)
        ? '#bf4928'
        : 'transparent'
    )
    .attr('fill-opacity', d =>
      estaSelecionado(d) ? 0.1 : 0
    );

  grupos.append('text')
    .attr('x', 43)
    .attr('y', 14)
    .attr('font-size', 15)
    .attr('font-weight', '700')
    .attr('fill', (d, i) =>
      estaSelecionado(d)
        ? '#bf4928'
        : i < 3
          ? cores[i]
          : 'currentColor'
    )
    .text((d, i) => `${i + 1}º`);

  grupos.append('text')
    .attr('x', 85)
    .attr('y', 14)
    .attr('font-size', 12)
    .attr('font-weight', d =>
      estaSelecionado(d) ? '700' : '500'
    )
    .attr('fill', 'currentColor')
    .text(d => {
      const nome = String(d.pais);

      return nome.length > 26
        ? nome.slice(0, 24) + '…'
        : nome;
    });

  grupos.append('rect')
    .attr('x', inicioX)
    .attr('y', -3)
    .attr('width', fimX - inicioX)
    .attr('height', alturaBarra)
    .attr('rx', 4)
    .attr('fill', '#e8e0d8')
    .attr('fill-opacity', 0.4);

  const barras = grupos.append('rect')
    .attr('x', inicioX)
    .attr('y', -3)
    .attr('width', d => escala(d.quantidade))
    .attr('height', alturaBarra)
    .attr('rx', 4)
    .attr('fill', (d, i) =>
      estaSelecionado(d)
        ? '#702018'
        : corBarra(i)
    );

  grupos.append('text')
    .attr('x', largura - 38)
    .attr('y', 14)
    .attr('text-anchor', 'end')
    .attr('font-size', 13)
    .attr('font-weight', '700')
    .attr('fill', 'currentColor')
    .text(d => numero.format(d.quantidade));

  grupos.append('title')
    .text((d, i) =>
      `${i + 1}º — ${d.pais}\n` +
      `${numero.format(d.quantidade)} filmes\n` +
      `Período: ${periodoGeografia.rotulo}`
    );

  grupos
    .on('pointerenter', function(event, d) {
      d3.select(this)
        .select('rect')
        .attr('fill', '#bf4928')
        .attr('fill-opacity', 0.08);
    })
    .on('pointerleave', function(event, d) {
      d3.select(this)
        .select('rect')
        .attr('fill', estaSelecionado(d)
          ? '#bf4928'
          : 'transparent'
        )
        .attr('fill-opacity',
          estaSelecionado(d) ? 0.1 : 0
        );
    })
    .on('click', (event, d) => {
      event.stopPropagation();

      const elementoMapa = $0;

      const caminhos = Array.from(
        elementoMapa.querySelectorAll('path')
      );

      const caminho = caminhos.find(elemento => {
        const pais = d3.select(elemento).datum();

        if (!pais || typeof pais !== 'object') {
          return false;
        }

        const codigo = String(
          pais.codigo ??
          pais.codigo_pais ??
          pais.properties?.ISO_A2 ??
          pais.properties?.iso_a2 ??
          ''
        ).toUpperCase();

        const nome = normalizar(
          pais.properties?.name ??
          pais.properties?.ADMIN ??
          ''
        );

        return codigo === d.codigo ||
          (nome && nome === normalizar(d.pais));
      });

      if (caminho) {
        caminho.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true
          })
        );
      }
    });

  const totalPeriodo = d3.sum(
    ranking,
    d => d.quantidade
  );

  const totalTop10 = d3.sum(
    top10,
    d => d.quantidade
  );

  const participacao = totalPeriodo > 0
    ? 100 * totalTop10 / totalPeriodo
    : 0;

  svg.append('line')
    .attr('x1', 35)
    .attr('x2', largura - 35)
    .attr('y1', 551)
    .attr('y2', 551)
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.15);

  svg.append('text')
    .attr('x', 35)
    .attr('y', 576)
    .attr('font-size', 12)
    .attr('font-weight', '600')
    .attr('fill', '#bf4928')
    .text(
      `Top 10: ${participacao.toFixed(1).replace('.', ',')}% das associações por país`
    );

  svg.append('text')
    .attr('x', 35)
    .attr('y', 598)
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      'Fonte: TMDB · Coproduções são contabilizadas em cada país participante'
    );

  return svg.node();
}

function _abrirPopupFilme(html,generosPorFilme,dados){return(
  filme => {
    filme = dados.find(
      d => d.id_tmdb === filme.id_tmdb
    ) ?? filme;

    document.getElementById(
      'popup-filme-geografia'
    )?.remove();

    const generos = (
      generosPorFilme.get(filme.id_tmdb) ?? []
    ).map(d => d.generos).join(', ');

    const numero = new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2
    });

    const formatar = v =>
      Number.isFinite(v) ? numero.format(v) : '—';

    const informacoes = [
      ['Ano', filme.ano ?? '—'],
      ['Nota TMDB', formatar(filme.nota)],
      ['Popularidade', formatar(filme.popularidade)],
      ['Gêneros', generos || '—'],
      ['Duração', filme.duracao_min
        ? `${filme.duracao_min} min`
        : '—'],
      ['Idioma original', filme.idioma_original ?? '—']
    ];

    const posterUrl = filme.poster_url || (
      filme.poster_path
        ? `https://image.tmdb.org/t/p/w500${filme.poster_path}`
        : null
    );

    const poster = posterUrl
      ? html`
        <img src="${posterUrl}" style="
          width:180px;
          border-radius:8px;
          object-fit:cover;
          align-self:start;
        ">
      `
      : html`
        <div style="
          width:180px;
          min-height:250px;
          background:#eee;
          border-radius:8px;
          display:grid;
          place-items:center;
          color:#777;
        ">
          Sem pôster
        </div>
      `;

    const popup = html`
      <div id="popup-filme-geografia" style="
        position:fixed;
        inset:0;
        background:rgba(0,0,0,.7);
        display:flex;
        align-items:center;
        justify-content:center;
        z-index:99999;
        padding:20px;
      ">
        <div style="
          width:650px;
          max-width:95vw;
          max-height:90vh;
          overflow:auto;
          background:#fff;
          color:#262626;
          border-radius:14px;
          padding:24px;
          box-sizing:border-box;
          box-shadow:0 15px 50px rgba(0,0,0,.3);
        ">
          <div style="
            display:flex;
            align-items:center;
            justify-content:space-between;
            gap:15px;
            margin-bottom:20px;
          ">
            <h2 style="
              margin:0;
              font-size:22px;
            ">
              ${filme.titulo ?? 'Sem título'}
            </h2>

            <button
              class="fechar-popup"
              aria-label="Fechar"
              style="
                border:none;
                background:#eee;
                color:#262626;
                border-radius:50%;
                width:32px;
                height:32px;
                flex-shrink:0;
                font-size:20px;
                cursor:pointer;
              "
            >×</button>
          </div>

          <div style="
            display:grid;
            grid-template-columns:180px 1fr;
            gap:22px;
          ">
            ${poster}

            <div style="
              display:grid;
              grid-template-columns:repeat(2,minmax(0,1fr));
              gap:12px;
              align-content:start;
            ">
              ${informacoes.map(([rotulo, valor]) => html`
                <div style="
                  padding:12px;
                  background:#f5f5f5;
                  border-radius:8px;
                  overflow-wrap:anywhere;
                ">
                  <div style="
                    font-size:11px;
                    color:#777;
                    margin-bottom:6px;
                  ">
                    ${rotulo}
                  </div>

                  <div style="
                    font-size:15px;
                    font-weight:600;
                  ">
                    ${valor}
                  </div>
                </div>
              `)}
            </div>
          </div>

          <div style="
            margin-top:20px;
            font-size:11px;
            color:#888;
            text-align:right;
          ">
            CineTimeline · Dados TMDB
          </div>
        </div>
      </div>
    `;

    popup.querySelector('.fechar-popup').onclick = () => {
      popup.remove();
    };

    popup.addEventListener('click', event => {
      if (event.target === popup) {
        popup.remove();
      }
    });

    document.body.appendChild(popup);
  }
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["progresso_pais_ano.csv", {url: new URL("./files/progresso_pais_ano.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["countries-110m.json", {url: new URL("./files/countries-110m.json", import.meta.url), mimeType: "application/json", toString}],
    ["slim-2.csv", {url: new URL("./files/slim-2.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["estatisticas_completas.csv", {url: new URL("./files/estatisticas_completas.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dadosPaises")).define("dadosPaises", ["FileAttachment"], _dadosPaises);
  main.variable(observer("dados")).define("dados", ["FileAttachment"], _dados);
  main.variable(observer("topo")).define("topo", ["FileAttachment"], _topo);
  main.variable(observer("paises")).define("paises", ["topojson","topo"], _paises);
  main.variable(observer("codigos")).define("codigos", ["FileAttachment"], _codigos);
  main.variable(observer("dadosGeneros")).define("dadosGeneros", ["completas"], _dadosGeneros);
  main.variable(observer("corDestaque")).define("corDestaque", _corDestaque);
  main.variable(observer("completas")).define("completas", ["FileAttachment"], _completas);
  main.variable(observer("quantidadePorPaisPeriodo")).define("quantidadePorPaisPeriodo", ["d3","dadosPaises","periodoGeografia"], _quantidadePorPaisPeriodo);
  main.variable(observer("atualizacaoMapaPeriodo")).define("atualizacaoMapaPeriodo", ["viewof mapa","quantidadePorPaisPeriodo","periodoGeografia"], _atualizacaoMapaPeriodo);
  main.variable(observer("viewof periodoGeografia")).define("viewof periodoGeografia", ["Inputs","periodosGeografia"], _periodoGeografia);
  main.variable(observer("periodoGeografia")).define("periodoGeografia", ["Generators", "viewof periodoGeografia"], (G, _) => G.input(_));
  main.variable(observer("viewof mapa")).define("viewof mapa", ["quantidadePorPais","d3","paisesMapa","corDestaque","DOM","criarTooltip","invalidation"], _mapa);
  main.variable(observer("mapa")).define("mapa", ["Generators", "viewof mapa"], (G, _) => G.input(_));
  main.variable(observer("codigoIso")).define("codigoIso", ["codigos"], _codigoIso);
  main.variable(observer("quantidadePorPais")).define("quantidadePorPais", ["d3","dadosPaises"], _quantidadePorPais);
  main.variable(observer("paisesMapa")).define("paisesMapa", ["paises","codigoIso","quantidadePorPais"], _paisesMapa);
  main.variable(observer("paisSelecionado")).define("paisSelecionado", ["mapa"], _paisSelecionado);
  main.variable(observer("distribuicaoGeneros")).define("distribuicaoGeneros", ["paisSelecionado","d3","dadosGenerosPeriodo","dadosGeneros","dadosPaisHistorico","generosPorFilme","usaAmostraGeneros","filtrarFilmes","dadosPais","notasSelecionadas","selecaoEconomica"], _distribuicaoGeneros);
  main.variable(observer("viewof graficoGeneros")).define("viewof graficoGeneros", ["distribuicaoGeneros","estadoFiltros","d3","paisSelecionado","atualizarFiltro","criarTooltip","invalidation"], _graficoGeneros);
  main.variable(observer("graficoGeneros")).define("graficoGeneros", ["Generators", "viewof graficoGeneros"], (G, _) => G.input(_));
  main.variable(observer("usaAmostraGeneros")).define("usaAmostraGeneros", ["notasSelecionadas","selecaoEconomica"], _usaAmostraGeneros);
  main.variable(observer("dadosGenerosPeriodo")).define("dadosGenerosPeriodo", ["paisSelecionado","dadosGeneros","periodoGeografia"], _dadosGenerosPeriodo);
  main.variable(observer("quantidadePeriodoPais")).define("quantidadePeriodoPais", ["paisSelecionado","dadosPaises","periodoGeografia","d3"], _quantidadePeriodoPais);
  main.variable(observer("generosSelecionados")).define("generosSelecionados", ["Generators","estadoFiltros"], _generosSelecionados);
  main.variable(observer("dadosPais")).define("dadosPais", ["dadosPaisHistorico","periodoGeografia"], _dadosPais);
  main.variable(observer("generosFilmes")).define("generosFilmes", ["FileAttachment"], _generosFilmes);
  main.variable(observer("generosPorFilme")).define("generosPorFilme", ["d3","generosFilmes"], _generosPorFilme);
  main.variable(observer("dadosNotas")).define("dadosNotas", ["filtrarFilmes","dadosPais","generosSelecionados","selecaoEconomica"], _dadosNotas);
  main.variable(observer("intervalosNotas")).define("intervalosNotas", ["d3","dadosNotas"], _intervalosNotas);
  main.variable(observer("viewof graficoNotas")).define("viewof graficoNotas", ["d3","estadoFiltros","paisSelecionado","dadosNotas","intervalosNotas","periodoGeografia","DOM","criarTooltip","corDestaque","atualizarFiltro"], _graficoNotas);
  main.variable(observer("graficoNotas")).define("graficoNotas", ["Generators", "viewof graficoNotas"], (G, _) => G.input(_));
  main.variable(observer("notasSelecionadas")).define("notasSelecionadas", ["Generators","estadoFiltros"], _notasSelecionadas);
  main.variable(observer("dadosEconomicos")).define("dadosEconomicos", ["dadosPais","generosSelecionados","generosPorFilme","notasSelecionadas"], _dadosEconomicos);
  main.variable(observer("graficoEconomico")).define("graficoEconomico", ["d3","paisSelecionado","dadosPaisHistorico","periodoGeografia","dadosEconomicos","criarTooltip","corDestaque","estadoFiltros","atualizarFiltro","abrirPopupFilme"], _graficoEconomico);
  main.variable(observer("selecaoEconomica")).define("selecaoEconomica", ["Generators","estadoFiltros"], _selecaoEconomica);
  main.variable(observer("filmesSelecionados")).define("filmesSelecionados", ["selecaoEconomica","dadosEconomicos"], _filmesSelecionados);
  main.variable(observer("estadoFiltros")).define("estadoFiltros", ["paisSelecionado"], _estadoFiltros);
  main.variable(observer("atualizarFiltro")).define("atualizarFiltro", ["Event"], _atualizarFiltro);
  main.variable(observer("filtrarFilmes")).define("filtrarFilmes", ["generosPorFilme"], _filtrarFilmes);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("dadosFiltrados")).define("dadosFiltrados", ["filtrarFilmes","dadosPais","generosSelecionados","notasSelecionadas","selecaoEconomica"], _dadosFiltrados);
  main.variable(observer("criarRankingFilmes")).define("criarRankingFilmes", ["d3","paisSelecionado","criarTooltip","corDestaque","abrirPopupFilme"], _criarRankingFilmes);
  main.variable(observer("pontuacaoFilmes")).define("pontuacaoFilmes", ["dadosPais","d3"], _pontuacaoFilmes);
  main.variable(observer("rankingGeral")).define("rankingGeral", ["dadosFiltrados","pontuacaoFilmes"], _rankingGeral);
  main.variable(observer("graficoRankingGeral")).define("graficoRankingGeral", ["d3","paisSelecionado","periodoGeografia","rankingGeral","criarTooltip","corDestaque","abrirPopupFilme"], _graficoRankingGeral);
  main.variable(observer("periodosGeografia")).define("periodosGeografia", ["d3"], _periodosGeografia);
  main.variable(observer("dadosPaisHistorico")).define("dadosPaisHistorico", ["paisSelecionado","dados"], _dadosPaisHistorico);
  main.variable(observer("rankingPopularidade")).define("rankingPopularidade", ["dadosFiltrados"], _rankingPopularidade);
  main.variable(observer("rankingNotas")).define("rankingNotas", ["dadosFiltrados"], _rankingNotas);
  main.variable(observer("indicadoresPais")).define("indicadoresPais", ["paisSelecionado","dadosFiltrados","dadosGenerosPeriodo","generosSelecionados","notasSelecionadas","quantidadePeriodoPais","d3","selecaoEconomica"], _indicadoresPais);  main.variable(observer("painelIndicadores")).define("painelIndicadores", ["indicadoresPais","paisSelecionado","html","generosSelecionados","distribuicaoGeneros","d3","usaAmostraGeneros","periodoGeografia"], _painelIndicadores);
  main.variable(observer("rankingProdutores")).define("rankingProdutores", ["dadosPaises","periodoGeografia","d3","paisSelecionado","viewof mapa","MouseEvent"], _rankingProdutores);
  main.variable(observer("abrirPopupFilme")).define("abrirPopupFilme", ["html","generosPorFilme","dados"], _abrirPopupFilme);
  return main;
}
