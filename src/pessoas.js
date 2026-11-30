
function elemento(tag, classe = '', texto = '') {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== '') no.textContent = texto;
  return no;
}

function hostObservable(nome, classe = '') {
  const host = elemento('div', `pessoas__host ${classe}`.trim());
  host.dataset.observable = nome;
  return host;
}

export function criarPaginaPessoas(aba) {
  const pagina = elemento('section', 'pagina pagina--pessoas');
  pagina.id = `pagina-${aba.id}`;
  pagina.dataset.aba = aba.id;
  pagina.hidden = true;

  const intro = elemento('header', 'pessoas__intro');
  const titulo = elemento('h2', 'pagina__titulo', aba.chamada);
  titulo.id = `titulo-${aba.id}`;

  intro.append(
    elemento('div', 'eyebrow', `${aba.numero} / ${aba.nome.toUpperCase()}`),
    titulo,
    elemento('p', 'pagina__descricao', aba.resumo)
  );

  const scrolly = elemento('section', 'pessoas__scrolly');
  const fixo = elemento('div', 'pessoas__fixo');
  const layout = elemento('div', 'pessoas__layout');
  const timeline = elemento('aside', 'pessoas__timeline');

  timeline.setAttribute(
    'aria-label',
    'Linha do tempo de pessoas e produções'
  );

  const trilho = elemento('div', 'pessoas__trilho');
  const marcador = elemento('div', 'pessoas__marcador');
  const ano = elemento('span', 'pessoas__ano', '1900');

  marcador.append(ano);
  trilho.append(marcador);
  timeline.append(trilho);

  const palco = elemento('section', 'pessoas__palco');
  const topo = elemento('div', 'pessoas__topo');
  const identificacao = elemento('div', 'pessoas__identificacao');
  const periodo = elemento('span', 'pessoas__periodo', 'Toda a história');

  identificacao.append(
    elemento('strong', '', 'Pessoas e Produções'),
    periodo
  );

  const acoes = elemento('div', 'pessoas__acoes');

  const limpar = elemento(
    'button',
    'pessoas__botao pessoas__botao--limpar',
    'Limpar seleção'
  );

  const reproduzir = elemento(
    'button',
    'pessoas__botao pessoas__botao--play',
    'Reproduzir história'
  );

  limpar.type = 'button';
  reproduzir.type = 'button';
  reproduzir.setAttribute('aria-pressed', 'false');

  acoes.append(limpar, reproduzir);
  topo.append(identificacao, acoes);

  const indicadores = elemento('div', 'pessoas__indicadores');
  indicadores.setAttribute('aria-label', 'Indicadores do período');

  const controles = elemento('div', 'pessoas__controles');

  controles.append(
    hostObservable(
      'viewof periodoPessoas',
      'pessoas__controle pessoas__controle--periodo'
    )
  );

  const rede = elemento('div', 'pessoas__rede');
  rede.append(hostObservable('grafoPessoas', 'pessoas__grafo'));

  const rodape = elemento(
    'p',
    'pessoas__rodape',
    'Clique em um profissional para explorar suas conexões; arraste os nós para reorganizar a rede.'
  );

  palco.append(
    topo,
    indicadores,
    controles,
    rede,
    rodape
  );

  layout.append(timeline, palco);
  fixo.append(layout);
  scrolly.append(fixo);

  const comparacoes = elemento('section', 'pessoas__comparacoes');

  comparacoes.append(
    elemento('div', 'eyebrow', 'COMPARAÇÕES'),
    elemento(
      'h3',
      'pessoas__secao-titulo',
      'Atores e diretores lado a lado'
    ),
    elemento(
      'p',
      'pessoas__secao-texto',
      'Os rankings acompanham o período selecionado. Escolha uma década para comparar os profissionais.'
    )
  );

  const escolhaPeriodo = elemento(
    'div',
    'pessoas__escolha-periodo'
  );

  const rotuloPeriodo = elemento(
    'label',
    'pessoas__periodo-label',
    'Período dos rankings'
  );

  const seletorRankings = elemento(
    'select',
    'pessoas__seletor-periodo'
  );

  seletorRankings.id = 'pessoas-periodo-rankings';
  rotuloPeriodo.htmlFor = seletorRankings.id;

  escolhaPeriodo.append(rotuloPeriodo, seletorRankings);

  const navegacao = elemento('nav', 'pessoas__navegacao');
  navegacao.setAttribute('aria-label', 'Escolha a métrica do ranking');

  const paineis = elemento('div', 'pessoas__paineis');
  const botoes = new Map();
  const grupos = new Map();

  const categorias = [
    {
      id: 'score',
      titulo: 'Score CineTimeline',
      diretores: 'rankingScoreDiretores',
      atores: 'rankingScoreAtores'
    },
    {
      id: 'quantidade',
      titulo: 'Quantidade de filmes',
      diretores: 'graficoDiretoresQuantidade',
      atores: 'graficoAtoresQuantidade'
    },
    {
      id: 'nota',
      titulo: 'Nota média',
      diretores: 'graficoDiretoresNota',
      atores: 'graficoAtoresNota'
    }
  ];

  for (const [indice, categoria] of categorias.entries()) {
    const botao = elemento(
      'button',
      'pessoas__aba',
      categoria.titulo
    );

    botao.type = 'button';

    botao.setAttribute(
      'aria-controls',
      `pessoas-ranking-${categoria.id}`
    );

    botao.setAttribute(
      'aria-pressed',
      String(indice === 0)
    );

    navegacao.append(botao);
    botoes.set(categoria.id, botao);

    const painel = elemento('section', 'pessoas__grupo');
    painel.id = `pessoas-ranking-${categoria.id}`;
    painel.hidden = indice !== 0;

    const grade = elemento('div', 'pessoas__rankings');
    const diretores = elemento('article', 'pessoas__ranking');
    const atores = elemento('article', 'pessoas__ranking');

    diretores.append(
      hostObservable(
        categoria.diretores,
        'pessoas__ranking-host'
      )
    );

    atores.append(
      hostObservable(
        categoria.atores,
        'pessoas__ranking-host'
      )
    );

    grade.append(diretores, atores);
    painel.append(grade);
    paineis.append(painel);

    grupos.set(categoria.id, painel);
  }

  comparacoes.append(
    escolhaPeriodo,
    navegacao,
    paineis
  );

  const perfil = elemento('section', 'pessoas__perfil');
  perfil.id = 'pessoas-perfil';

  perfil.append(
    elemento('div', 'eyebrow', 'TRAJETÓRIA'),
    elemento(
      'h3',
      'pessoas__secao-titulo',
      'Explore uma filmografia'
    ),
    elemento(
      'p',
      'pessoas__secao-texto',
      'Selecione um ator ou diretor no grafo, nos indicadores ou nos rankings.'
    )
  );

  const carreira = elemento('div', 'pessoas__carreira');
  carreira.append(hostObservable('graficoCarreira'));

  const galeria = elemento('div', 'pessoas__galeria');
  galeria.append(hostObservable('galeriaFilmografia'));

  perfil.append(carreira, galeria);

  pagina.append(
    intro,
    scrolly,
    comparacoes,
    perfil
  );

  pagina._pessoas = {
    ano,
    marcador,
    periodo,
    indicadores,
    limpar,
    reproduzir,
    botoes,
    grupos,
    scrolly,
    fixo,
    perfil,
    seletorRankings
  };

  return pagina;
}

