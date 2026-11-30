export const abas = [
  {
    id: 'explorador',
    numero: '01',
    nome: 'Explorador de Filmes',
    rotulo: 'Explorador',
    chamada: 'Ache seu filme',
    resumo: 'Escolha a métrica e descubra. Qual filme destaque de cada ano?',
    modulo: '../notebooks/explorador/index.js',
    secoes: [
      {titulo: 'Explore os filmes', descricao: 'Pesquisa, ordenação e filtros de filmes.', celulas: []},
      {titulo: 'Uma viagem ano a ano', descricao: 'Filme em destaque e narrativa vertical de 1900 a 2026.', celulas: []}
    ]
  },
  {
    id: 'geografia',
    numero: '02',
    nome: 'Geografia do Cinema',
    rotulo: 'Geografia',
    chamada: 'Cinema sem fronteiras',
    resumo: 'Como os filmes se distribuem pelo mundo?',
    modulo: '../notebooks/geografia/index.js',
    secoes: [
      {titulo: 'Mapa do cinema', descricao: 'Mapa coroplético, seleção de países e indicadores relacionados.', celulas: []},
      {titulo: 'Trajetória dos países', descricao: 'Evolução histórica com mapa e gráficos persistentes.', celulas: []}
    ]
  },
  {
    id: 'generos',
    numero: '03',
    nome: 'Gêneros Cinematográficos',
    rotulo: 'Gêneros',
    chamada: 'Distribuição dos Gêneros',
    resumo: 'Quais gêneros foram predominante em cada parte da história?.',
    modulo: '../notebooks/generos/index.js',
    secoes: [
      {titulo: 'As conexões entre gêneros', descricao: 'Grafo de coexistência dos gêneros cinematográficos.', celulas: []},
      {titulo: 'A evolução dos gêneros', descricao: 'Distribuições em 100 bolinhas, streamgraph, nota média e popularidade.', celulas: []},
      {titulo: 'Os mais bem avaliados', descricao: 'Galeria histórica independente do período selecionado.', celulas: []}
    ]
  },
  {
    id: 'economia',
    numero: '04',
    nome: 'Economia do Cinema',
    rotulo: 'Economia',
    chamada: 'Os números por trás das telas',
    resumo: 'Quanto a indústria cinematográfica investe e lucra? Como? Onde?',
    modulo: '../notebooks/economia/index.js',
    secoes: [
      {titulo: 'Indicadores financeiros', descricao: 'Resumo das métricas econômicas do período.', celulas: [{nome: 'painelIndicadoresEconomia', tamanho: 'inteiro'}]},
      {titulo: 'Orçamento versus bilheteria', descricao: 'Selecione visualmente uma região para ampliar; clique nos filmes para abrir o popup padrão.', celulas: [{nome: 'viewof opcoesDispersaoEconomia', tamanho: 'inteiro', controle: true}, {nome: 'graficoDispersaoEconomia', tamanho: 'inteiro'}]},
      {titulo: 'Resultados e distribuições', descricao: 'Explore os resultados e sua distribuição.', celulas: [{nome: 'graficoDistribuicaoLucros', tamanho: 'inteiro'}]},
      {titulo: 'Recordistas históricos', descricao: 'Rankings de bilheteria e lucro independentes da década e dos filtros.', celulas: [{nome: 'painelRankingsHistoricos', tamanho: 'inteiro'}]}
    ]
  },
  {
    id: 'popularidade',
    numero: '05',
    nome: 'Popularidade e Avaliação',
    rotulo: 'Avaliação',
    chamada: 'Destaque de nota e popularidade',
    resumo: 'Como os filmes são aceitos pelo público e pela crítica?',
    modulo: '../notebooks/avaliacao/index.js',
    secoes: [
      {titulo: 'Indicadores do período', descricao: 'Notas, popularidade e filmes de destaque.', celulas: [{nome: 'painelIndicadoresPopularidade', tamanho: 'inteiro'}]},
      {titulo: 'Nota versus popularidade', descricao: 'Dispersão com amostra anual e popup padronizado.', celulas: [{nome: 'viewof opcoesDispersaoPopularidade', tamanho: 'inteiro', controle: true}, {nome: 'graficoDispersaoPopularidade', tamanho: 'inteiro'}]},
      {titulo: 'Panorama das avaliações', descricao: 'Área, linha, histograma, boxplot e comparação entre gêneros.', celulas: []},
      {titulo: 'Destaques da história', descricao: 'Rankings históricos independentes dos filtros.', celulas: []}
    ]
  },
  {
    id: 'pessoas',
    numero: '06',
    nome: 'Pessoas e Produções',
    rotulo: 'Pessoas',
    chamada: 'Por trás das telas',
    resumo: 'Quem faz o cinema acontecer?',
    modulo: '../notebooks/pessoas/index.js',
    secoes: [
      {titulo: 'Pessoas em números', descricao: 'Atores, diretores, filmes e profissionais em destaque.', celulas: [{nome: 'painelIndicadoresPessoas', tamanho: 'inteiro'}]},
      {titulo: 'Rankings e comparações', descricao: 'Rankings por produtividade, avaliação e score.', celulas: []},
      {titulo: 'Relações e trajetórias', descricao: 'Grafo ator–filme–diretor e exploração individual.', celulas: []}
    ]
  },
  {
    id: 'panorama',
    numero: '07',
    nome: 'Panorama do Cinema',
    rotulo: 'Panorama',
    chamada: 'Onde tudo se cruza',
    resumo: 'Um painel integrado para cruzar as várias dimensões do cinema.',
    modulo: '../notebooks/panorama/index.js',
    secoes: [
      {titulo: 'O cinema em seis números', descricao: 'Indicadores globais, respondendo aos filtros.', celulas: [{nome: 'painelIndicadoresPanorama', tamanho: 'inteiro'}]},
      {titulo: 'Orçamento e bilheteria', descricao: 'Dispersão, zoom e popup de filme.', celulas: [{nome: 'viewof opcoesDispersaoPanorama', tamanho: 'inteiro', controle: true}, {nome: 'graficoDispersaoPanorama', tamanho: 'inteiro'}]},
      {titulo: 'Visões coordenadas', descricao: 'Mapa, streamgraph, notas, gêneros e filmes mais populares.', celulas: []},
      {titulo: 'Recordistas', descricao: 'Destaques e melhores filmes conforme o universo filtrado.', celulas: []}
    ]
  }
];
