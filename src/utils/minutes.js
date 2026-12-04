import { ROUND_INFO } from "../data/simulation";

export function buildMinutesSummary(state, date = new Date()) {
  const decisions = (state.decisions || []).map((item) =>
    `${item.time} — ${item.title}\nDecisão: ${item.decision}\nJustificativa: ${item.justification}\nResponsável: ${item.owner}\nComunicação: ${item.communication}\nPendências: ${item.pending || "Nenhuma"}`
  ).join("\n\n");
  const records = state.contingency || [];
  return `PONTE SAÚDE — ATA DO EXERCÍCIO KAONASHI\nData: ${date.toLocaleDateString("pt-BR")}\nRodada alcançada: ${ROUND_INFO[state.round].label} — ${ROUND_INFO[state.round].time}\n\nDECISÕES\n${decisions || "Nenhuma decisão registrada."}\n\nCONTINGÊNCIA\n${records.length} registro(s) na fila; ${records.filter((item) => item.reconciliation === "Conciliado").length} conciliado(s); ${records.filter((item) => item.reconciliation === "Duplicidade evitada").length} duplicidade(s) evitada(s).\n\nPLANO DE AÇÃO\n${state.actionPlan || "Sem plano de ação registrado."}`;
}

export function buildDecisionCsv(decisions) {
  const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["Rodada", "Horário", "Decisão", "Justificativa", "Responsável", "Comunicação", "Pendências"],
    ...decisions.map((item) => [item.title, item.time, item.decision, item.justification, item.owner, item.communication, item.pending])
  ];
  return `\uFEFF${rows.map((row) => row.map(quote).join(";")).join("\n")}`;
}
