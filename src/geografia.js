function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  no.textContent = texto;
  return no;
}

function criarHost(nome, classe = '') {
  const host = elemento('div', `geografia__host ${classe}`.trim());
  host.dataset.observable = nome;
  return host;
}

function criarPainel(titulo, classe) {
  const painel = elemento('section', `geografia__painel ${classe}`);
  painel.append(
    elemento('h3', 'geografia__painel-titulo', titulo)
  );
  const conteudo = elemento('div', 'geografia__painel-conteudo');
  painel.append(conteudo);
  return {painel, conteudo};
}

function nomeDoPais(pais) {
  if (!pais) return '';
  if (typeof pais === 'string') return pais;

  return (
    pais.properties?.name ??
    pais.pais ??
    pais.nome ??
    pais.name ??
    'País selecionado'
  );
}

function formatarNumero(valor, casas = 0) {
  return Number.isFinite(valor)
    ? valor.toLocaleString('pt-BR', {
        maximumFractionDigits: casas
      })
    : '—';
}

function criarSvg(d3, largura = 700, altura = 230) {
  return d3.create('svg')
    .attr('viewBox', `0 0 ${largura} ${altura}`)
    .attr('width', largura)
    .attr('height', altura)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .attr('class', 'geografia__grafico-svg');
}

function mostrarVazio(host, mensagem) {
  host.replaceChildren(
    elemento('p', 'geografia__vazio', mensagem)
  );
}

function alterarFiltro(estado, chave, valor) {
  const no = estado?.[chave];
  if (!no) return;

  no.value = valor;
  no.dispatchEvent(new Event('input', {bubbles: true}));
}

function renderizarIndicadores(host, indicadores, generos, pais) {
  if (!pais || !indicadores) {
    mostrarVazio(host, 'Sem indicadores disponíveis');
    return;
  }

  const principal = (generos ?? []).find(d => d.quantidade > 0);

  const itens = [
    ['Total histórico', formatarNumero(indicadores.quantidadeTotal)],
    ['No período', formatarNumero(indicadores.quantidadePeriodo)],
    ['Filmes da seleção', formatarNumero(indicadores.quantidadeSelecionada)],
    ['Nota média', formatarNumero(indicadores.notaMedia, 2)],
    ['Popularidade média', formatarNumero(indicadores.popularidadeMedia, 1)],
    ['Gênero principal', principal?.genero ?? '—']
  ];

  const grade = elemento('div', 'geografia__kpis');

  for (const [titulo, valor] of itens) {
    const cartao = elemento('div', 'geografia__kpi');

    cartao.title = `${titulo}: ${valor}`;

    cartao.append(
      elemento('span', 'geografia__kpi-rotulo', titulo),
      elemento('strong', 'geografia__kpi-valor', valor)
    );

    grade.append(cartao);
  }

  host.replaceChildren(grade);
}

