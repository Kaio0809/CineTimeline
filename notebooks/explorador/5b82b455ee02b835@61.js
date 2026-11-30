// https://observablehq.com/@kaio89/cine-timeline-explorador-de-filmes@61
function _1(md){return(
md`# CineTimeline - Explorador de Filmes`
)}

function _filmes(FileAttachment){return(
FileAttachment("filmes_completos.csv").csv({typed: true})
)}

function _filmesPorAno(d3,filmes,prioridade){return(
d3.rollup(
  filmes.filter(d => d.ano != null && Number.isFinite(d[prioridade])),
  filmes => d3.greatest(filmes, d => d[prioridade]), d => d.ano
)
)}

function _timeline(d3,filmesPorAno){return(
d3.range(1900, 2027).map(ano => ({
  ano,
  filme: filmesPorAno.get(ano) ?? null
}))
)}

function _anoAtual(Inputs){return(
Inputs.range([1900, 2026], {
  step: 1,
  value: 2000,
  label: 'Ano'
})
)}

function _filmeAtual(filmesPorAno,anoAtual){return(
filmesPorAno.get(anoAtual) ?? null
)}

function _painelFilme(filmeAtual,html,anoAtual)
{
  const filme = filmeAtual;

  if (!filme) {
    return html`
      <div>
        <h1>${anoAtual}</h1>
        <p>Nenhum filme registrado neste ano.</p>
      </div>
    `;
  }

  const moeda = valor => valor == null
    ? 'Não informado'
    : valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'USD'
      });

  const poster = html`
    <img src="${filme.poster_url}"
         style="width: 240px; border-radius: 8px;">
  `;

  return html`
    <div style="display: flex; gap: 32px; align-items: center; padding: 24px;">

      ${poster}

      <div style="flex: 1;">
        <h1 style="font-size: 48px;">${filme.ano}</h1>
        <h2>${filme.titulo}</h2>
        <p>${filme.sinopse || 'Sinopse indisponível.'}</p>

        <p><strong>Nota:</strong> ${filme.nota ?? '—'}</p>
        <p><strong>Popularidade:</strong> ${filme.popularidade ?? '—'}</p>
        <p><strong>Duração:</strong> ${filme.duracao_min ?? '—'} min</p>
        <p><strong>Orçamento:</strong> ${moeda(filme.orcamento_usd)}</p>
        <p><strong>Bilheteria:</strong> ${moeda(filme.bilheteria_usd)}</p>
        <p><strong>Lucro:</strong> ${moeda(filme.lucro)}</p>
      </div>

    </div>
  `;
}


function _prioridade(Inputs){return(
Inputs.select(new Map([
  ['Popularidade', 'popularidade'],
  ['Avaliação', 'nota'],
  ['Bilheteria', 'bilheteria_usd'],
  ['Lucro', 'lucro']
]), {
  label: 'Prioridade',
  value: 'popularidade'
})
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["filmes_completos.csv", {url: new URL("./files/filmes_completos.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer("filmes")).define("filmes", ["FileAttachment"], _filmes);
  main.variable(observer("filmesPorAno")).define("filmesPorAno", ["d3","filmes","prioridade"], _filmesPorAno);
  main.variable(observer("timeline")).define("timeline", ["d3","filmesPorAno"], _timeline);
  main.variable(observer("viewof anoAtual")).define("viewof anoAtual", ["Inputs"], _anoAtual);
  main.variable(observer("anoAtual")).define("anoAtual", ["Generators", "viewof anoAtual"], (G, _) => G.input(_));
  main.variable(observer("filmeAtual")).define("filmeAtual", ["filmesPorAno","anoAtual"], _filmeAtual);
  main.variable(observer("painelFilme")).define("painelFilme", ["filmeAtual","html","anoAtual"], _painelFilme);
  main.variable(observer("viewof prioridade")).define("viewof prioridade", ["Inputs"], _prioridade);
  main.variable(observer("prioridade")).define("prioridade", ["Generators", "viewof prioridade"], (G, _) => G.input(_));
  return main;
}
