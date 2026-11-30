import {abas} from './manifest.js';

import {
  criarPaginaGeografia,
  observarPaisGeografia,
  configurarScrollytellingGeografia
} from './geografia.js';

import {
  criarPaginaGeneros,
  configurarScrollytellingGeneros
} from './generos.js';

import {
  criarPaginaEconomia,
  configurarScrollytellingEconomia
} from './economia.js';

import {
  criarPaginaPopularidade,
  configurarScrollytellingPopularidade
} from './popularidade.js';


import {
  criarPaginaPessoas,
  configurarScrollytellingPessoas
} from './pessoas.js';


import {
  criarPaginaPanorama,
  configurarScrollytellingPanorama
} from './panorama.js';


const barra = document.querySelector('#navegacao');
const paginas = document.querySelector('#abas');
const instancias = new Map();
const carregarTarefas = new Map();

let ativa = null;

function elemento(tag, classe, conteudo = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  no.textContent = conteudo;
  return no;
}

function criarSlot(celula, aba) {
  const cartao = elemento(
    'article',
    `visualizacao ${celula.controle ? 'visualizacao--controle' : ''}`
  );

  cartao.dataset.celula = celula.nome;
  cartao.dataset.aba = aba.id;

  const topo = elemento('div', 'visualizacao__topo');

  const etiqueta = elemento(
    'span',
    'visualizacao__etiqueta',
    celula.controle ? 'Controle interativo' : 'Visualização Observable'
  );

  const nome = elemento('span', 'visualizacao__nome', celula.nome);

  topo.append(etiqueta, nome);

  const host = elemento('div', 'visualizacao__host');
  host.dataset.observable = celula.nome;

  const aviso = elemento('div', 'visualizacao__espera');

  aviso.append(
    elemento('strong', '', 'Aguardando integração do notebook'),
    elemento(
      'p',
      '',
      `Esta área exibirá a célula “${celula.nome}” assim que o módulo Observable desta aba for adicionado.`
    )
  );

  host.append(aviso);
  cartao.append(topo, host);

  return cartao;
}

