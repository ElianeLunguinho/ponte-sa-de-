import { useMemo, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { AppProvider, useApp } from "./context/AppContext";
import { ROUND_INFO } from "./data/simulation";
import { api } from "./services/api";
import { buildDecisionCsv, buildMinutesSummary } from "./utils/minutes";
import { reconcileRecords } from "./utils/reconciliation";
import { getRoundGateMessage, isRecoveryAuthorized } from "./utils/exerciseGates";
import { todayISO } from "./utils/format";
import { AppShell } from "./components/AppShell";
import { AgendaExames } from "./components/AgendaExames";
import { NovoAgendamentoModal, NovoContingenciaModal, AgendamentoDetalhesModal } from "./components/AgendamentoModal";
import { AtaExercicio } from "./components/AtaExercicio";
import { Contingencia } from "./components/Contingencia";
import { DetalhesIncidente, QRCodeModal } from "./components/DetalhesIncidente";
import { PainelExercicio } from "./components/PainelExercicio";

const blankAppointment = () => ({ patient: "", patientId: "", exam: "", unit: "Unidade Centro", date: todayISO(), time: "", priority: "Rotina", status: "Agendado" });
const blankContingency = () => ({ patient: "", patientId: "", exam: "", unit: "Unidade Centro", date: todayISO(), time: "", priority: "Urgente", notes: "" });
const blankDecision = () => ({ option: "", custom: "", justification: "", owner: "", communication: "", pending: "" });
const simulatedIoc = "IOC-KAONASHI-SIMULADO";

function nextContingencyId(records) {
  const usedIds = new Set(records.map((record) => record.id));
  const start = Date.now() % 10000;
  for (let offset = 0; offset < 10000; offset += 1) {
    const id = `CONT-${String((start + offset) % 10000).padStart(4, "0")}`;
    if (!usedIds.has(id)) return id;
  }
  throw new Error("Não foi possível gerar um protocolo de contingência único.");
}

function Application() {
  const { state, update, setState } = useApp();
  const [page, setPage] = useState("agenda");
  const [modal, setModal] = useState("");
  const [qrUrl, setQrUrl] = useState(() => import.meta.env.VITE_QR_CODE_URL?.trim() || "https://ponte-saude-61becvtpj-elianelunguinhos-projects.vercel.app/");
  const [toast, setToast] = useState("");
  const [appointmentForm, setAppointmentForm] = useState(blankAppointment);
  const [contingencyForm, setContingencyForm] = useState(blankContingency);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState("Todas as unidades");
  const [priorityFilter, setPriorityFilter] = useState("Todas");
  const [dateFilter, setDateFilter] = useState("2026-12-03");
  const [selectedMetric, setSelectedMetric] = useState("");
  const [sortBy, setSortBy] = useState("time");
  const [sortDirection, setSortDirection] = useState(1);
  const [menuFor, setMenuFor] = useState("");
  const [decision, setDecision] = useState(blankDecision);
  const [copied, setCopied] = useState(false);
  const incidentActive = state.round > 0 && !isRecoveryAuthorized(state);
  const appointments = state.appointments || [];
  const records = state.contingency || [];

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3800);
  };
  const navigate = (nextPage) => {
    if (nextPage === "novo") {
      if (incidentActive) {
        setPage("contingencia");
        setContingencyForm(blankContingency());
        setModal("new-contingency");
        showToast("Agenda principal indisponível. Registre o atendimento na fila de contingência.");
      } else {
        setPage("agenda");
        setAppointmentForm(blankAppointment());
        setModal("new-appointment");
      }
      return;
    }
    setPage(nextPage);
  };

  const changeForm = (setter) => (event) => setter((current) => ({ ...current, [event.target.name]: event.target.value }));
  const saveAppointment = (event) => {
    event.preventDefault();
    if (incidentActive) {
      setModal("");
      setPage("contingencia");
      setModal("new-contingency");
      showToast("A agenda está bloqueada nesta rodada. Continue pela fila de contingência.");
      return;
    }
    const appointment = { ...appointmentForm, id: `AG-${String(Date.now()).slice(-5)}` };
    update((current) => ({ ...current, appointments: [appointment, ...current.appointments] }));
    setModal("");
    showToast("Agendamento adicionado à agenda.");
  };
  const saveContingency = (event) => {
    event.preventDefault();
    const record = { ...contingencyForm, id: nextContingencyId(records), reconciliation: "" };
    update((current) => ({ ...current, contingency: [record, ...current.contingency] }));
    setContingencyForm(blankContingency());
    setModal("");
    showToast(`Registro ${record.id} incluído na fila compartilhada.`);
  };
  const updateAppointmentStatus = (id, status) => {
    if (incidentActive) {
      showToast("Agenda primária isolada pelo incidente Kaonashi. Use a Fila de Contingência.");
      return;
    }
    update((current) => ({ ...current, appointments: current.appointments.map((item) => item.id === id ? { ...item, status } : item) }));
    setMenuFor("");
    showToast("Status do agendamento atualizado.");
  };

  const reconcileOne = (record) => {
    if (!isRecoveryAuthorized(state)) {
      showToast("Conciliação retida até a retomada e validação da agenda.");
      return;
    }
    let sequence = 0;
    const result = reconcileRecords([record], state.appointments, () => `AG-${String(Date.now() + sequence++).slice(-5)}`);
    const duplicate = result.records[0].reconciliation === "Duplicidade evitada";
    update((current) => !isRecoveryAuthorized(current) ? current : ({
      ...current,
      appointments: [...result.appointments, ...current.appointments],
      contingency: current.contingency.map((item) => item.id === record.id ? { ...item, ...result.records[0] } : item)
    }));
    showToast(duplicate ? `${record.id}: duplicidade evitada; registro mantido fora da agenda.` : `${record.id} conciliado e promovido para a agenda oficial.`);
  };
  const reconcileAll = () => {
    if (!isRecoveryAuthorized(state)) {
      showToast("Conciliação retida até a retomada e validação da agenda.");
      return;
    }
    let sequence = 0;
    const result = reconcileRecords(state.contingency, state.appointments, () => `AG-${String(Date.now() + sequence++).slice(-5)}`);
    update((current) => !isRecoveryAuthorized(current) ? current : ({
      ...current,
      appointments: [...result.appointments, ...current.appointments],
      contingency: result.records
    }));
    showToast("Conciliação concluída: duplicidades verificadas e registros elegíveis promovidos.");
  };
  const advanceRound = () => {
    const gateMessage = getRoundGateMessage(state);
    if (gateMessage) {
      showToast(gateMessage);
      return;
    }
    update((current) => current.round !== state.round ? current : ({ ...current, round: Math.min(current.round + 1, 4), paused: false }));
  };
  const selectRound = (nextRound) => {
    if (state.round > 0 && nextRound === 0) {
      showToast("O incidente Kaonashi já foi ativado; a rodada de preparação não reabre a agenda primária.");
      return;
    }
    if (nextRound > state.round) {
      if (nextRound !== state.round + 1) {
        showToast("Avance uma rodada por vez para cumprir os portões de segurança.");
        return;
      }
      const gateMessage = getRoundGateMessage(state, nextRound);
      if (gateMessage) {
        showToast(gateMessage);
        return;
      }
    }
    update((current) => current.round !== state.round ? current : ({ ...current, round: nextRound }));
  };
  const containSimulatedIoc = () => update((current) => {
    if (current.round !== 2 || current.containedIocs.includes(simulatedIoc)) return current;
    return { ...current, containedIocs: [...current.containedIocs, simulatedIoc] };
  });
  const validateBackup = () => update((current) =>
    current.round === 3 ? { ...current, backupValidated: true } : current
  );

  const saveDecision = (event) => {
    event.preventDefault();
    const decisionText = decision.option === "Outra decisão" ? decision.custom.trim() : decision.option;
    if (!decisionText || !decision.justification.trim() || !decision.owner.trim() || !decision.communication.trim()) {
      showToast("Preencha todos os campos obrigatórios antes de registrar.");
      return;
    }
    const entry = {
      id: `DEC-${Date.now()}`,
      round: state.round,
      time: ROUND_INFO[state.round].time,
      title: ROUND_INFO[state.round].title,
      decision: decisionText,
      justification: decision.justification.trim(),
      owner: decision.owner.trim(),
      communication: decision.communication.trim(),
      pending: decision.pending.trim(),
      createdAt: new Date().toLocaleString("pt-BR")
    };
    update((current) => ({ ...current, decisions: [entry, ...current.decisions] }));
    setDecision(blankDecision());
    showToast("Decisão registrada na ata do exercício.");
  };

  const reportText = useMemo(() => buildMinutesSummary(state), [state]);
  const exportReport = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([buildDecisionCsv(state.decisions || [])], { type: "text/csv;charset=utf-8" }));
    link.download = "ata-exercicio-kaonashi.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Não foi possível copiar a ata.", error);
      showToast("O navegador não permitiu copiar. Use Exportar ou Imprimir.");
    }
  };
  const resetSimulation = () => {
    if (!window.confirm("Restaurar os dados iniciais do simulado? As decisões e registros atuais serão removidos.")) return;
    setState(api.resetSimulation());
    setPage("agenda");
    setModal("");
    setDecision(blankDecision());
    setAppointmentForm(blankAppointment());
    setContingencyForm(blankContingency());
    setSelectedAppointment(null);
    setSearch("");
    setUnitFilter("Todas as unidades");
    setPriorityFilter("Todas");
    setDateFilter("2026-12-03");
    setSelectedMetric("");
    setMenuFor("");
    showToast("Dados iniciais restaurados.");
  };

  return <AppShell activePage={page} onNavigate={navigate} onOpenQr={() => setModal("qr")} onReset={resetSimulation} qrUrl={qrUrl} onQrUrlChange={setQrUrl}>
    {page === "agenda" && <AgendaExames
      appointments={appointments} contingency={records} incidentActive={incidentActive} round={state.round}
      search={search} setSearch={setSearch} unitFilter={unitFilter} setUnitFilter={setUnitFilter}
      priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter} dateFilter={dateFilter} setDateFilter={setDateFilter}
      selectedMetric={selectedMetric} setSelectedMetric={setSelectedMetric} sortBy={sortBy} sortDirection={sortDirection}
      setSortBy={setSortBy} setSortDirection={setSortDirection} menuFor={menuFor} setMenuFor={setMenuFor}
      onNew={() => navigate("novo")} onDetails={(item) => { setSelectedAppointment(item); setModal("appointment-detail"); }}
      onIncidentDetails={() => setModal("incident")} onContingency={() => setPage("contingencia")}
      onUpdateStatus={updateAppointmentStatus}
      onConsult={() => showToast(incidentActive ? "Agenda primária isolada pelo incidente Kaonashi. Consulte a Fila de Contingência." : "Consulta de vagas atualizada — 12 horários disponíveis.")}
    />}
    {page === "contingencia" && <Contingencia records={records} appointments={appointments} onCreate={() => { setContingencyForm(blankContingency()); setModal("new-contingency"); }} onReconcile={reconcileOne} onReconcileAll={reconcileAll} state={state} />}
    {page === "exercicio" && <PainelExercicio state={state} update={update} onAdvance={advanceRound} onSelectRound={selectRound} onContainIoc={containSimulatedIoc} onValidateBackup={validateBackup} decision={decision} setDecision={setDecision} onSaveDecision={saveDecision} onClearDecision={() => setDecision(blankDecision())} onOpenMinutes={() => setPage("ata")} />}
    {page === "ata" && <AtaExercicio state={state} reportText={reportText} onPlanChange={(actionPlan) => update({ actionPlan })} onExport={exportReport} onCopy={copyReport} copied={copied} onReset={resetSimulation} />}
    {modal === "incident" && <DetalhesIncidente onClose={() => setModal("")} />}
    {modal === "qr" && <QRCodeModal onClose={() => setModal("")} link={qrUrl} onLinkChange={setQrUrl} />}
    {modal === "new-appointment" && <NovoAgendamentoModal value={appointmentForm} onChange={changeForm(setAppointmentForm)} onSave={saveAppointment} onClose={() => setModal("")} />}
    {modal === "new-contingency" && <NovoContingenciaModal value={contingencyForm} onChange={changeForm(setContingencyForm)} onSave={saveContingency} onClose={() => setModal("")} />}
    {modal === "appointment-detail" && selectedAppointment && <AgendamentoDetalhesModal item={selectedAppointment} onClose={() => setModal("")} />}
    {toast && <div className="toast-message" role="status"><CheckCircle2 size={17} />{toast}<button onClick={() => setToast("")} aria-label="Dispensar"><X size={15} /></button></div>}
  </AppShell>;
}

export default function App() {
  return <AppProvider><Application /></AppProvider>;
}
