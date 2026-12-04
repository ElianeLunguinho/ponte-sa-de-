import { Activity, ChevronDown, Moon, RotateCcw, Sun, Users } from "lucide-react";
import { ROUND_INFO } from "../data/simulation";
import { useApp } from "../context/AppContext";
import { BridgeMark } from "./BridgeMark";

export function Header({ onReset, onMenu }) {
  const { state, update, toggleTheme, serviceStatus, remoteStatus } = useApp();
  const services = [
    ["Agenda", serviceStatus.agenda, serviceStatus.agenda === "Disponível" ? "good" : "danger"],
    ["Backup", serviceStatus.backup, serviceStatus.backup === "Em verificação" ? "warning" : "good"],
    ["Notificações", serviceStatus.notifications, serviceStatus.notifications === "Ativos" ? "good" : "danger"],
    ["Contingência", serviceStatus.contingency, serviceStatus.contingency === "Ativa" ? "warning" : "good"]
  ];
  return <>
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Abrir menu"><Activity size={19} /></button>
      <div className="topbar-title"><span className="topbar-mark"><BridgeMark /></span><span><h1>Ponte Saúde</h1><p>Exercício de Continuidade — Incidente Kaonashi</p></span></div>
      <div className="topbar-actions">
        <button className="profile-switch" onClick={() => update((current) => ({ ...current, profile: current.profile === "Facilitador" ? "Central de Atendimento" : "Facilitador" }))}><span className="profile-avatar"><Users size={14} /></span><span>{state.profile || "Central de Atendimento"}</span><ChevronDown size={14} /></button>
        <button className="header-action mode-toggle" onClick={toggleTheme} aria-label={`Ativar modo ${state.theme === "light" ? "escuro" : "claro"}`}>{state.theme === "light" ? <Moon size={16} /> : <Sun size={16} />}<span>{state.theme === "light" ? "Modo Escuro" : "Modo Claro"}</span></button>
        <button className="header-action reset-button" onClick={onReset}><RotateCcw size={15} /><span>Reiniciar</span></button>
      </div>
    </header>
    <div className="service-strip">
      <span className="service-strip-title"><Activity size={14} /> Estado dos serviços</span>
      <div className="service-strip-items">{services.map(([name, value, tone]) => <span className="service-chip" key={name}><i className={`status-dot ${tone}`} /><b>{name}</b><span>{value}</span></span>)}</div>
      <span className="round-chip"><Activity size={14} />{state.round === 0 ? "Preparação" : `Rodada ${state.round} de 4`} · {ROUND_INFO[state.round].time}</span>
      {remoteStatus === "error" && <span className="sync-error" title="Falha ao sincronizar com a API">API offline</span>}
    </div>
  </>;
}
