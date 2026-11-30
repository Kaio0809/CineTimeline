function _1(md){return(
md`# CineTimeline - Gêneros
`
)}

async function _dados(FileAttachment,generosPorFilme)
{
  const filmes = await FileAttachment('filmes_completos.csv')
    .csv({typed: true});

  return filmes.filter(d =>
    (generosPorFilme.get(d.id_tmdb) ?? []).length > 0
  );
}


function _generosFilmes(FileAttachment){return(
FileAttachment("generos.csv").csv({typed: true})
)}

function _dadosGeneros(FileAttachment){return(
FileAttachment("estatisticas_completas.csv").csv({typed: true})
)}

function _generosPorFilme(listaGeneros,generosFilmes,d3)
{
  const normalizar = texto => String(texto ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const validos = new Map(
    listaGeneros.map(g => [normalizar(g), g])
  );

  const registros = generosFilmes
    .map(d => ({
      id_tmdb: d.id_tmdb,
      genero: validos.get(normalizar(d.generos))
    }))
    .filter(d => d.genero && d.id_tmdb != null);

  return d3.rollup(
    registros,
    filmes => [...new Set(
      filmes.map(d => d.genero)
    )].sort(d3.ascending),
    d => d.id_tmdb
  );
}


function _dadosGrafo(dados,generosPorFilme)
{
  const filmes = new Set(dados.map(d => d.id_tmdb));

  const contagemGeneros = new Map();
  const contagemRelacoes = new Map();

  for (const id of filmes) {
    const generos = generosPorFilme.get(id) ?? [];

    for (const genero of generos) {
      contagemGeneros.set(
        genero,
        (contagemGeneros.get(genero) ?? 0) + 1
      );
    }

    for (let i = 0; i < generos.length; i++) {
      for (let j = i + 1; j < generos.length; j++) {
        const chave = JSON.stringify([
          generos[i],
          generos[j]
        ]);

        contagemRelacoes.set(
          chave,
          (contagemRelacoes.get(chave) ?? 0) + 1
        );
      }
    }
  }

  const nodes = [...contagemGeneros]
    .map(([genero, quantidade]) => ({
      id: genero,
      quantidade
    }))
    .sort((a, b) => b.quantidade - a.quantidade);

  const links = [...contagemRelacoes]
    .map(([chave, quantidade]) => {
      const [source, target] = JSON.parse(chave);

      return {
        source,
        target,
        quantidade
      };
    })
    .sort((a, b) => b.quantidade - a.quantidade);

  return {nodes, links};
}


function _7(dadosGrafo){return(
{
  quantidadeNos: dadosGrafo.nodes.length,
  quantidadeRelacoes: dadosGrafo.links.length,
  generos: dadosGrafo.nodes,
  principaisRelacoes: dadosGrafo.links.slice(0, 10)
}
)}

function _criarTooltip(d3){return(
  (svg, largura, altura) => {
    const tamanhoFonte = 18;
    const escala = tamanhoFonte / 12;

    let tooltip = document.getElementById(
      'generos-tooltip-global'
    );

    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'generos-tooltip-global';

      document.body.appendChild(tooltip);
    }

    Object.assign(tooltip.style, {
      position: 'fixed',
      display: 'none',
      pointerEvents: 'none',
      zIndex: '99999',
      background: '#262626',
      borderRadius: `${5 * escala}px`,
      padding: `${5 * escala}px ${10 * escala}px`,
      fontSize: `${tamanhoFonte}px`,
      lineHeight: `${18 * escala}px`,
      width: 'max-content',
      maxWidth: 'calc(100vw - 16px)',
      boxSizing: 'border-box',
      overflowWrap: 'anywhere'
    });

    function mostrar(event, linhas) {
      tooltip.replaceChildren();

      tooltip.style.fontFamily = getComputedStyle(
        svg.node()
      ).fontFamily;

      linhas.forEach((linha, i) => {
        const texto = document.createElement('div');

        texto.textContent = linha;

        texto.style.color =
          i === 0 ? '#ffffff' : '#ffce80';

        texto.style.fontWeight =
          i === 0 ? 'bold' : 'normal';

        tooltip.appendChild(texto);
      });

      tooltip.style.display = 'block';
      tooltip.origem = svg.node();

      const posicaoX = Math.max(
        4,
        Math.min(
          event.clientX + 15,
          window.innerWidth - tooltip.offsetWidth - 4
        )
      );

      const posicaoY = Math.max(
        4,
        Math.min(
          event.clientY + 15,
          window.innerHeight - tooltip.offsetHeight - 4
        )
      );

      tooltip.style.left = `${posicaoX}px`;
      tooltip.style.top = `${posicaoY}px`;
    }

    function ocultar() {
      if (tooltip.origem === svg.node()) {
        tooltip.style.display = 'none';
      }
    }

    return {mostrar, ocultar};
  }
)}