function renderizarGeneros(host, distribuicao, estado, pais, d3) {
  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = (distribuicao ?? []).filter(
    d => d.quantidade > 0
  );

  if (!dados.length) {
    mostrarVazio(
      host,
      'Nenhum gênero disponível para o período'
    );
    return;
  }

  const selecionados = new Set(
    estado?.generos?.value ?? []
  );

  const largura = 700;
  const altura = 235;

  const margem = {
    top: 12,
    right: 14,
    bottom: 89,
    left: 47
  };

  const svg = criarSvg(d3, largura, altura);

  const x = d3.scaleBand()
    .domain(dados.map(d => d.genero))
    .range([margem.left, largura - margem.right])
    .padding(0.22);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(dados, d => d.quantidade) ?? 1
      )
    ])
    .nice()
    .range([altura - margem.bottom, margem.top]);

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(4))
    .join('line')
    .attr('x1', margem.left)
    .attr('x2', largura - margem.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', '#eadacc');

  svg.append('g')
    .attr('transform', `translate(${margem.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(4)
        .tickFormat(d => formatarNumero(d))
    );

  const eixoX = svg.append('g')
    .attr('transform', `translate(0,${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickSize(0)
        .tickFormat(d =>
          d.length > 13 ? `${d.slice(0, 12)}…` : d
        )
    );

  eixoX.selectAll('text')
    .attr('transform', 'rotate(-55)')
    .attr('text-anchor', 'end')
    .attr('dx', '-0.45em')
    .attr('dy', '0.35em')
    .attr('font-size', 11)
    .attr('fill', '#66554d')
    .append('title')
    .text(d => d);

  eixoX.select('path')
    .attr('stroke', '#ad9a8d');

  svg.selectAll('.tick text')
    .attr('fill', '#66554d');

  svg.selectAll('g')
    .filter(function() {
      return this !== eixoX.node();
    })
    .selectAll('.tick text')
    .attr('font-size', 12);

  const barras = svg.append('g')
    .selectAll('rect')
    .data(dados)
    .join('rect')
    .attr('x', d => x(d.genero))
    .attr('y', d => y(d.quantidade))
    .attr('width', x.bandwidth())
    .attr('height', d => y(0) - y(d.quantidade))
    .attr('rx', 2)
    .attr('fill', d =>
      selecionados.has(d.genero)
        ? '#702018'
        : '#ee9148'
    )
    .attr('fill-opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.28
    )
    .attr('stroke', d =>
      selecionados.has(d.genero)
        ? '#702018'
        : 'none'
    )
    .style('cursor', 'pointer')
    .on('click', (event, d) => {
      event.stopPropagation();

      const proximos = new Set(
        estado?.generos?.value ?? []
      );

      if (proximos.has(d.genero)) {
        proximos.delete(d.genero);
      } else {
        proximos.add(d.genero);
      }

      alterarFiltro(estado, 'generos', [...proximos]);
    });

  barras.append('title')
    .text(d =>
      `${d.genero}: ${formatarNumero(d.quantidade)} filmes`
    );

  svg.on('click', event => {
    if (event.target === svg.node()) {
      alterarFiltro(estado, 'generos', []);
    }
  });

  host.replaceChildren(svg.node());
}

function renderizarNotas(host, intervalos, estado, pais, d3) {
  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = intervalos ?? [];

  if (!dados.length) {
    mostrarVazio(host, 'Nenhuma avaliação disponível');
    return;
  }

  const largura = 700;
  const altura = 230;

  const margem = {
    top: 19,
    right: 18,
    bottom: 42,
    left: 48
  };

  const svg = criarSvg(d3, largura, altura);

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([margem.left, largura - margem.right]);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(dados, d => d.length) ?? 0
      )
    ])
    .nice()
    .range([altura - margem.bottom, margem.top]);

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(4))
    .join('line')
    .attr('x1', margem.left)
    .attr('x2', largura - margem.right)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', '#eadacc');

  svg.append('g')
    .selectAll('rect')
    .data(dados)
    .join('rect')
    .attr('x', d => x(d.x0) + 2)
    .attr('y', d => y(d.length))
    .attr('width', d =>
      Math.max(0, x(d.x1) - x(d.x0) - 4)
    )
    .attr('height', d => y(0) - y(d.length))
    .attr('rx', 2)
    .attr('fill', '#ee9148')
    .append('title')
    .text(d =>
      `Notas ${d.x0}–${d.x1}: ${d.length} filmes`
    );

  svg.append('g')
    .attr('transform', `translate(0,${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .tickValues(d3.range(0, 11))
        .tickFormat(d3.format('d'))
    );

  svg.append('g')
    .attr('transform', `translate(${margem.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(4)
        .tickFormat(d3.format('d'))
    );

  svg.selectAll('.tick text')
    .attr('font-size', 12)
    .attr('fill', '#66554d');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 5)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', '#6f635b')
    .text('Nota TMDB · arraste para filtrar');

  const selecaoAtual = estado?.notas?.value?.[0];

  const brush = d3.brushX()
    .extent([
      [margem.left, margem.top],
      [largura - margem.right, altura - margem.bottom]
    ])
    .on('end', event => {
      if (!event.sourceEvent) return;

      if (!event.selection) {
        alterarFiltro(estado, 'notas', []);
        return;
      }

      const valores = event.selection.map(pos =>
        Math.max(
          0,
          Math.min(
            10,
            Math.round(x.invert(pos) * 2) / 2
          )
        )
      );

      if (valores[0] >= valores[1]) {
        alterarFiltro(estado, 'notas', []);
        return;
      }

      alterarFiltro(estado, 'notas', [{
        min: valores[0],
        max: valores[1],
        incluiMaximo: true
      }]);
    });

  const grupo = svg.append('g').call(brush);

  grupo.select('.selection')
    .attr('fill', '#bf4928')
    .attr('fill-opacity', 0.16)
    .attr('stroke', '#702018');

  if (
    selecaoAtual &&
    Number.isFinite(selecaoAtual.min) &&
    Number.isFinite(selecaoAtual.max)
  ) {
    grupo.call(
      brush.move,
      [
        x(selecaoAtual.min),
        x(selecaoAtual.max)
      ]
    );
  }

  host.replaceChildren(svg.node());
}

