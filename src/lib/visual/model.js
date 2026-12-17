const limits = {
  task: 'Não foi possível identificar a tarefa ativa.',
  approval: 'A ordem entre aprovação e implementação é incerta.',
  git: 'Histórico do Git indisponível.',
  roadmap: 'Progresso do produto indisponível.',
  gate: 'Sem evidência das verificações da sessão.',
};

function criteria(prefix, label, { done, open }) {
  const rows = items(prefix, open, label);
  if (done)
    rows.push({
      id: prefix + '0',
      title: label + ' · ' + done + (done === 1 ? ' concluído' : ' concluídos'),
      state: 'Resumo',
      detail: 'O relatório só informa a quantidade concluída.',
      tone: 'mint',
    });
  return rows;
}

// Omit the whole label to avoid leaking adjacent text in paths with spaces.
function label(text) {
  const prose = text.replace(/`\/(?:ad-[a-z-]+|agentic-briefing)`/g, '');
  return /(?:^|[^\p{L}\p{N}_.-])[\\/](?=[^\s`<>])/u.test(prose)
    ? 'Texto omitido por possível caminho local'
    : text;
}

function items(prefix, titles, detail, done = false) {
  return titles.map((title, i) => ({
    id: prefix + (i + 1),
    title: label(title),
    detail,
    state: done ? 'Concluído' : 'Em aberto',
    tone: done ? 'mint' : 'blue',
  }));
}

function history({ approval, deviations }) {
  const { entry, precedesFirstImplementingCommit: order, firstImplementingCommit } = approval;
  const milestone = {
    id: 'H1',
    title: 'Aprovação do plano',
    state: entry ? 'Registrada' : 'Sem registro',
    tone: 'amber',
    detail: 'Ordem não confirmada.',
  };
  if (order === true) {
    milestone.tone = 'mint';
    milestone.detail = firstImplementingCommit
      ? 'Anterior ao primeiro commit de implementação.'
      : 'Ainda sem commit de implementação.';
  } else if (order === false) {
    milestone.tone = 'red';
    milestone.detail = entry
      ? 'Não antecedeu o primeiro commit de implementação.'
      : 'Há implementação sem registro de aprovação prévia.';
  } else if (!entry) milestone.detail = 'Nenhuma aprovação encontrada nas notas.';
  const rows = [milestone];
  if (deviations.length)
    rows.push({
      id: 'H2',
      title: deviations.length === 1 ? '1 desvio' : deviations.length + ' desvios',
      state: 'Nas notas',
      tone: 'violet',
      detail: 'Consulte a tarefa para ler as justificativas.',
    });
  return rows;
}

export function visualModel(report) {
  const { task, plan } = report;
  const unknowns = report.cannotTell.map((key) => limits[key] ?? 'Informação indisponível.');
  if (report.unreadable.length) unknowns.push('Algumas fontes não puderam ser lidas.');
  if (!task)
    return {
      title: 'Tarefa não identificada',
      status: 'Indefinida',
      summary: 'O relatório não selecionou uma tarefa em andamento.',
      tasks: [],
      criteria: [],
      history: [],
      counts: null,
      unknowns,
    };
  const tasks = [...items('P', plan.open, 'Plano'), ...items('F', plan.done, 'Plano', true)];
  return {
    title: 'Tarefa ' + label(task.slug.replaceAll('-', ' ')),
    status: 'Em andamento',
    summary:
      task.rule === 'single-in-progress'
        ? 'Única tarefa em andamento.'
        : 'Selecionada pela alteração mais recente da tarefa na branch.',
    tasks,
    unknowns,
    history: history(report),
    criteria: [
      ...criteria('A', 'Aceite', report.acceptance),
      ...criteria('C', 'Conclusão', report.definitionOfDone),
    ],
    counts: { done: plan.done.length, total: tasks.length },
  };
}
const proofStates = {
  pass: ['Registro positivo', 'mint'],
  fail: ['Reprovado', 'red'],
  stale: ['Prova antiga', 'amber'],
  missing: ['Sem prova', 'amber'],
  pending: ['Pendente', 'violet'],
};

export function withProof(model, rows, target) {
  if (!rows)
    return {
      ...model,
      unknowns: [
        ...model.unknowns,
        'Formato incompatível com a conferência automática. Revise os critérios manualmente.',
      ],
    };
  const checked = rows.map((item, index) => {
    const [state, tone] = proofStates[item.state];
    return {
      id: 'A' + (index + 1),
      title: label(item.title),
      checked: item.checked,
      state,
      tone,
      detail:
        (item.checked ? 'Marcado' : 'Em aberto') +
        ' · Aceite · ' +
        state +
        ' · Alvo informado pelo usuário — ' +
        target +
        '. O verificador compara registros. Confira a fonte na tarefa antes de aceitar.',
    };
  });
  return {
    ...model,
    criteria: [...checked, ...model.criteria.filter((x) => x.id.startsWith('C'))],
  };
}