function _grafoGeneros(dadosGrafo,d3,estadoGeneros,Event,coresGeneros,criarTooltip,invalidation)
{
  const largura = 928;
  const altura = 650;

  const centroX = largura / 2;
  const centroY = 340;

  const raioExterno = 223;
  const raioInterno = 204;

  const nodes = dadosGrafo.nodes.map(d => ({
    ...d,
    id: String(d.id),
    quantidade: Number(d.quantidade) || 0
  }));

  const indices = new Map(
    nodes.map((d, i) => [d.id, i])
  );

  const nomes = new Set(nodes.map(d => d.id));

  const matriz = Array.from(
    {length: nodes.length},
    () => Array(nodes.length).fill(0)
  );

  function idNo(valor) {
    return String(
      typeof valor === 'object' && valor !== null
        ? valor.id
        : valor
    );
  }

  for (const link of dadosGrafo.links) {
    const origem = indices.get(idNo(link.source));
    const destino = indices.get(idNo(link.target));
    const quantidade = Number(link.quantidade);

    if (
      origem === undefined ||
      destino === undefined ||
      origem === destino ||
      !Number.isFinite(quantidade) ||
      quantidade <= 0
    ) continue;

    matriz[origem][destino] += quantidade;
    matriz[destino][origem] += quantidade;
  }

  for (let i = 0; i < nodes.length; i++) {
    if (d3.sum(matriz[i]) === 0) {
      matriz[i][i] = 1;
    }
  }

  function obterSelecionados() {
    let valor = estadoGeneros.value;

    if (!Array.isArray(valor) && !(valor instanceof Set)) {
      valor = valor?.generos ?? valor?.selecionados ?? [];
    }

    const lista = valor instanceof Set
      ? [...valor]
      : Array.isArray(valor)
        ? valor
        : [];

    return new Set(
      lista.map(String).filter(d => nomes.has(d))
    );
  }

  function atualizarEstado(lista) {
    const novos = [...new Set(lista)]
      .filter(d => nomes.has(d));

    const atual = estadoGeneros.value;

    if (atual instanceof Set) {
      estadoGeneros.value = new Set(novos);
    } else if (Array.isArray(atual)) {
      estadoGeneros.value = novos;
    } else if (
      atual &&
      typeof atual === 'object' &&
      'generos' in atual
    ) {
      estadoGeneros.value = {
        ...atual,
        generos: atual.generos instanceof Set
          ? new Set(novos)
          : novos
      };
    } else if (
      atual &&
      typeof atual === 'object' &&
      'selecionados' in atual
    ) {
      estadoGeneros.value = {
        ...atual,
        selecionados: atual.selecionados instanceof Set
          ? new Set(novos)
          : novos
      };
    } else {
      estadoGeneros.value = novos;
    }

    estadoGeneros.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura)
    .style('max-width', '100%')
    .style('height', 'auto')
    .style('display', 'block');

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  svg.append('text')
    .attr('x', centroX)
    .attr('y', 27)
    .attr('font-size', 19)
    .attr('font-weight', '700')
    .attr('text-anchor', 'middle')
    .attr('fill', 'currentColor')
    .text('Relações entre gêneros cinematográficos');

  const textoSelecao = svg.append('text')
    .attr('x', centroX)
    .attr('y', 50)
    .attr('font-size', 12)
    .attr('text-anchor', 'middle')
    .attr('fill', 'currentColor')
    .attr('opacity', 0.75);

  if (!nodes.length) {
    svg.append('text')
      .attr('x', centroX)
      .attr('y', centroY)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .text('Nenhum gênero disponível');

    return svg.node();
  }

  const diagrama = d3.chord()
    .padAngle(0.015)
    .sortSubgroups(d3.descending)
    .sortChords(d3.descending)(matriz);

  const arco = d3.arc()
    .innerRadius(raioInterno)
    .outerRadius(raioExterno)
    .cornerRadius(2);

  const fita = d3.ribbon()
    .radius(raioInterno - 2);

  const conexoes = diagrama.filter(d =>
    d.source.index !== d.target.index
  );

  function nomeGenero(indice) {
    return nodes[indice].id;
  }

  function corGenero(indice) {
    return coresGeneros(nomeGenero(indice));
  }

  function chaveConexao(d) {
    return [
      d.source.index,
      d.target.index
    ].sort((a, b) => a - b).join('|');
  }

  const vizinhos = new Map(
    nodes.map(d => [d.id, new Set()])
  );

  for (const d of conexoes) {
    const origem = nomeGenero(d.source.index);
    const destino = nomeGenero(d.target.index);

    vizinhos.get(origem).add(destino);
    vizinhos.get(destino).add(origem);
  }

  const centro = svg.append('g')
    .attr(
      'transform',
      `translate(${centroX},${centroY})`
    );

  const camadaFitas = centro.append('g');
  const camadaArcos = centro.append('g');

  const fitas = camadaFitas
    .selectAll('path')
    .data(conexoes, chaveConexao)
    .join('path')
    .attr('d', fita)
    .attr('fill', d => corGenero(d.source.index))
    .attr('fill-opacity', 0.38)
    .attr('stroke', d => corGenero(d.source.index))
    .attr('stroke-opacity', 0.15)
    .attr('stroke-width', 0.5)
    .style('cursor', 'pointer');

  const gruposArcos = camadaArcos
    .selectAll('g')
    .data(diagrama.groups)
    .join('g')
    .style('cursor', 'pointer');

  const arcos = gruposArcos.append('path')
    .attr('d', arco)
    .attr('fill', d => corGenero(d.index))
    .attr('stroke', '#ffffff')
    .attr('stroke-width', 1);

  const dadosRotulos = diagrama.groups.map(d => {
    const angulo = (d.startAngle + d.endAngle) / 2;
    const direita = Math.sin(angulo) >= 0;

    return {
      index: d.index,
      direita,
      xOrigem:
        centroX +
        Math.sin(angulo) * (raioExterno + 5),
      yOrigem:
        centroY -
        Math.cos(angulo) * (raioExterno + 5),
      yIdeal:
        centroY -
        Math.cos(angulo) * (raioExterno + 30)
    };
  });

  function organizarRotulos(dados) {
    dados.sort((a, b) => a.yIdeal - b.yIdeal);

    const minimo = 78;
    const maximo = altura - 80;
    const separacao = 23;

    let anterior = minimo - separacao;

    for (const d of dados) {
      d.y = Math.max(
        minimo,
        d.yIdeal,
        anterior + separacao
      );

      anterior = d.y;
    }

    if (dados.length && dados.at(-1).y > maximo) {
      const excesso = dados.at(-1).y - maximo;

      for (const d of dados) {
        d.y -= excesso;
      }
    }

    if (dados.length && dados[0].y < minimo) {
      const ajuste = minimo - dados[0].y;

      for (const d of dados) {
        d.y += ajuste;
      }
    }
  }

  organizarRotulos(
    dadosRotulos.filter(d => d.direita)
  );

  organizarRotulos(
    dadosRotulos.filter(d => !d.direita)
  );

  const gruposRotulos = svg.append('g')
    .selectAll('g')
    .data(dadosRotulos)
    .join('g')
    .style('cursor', 'pointer');

  const guias = gruposRotulos.append('path')
    .attr('d', d => {
      const direcao = d.direita ? 1 : -1;

      const x1 = centroX +
        direcao * (raioExterno + 25);

      const x2 = centroX +
        direcao * (raioExterno + 46);

      return [
        `M${d.xOrigem},${d.yOrigem}`,
        `L${x1},${d.yIdeal}`,
        `L${x2},${d.y}`
      ].join(' ');
    })
    .attr('fill', 'none')
    .attr('stroke', d => corGenero(d.index))
    .attr('stroke-opacity', 0.5)
    .attr('stroke-width', 1.1)
    .attr('pointer-events', 'none');

  const rotulos = gruposRotulos.append('text')
    .attr('x', d =>
      centroX +
      (d.direita ? 1 : -1) *
      (raioExterno + 54)
    )
    .attr('y', d => d.y + 4)
    .attr('text-anchor', d =>
      d.direita ? 'start' : 'end'
    )
    .attr('font-size', 11)
    .attr('font-weight', '500')
    .attr('fill', 'currentColor')
    .text(d => nomeGenero(d.index));

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  let linkSelecionado = null;

  function correspondeAoLink(d) {
    return linkSelecionado !== null &&
      chaveConexao(d) === linkSelecionado;
  }

  function atualizarVisual() {
    const selecionados = obterSelecionados();
    const ativo = selecionados.size > 0;

    if (
      linkSelecionado &&
      ![...conexoes].some(d =>
        correspondeAoLink(d) &&
        selecionados.has(nomeGenero(d.source.index)) &&
        selecionados.has(nomeGenero(d.target.index))
      )
    ) {
      linkSelecionado = null;
    }

    fitas
      .attr('fill', d => corGenero(d.source.index))
      .attr('fill-opacity', d => {
        if (!ativo) return 0.38;

        if (linkSelecionado) {
          return correspondeAoLink(d) ? 0.95 : 0.025;
        }

        const origem = nomeGenero(d.source.index);
        const destino = nomeGenero(d.target.index);

        return selecionados.has(origem) ||
          selecionados.has(destino)
            ? 0.83
            : 0.025;
      })
      .attr('stroke-opacity', d => {
        if (!ativo) return 0.15;

        if (linkSelecionado) {
          return correspondeAoLink(d) ? 0.8 : 0;
        }

        const origem = nomeGenero(d.source.index);
        const destino = nomeGenero(d.target.index);

        return selecionados.has(origem) ||
          selecionados.has(destino)
            ? 0.45
            : 0;
      });

    gruposArcos
      .attr('opacity', d => {
        if (!ativo) return 1;

        const nome = nomeGenero(d.index);

        if (selecionados.has(nome)) return 1;

        if (linkSelecionado) return 0.15;

        const relacionado = [...selecionados].some(genero =>
          vizinhos.get(genero)?.has(nome)
        );

        return relacionado ? 0.65 : 0.15;
      });

    arcos
      .attr('stroke', d =>
        selecionados.has(nomeGenero(d.index))
          ? '#262626'
          : '#ffffff'
      )
      .attr('stroke-width', d =>
        selecionados.has(nomeGenero(d.index))
          ? 2.5
          : 1
      );

    guias.attr('stroke-opacity', d =>
      !ativo || selecionados.has(nomeGenero(d.index))
        ? 0.6
        : 0.1
    );

    rotulos
      .attr('opacity', d =>
        !ativo || selecionados.has(nomeGenero(d.index))
          ? 1
          : 0.22
      )
      .attr('font-weight', d =>
        selecionados.has(nomeGenero(d.index))
          ? '700'
          : '500'
      )
      .attr('fill', d =>
        selecionados.has(nomeGenero(d.index))
          ? corGenero(d.index)
          : 'currentColor'
      );

    if (linkSelecionado) {
      fitas.filter(correspondeAoLink).raise();
    }

    if (!ativo) {
      textoSelecao.text('Toda a história do cinema');
    } else if (linkSelecionado) {
      const d = conexoes.find(correspondeAoLink);

      if (d) {
        textoSelecao.text(
          `${nomeGenero(d.source.index)} × ${
            nomeGenero(d.target.index)
          } — ${d.source.value.toLocaleString('pt-BR')} filmes em comum`
        );
      }
    } else if (selecionados.size === 1) {
      const genero = [...selecionados][0];

      textoSelecao.text(
        `${genero} — ${vizinhos.get(genero)?.size ?? 0} gêneros relacionados`
      );
    } else {
      textoSelecao.text(
        `${selecionados.size} gêneros selecionados`
      );
    }
  }

  function selecionarGenero(event, indice) {
    event.stopPropagation();

    tooltip.ocultar();

    const genero = nomeGenero(indice);
    const atuais = obterSelecionados();

    linkSelecionado = null;

    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      if (atuais.has(genero)) {
        atuais.delete(genero);
      } else {
        atuais.add(genero);
      }

      atualizarEstado([...atuais]);
    } else {
      const mesmo =
        atuais.size === 1 &&
        atuais.has(genero);

      atualizarEstado(mesmo ? [] : [genero]);
    }
  }

  gruposArcos
    .on('click', (event, d) =>
      selecionarGenero(event, d.index)
    )
    .on('pointermove', (event, d) => {
      const genero = nodes[d.index];

      tooltip.mostrar(event, [
        genero.id,
        `Filmes: ${genero.quantidade.toLocaleString('pt-BR')}`,
        `Gêneros relacionados: ${
          vizinhos.get(genero.id)?.size ?? 0
        }`,
        `Vínculos: ${d.value.toLocaleString('pt-BR')}`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  gruposRotulos
    .on('click', (event, d) =>
      selecionarGenero(event, d.index)
    )
    .on('pointermove', (event, d) => {
      const genero = nodes[d.index];

      tooltip.mostrar(event, [
        genero.id,
        `Filmes: ${genero.quantidade.toLocaleString('pt-BR')}`,
        `Gêneros relacionados: ${
          vizinhos.get(genero.id)?.size ?? 0
        }`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  fitas
    .on('click', (event, d) => {
      event.stopPropagation();
      tooltip.ocultar();

      const origem = nomeGenero(d.source.index);
      const destino = nomeGenero(d.target.index);
      const chave = chaveConexao(d);

      const atuais = obterSelecionados();

      const mesmaSelecao =
        atuais.size === 2 &&
        atuais.has(origem) &&
        atuais.has(destino) &&
        linkSelecionado === chave;

      linkSelecionado = mesmaSelecao ? null : chave;

      atualizarEstado(
        mesmaSelecao ? [] : [origem, destino]
      );
    })
    .on('pointermove', (event, d) => {
      tooltip.mostrar(event, [
        `${nomeGenero(d.source.index)} × ${
          nomeGenero(d.target.index)
        }`,
        `Filmes em comum: ${
          d.source.value.toLocaleString('pt-BR')
        }`
      ]);
    })
    .on('pointerleave', tooltip.ocultar);

  svg.on('click', () => {
    tooltip.ocultar();
    linkSelecionado = null;
    atualizarEstado([]);
  });

  const legenda = svg.append('g')
    .attr(
      'transform',
      `translate(${centroX - 250},${altura - 42})`
    );

  legenda.append('rect')
    .attr('width', 24)
    .attr('height', 13)
    .attr('y', -10)
    .attr('rx', 2)
    .attr('fill', coresGeneros(nodes[0].id));

  legenda.append('text')
    .attr('x', 34)
    .attr('y', 1)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text('Arco: volume de vínculos');

  legenda.append('path')
    .attr('d', 'M260,-8 Q280,12 300,-8 L300,4 Q280,24 260,4 Z')
    .attr('fill', coresGeneros(nodes[0].id))
    .attr('fill-opacity', 0.6);

  legenda.append('text')
    .attr('x', 313)
    .attr('y', 1)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text('Fita: filmes em comum');

  svg.append('text')
    .attr('x', centroX)
    .attr('y', altura - 12)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text(
      'Clique para filtrar · Shift + clique para vários gêneros · Clique fora para limpar'
    );

  estadoGeneros.addEventListener(
    'input',
    atualizarVisual
  );

  invalidation.then(() => {
    estadoGeneros.removeEventListener(
      'input',
      atualizarVisual
    );
  });

  atualizarVisual();

  return svg.node();
}


function _periodosGeneros(d3){return(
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

function _listaGeneros(d3){return(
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

function _distribuicaoGeneros(dadosGeneros,periodoGeneros,listaGeneros,dados,generosPorFilme,d3)
{
  const registros = dadosGeneros.filter(d =>
    d.ano >= periodoGeneros.inicio &&
    d.ano <= periodoGeneros.fim &&
    listaGeneros.includes(String(d.genero ?? '').trim())
  );

  const contagens = new Map();

  let fonte;
  let parcial;

  if (registros.length > 0) {
    fonte = 'Base agregada do TMDB';

    parcial = registros.some(d =>
      d.coleta_incompleta === true ||
      String(d.coleta_incompleta).toLowerCase() === 'true'
    ) || new Set(registros.map(d => d.ano)).size <
      periodoGeneros.fim - periodoGeneros.inicio + 1;

    for (const d of registros) {
      const genero = d.genero.trim();

      const quantidade = Number.isFinite(d.quantidade_filmes)
        ? Math.max(0, d.quantidade_filmes)
        : 0;

      contagens.set(
        genero,
        (contagens.get(genero) ?? 0) + quantidade
      );
    }
  } else {
    fonte = 'Base individual de filmes';
    parcial = true;

    const ids = new Set(
      dados.filter(d =>
        d.ano >= periodoGeneros.inicio &&
        d.ano <= periodoGeneros.fim
      ).map(d => d.id_tmdb)
    );

    for (const id of ids) {
      const generos = generosPorFilme.get(id) ?? [];

      for (const genero of generos) {
        contagens.set(
          genero,
          (contagens.get(genero) ?? 0) + 1
        );
      }
    }
  }

  const total = d3.sum(contagens.values());

  const generos = listaGeneros.map(genero => {
    const quantidade = contagens.get(genero) ?? 0;

    return {
      genero,
      quantidade,
      proporcao: total > 0 ? quantidade / total : 0
    };
  }).sort((a, b) =>
    b.quantidade - a.quantidade ||
    d3.ascending(a.genero, b.genero)
  );

  return {
    fonte,
    parcial,
    total,
    generos
  };
}


function _quantidadeBolinhas(distribuicaoGeneros,d3)
{
  const generos = distribuicaoGeneros.generos.map(d => ({
    ...d,
    bolinhas: Math.floor(d.proporcao * 100),
    resto: d.proporcao * 100 -
      Math.floor(d.proporcao * 100)
  }));

  if (distribuicaoGeneros.total === 0) {
    return generos;
  }

  const restantes = 100 - d3.sum(
    generos,
    d => d.bolinhas
  );

  const ordenados = [...generos]
    .filter(d => d.quantidade > 0)
    .sort((a, b) =>
      b.resto - a.resto ||
      b.quantidade - a.quantidade ||
      d3.ascending(a.genero, b.genero)
    );

  for (let i = 0; i < restantes; i++) {
    ordenados[i].bolinhas++;
  }

  return generos;
}


function _estadoGeneros()
{
  const elemento = document.createElement('div');

  elemento.value = [];

  return elemento;
}


function _generosSelecionados(Generators,estadoGeneros){return(
Generators.input(estadoGeneros)
)}

function _periodoGeneros(Inputs,periodosGeneros){return(
Inputs.select(
  periodosGeneros,
  {
    label: 'Período',
    format: d => d.rotulo,
    value: periodosGeneros[0]
  }
)
)}

function _graficoBolinhas(generosSelecionados,d3,periodoGeneros,quantidadeBolinhas,coresGeneros,distribuicaoGeneros,criarTooltip,selecionarGenero,estadoGeneros,Event)
{
  const largura = 928;
  const altura = 680;

  const raioBolinha = 5;
  const espacamento = 11;
  const distanciaGrupos = 8;

  const selecionados = new Set(generosSelecionados ?? []);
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
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 18)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Distribuição dos gêneros cinematográficos');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 45)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(periodoGeneros.rotulo);

  const textoSelecao = svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 64)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor');

  const percentual = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    maximumFractionDigits: 2
  });

  const numero = new Intl.NumberFormat('pt-BR');

  function criarBolinhas(quantidade) {
    if (quantidade === 1) {
      return [{x: 0, y: 0, r: raioBolinha}];
    }

    if (quantidade <= 6) {
      const raio = espacamento /
        (2 * Math.sin(Math.PI / quantidade));

      return d3.range(quantidade).map(i => {
        const angulo = 2 * Math.PI * i / quantidade;

        return {
          x: raio * Math.cos(angulo),
          y: raio * Math.sin(angulo),
          r: raioBolinha
        };
      });
    }

    const anguloDourado = Math.PI * (3 - Math.sqrt(5));

    const pontos = d3.range(quantidade).map(i => {
      const angulo = i * anguloDourado;
      const distancia = Math.sqrt(i + 0.5);

      return {
        x: distancia * Math.cos(angulo),
        y: distancia * Math.sin(angulo),
        r: raioBolinha
      };
    });

    let menorDistancia = Infinity;

    for (let i = 0; i < pontos.length; i++) {
      for (let j = i + 1; j < pontos.length; j++) {
        menorDistancia = Math.min(
          menorDistancia,
          Math.hypot(
            pontos[i].x - pontos[j].x,
            pontos[i].y - pontos[j].y
          )
        );
      }
    }

    const escala = espacamento / menorDistancia;

    return pontos.map(p => ({
      x: p.x * escala,
      y: p.y * escala,
      r: raioBolinha
    }));
  }

  const grupos = quantidadeBolinhas
    .filter(d => d.bolinhas > 0)
    .map(d => {
      const pontos = criarBolinhas(d.bolinhas);

      const contorno = d3.packEnclose(pontos);

      for (const ponto of pontos) {
        ponto.x -= contorno.x;
        ponto.y -= contorno.y;
      }

      return {
        ...d,
        pontos,
        limite: contorno.r,
        r: contorno.r + distanciaGrupos
      };
    });

  const area = {
    x: 25,
    y: 80,
    largura: largura - 50,
    altura: 410
  };

  const camada = svg.append('g');

  if (grupos.length > 0) {
    d3.packSiblings(grupos);

    const contorno = d3.packEnclose(grupos);

    const escala = Math.min(
      area.largura / (2 * contorno.r),
      area.altura / (2 * contorno.r),
      1.8
    );

    camada.attr(
      'transform',
      `translate(
        ${area.x + area.largura / 2},
        ${area.y + area.altura / 2}
      ) scale(${escala}) translate(
        ${-contorno.x},
        ${-contorno.y}
      )`
    );
  } else {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', area.y + area.altura / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 15)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.6)
      .text('Nenhum dado disponível para o período');
  }

  const gruposSvg = camada.selectAll('g')
    .data(grupos)
    .join('g')
    .attr('transform', d =>
      `translate(${d.x}, ${d.y})`
    )
    .style('cursor', 'pointer');

  gruposSvg.append('circle')
    .attr('r', d => d.limite + 3)
    .attr('fill', 'transparent');

  const bolinhas = gruposSvg.append('g')
    .selectAll('circle')
    .data(d => d.pontos.map(p => ({
      ...p,
      genero: d.genero
    })))
    .join('circle')
    .attr('cx', d => d.x)
    .attr('cy', d => d.y)
    .attr('r', raioBolinha)
    .attr('fill', d => coresGeneros(d.genero))
    .attr('stroke-width', 1);

  const legenda = svg.append('g')
    .attr('transform', 'translate(28, 515)');

  const colunas = 4;
  const larguraColuna = (largura - 56) / colunas;

  const dadosLegenda = [...quantidadeBolinhas]
    .sort((a, b) => d3.ascending(a.genero, b.genero));

  const itens = legenda.selectAll('g')
    .data(dadosLegenda)
    .join('g')
    .attr('transform', (d, i) => {
      const coluna = i % colunas;
      const linha = Math.floor(i / colunas);

      return `translate(
        ${coluna * larguraColuna},
        ${linha * 24}
      )`;
    })
    .style('cursor', 'pointer');

  itens.append('rect')
    .attr('y', -10)
    .attr('width', larguraColuna - 5)
    .attr('height', 23)
    .attr('fill', 'transparent');

  itens.append('circle')
    .attr('cx', 7)
    .attr('cy', 1)
    .attr('r', 6)
    .attr('fill', d => coresGeneros(d.genero));

  itens.append('text')
    .attr('x', 19)
    .attr('y', 5)
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text(d => d.genero);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 31)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(
      distribuicaoGeneros.total > 0
        ? '100 bolinhas representam 100% das associações registradas'
        : 'Sem bolinhas para o período selecionado'
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 12)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .text(
      distribuicaoGeneros.fonte +
      (distribuicaoGeneros.parcial ? ' — Dados parciais' : '')
    );

  const tooltip = criarTooltip(svg, largura, altura);

  function selecionar(genero, event) {
  tooltip.ocultar();
  selecionarGenero(genero, event);
  }

  function atualizar(notificar = true) {
    gruposSvg.attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.20
    );

    bolinhas.attr('stroke', d =>
      selecionados.has(d.genero)
        ? '#262626'
        : 'none'
    );

    itens.attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.20
    );

    itens.select('text')
      .attr('font-weight', d =>
        selecionados.has(d.genero)
          ? 'bold'
          : 'normal'
      );

    textoSelecao.text(
      selecionados.size === 0
        ? 'Todos os gêneros'
        : `${selecionados.size} gênero(s) selecionado(s)`
    );

    if (notificar) {
      estadoGeneros.value = [...selecionados];

      estadoGeneros.dispatchEvent(
        new Event('input', {bubbles: true})
      );
    }
  }

  function mostrarTooltip(event, d) {
    tooltip.mostrar(event, [
      d.genero,
      `Registros: ${numero.format(d.quantidade)}`,
      `Participação: ${percentual.format(d.proporcao)}`,
      `Bolinhas: ${d.bolinhas}`
    ]);
  }

  gruposSvg
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(d.genero, event);
    })
    .on('pointermove.tooltip', mostrarTooltip)
    .on('pointerleave.tooltip', tooltip.ocultar);

  itens
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(d.genero, event);
    })
    .on('pointermove.tooltip', mostrarTooltip)
    .on('pointerleave.tooltip', tooltip.ocultar);

  svg.on('click', () => {
    selecionados.clear();
    tooltip.ocultar();
    atualizar();
  });

  atualizar(false);

  return svg.node();
}


