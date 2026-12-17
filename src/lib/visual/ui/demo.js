/* global graph, $, dialog, modal, icon, pill, row, title, refs, hero, link, search, placeDecision, start */
/* exported openItem, render */
const meter =
  '<div class="measure"><div class="flex"><span>Limite · 500 KB</span><span class="amber">710 KB</span></div><div class="track"></div></div>';
const choice =
  '<section class="card choice">' +
  pill('violet', 'choice', 'Sua decisão') +
  '<h2>Qualidade ou tamanho?</h2><p>Uma foto exportada com qualidade 80 ultrapassou o limite em 210 KB.</p>' +
  meter +
  '<div class="note"><strong>Recomendação</strong><p>Manter a qualidade e avisar quando o arquivo passar de 500 KB.</p></div><button class="action" data-go="decide">Comparar opções ' +
  icon('arrow') +
  '</button></section>';
function openItem(k) {
  if (k === 'close') return dialog.close();
  if (k === 'decide')
    return modal(
      'Qualidade ou tamanho?',
      '<small>E23 · COMPRESSÃO · R8</small>' +
        meter +
        '<div class="option"><h3 class="mint">Preservar a qualidade</h3><p>Recomendado se o destino aceitar mais de 500 KB. Manter qualidade 80, mostrar o tamanho e avisar sobre o excesso.</p></div><div class="option"><h3>Respeitar o limite</h3><p>Se o destino recusar o arquivo, bloquear o envio e oferecer redução da qualidade. A imagem poderá perder detalhes.</p></div><p>Registre a prioridade no chat. O agente precisa revisar o critério e testar de novo antes de concluir.</p><button class="action" data-go="E23">Examinar ensaio E23 ' +
        icon('arrow') +
        '</button>'
    );
  return route(k);
}
const tasks = [
  [
    'T01',
    'Importação',
    'image',
    'red',
    'Investigar',
    'Identificar a foto inválida sem interromper o lote. O foco voltou ao seletor, mas o ensaio conjunto não produziu o ZIP. A causa ainda não foi isolada.',
    ['E21', 'E25'],
  ],
  [
    'T02',
    'Dimensões',
    'size',
    'amber',
    'Medir de novo',
    'A largura passou de 800 para 1.600 px. Medir a saída de R8 antes de considerar o requisito atendido.',
    ['E17'],
  ],
  [
    'T03',
    'Compressão',
    'compress',
    'violet',
    'Sua decisão',
    'Antes de repetir o ensaio, definir qual restrição prevalece quando a qualidade 80 gerar mais de 500 KB.',
    ['E23'],
  ],
  [
    'T04',
    'Pacote ZIP',
    'zip',
    'red',
    'Falha no lote',
    'Verificar com a importação se o pacote contém as duas fotos válidas e se o aviso identifica a inválida. A falha conjunta não localiza o defeito.',
    ['E21'],
  ],
];
const proofs = [
  [
    'E21',
    'Preservar as fotos válidas',
    'red',
    'fail',
    'Falha atual',
    'R8',
    'Duas fotos válidas e uma inválida',
    'Um ZIP com duas fotos e um aviso.',
    'Nenhum ZIP foi gerado.',
    'O agente deve isolar a causa, corrigir o fluxo e repetir o ensaio conjunto.',
  ],
  [
    'E17',
    'Largura da exportação',
    'amber',
    'clock',
    'Prova antiga',
    'R7',
    'Foto de teste na revisão anterior',
    'R7 exigia 800 px. R8 exige 1.600 px.',
    '800 px em R7. Não há medição de R8.',
    'O agente precisa medir a nova saída. A prova anterior não indica falha em R8.',
  ],
  [
    'E23',
    'Respeitar o limite de 500 KB',
    'violet',
    'choice',
    'Sua decisão',
    'R8',
    'Foto de teste com qualidade 80',
    'Até 500 KB em todas as fotos.',
    '710 KB. A promessa universal caiu.',
    'Defina a prioridade antes de o agente atualizar o plano e testar os dois casos.',
  ],
  [
    'E25',
    'Manter o foco após erro',
    'mint',
    'check',
    'Verificado',
    'R8',
    'Seleção de arquivo inválido pelo teclado',
    'Aviso e retorno do foco ao seletor.',
    'O foco voltou ao seletor após o aviso.',
    'Nenhuma ação para este critério. Outros percursos de acessibilidade não foram avaliados.',
  ],
];
const events = [
  ['E25', 'Foco confirmado', 'O seletor recuperou o foco após o aviso.'],
  ['E23', 'Limite excedido', 'O ensaio registrou 710 KB em qualidade 80.'],
  ['E21', 'Lote interrompido', 'A exportação não gerou o arquivo ZIP.'],
  ['E17', 'Largura anterior medida', 'A imagem saiu com 800 px em R7.'],
];
const tabs = [
  ['Visão geral', 'grid', 'inicio'],
  ['Tarefas', 'branch', 'tarefas'],
  ['Evidências', 'list', 'evidencias'],
  ['Histórico', 'clock', 'historico'],
];
function proofRow([id, n, c, i, s, r]) {
  return row(
    id,
    '<span class="code">' +
      id +
      '</span><strong>' +
      n +
      '</strong><small>' +
      r +
      '</small>' +
      pill(c, i, s) +
      icon('next', 16),
    'proof row'
  );
}
function historyRows(full) {
  return events
    .map(([id, n, d]) => {
      let a = proofs.find((t) => t[0] === id);
      return row(
        id,
        '<span class="dot ' +
          a[2] +
          '">' +
          icon(a[3], 16) +
          '</span><span><strong>' +
          n +
          '</strong>' +
          (full ? '<p>' + d + '</p>' : '') +
          '<small>' +
          a[5] +
          ' · ' +
          id +
          '</small></span>' +
          icon('next', 16),
        'event row'
      );
    })
    .join('');
}
const overview = () =>
  '<div class="grid"><div class="column"><section class="card">' +
  title('Fluxo de tarefas', link('tarefas', 'Ver tarefas')) +
  graph(tasks.map((task) => task.slice(0, 5))) +
  '</section><section class="card">' +
  title('Critérios de aceite', link('evidencias', 'Ver evidências')) +
  proofs.map(proofRow).join('') +
  '</section></div><div class="column">' +
  choice +
  '<section class="card">' +
  title('Atividade recente', link('historico', 'Histórico')) +
  historyRows(false) +
  '</section></div></div>';