function observarIndicadores(modulo, host) {
  const numero = new Intl.NumberFormat('pt-BR');

  modulo.variable({
    fulfilled(d) {
      const itens = [
        ['Atores', numero.format(d.atores ?? 0), null],
        ['Diretores', numero.format(d.diretores ?? 0), null],
        ['Filmes', numero.format(d.filmes ?? 0), null],
        [
          'Diretor em destaque',
          d.diretorDestaque?.nome ?? '—',
          d.diretorDestaque?.id
        ],
        [
          'Ator em destaque',
          d.atorDestaque?.nome ?? '—',
          d.atorDestaque?.id
        ]
      ];

      const grade = elemento('div', 'pessoas__kpis');

      for (const [titulo, valor, id] of itens) {
        const cartao = elemento(
          id != null ? 'button' : 'div',
          'pessoas__kpi'
        );

        if (id != null) {
          cartao.type = 'button';
          cartao.title = `Ver trajetória de ${valor}`;

          cartao.addEventListener('click', async () => {
            try {
              const selecionar = await modulo.value('selecionarPessoa');

              selecionar(id);

              document.querySelector('#pessoas-perfil')
                ?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
            } catch (erro) {
              console.error(
                'Não foi possível selecionar pessoa:',
                erro
              );
            }
          });
        }

        cartao.append(
          elemento('span', 'pessoas__kpi-nome', titulo),
          elemento('strong', 'pessoas__kpi-valor', valor)
        );

        grade.append(cartao);
      }

      host.replaceChildren(grade);
    },

    rejected(erro) {
      console.error('Indicadores Pessoas:', erro);
    }
  }).define(
    ['indicadoresPessoas'],
    d => d
  );
}