function criarPaginaExplorador(aba) {
  const pagina = elemento('section', 'pagina pagina--explorador');

  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento('div', 'pagina__intro');

  const titulo = elemento('h2', 'pagina__titulo', aba.chamada);
  titulo.id = 'titulo-explorador';

  intro.append(
    elemento('div', 'eyebrow', '01 / EXPLORADOR DE FILMES'),
    titulo,
    elemento('p', 'pagina__descricao', aba.resumo)
  );

  const explorador = elemento('div', 'explorador');

  const pesquisa = elemento('div', 'explorador__pesquisa');

  const label = elemento(
    'label',
    'explorador__label',
    'Pesquisar no CineTimeline'
  );

  label.htmlFor = 'busca-filmes';

  const input = document.createElement('input');

  input.id = 'busca-filmes';
  input.type = 'search';
  input.placeholder = 'Filme, ator ou diretor...';
  input.autocomplete = 'off';
  input.disabled = true;

  pesquisa.append(label, input);

  const resultados = elemento('div', 'explorador__resultados');

  resultados.id = 'resultados-filmes';
  resultados.setAttribute('aria-live', 'polite');

  const destaque = elemento('div', 'explorador__destaque');

  const tituloDestaque = elemento(
    'h3',
    'explorador__destaque-titulo',
    'Uma viagem pela história do cinema'
  );

  const descricaoDestaque = elemento(
    'p',
    'explorador__destaque-descricao',
    'Conheça os filmes que marcaram cada ano, de 1900 a 2026.'
  );

  const painelDestaque = elemento(
    'div',
    'explorador__painel-observable'
  );

  painelDestaque.dataset.observable = 'painelFilme';
  painelDestaque.textContent = 'Carregando visualização...';

  const destaqueFixo = elemento(
    'div',
    'explorador__destaque-fixo'
  );

  const controlePrioridade = elemento(
    'div',
    'explorador__prioridade'
  );

  controlePrioridade.dataset.observable = 'viewof prioridade';

  const layoutDestaque = elemento(
    'div',
    'explorador__destaque-layout'
  );

  const timeline = elemento('aside', 'explorador__timeline');
  const trilho = elemento('div', 'explorador__trilho');

  const marcadorAtual = elemento(
    'div',
    'explorador__marcador-atual'
  );

  const anoVisivel = elemento(
    'span',
    'explorador__ano-atual',
    '1900'
  );

  marcadorAtual.append(anoVisivel);
  trilho.append(marcadorAtual);
  timeline.append(trilho);

  layoutDestaque.append(timeline, painelDestaque);

  const botaoReproducao = elemento(
    'button',
    'explorador__reproduzir',
    'Reproduzir história'
  );

  botaoReproducao.type = 'button';
  botaoReproducao.setAttribute('aria-pressed', 'false');

  destaqueFixo.append(
    tituloDestaque,
    descricaoDestaque,
    controlePrioridade,
    botaoReproducao,
    layoutDestaque
  );

  destaque.append(destaqueFixo);

  explorador.append(
    pesquisa,
    resultados,
    destaque
  );

  pagina.append(intro, explorador);

  let filmes = [];
  let atores = [];
  let diretores = [];

  function normalizar(valor) {
    return String(valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function textoValido(valor) {
    const texto = String(valor ?? '').trim();

    if (
      !texto ||
      ['nan', 'null', 'none', 'false', '-'].includes(
        texto.toLowerCase()
      )
    ) {
      return '';
    }

    return texto;
  }

  function separarNomes(valor) {
    if (Array.isArray(valor)) {
      return valor.map(textoValido).filter(Boolean);
    }

    const texto = textoValido(valor);

    if (!texto) return [];

    return texto
      .split(/\s*[,;|]\s*/)
      .map(nome =>
        nome.replace(/^[\s"'[\]]+|[\s"'[\]]+$/g, '').trim()
      )
      .filter(Boolean);
  }

  function formatarValor(valor) {
    const texto = textoValido(valor);

    if (!texto) return 'Não informado';

    const numero = Number(texto);

    return Number.isFinite(numero)
      ? numero.toLocaleString('pt-BR', {
          maximumFractionDigits: 2
        })
      : 'Não informado';
  }

  function formatarData(valor) {
    const texto = textoValido(valor);

    if (!texto) return 'Não informado';

    const formatoIso = texto.match(
      /^(\d{4})-(\d{2})-(\d{2})/
    );

    if (formatoIso) {
      const [, ano, mes, dia] = formatoIso;
      return `${dia}/${mes}/${ano}`;
    }

    return texto;
  }

  function formatarGeneros(valor) {
    if (Array.isArray(valor)) {
      return valor.join(', ') || 'Não informado';
    }

    return textoValido(valor) || 'Não informado';
  }

  function imagemPoster(filme) {
    const caminho = textoValido(filme.poster_url);

    if (/^https?:\/\//i.test(caminho)) {
      return caminho;
    }

    if (caminho.startsWith('/')) {
      return `https://image.tmdb.org/t/p/w342${caminho}`;
    }

    return '';
  }

  function indexarPessoas(registros, campo) {
    const mapa = new Map();

    registros.forEach(filme => {
      const nomes = separarNomes(filme[campo]);

      nomes.forEach(nome => {
        const chave = normalizar(nome);

        if (!chave) return;

        if (!mapa.has(chave)) {
          mapa.set(chave, {
            nome,
            busca: chave,
            filmes: new Set()
          });
        }

        mapa.get(chave).filmes.add(filme.id_tmdb);
      });
    });

    return [...mapa.values()]
      .map(pessoa => ({
        nome: pessoa.nome,
        busca: pessoa.busca,
        quantidade: pessoa.filmes.size
      }))
      .sort((a, b) =>
        b.quantidade - a.quantidade ||
        a.nome.localeCompare(b.nome, 'pt-BR')
      );
  }

  function criarCampo(rotulo, valor) {
    const campo = elemento(
      'div',
      rotulo === 'Nota TMDB'
        ? 'campo campo-nota'
        : 'campo'
    );

    campo.append(
      elemento('div', 'rotulo', rotulo),
      elemento('div', 'valor', valor)
    );

    return campo;
  }

  const modal = document.createElement('dialog');

  modal.className = 'popup-filme';
  modal.setAttribute('aria-label', 'Detalhes do filme');

  pagina.append(modal);

  function fecharPopup() {
    if (modal.open) {
      modal.close();
    }
  }

  modal.addEventListener('click', event => {
    if (event.target === modal) {
      fecharPopup();
    }
  });

  function abrirPopupFilme(filme) {
    modal.replaceChildren();

    const cartao = elemento(
      'div',
      'cartao-popup-popularidade'
    );

    const topo = elemento('div', 'topo');
    const cabecalho = document.createElement('div');

    const subtitulo = elemento(
      'span',
      'subtitulo',
      'Detalhes do filme'
    );

    const tituloFilme = elemento(
      'h3',
      '',
      filme.titulo || 'Filme sem título'
    );

    cabecalho.append(subtitulo, tituloFilme);

    const fechar = elemento(
      'button',
      'fechar',
      '×'
    );

    fechar.type = 'button';
    fechar.setAttribute('aria-label', 'Fechar detalhes');
    fechar.addEventListener('click', fecharPopup);

    topo.append(cabecalho, fechar);

    const corpo = elemento('div', 'corpo');
    const poster = imagemPoster(filme);

    if (poster) {
      const imagem = document.createElement('img');

      imagem.className = 'poster';
      imagem.src = poster;
      imagem.alt = `Pôster de ${filme.titulo}`;
      imagem.loading = 'lazy';

      corpo.append(imagem);
    } else {
      corpo.append(
        elemento(
          'div',
          'poster poster-vazio',
          'Pôster indisponível'
        )
      );
    }

    const detalhes = elemento('div', 'detalhes');

    const informacoes = [
      [
        'Data de lançamento',
        formatarData(filme.data_lancamento)
      ],
      [
        'Nota TMDB',
        `${formatarValor(filme.nota)} / 10`
      ],
      [
        'Popularidade',
        formatarValor(filme.popularidade)
      ],
      [
        'Gêneros',
        formatarGeneros(filme.generos)
      ],
      [
        'Duração',
        textoValido(filme.duracao_min)
          ? `${formatarValor(filme.duracao_min)} min`
          : 'Não informado'
      ],
      [
        'País',
        textoValido(filme.codigos_paises) ||
        'Não informado'
      ]
    ];

    informacoes.forEach(([rotulo, valor]) => {
      detalhes.append(criarCampo(rotulo, valor));
    });

    corpo.append(detalhes);

    const rodape = elemento(
      'div',
      'rodape',
      'Nota e popularidade conforme os dados do TMDB. A popularidade é um índice da plataforma, não uma avaliação de qualidade.'
    );

    cartao.append(topo, corpo, rodape);
    modal.append(cartao);

    if (!modal.open) {
      modal.showModal();
    }

    fechar.focus();
  }

  function criarGrupo(titulo, quantidade) {
    const grupo = elemento(
      'section',
      'explorador__grupo'
    );

    const cabecalho = elemento(
      'div',
      'explorador__grupo-topo'
    );

    cabecalho.append(
      elemento('h3', '', titulo),
      elemento(
        'span',
        'explorador__contador',
        `${quantidade.toLocaleString('pt-BR')} resultados`
      )
    );

    grupo.append(cabecalho);

    return grupo;
  }

  function criarCardFilme(filme) {
    const card = elemento(
      'button',
      'explorador__filme'
    );

    card.type = 'button';

    card.setAttribute(
      'aria-label',
      `Ver detalhes de ${filme.titulo}`
    );

    const poster = elemento(
      'div',
      'explorador__poster'
    );

    const url = imagemPoster(filme);

    if (url) {
      const imagem = document.createElement('img');

      imagem.src = url;
      imagem.alt = `Pôster de ${filme.titulo}`;
      imagem.loading = 'lazy';

      poster.append(imagem);
    } else {
      poster.append(
        elemento('span', '', 'Pôster indisponível')
      );
    }

    const informacoes = elemento(
      'div',
      'explorador__filme-info'
    );

    informacoes.append(
      elemento(
        'h4',
        '',
        filme.titulo || 'Sem título'
      ),
      elemento(
        'span',
        '',
        filme.ano || 'Ano desconhecido'
      )
    );

    card.append(poster, informacoes);

    card.addEventListener('click', () => {
      abrirPopupFilme(filme);
    });

    return card;
  }

  function criarGrupoPessoas(titulo, pessoas) {
    const grupo = criarGrupo(
      titulo,
      pessoas.length
    );

    const lista = elemento(
      'div',
      'explorador__lista-pessoas'
    );

    if (!pessoas.length) {
      lista.append(
        elemento(
          'p',
          'explorador__sem-resultados',
          'Nenhum resultado encontrado.'
        )
      );
    }

    pessoas.slice(0, 8).forEach(pessoa => {
      const botao = elemento(
        'button',
        'explorador__pessoa'
      );

      botao.type = 'button';

      botao.append(
        elemento(
          'span',
          'explorador__pessoa-nome',
          pessoa.nome
        ),
        elemento(
          'span',
          'explorador__pessoa-quantidade',
          `${pessoa.quantidade} filmes`
        )
      );

      botao.addEventListener('click', () => {
        input.value = pessoa.nome;

        input.dispatchEvent(
          new Event('input', {bubbles: true})
        );

        input.focus();
      });

      lista.append(botao);
    });

    grupo.append(lista);

    return grupo;
  }

  function atualizarResultados() {
    const termo = normalizar(input.value);

    resultados.replaceChildren();

    if (!termo) {
      resultados.append(
        elemento(
          'p',
          'explorador__mensagem',
          'Digite um título, nome de ator ou diretor para começar.'
        )
      );

      return;
    }

    const filmesEncontrados = filmes
      .filter(filme =>
        filme.buscaTitulo.includes(termo) ||
        filme.buscaCreditos.includes(termo)
      )
      .sort((a, b) =>
        Number(b.buscaTitulo.includes(termo)) -
        Number(a.buscaTitulo.includes(termo))
      );

    const atoresEncontrados = atores.filter(
      pessoa => pessoa.busca.includes(termo)
    );

    const diretoresEncontrados = diretores.filter(
      pessoa => pessoa.busca.includes(termo)
    );

    const grupoFilmes = criarGrupo(
      'Filmes',
      filmesEncontrados.length
    );

    const gradeFilmes = elemento(
      'div',
      'explorador__grade-filmes'
    );

    filmesEncontrados.slice(0, 8).forEach(filme => {
      gradeFilmes.append(criarCardFilme(filme));
    });

    if (!filmesEncontrados.length) {
      gradeFilmes.append(
        elemento(
          'p',
          'explorador__sem-resultados',
          'Nenhum filme encontrado.'
        )
      );
    }

    grupoFilmes.append(gradeFilmes);

    const gradePessoas = elemento(
      'div',
      'explorador__grade-pessoas'
    );

    gradePessoas.append(
      criarGrupoPessoas('Atores', atoresEncontrados),
      criarGrupoPessoas('Diretores', diretoresEncontrados)
    );

    resultados.append(
      grupoFilmes,
      gradePessoas
    );
  }

  input.addEventListener('input', atualizarResultados);

  async function carregarDados() {
    resultados.append(
      elemento(
        'p',
        'explorador__mensagem',
        'Carregando a base de filmes...'
      )
    );

    try {
      const resposta = await fetch(
        './dados/filmes_completos.csv'
      );

      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status}`);
      }

      const texto = await resposta.text();

      const {csvParse} = await import(
        'https://cdn.jsdelivr.net/npm/d3-dsv@3/+esm'
      );

      const registros = csvParse(texto);

      filmes = registros.map(filme => ({
        ...filme,
        buscaTitulo: normalizar(
          `${filme.titulo ?? ''} ${filme.titulo_original ?? ''}`
        ),
        buscaCreditos: normalizar(
          `${filme.diretores ?? ''} ${filme.elenco_principal ?? ''}`
        )
      }));

      atores = indexarPessoas(
        registros,
        'elenco_principal'
      );

      diretores = indexarPessoas(
        registros,
        'diretores'
      );

      input.disabled = false;
      atualizarResultados();

    } catch (erro) {
      console.error('Erro ao carregar filmes:', erro);

      resultados.replaceChildren(
        elemento(
          'p',
          'explorador__mensagem',
          'Não foi possível carregar dados/filmes_completos.csv.'
        )
      );
    }
  }

  carregarDados();

  return pagina;
}

function criarPagina(aba) {
  if (aba.id === 'explorador') {
    return criarPaginaExplorador(aba);
  }

  if (aba.id === 'geografia') {
    return criarPaginaGeografia(aba);
  }

  if (aba.id === 'generos') {
    return criarPaginaGeneros(aba);
  }
  
  if (aba.id === 'economia') {
    return criarPaginaEconomia(aba);
  }

  if (aba.id === 'popularidade') {
    return criarPaginaPopularidade(aba);
  }


  if (aba.id === 'pessoas') {
    return criarPaginaPessoas(aba);
  }


  if (aba.id === 'panorama') {
    return criarPaginaPanorama(aba);
  }



  const pagina = elemento('section', 'pagina');

  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  pagina.setAttribute(
    'aria-labelledby',
    `titulo-${aba.id}`
  );

  const intro = elemento('div', 'pagina__intro');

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
      `${aba.numero} / ${aba.nome}`
    ),
    titulo,
    elemento('h3', 'pagina__descricao', aba.resumo)
  );

  pagina.append(intro);

  const painel = elemento('div', 'pagina__painel');

  const celulas = aba.secoes.flatMap(
    secao => secao.celulas
  );

  if (aba.modulo && celulas.length) {
    const grade = elemento(
      'div',
      'grade-visualizacoes'
    );

    celulas.forEach(celula => {
      grade.append(criarSlot(celula, aba));
    });

    painel.append(grade);
  } else {
    const vazio = elemento('div', 'pagina__vazio');

    vazio.append(
      elemento(
        'h3',
        '',
        'Uma nova experiência pelo cinema'
      ),
      elemento(
        'p',
        '',
        'As visualizações interativas desta área serão integradas ao novo layout.'
      )
    );

    painel.append(vazio);
  }

  pagina.append(painel);

  return pagina;
}

function criarInterface() {
  const fragmentoNavegacao =
    document.createDocumentFragment();

  const fragmentoPaginas =
    document.createDocumentFragment();

  abas.forEach(aba => {
    const link = document.createElement('a');

    link.href = `#${aba.id}`;
    link.className = 'nav__item';
    link.textContent = aba.rotulo;
    link.dataset.aba = aba.id;

    fragmentoNavegacao.append(link);
    fragmentoPaginas.append(criarPagina(aba));
  });

  barra.append(fragmentoNavegacao);
  paginas.append(fragmentoPaginas);
}

function configurarScrollytellingExplorador(modulo) {
  const pagina = document.querySelector(
    '#pagina-explorador'
  );

  const destaque = pagina.querySelector(
    '.explorador__destaque'
  );

  const conteudo = destaque.querySelector(
    '.explorador__destaque-fixo'
  );

  const anoVisivel = destaque.querySelector(
    '.explorador__ano-atual'
  );

  const marcadorAtual = destaque.querySelector(
    '.explorador__marcador-atual'
  );

  const anoInicial = 1900;
  const anoFinal = 2026;

  let anoAnterior = null;
  let atualizacaoPendente = false;

  function atualizar() {
    atualizacaoPendente = false;

    if (pagina.hidden) return;

    const inicio = (
      destaque.getBoundingClientRect().top +
      window.scrollY
    );

    const topoFixo = (
      parseFloat(getComputedStyle(conteudo).top) || 0
    );

    const distancia = Math.max(
      1,
      destaque.offsetHeight - conteudo.offsetHeight
    );

    const posicao = (
      window.scrollY + topoFixo - inicio
    );

    const proporcao = Math.max(
      0,
      Math.min(1, posicao / distancia)
    );

    const ano = anoInicial + Math.round(
      proporcao * (anoFinal - anoInicial)
    );

    marcadorAtual.style.top = `${proporcao * 100}%`;

    if (ano === anoAnterior) return;

    anoAnterior = ano;
    anoVisivel.textContent = String(ano);

    modulo.redefine('anoAtual', ano);
  }

  function agendarAtualizacao() {
    if (atualizacaoPendente) return;

    atualizacaoPendente = true;
    requestAnimationFrame(atualizar);
  }

  window.addEventListener(
    'scroll',
    agendarAtualizacao,
    {passive: true}
  );

  window.addEventListener(
    'resize',
    agendarAtualizacao
  );

  agendarAtualizacao();
}

function configurarReproducaoExplorador() {
  const pagina = document.querySelector(
    '#pagina-explorador'
  );

  const destaque = pagina.querySelector(
    '.explorador__destaque'
  );

  const conteudo = destaque.querySelector(
    '.explorador__destaque-fixo'
  );

  const botao = destaque.querySelector(
    '.explorador__reproduzir'
  );

  const anoVisivel = destaque.querySelector(
    '.explorador__ano-atual'
  );

  const anoInicial = 1900;
  const anoFinal = 2026;
  const milissegundosPorAno = 1000;

  let reproduzindo = false;
  let quadro = null;
  let instanteInicial = null;
  let anoPartida = anoInicial;

  function posicaoDoAno(ano) {
    const inicio = (
      destaque.getBoundingClientRect().top +
      window.scrollY
    );

    const topoFixo = (
      parseFloat(getComputedStyle(conteudo).top) || 0
    );

    const distancia = Math.max(
      1,
      destaque.offsetHeight - conteudo.offsetHeight
    );

    const proporcao = (
      (ano - anoInicial) / (anoFinal - anoInicial)
    );

    return inicio - topoFixo + proporcao * distancia;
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

  function pausar() {
    reproduzindo = false;

    if (quadro !== null) {
      cancelAnimationFrame(quadro);
      quadro = null;
    }

    instanteInicial = null;
    atualizarBotao();
  }

  function animar(instante) {
    if (!reproduzindo) return;

    if (pagina.hidden) {
      pausar();
      return;
    }

    if (instanteInicial === null) {
      instanteInicial = instante;
    }

    const decorrido = instante - instanteInicial;

    const ano = Math.min(
      anoFinal,
      anoPartida + decorrido / milissegundosPorAno
    );

    window.scrollTo({
      top: posicaoDoAno(ano),
      behavior: 'instant'
    });

    if (ano >= anoFinal) {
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

    const anoAtual = Number(anoVisivel.textContent);

    anoPartida = anoAtual >= anoFinal
      ? anoInicial
      : anoAtual;

    reproduzindo = true;
    instanteInicial = null;

    atualizarBotao();

    quadro = requestAnimationFrame(animar);
  });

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
}

async function carregarNotebook(aba) {
  if (!aba.modulo || instancias.has(aba.id)) return;

  if (carregarTarefas.has(aba.id)) {
    return carregarTarefas.get(aba.id);
  }

  const tarefa = (async () => {
    try {
      const url = new URL(aba.modulo, import.meta.url);

      const [
        {default: definir},
        {Runtime, Inspector}
      ] = await Promise.all([
        import(url.href),
        import(
          new URL(
            '../notebooks/explorador/runtime.js',
            import.meta.url
          ).href
        )
      ]);

      const hosts = new Map();

      paginas.querySelectorAll(
        `[data-aba="${aba.id}"] [data-observable]`
      ).forEach(no => {
        hosts.set(no.dataset.observable, no);
      });

      const runtime = new Runtime();

      const modulo = runtime.module(definir, nome => {
        if (
          aba.id === 'geografia' &&
          nome === 'paisSelecionado'
        ) {
          return observarPaisGeografia();
        }

        const host = hosts.get(nome);

        if (!host) return undefined;

        host.replaceChildren();

        return new Inspector(host);
      });

      instancias.set(aba.id, {runtime, modulo});

      if (aba.id === 'explorador') {
        configurarScrollytellingExplorador(modulo);
        configurarReproducaoExplorador();
      }

      if (aba.id === 'geografia') {
        configurarScrollytellingGeografia(modulo)
          .catch(erro => {
            console.error(
              'Falha no scrollytelling da Geografia:',
              erro
            );
          });
      }

      if (aba.id === 'generos') {
        configurarScrollytellingGeneros(modulo).catch(erro => {
          console.error('Erro na aba Gêneros:', erro);
        });
      }

      if (aba.id === 'economia') {
        configurarScrollytellingEconomia(modulo).catch(erro => {
          console.error(
            'Falha no scrollytelling da Economia:',
            erro
          );
        });
      }

      if (aba.id === 'popularidade') {
        configurarScrollytellingPopularidade(modulo).catch(erro => {
          console.error('Falha na Popularidade:', erro);
        });
      }


      if (aba.id === 'pessoas') {
        configurarScrollytellingPessoas(modulo).catch(erro => {
          console.error('Falha na aba Pessoas:', erro);
        });
      }


      if (aba.id === 'panorama') {
        configurarScrollytellingPanorama(modulo).catch(erro => {
          console.error('Falha no Panorama:', erro);
        });
      }



    } catch (erro) {
      console.error(
        `Falha ao integrar notebook ${aba.id}:`,
        erro
      );

      document.querySelectorAll(
        `[data-aba="${aba.id}"] .visualizacao__espera`
      ).forEach(aviso => {
        aviso.firstElementChild.textContent =
          'Não foi possível carregar o notebook';

        aviso.lastElementChild.textContent =
          'Confira o caminho do módulo, os anexos e a exportação no Observable. Consulte o console do navegador.';
      });
    }
  })();

  carregarTarefas.set(aba.id, tarefa);

  await tarefa;

  carregarTarefas.delete(aba.id);
}

function abrirAba(id, inicio = false) {
  const aba = abas.find(
    item => item.id === id
  ) ?? abas[0];

  const mudou = ativa !== aba.id;
  ativa = aba.id;

  paginas.querySelectorAll('.pagina')
    .forEach(pagina => {
      pagina.hidden =
        pagina.dataset.aba !== aba.id;
    });

  barra.querySelectorAll('.nav__item')
    .forEach(link => {
      const selecionado =
        link.dataset.aba === aba.id;

      link.classList.toggle(
        'nav__item--ativa',
        selecionado
      );

      if (selecionado) {
        link.setAttribute(
          'aria-current',
          'page'
        );
      } else {
        link.removeAttribute(
          'aria-current'
        );
      }
    });

  document.title = `${aba.nome} — CineTimeline`;

  carregarNotebook(aba);

  if (mudou && !inicio) {
    document.querySelector(
      '.tabs-region'
    ).scrollIntoView({
      behavior: 'auto',
      block: 'start'
    });
  }
}

function idDaHash() {
  return decodeURIComponent(location.hash.slice(1));
}

criarInterface();
abrirAba(idDaHash(), true);

window.addEventListener(
  'hashchange',
  () => abrirAba(idDaHash())
);

document.addEventListener('click', event => {
  const ancora = event.target.closest(
    '[data-scroll-target]'
  );

  if (!ancora) return;

  event.preventDefault();

  document.getElementById(
    ancora.dataset.scrollTarget
  )?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});