import { useMemo } from "react";
import { AlertTriangle, ArrowDownUp, ArrowRight, CalendarCheck, CalendarDays, Clock3, LockKeyhole, Plus, Search, ShieldAlert, Siren } from "lucide-react";
import { PRIORITIES, UNITS } from "../data/simulation";
import { StatusBadge, PriorityBadge } from "./StatusBadges";

export function AgendaExames({
  appointments, contingency, incidentActive, round, search, setSearch, unitFilter, setUnitFilter,
  priorityFilter, setPriorityFilter, dateFilter, setDateFilter, selectedMetric, setSelectedMetric,
  sortBy, sortDirection, setSortBy, setSortDirection, menuFor, setMenuFor, onNew, onDetails,
  onIncidentDetails, onContingency, onUpdateStatus, onConsult
}) {
  const dayAppointments = appointments.filter((item) => item.date === dateFilter || dateFilter === "");
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    const result = dayAppointments.filter((item) => {
      const metricPass = !selectedMetric ||
        (selectedMetric === "priority" && item.priority !== "Rotina") ||
        (selectedMetric === "contingency" && item.status === "Em contingência") ||
        (selectedMetric === "waiting" && item.status === "Aguardando confirmação") ||
        selectedMetric === "total";
      return metricPass && (unitFilter === "Todas as unidades" || item.unit === unitFilter) &&
        (priorityFilter === "Todas" || item.priority === priorityFilter) &&
        (!query || `${item.patient} ${item.patientId} ${item.exam} ${item.id}`.toLocaleLowerCase("pt-BR").includes(query));
    });
    return [...result].sort((a, b) => String(a[sortBy] || "").localeCompare(String(b[sortBy] || ""), "pt-BR", { numeric: true }) * sortDirection);
  }, [dayAppointments, search, unitFilter, priorityFilter, selectedMetric, sortBy, sortDirection]);
  const summary = [
    { key: "total", label: "Agendamentos do dia", value: dayAppointments.length, icon: CalendarDays, color: "jade", caption: "Consultas previstas para hoje" },
    { key: "priority", label: "Prioridade alta", value: dayAppointments.filter((item) => item.priority !== "Rotina").length, icon: Siren, color: "coral", caption: "Prioritária ou urgente" },
    { key: "contingency", label: "Em contingência", value: dayAppointments.filter((item) => item.status === "Em contingência").length + contingency.length, icon: ShieldAlert, color: "amber", caption: "Registros em atendimento manual" },
    { key: "waiting", label: "Aguardando retomada", value: dayAppointments.filter((item) => item.status === "Aguardando confirmação").length, icon: Clock3, color: "blue", caption: "Aguardam confirmação da equipe" }
  ];
  const sort = (key) => {
    setSortDirection(sortBy === key ? sortDirection * -1 : 1);
    setSortBy(key);
  };
  return <section className="agenda-page">
    <div className="page-heading"><div><div className="eyebrow"><CalendarCheck size={15} /> CENTRAL DE ATENDIMENTO</div><h2>Agenda de exames</h2><p>Acompanhe os atendimentos e a continuidade do cuidado em todas as unidades.</p></div><button className="button button-primary" onClick={onNew}><Plus size={17} />{incidentActive ? "Registrar na contingência" : "Novo agendamento"}</button></div>
    {incidentActive && <div className="incident-banner"><span className="incident-icon"><AlertTriangle size={20} /></span><div className="incident-copy"><div><strong>Incidente ativo · Ransomware Kaonashi</strong><span className="incident-pill">Agenda comprometida</span></div><p>{round === 1 ? "A consulta e a criação de agendamentos estão bloqueadas. Registre novos atendimentos na fila de contingência." : "Agenda principal em modo restrito. Consulte a fila manual e mantenha as equipes atualizadas."}</p></div><div className="incident-actions"><button className="incident-details" onClick={onIncidentDetails}>Detalhes do evento</button><button className="incident-queue" onClick={onContingency}>Abrir contingência <ArrowRight size={14} /></button></div></div>}
    <div className="summary-grid">{summary.map(({ key, label, value, icon: Icon, color, caption }) => <button key={key} className={`summary-card ${color}${selectedMetric === key ? " summary-selected" : ""}`} onClick={() => setSelectedMetric((current) => current === key ? "" : key)}><span className="summary-icon"><Icon size={19} /></span><span className="summary-label">{label}</span><strong>{value}</strong><small>{caption}</small></button>)}</div>
    <div className="panel agenda-panel">
      <div className="panel-heading table-heading"><div><h3>Agendamentos do dia</h3><span>{filtered.length} registro(s) encontrados</span></div><button className="button button-outline" onClick={onConsult} disabled={incidentActive} title={incidentActive ? "Agenda primária isolada pelo incidente Kaonashi" : undefined}><Search size={16} /> Consultar vagas</button></div>
      <div className="filter-toolbar">
        <label className="filter-field date-filter"><span>Data</span><input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
        <label className="filter-field"><span>Unidade</span><select value={unitFilter} onChange={(event) => setUnitFilter(event.target.value)}>{UNITS.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
        <label className="filter-field"><span>Prioridade</span><select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
        <label className="search-field"><Search size={17} /><input placeholder="Paciente, ID ou exame" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></label>
        {(selectedMetric || priorityFilter !== "Todas" || unitFilter !== "Todas as unidades" || search) && <button className="clear-filters" onClick={() => { setSelectedMetric(""); setPriorityFilter("Todas"); setUnitFilter("Todas as unidades"); setSearch(""); }}>Limpar</button>}
      </div>
      <div className="table-scroll"><table className="data-table"><thead><tr>{[["time", "Horário"], ["patient", "Paciente / ID"], ["exam", "Tipo de exame"], ["unit", "Unidade"], ["priority", "Prioridade"], ["status", "Status"]].map(([key, label]) => <th key={key}><button className="sort-button" onClick={() => sort(key)}>{label}<ArrowDownUp size={12} /></button></th>)}<th aria-label="Ações" /></tr></thead>
        <tbody>{filtered.map((item) => <tr key={item.id}><td><span className="time-cell">{item.time}</span></td><td><b>{item.patient}</b><small>{item.id} · {item.patientId}</small></td><td>{item.exam}</td><td>{item.unit.replace("Unidade ", "")}</td><td><PriorityBadge value={item.priority} /></td><td><StatusBadge value={item.status} /></td><td className="actions-cell"><button className="icon-button" aria-label={`Ações de ${item.patient}`} onClick={() => setMenuFor(menuFor === item.id ? "" : item.id)}><span aria-hidden="true">···</span></button>{menuFor === item.id && <div className="row-menu"><button onClick={() => { onDetails(item); setMenuFor(""); }}>Ver detalhes</button>{incidentActive && <small className="row-menu-note">Status bloqueado durante o incidente Kaonashi.</small>}{["Confirmado", "Aguardando confirmação", "Agendado", "Em contingência"].filter((status) => status !== item.status).map((status) => <button key={status} disabled={incidentActive} onClick={() => onUpdateStatus(item.id, status)}>Marcar: {status}</button>)}</div>}</td></tr>)}
          {!filtered.length && <tr><td colSpan="7"><div className="empty-state"><Search size={20} /><b>Nenhum agendamento encontrado</b><span>Altere os filtros ou a data selecionada.</span></div></td></tr>}
        </tbody></table></div>
      <div className="table-footer"><span>Dados demonstrativos do exercício · Os dados são armazenados apenas neste navegador.</span><span>Atualizado agora <span className="live-dot" /></span></div>
    </div>
    <p className="privacy-note"><LockKeyhole size={13} /> Ambiente simulado. Não insira dados reais de pacientes.</p>
  </section>;
}
