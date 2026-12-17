/* global graph, $, dialog, modal, icon, pill, row, title, hero, link, search, placeDecision, start, escapeText */
/* exported openItem, render */
const report = JSON.parse($('#data').textContent);
const groups = [
  ['Visão geral', 'grid', 'inicio', []],
  ['Plano', 'branch', 'plano', report.tasks],
  ['Critérios', 'list', 'criterios', report.criteria],
  ['Histórico', 'clock', 'historico', report.history],
];
const all = groups.flatMap((group) => group[3]);
const { done, total } = report.counts ?? {};
const stateIcon = { mint: 'check', blue: 'file', red: 'fail', violet: 'choice', amber: 'clock' };
function badge(item) {
  return pill(item.tone, stateIcon[item.tone], escapeText(item.state));
}
function entries(items) {
  return (
    items
      .map((item) =>
        row(
          item.id,
          '<small>' +
            item.id +
            '</small><strong>' +
            (item.checked === undefined
              ? ''
              : '<small class="checkState">' +
                (item.checked ? 'Marcado' : 'Em aberto') +
                '</small>') +
            escapeText(item.title) +
            '</strong>' +
            badge(item) +
            icon('next', 16),
          'row entry'
        )
      )
      .join('') || '<p class="empty">Sem registros disponíveis nesta seção.</p>'
  );
}
function panel(index, preview = false) {
  const [name, , id, items] = groups[index];
  return (
    '<section class="card">' +
    title(name, preview ? link(id, 'Ver seção') : '') +
    entries(preview ? items.slice(0, 4) : items) +
    '</section>'
  );
}
function reviewMap() {
  const open = report.criteria.filter(
    (x) => x.checked === false || (x.checked === undefined && x.state === 'Em aberto')
  ).length;
  const nodes = [
    ['task', 'Tarefa', 'file', 'blue', 'Contexto', '01'],
    ['plano', 'Plano', 'branch', 'amber', total ? done + ' de ' + total : 'Sem itens', '02'],
    ['criterios', 'Critérios', 'list', 'violet', open ? open + ' em aberto' : 'Consultar', '03'],
    ['limits', 'Revisão', 'search', 'mint', 'Conferir', '04'],
  ];
  return (
    '<section class="card">' +
    title('Percurso de revisão', link('historico', 'Histórico')) +
    graph(nodes, true) +
    '</section>'
  );
}
function overview() {
  const next = report.tasks.find((t) => t.tone === 'blue');
  const progress =
    '<section class="card choice">' +
    pill('violet', 'list', 'Progresso do plano') +
    '<h2>' +
    (!report.counts
      ? 'Plano indisponível'
      : total
        ? done + ' de ' + total + ' concluídos'
        : 'Plano sem itens') +
    '</h2>' +
    (total
      ? '<progress aria-label="Itens do plano concluídos" max="' +
        total +
        '" value="' +
        done +
        '"></progress>'
      : '') +
    '<p>As marcações do plano não comprovam o aceite da entrega.</p>' +
    (next ? row(next.id, 'Inspecionar pendência ' + icon('arrow'), 'action') : '') +
    '</section>';
  const gaps =
    '<section class="card">' +
    title('Limites da leitura') +
    '<div class="empty">' +
    report.unknowns.map((n) => '<p>' + escapeText(n) + '</p>').join('') +
    '<p>O percurso conecta seções, sem inferir dependências. Confira as provas na tarefa antes de aceitar.</p></div></section>';
  return (
    '<div class="grid"><div class="column">' +
    (report.counts ? reviewMap() : '') +
    panel(1, true) +
    panel(2, true) +
    '</div><div class="column">' +
    progress +
    gaps +
    panel(3, true) +
    '</div></div>'
  );
}
function render() {
  const current = groups.find((g) => g[2] === location.hash.slice(1)) || groups[0];
  $('nav').innerHTML = groups
    .map(
      (g) =>
        '<button data-go="' +
        g[2] +
        '" ' +
        (g === current ? 'aria-current="page"' : '') +
        '>' +
        icon(g[1]) +
        g[0] +
        '</button>'
    )
    .join('');
  const idx = groups.indexOf(current);
  $('#view').innerHTML = idx ? panel(idx) : overview();
  if (!idx) placeDecision();
  if (idx) {
    const items = current[3],
      states = [...new Set(items.map((it) => it.state))];
    if (states.length > 1) {
      const filters = document.createElement('div');
      filters.className = 'filters';
      $('.card .title').after(filters);
      for (const state of ['Todos', ...states]) {
        const btn = document.createElement('button');
        btn.className = 'outline';
        btn.textContent = state;
        btn.setAttribute('aria-pressed', String(state === 'Todos'));
        btn.onclick = () => {
          for (const b of filters.children) b.setAttribute('aria-pressed', String(b === btn));
          document
            .querySelectorAll('.entry')
            .forEach((e, i) => (e.hidden = state !== 'Todos' && items[i].state !== state));
        };
        filters.append(btn);
      }
    }
  }
}
function openItem(key) {
  if (key === 'task')
    return modal(
      escapeText(report.title),
      '<p>' +
        escapeText(report.summary) +
        '</p><p>As linhas conectam as seções da revisão. Não representam a ordem de execução do plano.</p>'
    );
  if (key === 'limits')
    return modal(
      'Conferir a entrega',
      '<p>Compare o plano com os critérios abertos e consulte os ensaios no projeto antes de aceitar a entrega.</p>' +
        report.unknowns.map((x) => '<p>' + escapeText(x) + '</p>').join('')
    );
  if (key === 'close') return dialog.close();
  if (key === 'search') return search(all.map((x) => [x.id, x.title, x.state, x.detail]));
  if (key === 'help')
    return modal(
      'Sobre esta leitura',
      '<p>Retrato local do resumo do AD. Gere outro arquivo para ver mudanças. Os identificadores são locais a esta leitura.</p><p>Ctrl K abre a busca. Esc fecha a consulta. Mantenha este arquivo privado.</p>'
    );
  if (groups.some((g) => g[2] === key)) {
    location.hash = key;
    return;
  }
  const item = all.find((x) => x.id === key);
  if (item)
    modal(
      escapeText(item.title),
      badge(item) +
        '<p>' +
        escapeText(item.detail) +
        '</p><small>' +
        item.id +
        ' · RESUMO DO AD</small>'
    );
}
hero(
  'AD',
  '<strong>RESUMO DO AD</strong><span>/</span> LEITURA LOCAL',
  report.title,
  pill(total ? 'mint' : 'amber', 'file', escapeText(report.status)),
  report.summary,
  'AD  /  RESUMO',
  'Cópia local · Somente leitura'
);
start();
