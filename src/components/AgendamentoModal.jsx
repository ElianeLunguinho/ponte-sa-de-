import { ClipboardCheck, Plus, ShieldAlert } from "lucide-react";
import { APPOINTMENT_STATUSES, PRIORITIES, UNITS } from "../data/simulation";
import { FormInput, FormSelect } from "./FormFields";
import { Modal } from "./Modal";
import { StatusBadge } from "./StatusBadges";

export function NovoAgendamentoModal({ value, onChange, onSave, onClose }) {
  return <Modal title="Novo agendamento" onClose={onClose}><form className="form-grid" onSubmit={onSave}>
    <FormInput label="Paciente *" name="patient" value={value.patient} onChange={onChange} required />
    <FormInput label="ID do paciente *" name="patientId" value={value.patientId} onChange={onChange} required />
    <FormInput label="Tipo de exame *" name="exam" value={value.exam} onChange={onChange} required />
    <FormSelect label="Unidade *" name="unit" value={value.unit} onChange={onChange} options={UNITS.slice(1)} />
    <FormInput label="Data *" type="date" name="date" value={value.date} onChange={onChange} required />
    <FormInput label="Horário *" type="time" name="time" value={value.time} onChange={onChange} required />
    <FormSelect label="Prioridade *" name="priority" value={value.priority} onChange={onChange} options={PRIORITIES.slice(1)} />
    <FormSelect label="Status" name="status" value={value.status} onChange={onChange} options={APPOINTMENT_STATUSES} />
    <div className="form-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancelar</button><button className="button button-primary"><Plus size={16} />Salvar agendamento</button></div>
  </form></Modal>;
}

export function NovoContingenciaModal({ value, onChange, onSave, onClose }) {
  return <Modal title="Registrar na fila de contingência" onClose={onClose}><form className="form-grid" onSubmit={onSave}>
    <div className="form-notice"><ShieldAlert size={16} /><span>Registro manual temporário. O sistema gera um protocolo CONT-XXXX.</span></div>
    <FormInput label="Paciente *" name="patient" value={value.patient} onChange={onChange} required />
    <FormInput label="ID do paciente *" name="patientId" value={value.patientId} onChange={onChange} required />
    <FormInput label="Tipo de exame *" name="exam" value={value.exam} onChange={onChange} required />
    <FormSelect label="Unidade *" name="unit" value={value.unit} onChange={onChange} options={UNITS.slice(1)} />
    <FormInput label="Data *" type="date" name="date" value={value.date} onChange={onChange} required />
    <FormInput label="Horário *" type="time" name="time" value={value.time} onChange={onChange} required />
    <FormSelect label="Prioridade *" name="priority" value={value.priority} onChange={onChange} options={PRIORITIES.slice(1)} />
    <label className="field full-span"><span>Observações</span><textarea name="notes" value={value.notes} onChange={onChange} rows="3" placeholder="Orientações relevantes para continuidade do atendimento" /></label>
    <div className="form-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancelar</button><button className="button button-primary"><ClipboardCheck size={16} />Salvar protocolo</button></div>
  </form></Modal>;
}

export function AgendamentoDetalhesModal({ item, onClose }) {
  return <Modal title="Detalhes do agendamento" onClose={onClose}><div className="detail-view"><StatusBadge value={item.status} /><h3>{item.patient}</h3><p>{item.id} · {item.patientId}</p><div className="detail-grid"><span>Exame<b>{item.exam}</b></span><span>Unidade<b>{item.unit}</b></span><span>Data e horário<b>{item.date} · {item.time}</b></span><span>Prioridade<b>{item.priority}</b></span></div><button className="button button-outline full-width" onClick={onClose}>Fechar detalhes</button></div></Modal>;
}
