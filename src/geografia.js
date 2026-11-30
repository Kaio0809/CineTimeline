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

function ocultarTooltipGlobal() {
  const tooltip = document.getElementById(
    'geografia-tooltip-global'
  );

  if (tooltip) tooltip.style.display = 'none';
}

function criarTooltipPadrao() {
  let tooltip = document.getElementById(
    'geografia-tooltip-global'
  );

  if (!tooltip) {
    tooltip = elemento('div', 'geografia__tooltip');

    tooltip.id = 'geografia-tooltip-global';

    document.body.appendChild(tooltip);
  }

  Object.assign(tooltip.style, {
    position: 'fixed',
    zIndex: '99998',
    display: 'none',
    pointerEvents: 'none',
    padding: '10px 14px',
    maxWidth: 'min(340px, calc(100vw - 16px))',
    boxSizing: 'border-box',
    background: '#262626',
    color: '#ffffff',
    border: '1px solid #454545',
    borderRadius: '8px',
    boxShadow: '0 4px 15px rgba(0,0,0,.18)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '14px',
    fontWeight: '400',
    lineHeight: '1.6',
    whiteSpace: 'pre-line',
    overflowWrap: 'anywhere'
  });

  function mostrar(event, linhas) {
    const titulo = elemento(
      'strong',
      'geografia__tooltip-titulo',
      linhas[0]
    );

    Object.assign(titulo.style, {
      display: 'block',
      color: '#ffce80',
      fontSize: '15px',
      fontWeight: '700',
      marginBottom: '4px'
    });

    const corpo = elemento(
      'div',
      '',
      linhas.slice(1).join('\n')
    );

    tooltip.replaceChildren(titulo, corpo);

    tooltip.style.display = 'block';

    const largura = tooltip.offsetWidth;
    const altura = tooltip.offsetHeight;

    const x = Math.max(
      8,
      Math.min(
        event.clientX + 15,
        window.innerWidth - largura - 8
      )
    );

    const y = Math.max(
      8,
      Math.min(
        event.clientY + 15,
        window.innerHeight - altura - 8
      )
    );

    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function ocultar() {
    tooltip.style.display = 'none';
  }

  return {mostrar, ocultar};
}

function mostrarVazio(host, mensagem) {
  ocultarTooltipGlobal();

  host.replaceChildren(
    elemento('p', 'geografia__vazio', mensagem)
  );
}

function alterarFiltro(estado, chave, valor) {
  const no = estado?.[chave];

  if (!no) return;

  ocultarTooltipGlobal();

  no.value = valor;

  no.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}

function abrirPopupFilme(filme, generosPorFilme, porId) {
  ocultarTooltipGlobal();

  filme = porId?.get(filme.id_tmdb) ?? filme;

  const popupAnterior = document.getElementById(
    'popup-filme-geografia'
  );

  if (popupAnterior) {
    if (popupAnterior.encerrar) {
      popupAnterior.encerrar();
    } else {
      popupAnterior.remove();
    }
  }

  const generos = (
    generosPorFilme?.get(filme.id_tmdb) ?? []
  ).map(d => d.generos).join(', ');

  const informacoes = [
    ['Ano', filme.ano ?? '—'],
    ['Nota TMDB', formatarNumero(filme.nota, 2)],
    ['Popularidade', formatarNumero(filme.popularidade, 2)],
    ['Gêneros', generos || '—'],
    ['Duração', filme.duracao_min
      ? `${filme.duracao_min} min`
      : '—'],
    ['Pais', filme.codigos_paises ?? '—']
  ];

  const overlay = elemento('div');

  overlay.id = 'popup-filme-geografia';

  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    background: 'rgba(0,0,0,.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '99999',
    padding: '20px'
  });

  const cartao = elemento('div');

  Object.assign(cartao.style, {
    width: '650px',
    maxWidth: '95vw',
    maxHeight: '90vh',
    overflow: 'auto',
    background: '#ffffff',
    color: '#262626',
    borderRadius: '14px',
    padding: '24px',
    boxSizing: 'border-box',
    boxShadow: '0 15px 50px rgba(0,0,0,.3)'
  });

  const cabecalho = elemento('div');

  Object.assign(cabecalho.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '20px'
  });

  const titulo = elemento(
    'h2',
    '',
    filme.titulo ?? 'Sem título'
  );

  Object.assign(titulo.style, {
    margin: '0',
    fontSize: '22px',
    color: '#262626'
  });

  const fechar = elemento('button', '', '×');

  fechar.type = 'button';
  fechar.setAttribute('aria-label', 'Fechar');

  Object.assign(fechar.style, {
    border: 'none',
    background: '#eeeeee',
    color: '#262626',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    flexShrink: '0',
    fontSize: '20px',
    cursor: 'pointer'
  });

  cabecalho.append(titulo, fechar);

  const corpo = elemento('div');

  Object.assign(corpo.style, {
    display: 'grid',
    gridTemplateColumns: '180px minmax(0,1fr)',
    gap: '22px'
  });

  const posterUrl = filme.poster_url || (
    filme.poster_path
      ? `https://image.tmdb.org/t/p/w500${filme.poster_path}`
      : null
  );

  const poster = posterUrl
    ? elemento('img')
    : elemento('div', '', 'Sem pôster');

  if (posterUrl) {
    poster.src = posterUrl;
    poster.alt = filme.titulo ?? 'Pôster';
  }

  Object.assign(poster.style, {
    width: '100%',
    borderRadius: '8px',
    objectFit: 'cover',
    alignSelf: 'start',
    background: '#eeeeee'
  });

  if (!posterUrl) {
    Object.assign(poster.style, {
      minHeight: '250px',
      display: 'grid',
      placeItems: 'center',
      color: '#777777'
    });
  }

  const grade = elemento('div');

  Object.assign(grade.style, {
    display: 'grid',
    gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
    gap: '12px',
    alignContent: 'start'
  });

  for (const [rotulo, valor] of informacoes) {
    const item = elemento('div');

    Object.assign(item.style, {
      padding: '12px',
      background: '#f5f5f5',
      borderRadius: '8px',
      overflowWrap: 'anywhere'
    });

    const etiqueta = elemento('div', '', rotulo);

    Object.assign(etiqueta.style, {
      fontSize: '11px',
      color: '#777777',
      marginBottom: '6px'
    });

    const conteudo = elemento(
      'div',
      '',
      String(valor)
    );

    Object.assign(conteudo.style, {
      fontSize: '15px',
      fontWeight: '600'
    });

    item.append(etiqueta, conteudo);
    grade.append(item);
  }

  corpo.append(poster, grade);

  const rodape = elemento(
    'div',
    '',
    'CineTimeline · Dados TMDB'
  );

  Object.assign(rodape.style, {
    marginTop: '20px',
    fontSize: '11px',
    color: '#888888',
    textAlign: 'right'
  });

  cartao.append(cabecalho, corpo, rodape);
  overlay.append(cartao);

  function encerrar() {
    document.removeEventListener('keydown', teclado);
    overlay.remove();
  }

  function teclado(event) {
    if (event.key === 'Escape') encerrar();
  }

  overlay.encerrar = encerrar;

  fechar.addEventListener('click', encerrar);

  overlay.addEventListener('click', event => {
    if (event.target === overlay) encerrar();
  });

  document.addEventListener('keydown', teclado);
  document.body.append(overlay);
}