export async function configurarScrollytellingPessoas(modulo) {
  const pagina = document.querySelector('#pagina-pessoas');

  if (
    !pagina ||
    pagina.dataset.scrollyConfigurado === 'true'
  ) {
    return;
  }

  pagina.dataset.scrollyConfigurado = 'true';

  const ui = pagina._pessoas;

  modulo.redefine(
    'dadosPeriodoPessoas',
    ['dadosPessoas', 'periodoPessoas'],
    (filmes, periodo) => filmes.filter(filme =>
      filme.ano >= periodo.inicio &&
      filme.ano <= periodo.fim
    )
  );

  observarIndicadores(modulo, ui.indicadores);

  for (const [id, botao] of ui.botoes) {
    botao.addEventListener('click', () => {
      for (const [chave, painel] of ui.grupos) {
        painel.hidden = chave !== id;

        ui.botoes.get(chave).setAttribute(
          'aria-pressed',
          String(chave === id)
        );
      }

      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
      });
    });
  }

  const [
    periodos,
    seletorPeriodo,
    estadoPessoa
  ] = await Promise.all([
    modulo.value('periodosPessoas'),
    modulo.value('viewof periodoPessoas'),
    modulo.value('estadoPessoa')
  ]);

  const etapas = [
    ...periodos.filter(
      p => p.inicio === 1900 && p.fim === 2026
    ),
    ...periodos
      .filter(
        p => !(p.inicio === 1900 && p.fim === 2026)
      )
      .sort((a, b) => a.inicio - b.inicio)
  ];

  if (!etapas.length) {
    throw new Error('Períodos de Pessoas não encontrados.');
  }

  for (const [indice, periodo] of etapas.entries()) {
    const opcao = document.createElement('option');
    opcao.value = String(indice);
    opcao.textContent = periodo.rotulo;

    ui.seletorRankings.append(opcao);
  }

  const limitar = (valor, minimo, maximo) =>
    Math.max(minimo, Math.min(maximo, valor));

  let indiceAtual = 0;
  let indiceAplicado = -1;
  let reproduzindo = false;
  let quadro = null;
  let inicioAnimacao = null;
  let indicePartida = 0;
  let pendente = false;

  function geometria() {
    const inicio =
      ui.scrolly.getBoundingClientRect().top +
      window.scrollY;

    const topo =
      parseFloat(getComputedStyle(ui.fixo).top) || 0;

    const distancia = Math.max(
      1,
      ui.scrolly.offsetHeight - ui.fixo.offsetHeight
    );

    return {inicio, topo, distancia};
  }

  function posicao(indice) {
    const {inicio, topo, distancia} = geometria();

    return inicio - topo +
      limitar(indice / etapas.length, 0, 1) * distancia;
  }

  function desenhar() {
    const atual = etapas[indiceAtual];

    ui.periodo.textContent = atual.rotulo;
    ui.seletorRankings.value = String(indiceAtual);

    ui.ano.textContent = indiceAtual === 0
      ? '1900'
      : String(atual.inicio);

    ui.marcador.style.top = `${
      indiceAtual /
      Math.max(1, etapas.length - 1) *
      100
    }%`;

    ui.reproduzir.textContent = reproduzindo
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
    seletorPeriodo.value = etapas[indiceAtual];

    seletorPeriodo.dispatchEvent(
      new Event('input', {bubbles: true})
    );
  }

  function pausar() {
    reproduzindo = false;

    if (quadro !== null) {
      cancelAnimationFrame(quadro);
    }

    quadro = null;
    inicioAnimacao = null;
    desenhar();
  }

  function atualizarPelaRolagem() {
    pendente = false;

    if (pagina.hidden) {
      if (reproduzindo) pausar();
      return;
    }

    if (
      window.matchMedia('(max-width: 760px)').matches
    ) {
      return;
    }

    const {inicio, topo, distancia} = geometria();
    const deslocamento = window.scrollY + topo - inicio;

    if (deslocamento > distancia + 2) {
      return;
    }

    const progresso = limitar(
      deslocamento / distancia,
      0,
      1
    );

    definirIndice(
      Math.min(
        etapas.length - 1,
        Math.floor(progresso * etapas.length)
      )
    );
  }

  function agendar() {
    if (pendente) return;

    pendente = true;
    requestAnimationFrame(atualizarPelaRolagem);
  }

  function animar(instante) {
    if (!reproduzindo) return;
    if (pagina.hidden) return pausar();

    if (inicioAnimacao === null) {
      inicioAnimacao = instante;
    }

    const indice =
      indicePartida + (instante - inicioAnimacao) / 1000;

    if (indice >= etapas.length) {
      definirIndice(etapas.length - 1);
      return pausar();
    }

    if (
      window.matchMedia('(max-width: 760px)').matches
    ) {
      definirIndice(Math.floor(indice));
    } else {
      window.scrollTo({
        top: posicao(indice),
        behavior: 'instant'
      });
    }

    quadro = requestAnimationFrame(animar);
  }

  ui.limpar.addEventListener('click', () => {
    if (estadoPessoa.value !== null) {
      estadoPessoa.value = null;

      estadoPessoa.dispatchEvent(
        new Event('input', {bubbles: true})
      );
    }
  });

  ui.seletorRankings.addEventListener('change', () => {
    definirIndice(Number(ui.seletorRankings.value));
  });

  seletorPeriodo.addEventListener('input', () => {
    const novo = etapas.findIndex(p =>
      p.inicio === seletorPeriodo.value?.inicio &&
      p.fim === seletorPeriodo.value?.fim
    );

    if (novo >= 0) {
      indiceAtual = novo;
      indiceAplicado = novo;
      desenhar();
    }
  });

  ui.reproduzir.addEventListener('click', () => {
    if (reproduzindo) return pausar();

    indicePartida =
      indiceAtual === etapas.length - 1
        ? 0
        : indiceAtual;

    reproduzindo = true;
    inicioAnimacao = null;
    desenhar();

    quadro = requestAnimationFrame(animar);
  });

  window.addEventListener('scroll', agendar, {passive: true});
  window.addEventListener('resize', agendar);

  for (const tipo of ['wheel', 'touchstart']) {
    window.addEventListener(
      tipo,
      () => {
        if (reproduzindo) pausar();
      },
      {passive: true}
    );
  }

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