function renderizarEconomia(host, filmes, pais, d3) {
  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = (filmes ?? []).filter(
    d =>
      d.orcamento_usd > 0 &&
      d.bilheteria_usd > 0
  );

  if (!dados.length) {
    mostrarVazio(
      host,
      'Sem dados de orçamento e bilheteria neste período'
    );
    return;
  }

  const largura = 700;
  const altura = 230;

  const margem = {
    top: 16,
    right: 22,
    bottom: 43,
    left: 68
  };

  const svg = criarSvg(d3, largura, altura);

  const valores = dados.flatMap(d => [
    d.orcamento_usd,
    d.bilheteria_usd
  ]);

  const minimo = Math.max(1, d3.min(valores) ?? 1);

  const maximo = Math.max(
    minimo * 1.01,
    d3.max(valores) ?? 10
  );

  const escala = d3.scaleLog()
    .domain([minimo / 1.1, maximo * 1.1])
    .nice();

  const x = escala.copy()
    .range([margem.left, largura - margem.right]);

  const y = escala.copy()
    .range([altura - margem.bottom, margem.top]);

  const compacto = new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  svg.append('line')
    .attr('x1', x(x.domain()[0]))
    .attr('y1', y(x.domain()[0]))
    .attr('x2', x(x.domain()[1]))
    .attr('y2', y(x.domain()[1]))
    .attr('stroke', '#a9a19a')
    .attr('stroke-dasharray', '4 4');

  const passo = Math.max(
    1,
    Math.ceil(dados.length / 2500)
  );

  const amostra = dados.filter(
    (d, i) => i % passo === 0
  );

  svg.append('g')
    .selectAll('circle')
    .data(amostra)
    .join('circle')
    .attr('cx', d => x(d.orcamento_usd))
    .attr('cy', d => y(d.bilheteria_usd))
    .attr('r', 3.2)
    .attr('fill', d =>
      d.bilheteria_usd >= d.orcamento_usd
        ? '#bf4928'
        : '#78716c'
    )
    .attr('opacity', 0.75)
    .append('title')
    .text(d =>
      `${d.titulo ?? 'Filme'} (${d.ano ?? ''})\n` +
      `Orçamento: ${moeda.format(d.orcamento_usd)}\n` +
      `Bilheteria: ${moeda.format(d.bilheteria_usd)}`
    );

  svg.append('g')
    .attr('transform', `translate(0,${altura - margem.bottom})`)
    .call(
      d3.axisBottom(x)
        .ticks(5)
        .tickFormat(compacto.format)
    );

  svg.append('g')
    .attr('transform', `translate(${margem.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(compacto.format)
    );

  svg.selectAll('.tick text')
    .attr('font-size', 12)
    .attr('fill', '#66554d');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 4)
    .attr('font-size', 11)
    .attr('text-anchor', 'middle')
    .attr('fill', '#6f635b')
    .text('Orçamento (USD)');

  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr(
      'x',
      -(margem.top + altura - margem.bottom) / 2
    )
    .attr('y', 13)
    .attr('font-size', 11)
    .attr('text-anchor', 'middle')
    .attr('fill', '#6f635b')
    .text('Bilheteria (USD)');

  host.replaceChildren(svg.node());
}

function renderizarRanking(host, filmes, pais) {
  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = (filmes ?? []).slice(0, 5);

  if (!dados.length) {
    mostrarVazio(
      host,
      'Nenhum filme disponível para o período'
    );
    return;
  }

  const lista = elemento(
    'div',
    'geografia__lista-ranking'
  );

  for (const [i, filme] of dados.entries()) {
    const linha = elemento(
      'div',
      'geografia__filme'
    );

    const titulo = elemento(
      'span',
      'geografia__filme-nome',
      `${i + 1}º · ${filme.titulo ?? 'Sem título'}`
    );

    const nota = elemento(
      'strong',
      'geografia__filme-pontos',
      formatarNumero(filme.pontuacao, 1)
    );

    const faixa = elemento(
      'span',
      'geografia__filme-trilho'
    );

    const barra = elemento(
      'span',
      'geografia__filme-barra'
    );

    barra.style.width = (
      `${
        Math.max(
          0,
          Math.min(100, filme.pontuacao || 0)
        )
      }%`
    );

    faixa.append(barra);

    linha.title = (
      `${filme.titulo ?? 'Sem título'} · ` +
      `Pontuação geral: ${nota.textContent}/100`
    );

    linha.append(titulo, nota, faixa);
    lista.append(linha);
  }

  host.replaceChildren(lista);
}

export function criarPaginaGeografia(aba) {
  const pagina = elemento(
    'section',
    'pagina pagina--geografia'
  );

  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento(
    'div',
    'pagina__intro geografia__intro'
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
      '02 / GEOGRAFIA DO CINEMA'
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
    'geografia__scrolly'
  );

  const fixo = elemento(
    'div',
    'geografia__fixo'
  );

  const controles = elemento(
    'div',
    'geografia__controles'
  );

  const periodo = elemento(
    'span',
    'geografia__periodo',
    'Toda a história'
  );

  const reproduzir = elemento(
    'button',
    'geografia__reproduzir',
    'Reproduzir história'
  );

  reproduzir.type = 'button';
  reproduzir.setAttribute('aria-pressed', 'false');

  controles.append(periodo, reproduzir);

  const layout = elemento(
    'div',
    'geografia__layout'
  );

  const timeline = elemento(
    'aside',
    'geografia__timeline'
  );

  const trilho = elemento(
    'div',
    'geografia__trilho'
  );

  const marcador = elemento(
    'div',
    'geografia__marcador'
  );

  marcador.append(
    elemento('span', 'geografia__ano', '1900')
  );

  trilho.append(marcador);
  timeline.append(trilho);

  const palco = elemento(
    'div',
    'geografia__palco'
  );

  const mapa = criarHost(
    'viewof mapa',
    'geografia__mapa'
  );

  const estatisticas = elemento(
    'div',
    'geografia__estatisticas'
  );

  estatisticas.inert = true;

  const topo = elemento(
    'div',
    'geografia__topo-pais'
  );

  const identificacao = elemento(
    'div',
    'geografia__identificacao'
  );

  identificacao.append(
    elemento(
      'span',
      'geografia__etiqueta',
      'ESTATÍSTICAS CINEMATOGRÁFICAS'
    )
  );

  const nomePais = elemento(
    'h2',
    'geografia__nome-pais',
    'País selecionado'
  );

  identificacao.append(nomePais);

  const voltar = elemento(
    'button',
    'geografia__voltar',
    '← Voltar ao mapa'
  );

  voltar.type = 'button';

  topo.append(identificacao, voltar);

  const indicadores = elemento(
    'div',
    'geografia__indicadores-compactos'
  );

  const grade = elemento(
    'div',
    'geografia__grade'
  );

  const generos = criarPainel(
    'Distribuição de gêneros',
    'geografia__painel--generos'
  );

  const notas = criarPainel(
    'Distribuição das notas',
    'geografia__painel--notas'
  );

  const economia = criarPainel(
    'Economia cinematográfica',
    'geografia__painel--economia'
  );

  const ranking = criarPainel(
    'Top 5 filmes',
    'geografia__painel--ranking'
  );

  grade.append(
    generos.painel,
    notas.painel,
    economia.painel,
    ranking.painel
  );

  estatisticas.append(
    topo,
    indicadores,
    grade
  );

  palco.append(mapa, estatisticas);
  layout.append(timeline, palco);
  fixo.append(controles, layout);
  scrolly.append(fixo);

  const rankingMundial = elemento(
    'section',
    'geografia__ranking-mundial'
  );

  rankingMundial.append(
    elemento(
      'h3',
      'geografia__ranking-titulo',
      'Maiores produtores de filmes'
    ),
    criarHost(
      'rankingProdutores',
      'geografia__ranking-host'
    )
  );

  pagina.append(
    intro,
    scrolly,
    rankingMundial
  );

  function alterarVisao(pais) {
    const selecionado = pais != null;

    if (selecionado) {
      nomePais.textContent = nomeDoPais(pais);
    }

    pagina.classList.toggle(
      'geografia--pais-selecionado',
      selecionado
    );

    mapa.inert = selecionado;
    estatisticas.inert = !selecionado;

    mapa.setAttribute(
      'aria-hidden',
      String(selecionado)
    );

    estatisticas.setAttribute(
      'aria-hidden',
      String(!selecionado)
    );
  }

  pagina.addEventListener(
    'geografia:selecionarPais',
    evento => {
      alterarVisao(evento.detail?.pais ?? null);
    }
  );

  voltar.addEventListener('click', () => {
    alterarVisao(null);
    pagina.dispatchEvent(
      new CustomEvent('geografia:limparSelecao')
    );
  });

  pagina._hostsCompactos = {
    indicadores,
    generos: generos.conteudo,
    notas: notas.conteudo,
    economia: economia.conteudo,
    ranking: ranking.conteudo
  };

  return pagina;
}

export function observarPaisGeografia() {
  return {
    fulfilled(pais) {
      const pagina = document.querySelector(
        '#pagina-geografia'
      );

      pagina?.dispatchEvent(
        new CustomEvent('geografia:selecionarPais', {
          detail: {pais}
        })
      );
    },

    rejected(erro) {
      console.error('Erro ao selecionar país:', erro);
    }
  };
}

function ativarGraficosCompactos(modulo, pagina) {
  const hosts = pagina._hostsCompactos;

  function observar(dependencias, renderizar) {
    modulo.variable({
      fulfilled(valores) {
        try {
          renderizar(...valores);
        } catch (erro) {
          console.error(
            'Erro ao desenhar estatísticas:',
            erro
          );
        }
      },

      rejected(erro) {
        console.error('Erro no Observable:', erro);
      }
    }).define(
      dependencias,
      (...valores) => valores
    );
  }

  observar(
    [
      'indicadoresPais',
      'distribuicaoGeneros',
      'paisSelecionado'
    ],
    (indicadores, generos, pais) => {
      renderizarIndicadores(
        hosts.indicadores,
        indicadores,
        generos,
        pais
      );
    }
  );

  observar(
    [
      'distribuicaoGeneros',
      'estadoFiltros',
      'generosSelecionados',
      'paisSelecionado',
      'd3'
    ],
    (generos, estado, selecionados, pais, d3) => {
      renderizarGeneros(
        hosts.generos,
        generos,
        estado,
        pais,
        d3
      );
    }
  );

  observar(
    [
      'intervalosNotas',
      'estadoFiltros',
      'notasSelecionadas',
      'paisSelecionado',
      'd3'
    ],
    (intervalos, estado, selecionadas, pais, d3) => {
      renderizarNotas(
        hosts.notas,
        intervalos,
        estado,
        pais,
        d3
      );
    }
  );

  observar(
    [
      'dadosEconomicos',
      'paisSelecionado',
      'd3'
    ],
    (filmes, pais, d3) => {
      renderizarEconomia(
        hosts.economia,
        filmes,
        pais,
        d3
      );
    }
  );

  observar(
    [
      'rankingGeral',
      'paisSelecionado'
    ],
    (filmes, pais) => {
      renderizarRanking(hosts.ranking, filmes, pais);
    }
  );
}

export async function configurarScrollytellingGeografia(modulo) {
  const pagina = document.querySelector(
    '#pagina-geografia'
  );

  if (!pagina) return;

  const scrolly = pagina.querySelector(
    '.geografia__scrolly'
  );

  const fixo = pagina.querySelector(
    '.geografia__fixo'
  );

  const marcador = pagina.querySelector(
    '.geografia__marcador'
  );

  const anoVisivel = pagina.querySelector(
    '.geografia__ano'
  );

  const periodoVisivel = pagina.querySelector(
    '.geografia__periodo'
  );

  const botao = pagina.querySelector(
    '.geografia__reproduzir'
  );

  const milissegundosPorDecada = 1000;

  const periodos = await modulo.value(
    'periodosGeografia'
  );

  const geral = periodos.find(p =>
    p.inicio === 1900 &&
    p.fim === 2026
  );

  const decadas = periodos
    .filter(p => p !== geral)
    .sort((a, b) => a.inicio - b.inicio);

  const etapas = [
    geral,
    ...decadas
  ].filter(Boolean);

  if (etapas.length < 2) {
    throw new Error(
      'Períodos da Geografia não encontrados.'
    );
  }

  ativarGraficosCompactos(modulo, pagina);

  modulo.variable({
    fulfilled() {},

    rejected(erro) {
      console.error('Erro ao atualizar mapa:', erro);
    }
  }).define(
    ['atualizacaoMapaPeriodo'],
    valor => valor
  );

  let indiceAtual = 0;
  let indiceAplicado = -1;

  let reproduzindo = false;
  let quadro = null;
  let inicio = null;
  let indicePartida = 0;
  let pendente = false;

  const limitar = (x, a, b) =>
    Math.max(a, Math.min(b, x));

  function geometria() {
    const inicioScrolly = (
      scrolly.getBoundingClientRect().top +
      window.scrollY
    );

    const topoFixo = (
      parseFloat(getComputedStyle(fixo).top) || 0
    );

    const distancia = Math.max(
      1,
      scrolly.offsetHeight - fixo.offsetHeight
    );

    return {
      inicioScrolly,
      topoFixo,
      distancia
    };
  }

  function posicaoIndice(flutuante) {
    const {
      inicioScrolly,
      topoFixo,
      distancia
    } = geometria();

    return (
      inicioScrolly -
      topoFixo +
      limitar(flutuante / etapas.length, 0, 1) *
      distancia
    );
  }

  function atualizarBotao() {
    botao.textContent = reproduzindo
      ? 'Pausar'
      : 'Reproduzir história';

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

    const periodo = etapas[indiceAtual];

    periodoVisivel.textContent = periodo.rotulo;

    anoVisivel.textContent = indiceAtual === 0
      ? '1900'
      : String(periodo.inicio);

    marcador.style.top = (
      `${
        indiceAtual /
        (etapas.length - 1) *
        100
      }%`
    );

    if (indiceAplicado === indiceAtual) return;

    indiceAplicado = indiceAtual;

    modulo.redefine(
      'periodoGeografia',
      periodo
    );
  }

  function pausar() {
    reproduzindo = false;

    if (quadro !== null) {
      cancelAnimationFrame(quadro);
    }

    quadro = null;
    inicio = null;

    atualizarBotao();
  }

  function atualizarRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) pausar();
      return;
    }

    const {
      inicioScrolly,
      topoFixo,
      distancia
    } = geometria();

    const progresso = limitar(
      (
        window.scrollY +
        topoFixo -
        inicioScrolly
      ) / distancia,
      0,
      1
    );

    const indice = Math.min(
      etapas.length - 1,
      Math.floor(progresso * etapas.length)
    );

    definirIndice(indice);
  }

  function agendar() {
    if (pendente) return;

    pendente = true;
    requestAnimationFrame(atualizarRolagem);
  }

  function animar(instante) {
    if (!reproduzindo) return;

    if (pagina.hidden) {
      pausar();
      return;
    }

    if (inicio === null) {
      inicio = instante;
    }

    const flutuante = (
      indicePartida +
      (instante - inicio) / milissegundosPorDecada
    );

    window.scrollTo({
      top: posicaoIndice(flutuante),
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
      pausar();
      return;
    }

    indicePartida = (
      indiceAtual === etapas.length - 1
        ? 0
        : indiceAtual
    );

    reproduzindo = true;
    inicio = null;

    atualizarBotao();

    quadro = requestAnimationFrame(animar);
  });

  pagina.addEventListener(
    'geografia:limparSelecao',
    async () => {
      try {
        const svg = await modulo.value('viewof mapa');

        const fundo = svg.querySelector(
          ':scope > rect'
        );

        if (fundo) {
          fundo.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true
            })
          );
        }
      } catch (erro) {
        console.error(
          'Erro ao limpar seleção do mapa:',
          erro
        );
      }
    }
  );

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