function _dadosStreamgraph(dadosGeneros,listaGeneros,dados,generosPorFilme,d3)
{
  const inicio = 1900;
  const fim = 2026;

  const contagens = new Map();

  const registros = dadosGeneros.filter(d =>
    d.ano >= inicio &&
    d.ano <= fim &&
    listaGeneros.includes(String(d.genero ?? '').trim()) &&
    Number.isFinite(d.quantidade_filmes)
  );

  const usaAgregado = registros.length > 0;

  function adicionar(ano, genero, quantidade) {
    if (!contagens.has(ano)) {
      contagens.set(ano, new Map());
    }

    const generos = contagens.get(ano);

    generos.set(
      genero,
      (generos.get(genero) ?? 0) + quantidade
    );
  }

  if (usaAgregado) {
    for (const d of registros) {
      adicionar(
        d.ano,
        d.genero.trim(),
        Math.max(0, d.quantidade_filmes)
      );
    }
  } else {
    const filmes = [...new Map(
      dados.map(d => [d.id_tmdb, d])
    ).values()];

    for (const filme of filmes) {
      if (filme.ano < inicio || filme.ano > fim) continue;

      const generos = generosPorFilme.get(filme.id_tmdb) ?? [];

      for (const genero of generos) {
        adicionar(filme.ano, genero, 1);
      }
    }
  }

  const anos = d3.range(inicio, fim + 1).map(ano => {
    const generos = contagens.get(ano) ?? new Map();

    return {
      ano,
      contagens: generos,
      total: d3.sum(generos.values()),
      disponivel: contagens.has(ano)
    };
  });

  const parcial =
    !usaAgregado ||
    anos.some(d => !d.disponivel) ||
    registros.some(d =>
      String(d.coleta_incompleta).toLowerCase() === 'true'
    );

  return {
    anos,
    fonte: usaAgregado
      ? 'Base agregada do TMDB'
      : 'Base individual de filmes',
    parcial,
    total: d3.sum(anos, d => d.total)
  };
}


function _seriesStreamgraph(d3,listaGeneros,dadosStreamgraph){return(
d3.stack()
  .keys(listaGeneros)
  .value((d, genero) =>
    d.contagens.get(genero) ?? 0
  )
  .order(d3.stackOrderNone)
  .offset(d3.stackOffsetSilhouette)(
    dadosStreamgraph.anos
  )
)}

