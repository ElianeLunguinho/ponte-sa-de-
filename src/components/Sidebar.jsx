import { Activity, CalendarDays, ChevronDown, ClipboardList, FileClock, Plus, QrCode, Users, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { BridgeMark } from "./BridgeMark";
import { QRCodePanel } from "./QRCodePanel";

const navigation = [
  { section: "Central de Atendimento", items: [
    { id: "agenda", label: "Agenda de exames", icon: CalendarDays },
    { id: "novo", label: "Novo agendamento", icon: Plus },
    { id: "contingencia", label: "Contingência", icon: ClipboardList }
  ] },
  { section: "Exercício de Mesa", items: [
    { id: "exercicio", label: "Painel do exercício", icon: Activity },
    { id: "ata", label: "Ata do exercício", icon: FileClock }
  ] }
];

export function Sidebar({ activePage, onNavigate, open, onClose, qrUrl, onQrUrlChange, onOpenQr }) {
  const { state } = useApp();
  return <>
    {open && <button className="mobile-backdrop" onClick={onClose} aria-label="Fechar menu" />}
    <aside className={`sidebar${open ? " sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <span className="brand-symbol"><BridgeMark /></span>
        <span><strong>Ponte Saúde</strong><small>Continuidade hospitalar</small></span>
        <button className="mobile-close icon-button" onClick={onClose} aria-label="Fechar menu"><X size={18} /></button>
      </div>
      <div className="workspace-switch"><span className="workspace-avatar"><Users size={15} /></span><span><b>Central de Atendimento</b><small>Ambiente simulado</small></span><ChevronDown size={15} /></div>
      <nav className="side-nav" aria-label="Navegação principal">
        {navigation.map((group) => <div className="nav-group" key={group.section}>
          <p className="nav-section">{group.section}</p>
          {group.items.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link${activePage === id || (id === "novo" && activePage === "agenda") ? " nav-active" : ""}`} onClick={() => onNavigate(id)}>
            <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
            {id === "contingencia" && state.contingency.length > 0 && <span className="nav-count">{state.contingency.length}</span>}
          </button>)}
        </div>)}
      </nav>
      <div className="sidebar-bridge"><BridgeMark /><span>Continuidade que conecta<br />cuidado e segurança.</span></div>
      <div className="sidebar-exercise"><span className="exercise-dot" /><div><b>Exercício Kaonashi</b><small>Ambiente simulado · sem dados reais</small></div></div>
      <section className="sidebar-qr" aria-label="QR Code para acessar o sistema">
        <div className="sidebar-qr-heading"><QrCode size={14} /><b>QR Code de acesso</b></div>
        <QRCodePanel link={qrUrl} onLinkChange={onQrUrlChange} compact onOpenQr={onOpenQr} />
      </section>
    </aside>
  </>;
}
