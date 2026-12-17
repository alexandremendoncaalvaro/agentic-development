/* global render, openItem */
/* exported graph, start, hero, title, pill, link, search */
const $ = (s) => document.querySelector(s),
  paths = {
    box: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7 5l9 5',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17h.01',
    pause: 'M8 5v14M16 5v14',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    branch: 'M3 9h6v6H3z M15 3h6v6h-6z M15 15h6v6h-6z M9 12h3V6h3 M12 12v6h3',
    list: 'M3 6l2 2 4-5 M12 6h9 M3 16l2 2 4-5 M12 16h9',
    clock: 'M3 12a9 9 0 1 0 2-6L3 8 M3 3v5h5 M12 7v5l4 2',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    next: 'M9 5l7 7-7 7',
    close: 'M5 5l14 14 M19 5 5 19',
    choice: 'M12 21v-5Q12 6 4 6 M4 11V6h5 M12 16Q12 6 20 6 M15 6h5v5',
    check: 'M4 12l5 5L20 6',
    fail: 'M12 7v6m0 4h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    image: 'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4 M15 8h.1',
    size: 'M4 10V4h6M14 20h6v-6M4 4l6 6m4 4 6 6',
    compress: 'M4 4l6 6M4 10h6V4m10 16-6-6m6 0h-6v6',
    zip: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
    file: 'M5 3h9l5 5v13H5zM14 3v6h5 M9 13h6M9 17h5',
  };
function icon(k, n = 18) {
  return (
    '<svg aria-hidden="true" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
document.querySelectorAll('[data-i]').forEach((e) => (e.innerHTML = icon(e.dataset.i)));
function pill(c, i, s, size = 15) {
  return '<span class="pill ' + c + '">' + icon(i, size) + s + '</span>';
}
const dialog = $('dialog');
function modal(title, html) {
  $('#detail').innerHTML =
    '<div class="title"><h2 id="heading">' +
    title +
    '</h2><button class="close" aria-label="Fechar" data-go="close">' +
    icon('close', 22) +
    '</button></div>' +
    html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus();
}
const row = (id, body, cls = 'row') =>
  '<button data-go="' + id + '" class="' + cls + '">' + body + '</button>';
const link = (id, txt) => row(id, txt + icon('arrow', 16), 'link');
const title = (name, extra = '') => '<div class="title"><h2>' + name + '</h2>' + extra + '</div>';
function placeDecision() {
  const card = $('.choice');
  if (card) (narrow.matches ? $('.grid') : $('.column:last-child')).prepend(card);
}

const narrow = matchMedia('(max-width:1010px)');

narrow.addEventListener('change', placeDecision);
document.addEventListener('click', (e) => {
  let el = e.target.closest('[data-go]');
  if (el) openItem(el.dataset.go);
  if (e.target === dialog) dialog.close();
});
function refs(list) {
  return list
    .map(([id, n]) =>
      row(
        id,
        '<small>' + id + '</small><strong>' + escapeText(n) + '</strong>' + icon('next', 16),
        'ref row'
      )
    )
    .join('');
}
window.addEventListener('hashchange', () => {
  render();
  $('nav [aria-current]').focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

function hero(project, meta, name, state, summary, footer, caption) {
  $('#project').textContent = project;
  $('.intro').innerHTML =
    '<div class="meta">' +
    meta +
    '</div><h1></h1><div class="state">' +
    state +
    '<span></span></div>';
  $('h1').textContent = name;
  $('.state>span:last-child').textContent = summary;
  $('footer').innerHTML = '<span></span><span></span>';
  $('footer span').textContent = footer;
  $('footer span:last-child').textContent = caption;
}
function search(records) {
  modal(
    'Buscar na entrega',
    '<input type="search" aria-label="Buscar na entrega" placeholder="Tarefa, ensaio, estado ou medida…" autocomplete="off"><div role="status" id="found"></div><div id="matches"></div>'
  );
  const input = $('input'),
    normalize = (s) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
  function show() {
    const q = normalize(input.value.trim());
    const items = records
      .filter((t) => normalize([...t].join(' ')).includes(q))
      .sort((a, b) => Number(normalize(b[0]) === q) - Number(normalize(a[0]) === q));
    $('#found').textContent = items.length
      ? items.length + ' ' + (items.length === 1 ? 'resultado' : 'resultados')
      : 'Nenhum resultado. Tente outro termo.';
    $('#matches').innerHTML = refs(items);
  }
  input.oninput = show;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') $('#matches button')?.click();
  };
  show();
  input.focus();
}
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openItem('search');
  }
});

function start() {
  render();
}
function escapeText(s) {
  const el = document.createElement('span');
  el.textContent = s;
  return el.innerHTML;
}
function graph(tasks, review = false) {
  const path =
    'M22 100 H27 Q31 100 31 82 V65 Q31 47 35 47 H44 M22 100 H27 Q31 100 31 118 V135 Q31 153 35 153 H44 M56 47 H65 Q69 47 69 65 V82 Q69 100 73 100 H78 M56 153 H65 Q69 153 69 135 V118 Q69 100 73 100 H78';
  return (
    '<div class="map' +
    (review ? ' review' : '') +
    '"><svg aria-hidden="true" viewBox="0 0 100 200" preserveAspectRatio="none"><path d="' +
    path +
    '" fill="none" stroke="#5e7583" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>' +
    tasks
      .map(([id, name, i, c, state, label = id]) =>
        row(
          id,
          '<span class="flex"><i>' +
            icon(i, 17) +
            '</i><strong>' +
            name +
            '</strong></span><span class="nodefoot"><small>' +
            label +
            '</small>' +
            state +
            '</span>',
          'node ' + c
        )
      )
      .join('') +
    '</div>'
  );
}