function _graficoStreamgraph(periodoGeneros,dadosStreamgraph,generosSelecionados,listaGeneros,d3,DOM,coresGeneros,criarTooltip,selecionarGenero,estadoGeneros,Event)
{
  const largura = 928;
  const altura = 680;

  const margem = {
    superior: 80,
    inferior: 200,
    esquerda: 85,
    direita: 30
  };

  const inicioPeriodo = periodoGeneros.inicio;
  const fimPeriodo = periodoGeneros.fim;

  const anos = dadosStreamgraph.anos;

  const anosVisiveis = anos.filter(d =>
    d.ano >= inicioPeriodo &&
    d.ano <= fimPeriodo
  );

  const anosPorAno = new Map(
    anosVisiveis.map(d => [d.ano, d])
  );

  const selecionados = new Set(
    generosSelecionados instanceof Set
      ? [...generosSelecionados]
      : Array.isArray(generosSelecionados)
        ? generosSelecionados
        : generosSelecionados?.generos ?? []
  );

  const ordemGeneros = [
    ...listaGeneros.filter(g => selecionados.has(g)),
    ...listaGeneros.filter(g => !selecionados.has(g))
  ];

  const numero = new Intl.NumberFormat('pt-BR');

  const compacto = new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const percentual = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    maximumFractionDigits: 2
  });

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
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 18)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Evolução histórica dos gêneros');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 47)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('font-weight', '500')
    .attr('fill', '#bf4928')
    .text(periodoGeneros.rotulo);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 65)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      selecionados.size === 0
        ? 'Todos os gêneros'
        : `${selecionados.size} gênero(s) selecionado(s)`
    );

  const fimGrafico = altura - margem.inferior;

  const x = d3.scaleLinear()
    .domain([
      inicioPeriodo - 0.5,
      fimPeriodo + 0.5
    ])
    .range([
      margem.esquerda,
      largura - margem.direita
    ]);

  const dadosEmpilhamento = anos.map(d => ({
    ano: d.ano,
    disponivel: d.disponivel,
    contagens: d.contagens,
    total: d.total
  }));

  const series = d3.stack()
    .keys(ordemGeneros)
    .order(d3.stackOrderNone)
    .offset(d3.stackOffsetNone)
    .value((d, genero) =>
      d.disponivel
        ? Math.max(
            0,
            Number(d.contagens?.get(genero) ?? 0)
          )
        : 0
    )(dadosEmpilhamento);

  const pontosVisiveis = series.flatMap(serie =>
    serie.filter(d =>
      d.data.ano >= inicioPeriodo &&
      d.data.ano <= fimPeriodo &&
      d.data.disponivel
    )
  );

  const maximo = Math.max(
    1,
    d3.max(pontosVisiveis, d => d[1]) ?? 0
  );

  const y = d3.scaleLinear()
    .domain([0, maximo * 1.06])
    .range([
      fimGrafico,
      margem.superior
    ]);

  const quantidadeAnos =
    fimPeriodo - inicioPeriodo + 1;

  const passoTicks =
    quantidadeAnos <= 15 ? 1 :
    quantidadeAnos <= 30 ? 2 :
    quantidadeAnos <= 60 ? 5 : 10;

  const ticks = d3.range(
    inicioPeriodo,
    fimPeriodo + 1,
    passoTicks
  );

  const idClip = DOM.uid('clip-streamgraph').id;

  svg.append('defs')
    .append('clipPath')
    .attr('id', idClip)
    .append('rect')
    .attr('x', margem.esquerda)
    .attr('y', margem.superior)
    .attr(
      'width',
      largura - margem.esquerda - margem.direita
    )
    .attr(
      'height',
      fimGrafico - margem.superior
    );

  const camadaGrafico = svg.append('g')
    .attr('clip-path', `url(#${idClip})`);

  camadaGrafico.append('g')
    .selectAll('rect')
    .data(anosVisiveis.filter(d => !d.disponivel))
    .join('rect')
    .attr('x', d => x(d.ano - 0.5))
    .attr('y', margem.superior)
    .attr('width', d =>
      x(d.ano + 0.5) - x(d.ano - 0.5)
    )
    .attr('height', fimGrafico - margem.superior)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.035)
    .attr('pointer-events', 'none');

  const area = d3.area()
    .x(d => x(d.ano))
    .y0(d => y(d.minimo))
    .y1(d => y(d.maximo))
    .curve(d3.curveMonotoneX);

  const faixas = [];

  for (const serie of series) {
    let segmento = [];

    function salvarSegmento() {
      if (!segmento.length) return;

      if (!segmento.some(d => d.maximo > d.minimo)) {
        segmento = [];
        return;
      }

      const primeiro = segmento[0];
      const ultimo = segmento[segmento.length - 1];

      faixas.push({
        genero: serie.key,
        pontos: [
          {
            ...primeiro,
            ano: Math.max(
              inicioPeriodo - 0.5,
              primeiro.ano - 0.5
            )
          },
          ...segmento,
          {
            ...ultimo,
            ano: Math.min(
              fimPeriodo + 0.5,
              ultimo.ano + 0.5
            )
          }
        ]
      });

      segmento = [];
    }

    for (const ponto of serie) {
      const ano = ponto.data.ano;

      if (
        ano < inicioPeriodo ||
        ano > fimPeriodo
      ) continue;

      if (!ponto.data.disponivel) {
        salvarSegmento();
        continue;
      }

      segmento.push({
        ano,
        minimo: ponto[0],
        maximo: ponto[1]
      });
    }

    salvarSegmento();
  }

  const caminhos = camadaGrafico.append('g')
    .selectAll('path')
    .data(faixas)
    .join('path')
    .attr('d', d => area(d.pontos))
    .attr('fill', d => coresGeneros(d.genero))
    .attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.45
    )
    .style('cursor', 'pointer');

  camadaGrafico.append('line')
    .attr('x1', margem.esquerda)
    .attr('x2', largura - margem.direita)
    .attr('y1', y(0))
    .attr('y2', y(0))
    .attr('stroke', 'currentColor')
    .attr('stroke-width', 1.5)
    .attr('stroke-opacity', 0.55)
    .attr('pointer-events', 'none');

  const eixoX = svg.append('g')
    .attr(
      'transform',
      `translate(0,${fimGrafico})`
    )
    .call(
      d3.axisBottom(x)
        .tickValues(ticks)
        .tickFormat(d3.format('d'))
        .tickSize(0)
        .tickPadding(12)
    );

  eixoX.select('.domain')
    .attr('opacity', 0.18);

  eixoX.selectAll('.tick text')
    .attr('font-size', 11)
    .attr('fill', 'currentColor');

  svg.append('text')
    .attr(
      'x',
      (margem.esquerda + largura - margem.direita) / 2
    )
    .attr('y', fimGrafico + 51)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text('Ano de lançamento');

  const possuiDados = anosVisiveis.some(
    d => d.disponivel
  );

  if (possuiDados) {
    const referencia = Math.max(
      1,
      Math.floor(d3.tickStep(0, maximo, 4))
    );

    const referenciaLimitada = Math.min(
      referencia,
      maximo
    );

    const ySuperior = y(referenciaLimitada);
    const yInferior = y(0);

    const escala = svg.append('g')
      .attr('stroke', 'currentColor')
      .attr('stroke-opacity', 0.4);

    escala.append('line')
      .attr('x1', 65)
      .attr('x2', 65)
      .attr('y1', ySuperior)
      .attr('y2', yInferior);

    escala.selectAll('line.limite')
      .data([ySuperior, yInferior])
      .join('line')
      .attr('x1', 61)
      .attr('x2', 69)
      .attr('y1', d => d)
      .attr('y2', d => d);

    svg.append('text')
      .attr('x', 30)
      .attr('y', (ySuperior + yInferior) / 2 - 3)
      .attr('font-size', 11)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .attr('opacity', 0.7)
      .text(compacto.format(referenciaLimitada));

    svg.append('text')
      .attr('x', 30)
      .attr('y', (ySuperior + yInferior) / 2 + 12)
      .attr('font-size', 10)
      .attr('text-anchor', 'middle')
      .attr('fill', 'currentColor')
      .attr('opacity', 0.6)
      .text('registros');
  } else {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', (margem.superior + fimGrafico) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 13)
      .attr('fill', '#bf4928')
      .text('Dados indisponíveis no período selecionado');
  }

  const legenda = svg.append('g')
    .attr('transform', 'translate(45,552)');

  const colunas = 5;
  const larguraColuna = (largura - 90) / colunas;

  const itens = legenda.selectAll('g')
    .data(listaGeneros)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(
        ${(i % colunas) * larguraColuna},
        ${Math.floor(i / colunas) * 24}
      )`
    )
    .attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d)
        ? 1
        : 0.45
    )
    .style('cursor', 'pointer');

  itens.append('rect')
    .attr('y', -10)
    .attr('width', larguraColuna - 4)
    .attr('height', 23)
    .attr('fill', 'transparent');

  itens.append('rect')
    .attr('x', 0)
    .attr('y', -5)
    .attr('width', 10)
    .attr('height', 10)
    .attr('rx', 2)
    .attr('fill', d => coresGeneros(d));

  itens.append('text')
    .attr('x', 16)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('font-weight', d =>
      selecionados.has(d) ? 'bold' : 'normal'
    )
    .text(d => d);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 30)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      dadosStreamgraph.fonte +
      (dadosStreamgraph.parcial
        ? ' — Dados parciais'
        : '')
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 12)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      dadosStreamgraph.fonte === 'Base agregada do TMDB'
        ? 'Espessura: associações filme-país-gênero. Áreas cinzas: anos sem registros.'
        : 'Espessura: associações filme-gênero. Áreas cinzas: anos sem registros.'
    );

  const tooltip = criarTooltip(
    svg,
    largura,
    altura
  );

  function selecionar(genero, event) {
    tooltip.ocultar();
    selecionarGenero(genero, event);
  }

  caminhos
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(d.genero, event);
    })
    .on('pointermove.tooltip', (event, d) => {
      const [mouseX] = d3.pointer(
        event,
        svg.node()
      );

      const ano = Math.max(
        inicioPeriodo,
        Math.min(
          fimPeriodo,
          Math.round(x.invert(mouseX))
        )
      );

      const registro = anosPorAno.get(ano);

      if (!registro?.disponivel) {
        tooltip.ocultar();
        return;
      }

      const quantidade =
        registro.contagens.get(d.genero) ?? 0;

      const proporcao = registro.total > 0
        ? quantidade / registro.total
        : 0;

      tooltip.mostrar(event, [
        d.genero,
        `Ano: ${ano}`,
        `Registros: ${numero.format(quantidade)}`,
        `Participação: ${percentual.format(proporcao)}`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

  itens
    .on('click', (event, genero) => {
      event.stopPropagation();
      selecionar(genero, event);
    })
    .on('pointermove.tooltip', (event, genero) => {
      const disponiveis = anosVisiveis.filter(
        d => d.disponivel
      );

      if (!disponiveis.length) {
        tooltip.mostrar(event, [
          genero,
          periodoGeneros.rotulo,
          'Dados indisponíveis'
        ]);

        return;
      }

      const quantidade = d3.sum(
        disponiveis,
        d => d.contagens.get(genero) ?? 0
      );

      const total = d3.sum(
        disponiveis,
        d => d.total
      );

      tooltip.mostrar(event, [
        genero,
        periodoGeneros.rotulo,
        `Registros: ${numero.format(quantidade)}`,
        `Participação: ${percentual.format(
          total > 0 ? quantidade / total : 0
        )}`
      ]);
    })
    .on('pointerleave.tooltip', tooltip.ocultar);

  svg.on('click', () => {
    tooltip.ocultar();

    estadoGeneros.value = [];

    estadoGeneros.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  return svg.node();
}


function _dadosNotasGeneros(periodoGeneros,distribuicaoGeneros,listaGeneros,dadosGeneros,dados,generosPorFilme,d3)
{
  const inicio = periodoGeneros.inicio;
  const fim = periodoGeneros.fim;

  const usaAgregado =
    distribuicaoGeneros.fonte === 'Base agregada do TMDB';

  const estatisticas = new Map(
    listaGeneros.map(genero => [
      genero,
      {
        somaNotas: 0,
        quantidade: 0
      }
    ])
  );

  function adicionar(genero, nota, quantidade) {
    const registro = estatisticas.get(genero);

    if (!registro) return;

    registro.somaNotas += nota * quantidade;
    registro.quantidade += quantidade;
  }

  if (usaAgregado) {
    const registros = dadosGeneros.filter(d =>
      d.ano >= inicio &&
      d.ano <= fim &&
      Number.isFinite(d.nota_media) &&
      d.nota_media > 0 &&
      d.nota_media <= 10 &&
      Number.isFinite(d.quantidade_com_nota) &&
      d.quantidade_com_nota > 0
    );

    for (const d of registros) {
      adicionar(
        String(d.genero ?? '').trim(),
        d.nota_media,
        d.quantidade_com_nota
      );
    }
  } else {
    const filmes = [...new Map(
      dados.filter(d =>
        d.ano >= inicio &&
        d.ano <= fim &&
        Number.isFinite(d.nota) &&
        d.nota > 0 &&
        d.nota <= 10
      ).map(d => [d.id_tmdb, d])
    ).values()];

    for (const filme of filmes) {
      const generos = generosPorFilme.get(filme.id_tmdb) ?? [];

      for (const genero of generos) {
        adicionar(genero, filme.nota, 1);
      }
    }
  }

  return listaGeneros.map(genero => {
    const registro = estatisticas.get(genero);

    return {
      genero,
      quantidade: registro.quantidade,
      notaMedia: registro.quantidade > 0
        ? registro.somaNotas / registro.quantidade
        : null
    };
  }).sort((a, b) =>
    (b.notaMedia ?? -1) - (a.notaMedia ?? -1) ||
    d3.ascending(a.genero, b.genero)
  );
}


function _graficoNotasGeneros(dadosNotasGeneros,generosSelecionados,d3,periodoGeneros,coresGeneros,distribuicaoGeneros,criarTooltip,selecionarGenero,estadoGeneros,Event)
{
  const largura = 928;
  const altura = 760;

  const registros = dadosNotasGeneros;
  const selecionados = new Set(generosSelecionados ?? []);
  const registrosPorGenero = new Map(
    registros.map(d => [d.genero, d])
  );

  const generoUnicoSelecionado =
    selecionados.size === 1
      ? [...selecionados][0]
      : null;

  const dadoSelecionado = generoUnicoSelecionado
    ? registrosPorGenero.get(generoUnicoSelecionado)
    : null;

  const possuiDados = registros.some(d =>
    Number.isFinite(d.notaMedia)
  );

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
    .attr('y', 24)
    .attr('text-anchor', 'middle')
    .attr('font-size', 18)
    .attr('font-weight', 'bold')
    .attr('fill', 'currentColor')
    .text('Avaliação média dos gêneros');

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 47)
    .attr('text-anchor', 'middle')
    .attr('font-size', 13)
    .attr('font-weight', '500')
    .attr('fill', '#bf4928')
    .text(periodoGeneros.rotulo);

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', 65)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      selecionados.size === 0
        ? 'Todos os gêneros'
        : `${selecionados.size} gênero(s) selecionado(s)`
    );

  const numero = new Intl.NumberFormat('pt-BR');

  const nota = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const centroX = largura / 2;
  const centroY = 320;

  const anguloInicial = 0;
  const anguloTotal = 2 * Math.PI;

  const raioExterno = 185;
  const espessura = 6.4;
  const espaco = 2.2;

  const dadosArcos = registros.map((d, i) => {
    const raioFora = raioExterno - i * (espessura + espaco);
    const raioDentro = raioFora - espessura;

    return {
      ...d,
      indice: i,
      raioFora,
      raioDentro
    };
  });

  const geradorFundo = d3.arc()
    .startAngle(anguloInicial)
    .endAngle(anguloInicial + anguloTotal);

  const geradorValor = d3.arc()
    .cornerRadius(espessura/2)
    .startAngle(anguloInicial)
    .endAngle(d =>
      anguloInicial +
      (
        Math.max(
          0,
          Math.min(10, d.notaMedia ?? 0)
        ) / 10
      ) * anguloTotal
    );

  const geradorAlvo = d3.arc()
    .startAngle(anguloInicial)
    .endAngle(anguloInicial + anguloTotal);

  const grupoArcos = svg.append('g')
    .attr('transform', `translate(${centroX}, ${centroY})`);

  const marcadorTopo = svg.append('g')
    .attr('transform', `translate(${centroX}, ${centroY})`);

  marcadorTopo.append('line')
    .attr('x1', 0)
    .attr('x2', 0)
    .attr('y1', -(raioExterno + 18))
    .attr('y2', -(raioExterno - 6))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.35)
    .attr('stroke-width', 1.2);

  marcadorTopo.append('text')
    .attr('x', 0)
    .attr('y', -(raioExterno + 28))
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.7)
    .text('0 / 10');

  const arcos = grupoArcos.selectAll('g')
    .data(dadosArcos)
    .join('g')
    .attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.18
    )
    .style('cursor', 'pointer');

  arcos.append('path')
    .attr('d', d => geradorFundo({
      innerRadius: d.raioDentro,
      outerRadius: d.raioFora
    }))
    .attr('fill', 'currentColor')
    .attr('opacity', 0.08);

  arcos.filter(d => Number.isFinite(d.notaMedia))
    .append('path')
    .attr('d', d => geradorValor({
      innerRadius: d.raioDentro,
      outerRadius: d.raioFora,
      notaMedia: d.notaMedia
    }))
    .attr('fill', d => coresGeneros(d.genero))
    .attr('stroke', d =>
      selecionados.has(d.genero)
        ? '#262626'
        : 'none'
    )
    .attr('stroke-width', 1.1);

  arcos.append('path')
    .attr('d', d => geradorAlvo({
      innerRadius: Math.max(0, d.raioDentro - 5),
      outerRadius: d.raioFora + 5
    }))
    .attr('fill', 'transparent');

  const centro = svg.append('g')
    .attr('transform', `translate(${centroX}, ${centroY})`);

  centro.append('circle')
    .attr('r', 34)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.05);

  if (generoUnicoSelecionado && dadoSelecionado) {
    centro.append('text')
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('font-weight', 'bold')
      .attr('fill', 'currentColor')
      .text(generoUnicoSelecionado);

    centro.append('text')
      .attr('y', 9)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('fill',
        Number.isFinite(dadoSelecionado.notaMedia)
          ? coresGeneros(generoUnicoSelecionado)
          : 'currentColor'
      )
      .text(
        Number.isFinite(dadoSelecionado.notaMedia)
          ? `${nota.format(dadoSelecionado.notaMedia)} / 10`
          : 'Sem dados'
      );
  } else if (selecionados.size > 1) {
    centro.append('text')
      .attr('y', -4)
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('font-weight', 'bold')
      .attr('fill', 'currentColor')
      .text(selecionados.size);

    centro.append('text')
      .attr('y', 13)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', 'currentColor')
      .text('selecionados');
  } else {
    centro.append('text')
      .attr('y', -6)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('font-weight', 'bold')
      .attr('fill', 'currentColor')
      .text('Nota');

    centro.append('text')
      .attr('y', 12)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', 'currentColor')
      .text('média');
  }

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', centroY + raioExterno + 32)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text('Quanto mais próximo de um círculo completo, maior a nota média');


  if (!possuiDados) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', centroY)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .attr('opacity', 0.6)
      .text('Nenhuma avaliação disponível para o período');
  }

  const legenda = svg.append('g')
    .attr('transform', 'translate(45, 580)');

  const colunas = 4;
  const larguraColuna = (largura - 90) / colunas;

  const itensLegenda = legenda.selectAll('g')
    .data(dadosArcos)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(
        ${(i % colunas) * larguraColuna},
        ${Math.floor(i / colunas) * 32}
      )`
    )
    .attr('opacity', d =>
      selecionados.size === 0 ||
      selecionados.has(d.genero)
        ? 1
        : 0.25
    )
    .style('cursor', 'pointer');

  itensLegenda.append('rect')
    .attr('y', -12)
    .attr('width', larguraColuna - 6)
    .attr('height', 28)
    .attr('fill', 'transparent');

  itensLegenda.append('rect')
    .attr('x', 0)
    .attr('y', -5)
    .attr('width', 10)
    .attr('height', 10)
    .attr('rx', 2)
    .attr('fill', d => coresGeneros(d.genero));

  itensLegenda.append('text')
    .attr('x', 16)
    .attr('y', -1)
    .attr('font-size', 11)
    .attr('font-weight', d =>
      selecionados.has(d.genero)
        ? 'bold'
        : 'normal'
    )
    .attr('fill', 'currentColor')
    .text(d => d.genero);

  itensLegenda.append('text')
    .attr('x', 16)
    .attr('y', 12)
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(d =>
      Number.isFinite(d.notaMedia)
        ? `${nota.format(d.notaMedia)} / 10`
        : 'Sem dados'
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 30)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      distribuicaoGeneros.fonte +
      (distribuicaoGeneros.parcial ? ' — Dados parciais' : '')
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', altura - 12)
    .attr('text-anchor', 'middle')
    .attr('font-size', 10)
    .attr('fill', 'currentColor')
    .attr('opacity', 0.65)
    .text(
      distribuicaoGeneros.fonte === 'Base agregada do TMDB'
        ? 'Arco proporcional à nota média ponderada pela quantidade de registros com nota.'
        : 'Arco proporcional à nota média dos filmes com nota disponível na base individual.'
    );

  const tooltip = criarTooltip(svg, largura, altura);

  function selecionar(genero, event) {
  tooltip.ocultar();
  selecionarGenero(genero, event);
}

  function mostrarTooltip(event, d) {
    const unidade =
      distribuicaoGeneros.fonte === 'Base agregada do TMDB'
        ? 'Registros com nota'
        : 'Filmes com nota';

    if (!Number.isFinite(d.notaMedia)) {
      tooltip.mostrar(event, [
        d.genero,
        periodoGeneros.rotulo,
        'Nota média indisponível'
      ]);

      return;
    }

    tooltip.mostrar(event, [
      d.genero,
      periodoGeneros.rotulo,
      `${unidade}: ${numero.format(d.quantidade)}`,
      `Nota média: ${nota.format(d.notaMedia)} / 10`
    ]);
  }

  arcos
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(d.genero, event);
    })
    .on('pointermove.tooltip', mostrarTooltip)
    .on('pointerleave.tooltip', tooltip.ocultar);

  itensLegenda
    .on('click', (event, d) => {
      event.stopPropagation();
      selecionar(d.genero, event);
    })
    .on('pointermove.tooltip', mostrarTooltip)
    .on('pointerleave.tooltip', tooltip.ocultar);

  svg.on('click', () => {
    tooltip.ocultar();

    estadoGeneros.value = [];

    estadoGeneros.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  return svg.node();
}


function _dadosPopularidadeGeneros(periodoGeneros,dadosGeneros,listaGeneros,d3)
{
  const inicio = periodoGeneros.inicio;
  const fim = periodoGeneros.fim;

  const registros = dadosGeneros.filter(d =>
    d.ano >= inicio &&
    d.ano <= fim &&
    listaGeneros.includes(String(d.genero ?? '').trim()) &&
    Number.isFinite(d.popularidade_total) &&
    d.popularidade_total >= 0
  );

  const agregados = d3.rollup(
    registros,
    grupo => ({
      popularidade: d3.sum(
        grupo,
        d => d.popularidade_total
      ),
      quantidade: d3.sum(
        grupo,
        d => d.quantidade_filmes_coletados
      ),
      parcial: grupo.some(d =>
        String(d.coleta_incompleta).toLowerCase() === 'true'
      )
    }),
    d => d.genero.trim(),
    d => d.ano
  );

  const anos = d3.range(inicio, fim + 1);

  const series = listaGeneros.map(genero => {
    const registrosGenero = agregados.get(genero);

    const valores = anos.map(ano => {
      const registro = registrosGenero?.get(ano);

      return {
        genero,
        ano,
        popularidade: registro?.popularidade ?? null,
        quantidade: registro?.quantidade ?? null,
        parcial: registro?.parcial ?? false
      };
    });

    return {
      genero,
      valores
    };
  });

  return series;
}


function _modoPopularidadeGeneros(html,Event)
{
  const painel = html`
    <div style="
      display:flex;
      align-items:center;
      justify-content:flex-end;
      gap:10px;
      width:100%;
      max-width:928px;
      margin:8px auto 15px;
      font-family:inherit;
    ">
      <span style="
        font-size:12px;
        opacity:0.7;
      ">
        Visualização
      </span>

      <div style="
        display:flex;
        gap:3px;
        padding:4px;
        border:1px solid rgba(150,105,66,0.25);
        border-radius:8px;
      ">
        <button type="button" data-modo="geral">
          Gráfico geral
        </button>

        <button type="button" data-modo="multiplos">
          Small multiples
        </button>
      </div>
    </div>
  `;

  painel.value = 'geral';

  const botoes = painel.querySelectorAll('button');

  function atualizar() {
    botoes.forEach(botao => {
      const ativo = botao.dataset.modo === painel.value;

      botao.style.padding = '8px 13px';
      botao.style.border = 'none';
      botao.style.borderRadius = '5px';
      botao.style.fontFamily = 'inherit';
      botao.style.fontSize = '12px';
      botao.style.fontWeight = '600';
      botao.style.cursor = 'pointer';
      botao.style.transition = 'background 150ms ease';

      botao.style.background = ativo
        ? '#bf4928'
        : 'transparent';

      botao.style.color = ativo
        ? '#ffffff'
        : 'inherit';

      botao.setAttribute(
        'aria-pressed',
        String(ativo)
      );
    });
  }

  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const novoModo = botao.dataset.modo;

      if (painel.value === novoModo) return;

      painel.value = novoModo;

      atualizar();

      painel.dispatchEvent(
        new Event('input', {bubbles: true})
      );
    });
  });

  atualizar();

  return painel;
}


