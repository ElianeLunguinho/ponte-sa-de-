import { ShieldAlert } from "lucide-react";
import { Modal } from "./Modal";
import { QRCodePanel } from "./QRCodePanel";

export function DetalhesIncidente({ onClose }) {
  return <Modal title="Detalhes do evento — Kaonashi" onClose={onClose} wide><div className="incident-detail">
    <div className="incident-detail-alert"><ShieldAlert size={20} /><div><b>Ransomware Kaonashi · Incidente simulado</b><span>Agenda de exames comprometida · indisponibilidade ativa até a rodada de retomada</span></div></div>
    <h3>Resumo técnico</h3><p>Foi identificado comportamento compatível com ransomware em sistemas que suportam o agendamento. Durante a investigação, a agenda principal permanece isolada para reduzir risco de propagação e preservar evidências. Não utilize credenciais ou canais do sistema afetado.</p>
    <div className="incident-facts"><div><span>Vetor simulado</span><b>Phishing direcionado com execução de arquivo malicioso</b></div><div><span>Impacto</span><b>Consulta e criação de agendamentos restritas</b></div><div><span>RPO de referência</span><b>Até 4 horas de dados</b></div><div><span>RTO de referência</span><b>4 horas após validação e autorização</b></div></div>
    <h3>Diretrizes de continuidade</h3><ul><li>Acione a equipe de resposta e comunique as unidades por canal alternativo validado.</li><li>Mantenha a agenda comprometida isolada; não restaure backups antes da verificação de integridade.</li><li>Registre os atendimentos urgentes na fila manual com protocolo temporário e mínimo de dados.</li><li>Na retomada, concilie por paciente/ID, exame, data, horário e unidade antes de promover registros.</li></ul>
    <div className="modal-actions"><button className="button button-outline" onClick={onClose}>Fechar detalhes</button></div>
  </div></Modal>;
}

export function QRCodeModal({ onClose, link, onLinkChange }) {
  return <Modal title="Acessar Ponte Saúde" onClose={onClose}><QRCodePanel link={link} onLinkChange={onLinkChange} onClose={onClose} /></Modal>;
}
