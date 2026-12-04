import { useState } from "react";
import { CheckCircle2, ClipboardCheck, Plus, Search, ShieldAlert, LockKeyhole } from "lucide-react";
import { PriorityBadge, StatusBadge } from "./StatusBadges";
import { isRecoveryAuthorized } from "../utils/exerciseGates";

export function Contingencia({ records, appointments, onCreate, onReconcile, onReconcileAll, state }) {
  const [query, setQuery] = useState("");
  const canReconcile = isRecoveryAuthorized(state);
  const unresolved = records.filter((item) => !item.reconciliation);
  const visible = records.filter((item) => `${item.id} ${item.patient} ${item.patientId} ${item.exam}`.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")));
  return <section className="contingency-page">
    <div className="page-heading"><div><div className="eyebrow"><ClipboardCheck size={15} /> CONTINUIDADE OPERACIONAL</div><h2>Fila de contingência</h2><p>Atendimentos manuais registrados durante a indisponibilidade da agenda principal.</p></div><button className="button button-primary" onClick={onCreate}><Plus size={17} /> Registrar atendimento</button></div>
    <div className={`contingency-status ${canReconcile ? "status-recovered" : ""}`}><span className="contingency-status-icon">{canReconcile ? <CheckCircle2 size={20} /> : <ShieldAlert size={20} />}</span><div><b>{canReconcile ? "Agenda recuperada — conciliação habilitada" : "Modo de contingência ativo"}</b><p>{canReconcile ? "Revise cada protocolo. Verificamos paciente/ID, exame, data, horário e unidade antes da promoção." : `Rodada ${state.round} de 4. Registre cada atendimento com protocolo temporário; a promoção para a agenda será liberada na Rodada 4.`}</p></div><i className={`status-dot ${canReconcile ? "good" : "warning"}`} /></div>
    <div className="summary-grid contingency-summary">
      <Stat label="Protocolos na fila" value={records.length} caption="Registros manuais" />
      <Stat label="Aguardando conciliação" value={unresolved.length} caption="Revisão pendente" />
      <Stat label="Conciliados" value={records.filter((item) => item.reconciliation === "Conciliado").length} caption="Promovidos à agenda" />
      <Stat label="Duplicidades evitadas" value={records.filter((item) => item.reconciliation === "Duplicidade evitada").length} caption="Sem duplicação oficial" />
    </div>
    <div className="panel agenda-panel">
      <div className="panel-heading table-heading"><div><h3>Registros manuais</h3><span>Fila compartilhada · dados simulados</span></div><div className="table-heading-actions"><label className="small-search"><Search size={15} /><input placeholder="Buscar protocolo ou paciente" value={query} onChange={(event) => setQuery(event.target.value)} /></label>{canReconcile && unresolved.length > 0 && <button className="button button-primary" onClick={onReconcileAll}><ClipboardCheck size={15} />Conciliar pendentes ({unresolved.length})</button>}</div></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>Protocolo / horário</th><th>Paciente / ID</th><th>Exame</th><th>Unidade</th><th>Prioridade</th><th>Conciliação</th><th>Ação</th></tr></thead><tbody>
        {visible.map((item) => <tr key={item.id}><td><b>{item.id}</b><small>{item.date} · {item.time}</small></td><td><b>{item.patient}</b><small>{item.patientId}</small></td><td>{item.exam}{item.notes && <small>{item.notes}</small>}</td><td>{item.unit}</td><td><PriorityBadge value={item.priority} /></td><td>{item.reconciliation ? <StatusBadge value={item.reconciliation} /> : <span className="badge badge-neutral"><i />Pendente</span>}</td><td>{item.reconciliation ? item.promotedId ? <small>Agenda {item.promotedId}</small> : <span className="muted-text">Mantido na fila</span> : <button className="button button-outline button-compact" disabled={!canReconcile} onClick={() => onReconcile(item)}>{canReconcile ? "Verificar e conciliar" : "Na retomada"}</button>}</td></tr>)}
        {!visible.length && <tr><td colSpan="7"><div className="empty-state"><ClipboardCheck size={20} /><b>Nenhum protocolo nesta busca</b><span>Registre um atendimento para preencher a fila.</span></div></td></tr>}
      </tbody></table></div>
      <div className="table-footer"><span>Verificação automática por paciente/ID + exame + data/hora + unidade.</span><span>{appointments.length} registros oficiais</span></div>
    </div>
    <div className="privacy-note"><LockKeyhole size={13} /> Confirme os dados com o paciente e registre apenas o mínimo necessário.</div>
  </section>;
}

function Stat({ label, value, caption }) {
  return <div className="mini-stat"><span>{label}</span><b>{value}</b><small>{caption}</small></div>;
}