function _generoEmFocoPopularidade(html)
{
  const controle = html`<input type="hidden">`;
  controle.value = '';
  return controle;
}


function _graficoPopularidadeGeneros(dadosPopularidadeGeneros,periodoGeneros,generoEmFocoPopularidade,generosSelecionados,$0,Event,selecionarGenero,coresGeneros,d3,criarTooltip,html,modoPopularidadeGeneros,estadoGeneros)
{
  const registros = dadosPopularidadeGeneros;
  const inicio = periodoGeneros.inicio;
  const fim = periodoGeneros.fim;
  const foco = generoEmFocoPopularidade;

  const selecionados = new Set(
    generosSelecionados instanceof Set
      ? [...generosSelecionados]
      : Array.isArray(generosSelecionados)
        ? generosSelecionados
        : generosSelecionados?.generos ?? []
  );

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const compacto = new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1
  });

  function alterarFoco(genero) {
    const controle = $0;

    controle.value = genero;

    controle.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  function selecionar(genero, event) {
    if (!selecionados.has(genero) || event.shiftKey) {
      selecionarGenero(genero, event);
    }
  }

  function criarGraficoIndividual(registro, grande = false) {
    const largura = grande ? 1150 : 245;
    const altura = grande ? 650 : 175;

    const margem = grande
      ? {superior: 38, inferior: 78, esquerda: 105, direita: 35}
      : {superior: 15, inferior: 32, esquerda: 45, direita: 12};

    const cor = coresGeneros(registro.genero);

    const valores = registro.valores
      .filter(d => d.ano >= inicio && d.ano <= fim)
      .slice()
      .sort((a, b) => a.ano - b.ano);

    const validos = valores.filter(d =>
      Number.isFinite(d.popularidade)
    );

    const maximo = Math.max(
      1,
      d3.max(validos, d => d.popularidade) ?? 0
    );

    const x = d3.scaleLinear()
      .domain(
        inicio === fim
          ? [inicio - 0.5, fim + 0.5]
          : [inicio, fim]
      )
      .range([
        margem.esquerda,
        largura - margem.direita
      ]);

    const y = d3.scaleLinear()
      .domain([0, maximo * 1.05])
      .nice()
      .range([
        altura - margem.inferior,
        margem.superior
      ]);

    const svg = d3.create('svg')
      .attr('viewBox', [0, 0, largura, altura])
      .attr('width', largura)
      .attr('height', altura)
      .style('display', 'block')
      .style('width', '100%')
      .style('height', 'auto');

    const ticksY = y.ticks(grande ? 6 : 3);

    svg.append('g')
      .selectAll('line')
      .data(ticksY)
      .join('line')
      .attr('x1', margem.esquerda)
      .attr('x2', largura - margem.direita)
      .attr('y1', d => y(d))
      .attr('y2', d => y(d))
      .attr('stroke', 'currentColor')
      .attr('stroke-opacity', 0.1)
      .attr('pointer-events', 'none');

    const linha = d3.line()
      .defined(d =>
        Number.isFinite(d.popularidade)
      )
      .x(d => x(d.ano))
      .y(d => y(d.popularidade))
      .curve(d3.curveLinear);

    svg.append('path')
      .datum(valores)
      .attr('d', linha)
      .attr('fill', 'none')
      .attr('stroke', cor)
      .attr('stroke-width', grande ? 3.5 : 2)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('pointer-events', 'none');

    svg.append('g')
      .selectAll('circle')
      .data(validos)
      .join('circle')
      .attr('cx', d => x(d.ano))
      .attr('cy', d => y(d.popularidade))
      .attr('r', grande
        ? 4
        : fim - inicio <= 15 ? 3 : 1.7
      )
      .attr('fill', cor)
      .attr('pointer-events', 'none');

    const quantidadeAnos = fim - inicio + 1;

    const passo =
      quantidadeAnos <= 15 ? 1 :
      quantidadeAnos <= 35 ? 5 : 10;

    const ticksX = grande
      ? quantidadeAnos === 1
        ? [inicio]
        : d3.range(
            Math.ceil(inicio / passo) * passo,
            fim + 1,
            passo
          )
      : inicio === fim
        ? [inicio]
        : [inicio, fim];

    svg.append('g')
      .attr(
        'transform',
        `translate(0,${altura - margem.inferior})`
      )
      .call(
        d3.axisBottom(x)
          .tickValues(ticksX)
          .tickFormat(d3.format('d'))
          .tickSize(0)
          .tickPadding(7)
      )
      .call(g =>
        g.select('.domain')
          .attr('stroke-opacity', 0.2)
      )
      .call(g =>
        g.selectAll('text')
          .attr('font-size', grande ? 13 : 10)
      );

    svg.append('g')
      .attr(
        'transform',
        `translate(${margem.esquerda},0)`
      )
      .call(
        d3.axisLeft(y)
          .tickValues(ticksY)
          .tickFormat(d => compacto.format(d))
          .tickSize(0)
          .tickPadding(7)
      )
      .call(g =>
        g.select('.domain')
          .attr('stroke-opacity', 0.2)
      )
      .call(g =>
        g.selectAll('text')
          .attr('font-size', grande ? 12 : 9)
      );

    if (grande) {
      svg.append('text')
        .attr('x', largura / 2)
        .attr('y', altura - 13)
        .attr('text-anchor', 'middle')
        .attr('font-size', 14)
        .attr('fill', 'currentColor')
        .text('Ano de lançamento');

      svg.append('text')
        .attr(
          'transform',
          `translate(25,${altura / 2}) rotate(-90)`
        )
        .attr('text-anchor', 'middle')
        .attr('font-size', 14)
        .attr('fill', 'currentColor')
        .text('Popularidade total');
    }

    if (!validos.length) {
      svg.append('text')
        .attr('x', largura / 2)
        .attr('y', altura / 2)
        .attr('text-anchor', 'middle')
        .attr('font-size', grande ? 17 : 11)
        .attr('fill', 'currentColor')
        .attr('opacity', 0.6)
        .text('Sem dados disponíveis');
    }

    const marcador = svg.append('circle')
      .attr('r', grande ? 7 : 5)
      .attr('fill', cor)
      .attr('stroke', '#262626')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0)
      .attr('pointer-events', 'none');

    const guia = svg.append('line')
      .attr('y1', margem.superior)
      .attr('y2', altura - margem.inferior)
      .attr('stroke', cor)
      .attr('stroke-dasharray', '5,5')
      .attr('stroke-opacity', 0.4)
      .attr('opacity', 0)
      .attr('pointer-events', 'none');

    const tooltip = criarTooltip(svg, largura, altura);

    const porAno = new Map(
      validos.map(d => [d.ano, d])
    );

    svg.append('rect')
      .attr('x', margem.esquerda)
      .attr('y', margem.superior)
      .attr(
        'width',
        largura - margem.esquerda - margem.direita
      )
      .attr(
        'height',
        altura - margem.superior - margem.inferior
      )
      .attr('fill', 'transparent')
      .style('cursor', grande ? 'crosshair' : 'pointer')
      .on('pointermove', event => {
        const [mouseX] = d3.pointer(event, svg.node());

        const ano = Math.max(
          inicio,
          Math.min(fim, Math.round(x.invert(mouseX)))
        );

        const ponto = porAno.get(ano);

        if (!ponto) {
          marcador.attr('opacity', 0);
          guia.attr('opacity', 0);
          tooltip.ocultar();
          return;
        }

        marcador
          .attr('cx', x(ponto.ano))
          .attr('cy', y(ponto.popularidade))
          .attr('opacity', 1);

        if (grande) {
          guia
            .attr('x1', x(ponto.ano))
            .attr('x2', x(ponto.ano))
            .attr('opacity', 1);
        }

        tooltip.mostrar(event, [
          registro.genero,
          `Ano: ${ponto.ano}`,
          `Registros: ${numero.format(ponto.quantidade ?? 0)}`,
          `Popularidade total: ${numero.format(ponto.popularidade)}`
        ]);
      })
      .on('pointerleave', () => {
        marcador.attr('opacity', 0);
        guia.attr('opacity', 0);
        tooltip.ocultar();
      });

    return svg.node();
  }

  const painel = html`
    <section class="painel-popularidade-generos">
      <style>
        .painel-popularidade-generos {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          font-family: inherit;
          color: inherit;
        }

        .painel-popularidade-generos * {
          box-sizing: border-box;
        }

        .painel-popularidade-generos .titulo {
          margin: 0;
          text-align: center;
          font-size: 20px;
          font-weight: 700;
        }

        .painel-popularidade-generos .periodo {
          margin: 8px 0 6px;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          color: #bf4928;
        }

        .painel-popularidade-generos .descricao {
          margin: 0 0 24px;
          text-align: center;
          font-size: 11px;
          opacity: 0.65;
        }

        .painel-popularidade-generos .grade {
          display: grid;
          grid-template-columns: repeat(4, minmax(0,1fr));
          gap: 13px;
        }

        .painel-popularidade-generos .cartao {
          display: block;
          min-width: 0;
          width: 100%;
          padding: 13px 9px;
          border: 1px solid rgba(150,105,66,0.22);
          border-radius: 9px;
          background: rgba(150,105,66,0.025);
          color: inherit;
          text-align: left;
          font-family: inherit;
          cursor: pointer;
          transition: border-color 150ms ease;
        }

        .painel-popularidade-generos .cartao:hover {
          border-color: var(--cor-genero);
        }

        .painel-popularidade-generos .cartao.selecionado {
          border: 2px solid var(--cor-genero);
          padding: 12px 8px;
        }

        .painel-popularidade-generos .cartao:focus-visible {
          outline: 2px solid var(--cor-genero);
          outline-offset: 3px;
        }

        .painel-popularidade-generos .cabecalho-cartao {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          min-height: 35px;
          gap: 5px;
        }

        .painel-popularidade-generos .nome {
          font-size: 12px;
          font-weight: 700;
          color: var(--cor-genero);
        }

        .painel-popularidade-generos .maximo {
          font-size: 10px;
          opacity: 0.65;
          white-space: nowrap;
        }

        .painel-popularidade-generos .grafico svg {
          width: 100%;
          height: auto;
          display: block;
        }

        .painel-popularidade-generos .foco {
          width: 100%;
          padding: 20px;
          border: 1px solid rgba(150,105,66,0.22);
          border-radius: 10px;
          background: rgba(150,105,66,0.025);
        }

        .painel-popularidade-generos .cabecalho-foco {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 12px;
        }

        .painel-popularidade-generos .titulo-foco {
          margin: 0;
          font-size: 23px;
          font-weight: 700;
          color: var(--cor-genero);
        }

        .painel-popularidade-generos .info-foco {
          margin: 6px 0 0;
          font-size: 12px;
          opacity: 0.65;
        }

        .painel-popularidade-generos .botao-voltar {
          padding: 10px 16px;
          border: 1px solid #bf4928;
          border-radius: 7px;
          background: #bf4928;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
        }

        .painel-popularidade-generos .botao-voltar:hover {
          background: #702018;
          border-color: #702018;
        }

        .painel-popularidade-generos .rodape {
          margin-top: 20px;
          padding: 13px 5px;
          border-top: 1px solid rgba(150,105,66,0.18);
          font-size: 11px;
          line-height: 1.6;
          text-align: center;
          opacity: 0.7;
        }

        @media (max-width: 750px) {
          .painel-popularidade-generos .grade {
            grid-template-columns: repeat(3, minmax(0,1fr));
          }
        }

        @media (max-width: 550px) {
          .painel-popularidade-generos .grade {
            grid-template-columns: repeat(2, minmax(0,1fr));
          }

          .painel-popularidade-generos .foco {
            padding: 10px;
          }
        }

        @media (max-width: 350px) {
          .painel-popularidade-generos .grade {
            grid-template-columns: 1fr;
          }
        }
      </style>

      <h3 class="titulo">
        Evolução da popularidade dos gêneros
      </h3>

      <p class="periodo">
        ${periodoGeneros.rotulo}
      </p>

      <p class="descricao"></p>

      <div class="conteudo"></div>

      <footer class="rodape">
        Base agregada do TMDB — Coleta em andamento
        ${todosValoresParciais() ? ' — Registros ausentes ou parciais' : ''}
        <div>
          Popularidade total por ano e gênero.
        </div>
      </footer>
    </section>
  `;

  function todosValoresParciais() {
    return registros.some(d =>
      d.valores.some(v =>
        !Number.isFinite(v.popularidade) || v.parcial
      )
    );
  }

  const conteudo = painel.querySelector('.conteudo');
  const descricao = painel.querySelector('.descricao');

  if (modoPopularidadeGeneros === 'multiplos') {
    const registroFoco = foco
      ? registros.find(d => d.genero === foco)
      : null;

    if (registroFoco) {
      const cor = coresGeneros(registroFoco.genero);

      const valores = registroFoco.valores.filter(d =>
        d.ano >= inicio &&
        d.ano <= fim &&
        Number.isFinite(d.popularidade)
      );

      const total = d3.sum(
        valores,
        d => d.popularidade
      );

      descricao.textContent =
        'Visualização ampliada · Apenas o gênero selecionado';

      const ampliacao = html`
        <div class="foco" style="--cor-genero:${cor}">
          <div class="cabecalho-foco">
            <div>
              <h4 class="titulo-foco">
                ${registroFoco.genero}
              </h4>

              <p class="info-foco">
                ${periodoGeneros.rotulo}
                · Popularidade total: ${numero.format(total)}
                · ${valores.length} anos com dados
              </p>
            </div>

            <button class="botao-voltar" type="button">
              ← Voltar aos gêneros
            </button>
          </div>

          <div class="grafico"></div>
        </div>
      `;

      ampliacao.querySelector('.grafico')
        .appendChild(criarGraficoIndividual(registroFoco, true));

      ampliacao.querySelector('.botao-voltar')
        .addEventListener('click', event => {
          event.stopPropagation();
          alterarFoco('');
        });

      conteudo.appendChild(ampliacao);
    } else {
      descricao.textContent =
        'Clique em um gênero para filtrar e ampliar';

      const grade = html`<div class="grade"></div>`;

      for (const registro of registros) {
        const genero = registro.genero;
        const cor = coresGeneros(genero);

        const selecionado = selecionados.has(genero);

        const validos = registro.valores.filter(d =>
          d.ano >= inicio &&
          d.ano <= fim &&
          Number.isFinite(d.popularidade)
        );

        const maximo = d3.max(
          validos,
          d => d.popularidade
        );

        const opacidade =
          !selecionados.size || selecionado
            ? 1
            : 0.5;

        const cartao = html`
          <button
            type="button"
            class="cartao ${selecionado ? 'selecionado' : ''}"
            style="
              --cor-genero:${cor};
              opacity:${opacidade};
            "
          >
            <div class="cabecalho-cartao">
              <span class="nome">${genero}</span>

              <span class="maximo">
                Máx. ${Number.isFinite(maximo)
                  ? compacto.format(maximo)
                  : '—'}
              </span>
            </div>

            <div class="grafico"></div>
          </button>
        `;

        cartao.querySelector('.grafico')
          .appendChild(criarGraficoIndividual(registro));

        cartao.addEventListener('click', event => {
          event.stopPropagation();

          alterarFoco(genero);
          selecionar(genero, event);
        });

        grade.appendChild(cartao);
      }

      conteudo.appendChild(grade);
    }

    return painel;
  }

  descricao.textContent = selecionados.size
    ? `${selecionados.size} gênero(s) selecionado(s)`
    : 'Todos os gêneros';

  const largura = 928;
  const altura = 715;

  const margem = {
    superior: 75,
    inferior: 215,
    esquerda: 85,
    direita: 35
  };

  const fimGrafico = altura - margem.inferior;

  const valoresValidos = registros
    .flatMap(d => d.valores)
    .filter(d =>
      d.ano >= inicio &&
      d.ano <= fim &&
      Number.isFinite(d.popularidade)
    );

  const maximo = Math.max(
    1,
    d3.max(valoresValidos, d => d.popularidade) ?? 0
  );

  const x = d3.scaleLinear()
    .domain(
      inicio === fim
        ? [inicio - 0.5, fim + 0.5]
        : [inicio, fim]
    )
    .range([
      margem.esquerda,
      largura - margem.direita
    ]);

  const y = d3.scaleLinear()
    .domain([0, maximo])
    .nice()
    .range([
      fimGrafico,
      margem.superior
    ]);

  const svg = d3.create('svg')
    .attr('viewBox', [0, 0, largura, altura])
    .attr('width', largura)
    .attr('height', altura)
    .style('width', '100%')
    .style('height', 'auto');

  svg.append('rect')
    .attr('width', largura)
    .attr('height', altura)
    .attr('fill', 'transparent');

  svg.append('g')
    .selectAll('line')
    .data(y.ticks(5))
    .join('line')
    .attr('x1', margem.esquerda)
    .attr('x2', largura - margem.direita)
    .attr('y1', d => y(d))
    .attr('y2', d => y(d))
    .attr('stroke', 'currentColor')
    .attr('stroke-opacity', 0.08);

  const linha = d3.line()
    .defined(d =>
      Number.isFinite(d.popularidade)
    )
    .x(d => x(d.ano))
    .y(d => y(d.popularidade))
    .curve(d3.curveLinear);

  const series = registros.filter(d =>
    d.valores.some(v =>
      v.ano >= inicio &&
      v.ano <= fim &&
      Number.isFinite(v.popularidade)
    )
  );

  const grupos = svg.append('g')
    .selectAll('g')
    .data(series)
    .join('g')
    .attr('opacity', d =>
      !selecionados.size || selecionados.has(d.genero)
        ? 1
        : 0.25
    );

  grupos.append('path')
    .attr('d', d => linha(
      d.valores.filter(v =>
        v.ano >= inicio && v.ano <= fim
      )
    ))
    .attr('fill', 'none')
    .attr('stroke', d => coresGeneros(d.genero))
    .attr('stroke-width', d =>
      selecionados.has(d.genero) ? 3 : 1.8
    )
    .attr('stroke-linecap', 'round')
    .attr('pointer-events', 'none');

  const areasLinhas = grupos.append('path')
    .attr('d', d => linha(
      d.valores.filter(v =>
        v.ano >= inicio && v.ano <= fim
      )
    ))
    .attr('fill', 'none')
    .attr('stroke', 'transparent')
    .attr('stroke-width', 10)
    .attr('pointer-events', 'stroke')
    .style('cursor', 'pointer');

  const pontos = svg.append('g')
    .selectAll('circle')
    .data(valoresValidos)
    .join('circle')
    .attr('cx', d => x(d.ano))
    .attr('cy', d => y(d.popularidade))
    .attr('r', d =>
      selecionados.has(d.genero) ? 4 : 2.5
    )
    .attr('fill', d => coresGeneros(d.genero))
    .attr('opacity', d =>
      !selecionados.size || selecionados.has(d.genero)
        ? 1
        : 0.25
    )
    .style('cursor', 'pointer');

  grupos.filter(d =>
    selecionados.has(d.genero)
  ).raise();

  pontos.filter(d =>
    selecionados.has(d.genero)
  ).raise();

  const ticksX = fim - inicio <= 10
    ? d3.range(inicio, fim + 1)
    : d3.range(
        Math.ceil(inicio / 10) * 10,
        fim + 1,
        10
      );

  svg.append('g')
    .attr('transform', `translate(0,${fimGrafico})`)
    .call(
      d3.axisBottom(x)
        .tickValues(ticksX)
        .tickFormat(d3.format('d'))
        .tickSize(0)
        .tickPadding(8)
    )
    .call(g =>
      g.select('.domain').attr('opacity', 0.2)
    );

  svg.append('g')
    .attr('transform', `translate(${margem.esquerda},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickFormat(d => compacto.format(d))
        .tickSize(0)
        .tickPadding(8)
    )
    .call(g =>
      g.select('.domain').attr('opacity', 0.2)
    );

  svg.append('text')
    .attr('x', largura / 2)
    .attr('y', fimGrafico + 42)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Ano de lançamento');

  svg.append('text')
    .attr(
      'transform',
      `translate(18,${(margem.superior + fimGrafico) / 2}) rotate(-90)`
    )
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('fill', 'currentColor')
    .text('Popularidade total');

  if (!valoresValidos.length) {
    svg.append('text')
      .attr('x', largura / 2)
      .attr('y', (margem.superior + fimGrafico) / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', 14)
      .attr('fill', 'currentColor')
      .text('Nenhum dado disponível para o período');
  }

  const legenda = svg.append('g')
    .attr('transform', 'translate(45,570)');

  const larguraColuna = (largura - 90) / 5;

  const itens = legenda.selectAll('g')
    .data(registros)
    .join('g')
    .attr('transform', (d, i) =>
      `translate(${(i % 5) * larguraColuna},${Math.floor(i / 5) * 24})`
    )
    .attr('opacity', d =>
      !selecionados.size || selecionados.has(d.genero)
        ? 1
        : 0.25
    )
    .style('cursor', 'pointer');

  itens.append('rect')
    .attr('y', -10)
    .attr('width', larguraColuna - 4)
    .attr('height', 23)
    .attr('fill', 'transparent');

  itens.append('line')
    .attr('x2', 15)
    .attr('stroke', d => coresGeneros(d.genero))
    .attr('stroke-width', 3);

  itens.append('text')
    .attr('x', 22)
    .attr('y', 4)
    .attr('font-size', 11)
    .attr('fill', 'currentColor')
    .attr('font-weight', d =>
      selecionados.has(d.genero) ? 'bold' : 'normal'
    )
    .text(d => d.genero);

  const tooltip = criarTooltip(svg, largura, altura);

  function mostrarTooltip(event, d) {
    if (!Number.isFinite(d.popularidade)) {
      tooltip.ocultar();
      return;
    }

    tooltip.mostrar(event, [
      d.genero,
      `Ano: ${d.ano}`,
      `Registros: ${numero.format(d.quantidade ?? 0)}`,
      `Popularidade total: ${numero.format(d.popularidade)}`
    ]);
  }

  pontos
    .on('click', (event, d) => {
      event.stopPropagation();
      tooltip.ocultar();
      selecionarGenero(d.genero, event);
    })
    .on('pointermove', mostrarTooltip)
    .on('pointerleave', tooltip.ocultar);

  areasLinhas
    .on('click', (event, d) => {
      event.stopPropagation();
      tooltip.ocultar();
      selecionarGenero(d.genero, event);
    })
    .on('pointermove', (event, d) => {
      const [mouseX] = d3.pointer(event, svg.node());

      const ano = Math.max(
        inicio,
        Math.min(fim, Math.round(x.invert(mouseX)))
      );

      const ponto = d.valores.find(v =>
        v.ano === ano &&
        Number.isFinite(v.popularidade)
      );

      if (ponto) {
        mostrarTooltip(event, ponto);
      } else {
        tooltip.ocultar();
      }
    })
    .on('pointerleave', tooltip.ocultar);

  itens
    .on('click', (event, d) => {
      event.stopPropagation();
      tooltip.ocultar();
      selecionarGenero(d.genero, event);
    })
    .on('pointermove', (event, d) => {
      const validos = d.valores.filter(v =>
        v.ano >= inicio &&
        v.ano <= fim &&
        Number.isFinite(v.popularidade)
      );

      tooltip.mostrar(event, validos.length
        ? [
            d.genero,
            periodoGeneros.rotulo,
            `Registros: ${numero.format(d3.sum(validos, v => v.quantidade ?? 0))}`,
            `Popularidade total: ${numero.format(d3.sum(validos, v => v.popularidade))}`
          ]
        : [
            d.genero,
            periodoGeneros.rotulo,
            'Dados indisponíveis'
          ]
      );
    })
    .on('pointerleave', tooltip.ocultar);

  svg.on('click', () => {
    tooltip.ocultar();

    estadoGeneros.value = [];

    estadoGeneros.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  });

  conteudo.appendChild(svg.node());

  return painel;
}


function _selecionarGenero(estadoGeneros,Event){return(
(genero, event) => {
  const selecao = new Set(estadoGeneros.value ?? []);

  if (event.shiftKey) {
    if (selecao.has(genero)) {
      selecao.delete(genero);
    } else {
      selecao.add(genero);
    }
  } else {
    if (selecao.size === 1 && selecao.has(genero)) {
      selecao.clear();
    } else {
      selecao.clear();
      selecao.add(genero);
    }
  }

  estadoGeneros.value = [...selecao];

  estadoGeneros.dispatchEvent(
    new Event('input', {bubbles: true})
  );
}
)}

function _melhoresFilmesGeneros(pontuacaoFilmes,d3,generosPorFilme,listaGeneros)
{
  const melhores = new Map();

  const ranking = [...pontuacaoFilmes].sort((a, b) =>
    b.pontuacao - a.pontuacao ||
    b.nota - a.nota ||
    b.popularidade - a.popularidade ||
    b.lucro - a.lucro ||
    d3.ascending(a.id_tmdb, b.id_tmdb)
  );

  for (const filme of ranking) {
    const generos = generosPorFilme.get(filme.id_tmdb) ?? [];

    for (const genero of generos) {
      if (!melhores.has(genero)) {
        melhores.set(genero, filme);
      }
    }
  }

  return listaGeneros.map(genero => ({
    genero,
    filme: melhores.get(genero) ?? null
  }));
}


function _criarCardGenero(coresGeneros,html){return(
({genero, filme}) => {
  const cor = coresGeneros(genero);

  const numero = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2
  });

  const decimal = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const moeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  const formatar = valor =>
    Number.isFinite(valor)
      ? numero.format(valor)
      : 'Indisponível';

  const textoValido = valor => {
    const texto = String(valor ?? '').trim();

    return !['', '-', 'false', 'null', 'undefined']
      .includes(texto.toLowerCase());
  };

  function criarPosterVazio() {
    return html`
      <div style="
        width: 100%;
        aspect-ratio: 2 / 3;
        background: #262626;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
      ">
        Sem pôster
      </div>
    `;
  }

  const url = String(filme?.poster_url ?? '').trim();

  const posterValido = /^https?:\/\//i.test(url);

  const poster = posterValido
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
            border-radius: 8px;
            display: block;
          "
        >
      `
    : criarPosterVazio();

  if (posterValido) {
    poster.addEventListener('error', () => {
      poster.replaceWith(criarPosterVazio());
    }, {once: true});
  }

  const componentes = filme ? [
    {
      titulo: 'Nota',
      valor: filme.percentilNota,
      peso: '30%'
    },
    {
      titulo: 'Popularidade',
      valor: filme.percentilPopularidade,
      peso: '50%'
    },
    {
      titulo: 'Lucro',
      valor: filme.percentilLucro,
      peso: '20%'
    }
  ] : [];

  return html`
    <article style="
      width: 100%;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    ">

      <h3 style="
        margin: 0;
        font-size: 16px;
        color: ${cor};
      ">
        ${genero}
      </h3>

      ${poster}

      <div style="
        height: 4px;
        background: ${cor};
        border-radius: 4px;
      "></div>

      <h3 style="
        margin: 4px 0 0;
        font-size: 17px;
        line-height: 1.3;
      ">
        ${filme?.titulo ?? 'Nenhum filme disponível'}
      </h3>

      <small>
        ${filme?.ano ?? 'Ano indisponível'}
      </small>

      <div>

        <small>Nota CineTimeline</small>

        <div style="
          display: flex;
          align-items: baseline;
          gap: 5px;
        ">

          <strong style="
            font-size: 28px;
            color: ${cor};
          ">
            ${Number.isFinite(filme?.pontuacao)
              ? Math.round(filme.pontuacao)
              : '—'}
          </strong>

          <small>/ 100</small>

        </div>

      </div>

      <small>
        Nota TMDB:
        ${Number.isFinite(filme?.nota)
          ? decimal.format(filme.nota)
          : '—'} / 10
      </small>

      ${filme ? html`

        <details style="
          font-size: 13px;
          line-height: 1.5;
        ">

          <summary style="cursor: pointer;">
            Ver detalhes
          </summary>

          <p>
            <strong>Direção:</strong>
            ${textoValido(filme.diretores)
              ? filme.diretores
              : 'Indisponível'}
          </p>

          <p>
            <strong>Popularidade:</strong>
            ${formatar(filme.popularidade)}
          </p>

          <p>
            <strong>Orçamento:</strong>
            ${moeda.format(filme.orcamento_usd)}
          </p>

          <p>
            <strong>Bilheteria:</strong>
            ${moeda.format(filme.bilheteria_usd)}
          </p>

          <p>
            <strong>
              ${filme.lucro >= 0 ? 'Lucro:' : 'Prejuízo:'}
            </strong>
            ${moeda.format(Math.abs(filme.lucro))}
          </p>

          <p>
            <strong>Duração:</strong>
            ${Number.isFinite(filme.duracao_min)
              ? `${formatar(filme.duracao_min)} min`
              : 'Indisponível'}
          </p>

          <p>
            <strong>Composição da pontuação</strong>
          </p>

          ${componentes.map(d => html`

            <div style="margin-bottom: 10px;">

              <div style="
                display: flex;
                justify-content: space-between;
                font-size: 11px;
              ">
                <span>${d.titulo} (peso: ${d.peso})</span>
                <span>${decimal.format(d.valor)}</span>
              </div>

              <div style="
                height: 6px;
                background: #80808033;
                border-radius: 4px;
                overflow: hidden;
                margin-top: 4px;
              ">

                <div style="
                  width: ${d.valor}%;
                  height: 100%;
                  background: ${cor};
                  border-radius: 4px;
                "></div>

              </div>

            </div>

          `)}

          <p>
            <strong>Sinopse:</strong>
            ${textoValido(filme.sinopse)
              ? filme.sinopse
              : 'Sinopse indisponível'}
          </p>

        </details>

      ` : null}

    </article>
  `;
}
)}