function renderizarIndicadores(host, indicadores, generos, pais) {
  if (!pais || !indicadores) {
    mostrarVazio(host, 'Sem indicadores disponíveis');
    return;
  }

  const principal = (generos ?? []).find(
    d => d.quantidade > 0
  );

  const itens = [
    ['Total histórico', formatarNumero(indicadores.quantidadeTotal)],
    ['No período', formatarNumero(indicadores.quantidadePeriodo)],
    ['Filmes da seleção', formatarNumero(indicadores.quantidadeSelecionada)],
    ['Nota média', formatarNumero(indicadores.notaMedia, 2)],
    ['Popularidade média', formatarNumero(indicadores.popularidadeMedia, 1)],
    ['Gênero principal', principal?.genero ?? '—']
  ];

  const grade = elemento('div', 'geografia__kpis');

  const tooltip = criarTooltipPadrao();

  for (const [titulo, valor] of itens) {
    const cartao = elemento('div', 'geografia__kpi');

    cartao.addEventListener('pointermove', event => {
      tooltip.mostrar(event, [
        titulo,
        valor
      ]);
    });

    cartao.addEventListener(
      'pointerleave',
      tooltip.ocultar
    );

    cartao.append(
      elemento('span', 'geografia__kpi-rotulo', titulo),
      elemento('strong', 'geografia__kpi-valor', valor)
    );

    grade.append(cartao);
  }

  host.replaceChildren(grade);
}

