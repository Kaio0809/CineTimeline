# CineTimeline

Projeto de visualização interativa de dados sobre a história do cinema.

## Como executar

Na pasta raiz do projeto, execute no terminal:

`python -m http.server 8000`

Acesse no navegador: http://localhost:8000

Caso ocorra algum erro relacionado à porta, tente:

`python -m http.server 8001`

Acesse no navegador: http://localhost:8001

## Pasta `python/`

Contém os scripts utilizados para a obtenção dos dados via API do TMDB (The Movie Database), bem como para o tratamento e a organização dos datasets.

Não é necessário executar esses scripts para utilizar o site com os dados já disponíveis.