function route(k) {
  let t = tasks.find((v) => v[0] === k),
    a = proofs.find((v) => v[0] === k);
  if (t)
    return modal(
      t[0] + ' · ' + t[1],
      pill(t[3], t[2], t[4]) +
        '<p>' +
        t[5] +
        '</p><h3>Ensaios relacionados</h3>' +
        refs(proofs.filter((e) => t[6].includes(e[0]))) +
        '<h3>Dependências</h3>' +
        (k === 'T01'
          ? '<p>Primeira etapa do lote.</p>'
          : refs(k === 'T04' ? tasks.slice(1, 3) : tasks.slice(0, 1)))
    );
  if (a)
    return modal(
      a[1],
      pill(a[2], a[3], a[4]) +
        '<p class="code">' +
        a[0] +
        ' · ENSAIO EM ' +
        a[5] +
        ' · SIMULADO</p>' +
        ['Entrada', 'Esperado', 'Observado', 'Próxima ação']
          .map((h, i) => '<h3>' + h + '</h3><p>' + a[i + 6] + '</p>')
          .join('') +
        '<h3>Tarefas relacionadas</h3>' +
        refs(tasks.filter((t) => t[6].includes(k))) +
        (k === 'E23' ? row('decide', 'Comparar opções', 'action') : '')
    );
  if (k === 'help')
    return modal(
      'Sobre a demonstração',
      '<p>Lumen é um projeto fictício. Esta página mostra um retrato da entrega 024 em R8. Não consulta o repositório e não envia decisões.</p><h3>Navegar</h3><p>Abra uma tarefa para consultar os ensaios. A busca aceita título, estado ou código.</p><p><kbd>Ctrl K</kbd> Buscar &nbsp; <kbd>Esc</kbd> Fechar</p>'
    );
  if (k === 'search') return search([...tasks, ...proofs].map((t) => [t[0], t[1], ...t.slice(4)]));
  let dest = tabs.find((e) => e[2] === k);
  if (dest) {
    location.hash = k;
    return;
  }
}
function render() {
  let tab = tabs.find((e) => e[2] === location.hash.slice(1)) || tabs[0];
  $('nav').innerHTML = tabs
    .map(
      ([name, i, k]) =>
        '<button data-go="' +
        k +
        '" ' +
        (k === tab[2] ? 'aria-current="page"' : '') +
        '>' +
        icon(i) +
        name +
        '</button>'
    )
    .join('');
  let k = tab[2];
  $('#view').innerHTML =
    k === 'inicio'
      ? overview()
      : '<section class="card">' +
        (k === 'tarefas'
          ? title('Dependências entre tarefas') +
            graph(tasks.map((task) => task.slice(0, 5))) +
            tasks
              .map((t) =>
                row(
                  t[0],
                  '<small>' +
                    t[0] +
                    '</small><span><strong>' +
                    t[1] +
                    '</strong><p>' +
                    t[5] +
                    '</p></span>' +
                    icon('next'),
                  'ref row'
                )
              )
              .join('')
          : k === 'historico'
            ? title('Histórico de ensaios', '<small>Mais recentes primeiro</small>') +
              historyRows(true)
            : title('Evidências por critério') +
              '<div class="filters"></div><div id="results"></div>') +
        '</section>';
  if (k === 'inicio') placeDecision();
  if (k === 'evidencias') filterRows('Todos');
}
function filterRows(value) {
  $('.filters').innerHTML = ['Todos', ...proofs.map((e) => e[4])]
    .map((s) => '<button class="outline" aria-pressed="' + (value === s) + '">' + s + '</button>')
    .join('');
  $('.filters').onclick = (e) => {
    if (e.target.tagName === 'BUTTON') {
      filterRows(e.target.textContent);
      $('.filters [aria-pressed=true]').focus();
    }
  };
  $('#results').innerHTML = proofs
    .filter((a) => value === 'Todos' || a[4] === value)
    .map(proofRow)
    .join('');
}

hero(
  'Lumen',
  '<strong>ENTREGA 024</strong><span>/</span> REVISÃO R8',
  'Exportar fotos em lote',
  pill('amber', 'pause', 'Em espera', 18),
  'O agente pode corrigir o lote enquanto você decide o limite de tamanho.',
  'AD \u00a0 / \u00a0 LUMEN \u00a0 · \u00a0 R8',
  'Demonstração local · Dados fictícios'
);
start();