function renderizarGeneros(host, distribuicao, estado, pais, d3) {
  ocultarTooltipGlobal();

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

  const tooltip = criarTooltipPadrao();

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
    .on('pointermove.tooltip', (event, genero) => {
      tooltip.mostrar(event, [genero]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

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

      tooltip.ocultar();

      const proximos = new Set(
        estado?.generos?.value ?? []
      );

      if (proximos.has(d.genero)) {
        proximos.delete(d.genero);
      } else {
        proximos.add(d.genero);
      }

      alterarFiltro(
        estado,
        'generos',
        [...proximos]
      );
    });

  barras
    .on('pointermove.tooltip', (event, d) => {
      tooltip.mostrar(event, [
        d.genero,
        `Filmes: ${formatarNumero(d.quantidade)}`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

  svg.on('click', event => {
    if (event.target === svg.node()) {
      tooltip.ocultar();

      alterarFiltro(estado, 'generos', []);
    }
  });

  host.replaceChildren(svg.node());
}

function renderizarNotas(host, intervalos, estado, pais, d3) {
  ocultarTooltipGlobal();

  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = intervalos ?? [];

  if (!dados.length) {
    mostrarVazio(
      host,
      'Nenhuma avaliação disponível'
    );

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

  const tooltip = criarTooltipPadrao();

  const x = d3.scaleLinear()
    .domain([0, 10])
    .range([margem.left, largura - margem.right]);

  const y = d3.scaleLinear()
    .domain([
      0,
      Math.max(
        1,
        d3.max(dados, d => d.length) ?? 1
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
    .attr('fill', '#ee9148');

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
    .on('start.tooltip', tooltip.ocultar)
    .on('end', event => {
      tooltip.ocultar();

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

  grupo.select('.overlay')
    .style('cursor', 'crosshair');

  grupo.select('.selection')
    .attr('fill', '#bf4928')
    .attr('fill-opacity', 0.16)
    .attr('stroke', '#702018');

  grupo
    .on('pointermove.tooltip', event => {
      if (event.buttons) {
        tooltip.ocultar();
        return;
      }

      const [mx, my] = d3.pointer(
        event,
        svg.node()
      );

      if (
        mx < margem.left ||
        mx > largura - margem.right ||
        my < margem.top ||
        my > altura - margem.bottom
      ) {
        tooltip.ocultar();
        return;
      }

      const nota = x.invert(mx);

      const intervalo = dados.find(d =>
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

      const faixa = intervalo.x1 === 10
        ? `${intervalo.x0} ≤ nota ≤ ${intervalo.x1}`
        : `${intervalo.x0} ≤ nota < ${intervalo.x1}`;

      tooltip.mostrar(event, [
        faixa,
        `Filmes: ${formatarNumero(intervalo.length)}`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar)
    .on('pointerdown.tooltip', tooltip.ocultar);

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

function renderizarEconomia(
  host,
  filmes,
  pais,
  d3,
  estado,
  historico,
  abrirFilme
) {
  ocultarTooltipGlobal();

  if (!pais) {
    host.replaceChildren();
    return;
  }

  const dados = (filmes ?? []).filter(d =>
    Number.isFinite(d.orcamento_usd) &&
    Number.isFinite(d.bilheteria_usd) &&
    d.orcamento_usd > 0 &&
    d.bilheteria_usd > 0
  );

  const largura = 700;
  const altura = 230;

  const margem = {
    top: 16,
    right: 22,
    bottom: 43,
    left: 68
  };

  const svg = criarSvg(d3, largura, altura);

  const tooltip = criarTooltipPadrao();

  const referencia = (historico ?? dados).filter(d =>
    Number.isFinite(d.orcamento_usd) &&
    Number.isFinite(d.bilheteria_usd) &&
    d.orcamento_usd > 0 &&
    d.bilheteria_usd > 0
  );

  const valores = referencia.flatMap(d => [
    d.orcamento_usd,
    d.bilheteria_usd
  ]);

  const minimo = Math.max(
    Number.MIN_VALUE,
    d3.min(valores) ?? 1
  );

  const maximo = Math.max(
    minimo * 1.01,
    d3.max(valores) ?? 1000000000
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

  const pontos = svg.append('g')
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
    .attr('opacity', 0.75);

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
    .attr('y', altura - 15)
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

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 2)
    .attr('font-size', 10)
    .attr('text-anchor', 'middle')
    .attr('fill', '#6f635b')
    .text(
      'Arraste para filtrar · Clique para abrir · Duplo clique para limpar'
    );

  if (!dados.length) {
    svg.append('text')
      .attr('x', (margem.left + largura - margem.right) / 2)
      .attr('y', (margem.top + altura - margem.bottom) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('fill', '#927965')
      .attr('pointer-events', 'none')
      .text('Sem dados financeiros para a seleção');
  }

  const delaunay = amostra.length
    ? d3.Delaunay.from(
        amostra,
        d => x(d.orcamento_usd),
        d => y(d.bilheteria_usd)
      )
    : null;

  let restaurando = false;
  let inicio = null;
  let anterior = null;
  let arrastando = false;

  function dentro(filme, filtro) {
    if (!filtro) return true;

    return (
      filme.orcamento_usd >= filtro.orcamentoMinimo &&
      filme.orcamento_usd <= filtro.orcamentoMaximo &&
      filme.bilheteria_usd >= filtro.bilheteriaMinima &&
      filme.bilheteria_usd <= filtro.bilheteriaMaxima
    );
  }

  function obterFiltro(selecao) {
    if (!selecao) return null;

    const [[x0, y0], [x1, y1]] = selecao;

    return {
      orcamentoMinimo: x.invert(x0),
      orcamentoMaximo: x.invert(x1),
      bilheteriaMinima: y.invert(y1),
      bilheteriaMaxima: y.invert(y0)
    };
  }

  function obterPixels(filtro) {
    if (!filtro) return null;

    return [
      [
        x(filtro.orcamentoMinimo),
        y(filtro.bilheteriaMaxima)
      ],
      [
        x(filtro.orcamentoMaximo),
        y(filtro.bilheteriaMinima)
      ]
    ];
  }

  function destacar(filtro) {
    pontos
      .attr('r', 3.2)
      .attr('stroke', 'none')
      .attr('opacity', d =>
        dentro(d, filtro) ? 0.75 : 0.12
      );
  }

  function posicao(event) {
    const e = event.changedTouches?.[0] ?? event;

    return d3.pointer(e, svg.node());
  }

  function filmeProximo(mx, my) {
    if (!delaunay) return null;

    const filme = amostra[
      delaunay.find(mx, my)
    ];

    if (!filme) return null;

    const distancia = Math.hypot(
      mx - x(filme.orcamento_usd),
      my - y(filme.bilheteria_usd)
    );

    return distancia <= 10 ? filme : null;
  }

  function ocultarTooltip() {
    tooltip.ocultar();
  }

  function mostrarTooltip(event, filme) {
    const lucro =
      filme.bilheteria_usd - filme.orcamento_usd;

    const resultado = lucro > 0
      ? 'Lucro'
      : lucro < 0
        ? 'Prejuízo'
        : 'Equilíbrio';

    tooltip.mostrar(event, [
      `${filme.titulo ?? 'Filme'} (${filme.ano ?? ''})`,
      `Orçamento: ${moeda.format(filme.orcamento_usd)}`,
      `Bilheteria: ${moeda.format(filme.bilheteria_usd)}`,
      `${resultado}: ${moeda.format(Math.abs(lucro))}`
    ]);
  }

  const brush = d3.brush()
    .extent([
      [margem.left, margem.top],
      [largura - margem.right, altura - margem.bottom]
    ])
    .on('start', event => {
      if (restaurando) return;

      arrastando = true;

      ocultarTooltip();

      anterior = estado?.economia?.value ?? null;

      inicio = event.sourceEvent
        ? posicao(event.sourceEvent)
        : null;
    })
    .on('brush', event => {
      if (restaurando) return;

      ocultarTooltip();

      destacar(
        obterFiltro(event.selection)
      );
    })
    .on('end', event => {
      if (restaurando) return;

      arrastando = false;

      if (!event.sourceEvent) return;

      if (inicio) {
        const [mx, my] = posicao(
          event.sourceEvent
        );

        const deslocamento = Math.hypot(
          mx - inicio[0],
          my - inicio[1]
        );

        if (deslocamento < 4) {
          const filme = filmeProximo(mx, my);

          if (filme) {
            restaurando = true;

            grupo.call(
              brush.move,
              obterPixels(anterior)
            );

            restaurando = false;

            destacar(anterior);
            ocultarTooltip();

            abrirFilme?.(filme);

            return;
          }
        }
      }

      const filtro = obterFiltro(
        event.selection
      );

      destacar(filtro);

      alterarFiltro(
        estado,
        'economia',
        filtro
      );
    });

  const grupo = svg.append('g').call(brush);

  grupo.select('.overlay')
    .style('cursor', 'crosshair');

  grupo.select('.selection')
    .attr('fill', '#bf4928')
    .attr('fill-opacity', 0.16)
    .attr('stroke', '#702018');

  grupo.selectAll('.handle')
    .attr('fill', '#bf4928')
    .attr('stroke', '#702018');

  const selecaoAtual = estado?.economia?.value;

  if (selecaoAtual) {
    restaurando = true;

    grupo.call(
      brush.move,
      obterPixels(selecaoAtual)
    );

    restaurando = false;

    destacar(selecaoAtual);
  }

  svg.on('pointermove.tooltip', event => {
    if (arrastando || event.buttons) {
      ocultarTooltip();
      return;
    }

    const [mx, my] = d3.pointer(
      event,
      svg.node()
    );

    if (
      mx < margem.left ||
      mx > largura - margem.right ||
      my < margem.top ||
      my > altura - margem.bottom
    ) {
      ocultarTooltip();

      destacar(
        estado?.economia?.value ?? null
      );

      return;
    }

    const filme = filmeProximo(mx, my);

    if (!filme) {
      ocultarTooltip();

      destacar(
        estado?.economia?.value ?? null
      );

      grupo.select('.overlay')
        .style('cursor', 'crosshair');

      return;
    }

    pontos
      .attr('r', d => d === filme ? 5 : 3.2)
      .attr('stroke', d =>
        d === filme ? '#262626' : 'none'
      )
      .attr('opacity', d =>
        d === filme
          ? 1
          : dentro(d, estado?.economia?.value)
            ? 0.35
            : 0.12
      );

    grupo.select('.overlay')
      .style('cursor', 'pointer');

    mostrarTooltip(event, filme);
  });

  svg.on('pointerleave.tooltip', () => {
    ocultarTooltip();

    destacar(
      estado?.economia?.value ?? null
    );

    grupo.select('.overlay')
      .style('cursor', 'crosshair');
  });

  svg.on('dblclick.economia', event => {
    event.preventDefault();

    restaurando = true;

    grupo.call(brush.move, null);

    restaurando = false;

    ocultarTooltip();
    destacar(null);

    alterarFiltro(
      estado,
      'economia',
      null
    );
  });

  host.replaceChildren(svg.node());
}

function renderizarRanking(host, filmes, pais, abrirFilme) {
  ocultarTooltipGlobal();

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

  const tooltip = criarTooltipPadrao();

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

    linha.style.cursor = 'pointer';

    linha.tabIndex = 0;

    linha.setAttribute('role', 'button');

    linha.addEventListener(
      'pointermove',
      event => {
        tooltip.mostrar(event, [
          `${filme.titulo ?? 'Sem título'} (${filme.ano ?? ''})`,
          `Posição: ${i + 1}º`,
          `Pontuação geral: ${nota.textContent}/100`
        ]);
      }
    );

    linha.addEventListener(
      'pointerleave',
      tooltip.ocultar
    );

    linha.addEventListener('click', () => {
      tooltip.ocultar();

      abrirFilme?.(filme);
    });

    linha.addEventListener('keydown', event => {
      if (
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();

        tooltip.ocultar();

        abrirFilme?.(filme);
      }
    });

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

  reproduzir.setAttribute(
    'aria-pressed',
    'false'
  );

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
    elemento(
      'span',
      'geografia__ano',
      '1900'
    )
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
    ocultarTooltipGlobal();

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
    ocultarTooltipGlobal();

    alterarVisao(null);

    pagina.dispatchEvent(
      new CustomEvent('geografia:limparSelecao')
    );
  });

  pagina.addEventListener(
    'pointerleave',
    ocultarTooltipGlobal
  );

  const observadorVisibilidade = new MutationObserver(() => {
    if (pagina.hidden) {
      ocultarTooltipGlobal();

      document.getElementById(
        'popup-filme-geografia'
      )?.encerrar?.();
    }
  });

  observadorVisibilidade.observe(pagina, {
    attributes: true,
    attributeFilter: ['hidden']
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
      console.error(
        'Erro ao selecionar país:',
        erro
      );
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
        console.error(
          'Erro no Observable:',
          erro
        );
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
      'd3',
      'estadoFiltros',
      'selecaoEconomica',
      'dadosPaisHistorico',
      'generosPorFilme'
    ],
    (
      filmes,
      pais,
      d3,
      estado,
      selecao,
      historico,
      generosPorFilme
    ) => {
      const porId = new Map(
        historico.map(d => [d.id_tmdb, d])
      );

      renderizarEconomia(
        hosts.economia,
        filmes,
        pais,
        d3,
        estado,
        historico,
        filme => abrirPopupFilme(
          filme,
          generosPorFilme,
          porId
        )
      );
    }
  );

  observar(
    [
      'rankingGeral',
      'paisSelecionado',
      'dadosPaisHistorico',
      'generosPorFilme'
    ],
    (
      filmes,
      pais,
      historico,
      generosPorFilme
    ) => {
      const porId = new Map(
        historico.map(d => [d.id_tmdb, d])
      );

      renderizarRanking(
        hosts.ranking,
        filmes,
        pais,
        filme => abrirPopupFilme(
          filme,
          generosPorFilme,
          porId
        )
      );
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
      console.error(
        'Erro ao atualizar mapa:',
        erro
      );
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

    ocultarTooltipGlobal();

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

    requestAnimationFrame(
      atualizarRolagem
    );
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
    ocultarTooltipGlobal();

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
        const svg = await modulo.value(
          'viewof mapa'
        );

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
    () => {
      if (!pagina.hidden) {
        ocultarTooltipGlobal();
      }

      agendar();
    },
    {passive: true}
  );

  window.addEventListener(
    'resize',
    () => {
      if (!pagina.hidden) {
        ocultarTooltipGlobal();
      }

      agendar();
    }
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