function _galeriaGeneros(melhoresFilmesGeneros,criarCardGenero,html)
{
  const cards = melhoresFilmesGeneros.map(
    criarCardGenero
  );

  return html`
    <section style="
      width: 100%;
      max-width: 1040px;
      margin: 0 auto;
      padding: 24px 0;
    ">

      <h2 style="
        text-align: center;
        margin-bottom: 8px;
      ">
        Os grandes filmes de cada gênero
      </h2>

      <p style="
        text-align: center;
        margin-bottom: 32px;
        opacity: 0.7;
      ">
        Os filmes mais bem avaliados de cada gênero
        ao longo da história disponível no CineTimeline.
      </p>

      <div style="
        display: grid;
        grid-template-columns:
          repeat(auto-fill, minmax(min(100%, 205px), 1fr));
        gap: 32px 20px;
        align-items: start;
      ">
        ${cards}
      </div>

      <p style="
        text-align: center;
        font-size: 12px;
        opacity: 0.6;
        margin-top: 32px;
      ">
        Fonte: base individual de filmes do CineTimeline.
        Classificação por nota, com desempate por popularidade.
      </p>

    </section>
  `;
}


function _pontuacaoFilmes(dados,d3)
{
  const filmes = [...new Map(
    dados.filter(d =>
      d.ano >= 1900 &&
      d.ano <= 2026 &&
      Number.isFinite(d.nota) &&
      d.nota > 0 &&
      d.nota <= 10 &&
      Number.isFinite(d.popularidade) &&
      d.popularidade >= 0 &&
      Number.isFinite(d.orcamento_usd) &&
      d.orcamento_usd > 0 &&
      Number.isFinite(d.bilheteria_usd) &&
      d.bilheteria_usd > 0
    ).map(d => [d.id_tmdb, d])
  ).values()].map(d => ({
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

    const esquerda = d3.bisectLeft(valores, valor);
    const direita = d3.bisectRight(valores, valor);

    const posicao = (esquerda + direita - 1) / 2;

    return 100 * posicao / (valores.length - 1);
  }

  return filmes.map(filme => {
    const percentilNota = percentil(
      notas,
      filme.nota
    );

    const percentilPopularidade = percentil(
      popularidades,
      filme.popularidade
    );

    const percentilLucro = percentil(
      lucros,
      filme.lucro
    );

    const pontuacao =
      0.4 * percentilNota +
      0.3 * percentilPopularidade +
      0.3 * percentilLucro;

    return {
      ...filme,
      percentilNota,
      percentilPopularidade,
      percentilLucro,
      pontuacao
    };
  });
}


export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["generos.csv", {url: new URL("./files/generos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}],
    ["estatisticas_completas.csv", {url: new URL("./files/estatisticas_completas.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("dados")).define("dados", ["FileAttachment","generosPorFilme"], _dados);
  main.variable(observer("generosFilmes")).define("generosFilmes", ["FileAttachment"], _generosFilmes);
  main.variable(observer("dadosGeneros")).define("dadosGeneros", ["FileAttachment"], _dadosGeneros);
  main.variable(observer("generosPorFilme")).define("generosPorFilme", ["listaGeneros","generosFilmes","d3"], _generosPorFilme);
  main.variable(observer("dadosGrafo")).define("dadosGrafo", ["dados","generosPorFilme"], _dadosGrafo);
  main.variable(observer()).define(["dadosGrafo"], _7);
  main.variable(observer("criarTooltip")).define("criarTooltip", ["d3"], _criarTooltip);
  main.variable(observer("grafoGeneros")).define("grafoGeneros", ["dadosGrafo","d3","estadoGeneros","Event","coresGeneros","criarTooltip","invalidation"], _grafoGeneros);
  main.variable(observer("periodosGeneros")).define("periodosGeneros", ["d3"], _periodosGeneros);
  main.variable(observer("listaGeneros")).define("listaGeneros", ["d3"], _listaGeneros);
  main.variable(observer("coresGeneros")).define("coresGeneros", ["d3","listaGeneros"], _coresGeneros);
  main.variable(observer("distribuicaoGeneros")).define("distribuicaoGeneros", ["dadosGeneros","periodoGeneros","listaGeneros","dados","generosPorFilme","d3"], _distribuicaoGeneros);
  main.variable(observer("quantidadeBolinhas")).define("quantidadeBolinhas", ["distribuicaoGeneros","d3"], _quantidadeBolinhas);
  main.variable(observer("estadoGeneros")).define("estadoGeneros", _estadoGeneros);
  main.variable(observer("generosSelecionados")).define("generosSelecionados", ["Generators","estadoGeneros"], _generosSelecionados);
  main.variable(observer("viewof periodoGeneros")).define("viewof periodoGeneros", ["Inputs","periodosGeneros"], _periodoGeneros);
  main.variable(observer("periodoGeneros")).define("periodoGeneros", ["Generators", "viewof periodoGeneros"], (G, _) => G.input(_));
  main.variable(observer("graficoBolinhas")).define("graficoBolinhas", ["generosSelecionados","d3","periodoGeneros","quantidadeBolinhas","coresGeneros","distribuicaoGeneros","criarTooltip","selecionarGenero","estadoGeneros","Event"], _graficoBolinhas);
  main.variable(observer("dadosStreamgraph")).define("dadosStreamgraph", ["dadosGeneros","listaGeneros","dados","generosPorFilme","d3"], _dadosStreamgraph);
  main.variable(observer("seriesStreamgraph")).define("seriesStreamgraph", ["d3","listaGeneros","dadosStreamgraph"], _seriesStreamgraph);
  main.variable(observer("graficoStreamgraph")).define("graficoStreamgraph", ["periodoGeneros","dadosStreamgraph","generosSelecionados","listaGeneros","d3","DOM","coresGeneros","criarTooltip","selecionarGenero","estadoGeneros","Event"], _graficoStreamgraph);
  main.variable(observer("dadosNotasGeneros")).define("dadosNotasGeneros", ["periodoGeneros","distribuicaoGeneros","listaGeneros","dadosGeneros","dados","generosPorFilme","d3"], _dadosNotasGeneros);
  main.variable(observer("graficoNotasGeneros")).define("graficoNotasGeneros", ["dadosNotasGeneros","generosSelecionados","d3","periodoGeneros","coresGeneros","distribuicaoGeneros","criarTooltip","selecionarGenero","estadoGeneros","Event"], _graficoNotasGeneros);
  main.variable(observer("dadosPopularidadeGeneros")).define("dadosPopularidadeGeneros", ["periodoGeneros","dadosGeneros","listaGeneros","d3"], _dadosPopularidadeGeneros);
  main.variable(observer("viewof modoPopularidadeGeneros")).define("viewof modoPopularidadeGeneros", ["html","Event"], _modoPopularidadeGeneros);
  main.variable(observer("modoPopularidadeGeneros")).define("modoPopularidadeGeneros", ["Generators", "viewof modoPopularidadeGeneros"], (G, _) => G.input(_));
  main.variable(observer("viewof generoEmFocoPopularidade")).define("viewof generoEmFocoPopularidade", ["html"], _generoEmFocoPopularidade);
  main.variable(observer("generoEmFocoPopularidade")).define("generoEmFocoPopularidade", ["Generators", "viewof generoEmFocoPopularidade"], (G, _) => G.input(_));
  main.variable(observer("graficoPopularidadeGeneros")).define("graficoPopularidadeGeneros", ["dadosPopularidadeGeneros","periodoGeneros","generoEmFocoPopularidade","generosSelecionados","viewof generoEmFocoPopularidade","Event","selecionarGenero","coresGeneros","d3","criarTooltip","html","modoPopularidadeGeneros","estadoGeneros"], _graficoPopularidadeGeneros);
  main.variable(observer("selecionarGenero")).define("selecionarGenero", ["estadoGeneros","Event"], _selecionarGenero);
  main.variable(observer("melhoresFilmesGeneros")).define("melhoresFilmesGeneros", ["pontuacaoFilmes","d3","generosPorFilme","listaGeneros"], _melhoresFilmesGeneros);
  main.variable(observer("criarCardGenero")).define("criarCardGenero", ["coresGeneros","html"], _criarCardGenero);
  main.variable(observer("galeriaGeneros")).define("galeriaGeneros", ["melhoresFilmesGeneros","criarCardGenero","html"], _galeriaGeneros);
  main.variable(observer("pontuacaoFilmes")).define("pontuacaoFilmes", ["dados","d3"], _pontuacaoFilmes);
  return main;
}
