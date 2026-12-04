export const ROUND_INFO = [
  {
    title: "Preparação",
    time: "07h30",
    label: "Estado inicial",
    description: "A operação está estável. As equipes revisam os canais de contato e os procedimentos de continuidade.",
    focus: "Confirmar responsáveis, canais alternativos e critérios de priorização."
  },
  {
    title: "Detecção",
    time: "08h00",
    label: "Rodada 1",
    description: "A agenda de exames apresenta indisponibilidade após a identificação do ransomware Kaonashi.",
    focus: "Ativar a contingência e organizar o atendimento sem depender da agenda principal."
  },
  {
    title: "Aumento do impacto",
    time: "08h30",
    label: "Rodada 2",
    description: "Unidades Centro e Norte relatam falhas. Exames prioritários da manhã precisam ser preservados.",
    focus: "Priorizar unidades e exames, registrar atendimentos e comunicar as equipes."
  },
  {
    title: "Suspeita sobre o backup",
    time: "09h15",
    label: "Rodada 3",
    description: "A integridade do backup mais recente ainda está em verificação. A recuperação não foi autorizada.",
    focus: "Validar cópias isoladas, manter a fila manual e definir critérios de retorno seguro."
  },
  {
    title: "Retomada",
    time: "11h00",
    label: "Rodada 4",
    description: "A agenda foi recuperada em ambiente validado. A equipe iniciou a conciliação dos registros manuais.",
    focus: "Evitar duplicidades, promover registros válidos e acompanhar pendências."
  }
];

export const INITIAL_APPOINTMENTS = [
  { id: "AG-2041", patient: "Mariana Costa", patientId: "•••.482.190-••", exam: "Ultrassonografia abdominal", unit: "Unidade Centro", date: "2026-12-03", time: "08:10", priority: "Prioritária", status: "Confirmado" },
  { id: "AG-2042", patient: "João Pedro Lima", patientId: "•••.015.824-••", exam: "Tomografia computadorizada", unit: "Unidade Norte", date: "2026-12-03", time: "08:30", priority: "Urgente", status: "Aguardando confirmação" },
  { id: "AG-2043", patient: "Ana Beatriz Santos", patientId: "•••.771.506-••", exam: "Mamografia bilateral", unit: "Unidade Centro", date: "2026-12-03", time: "09:00", priority: "Prioritária", status: "Em contingência" },
  { id: "AG-2044", patient: "Rafael Oliveira", patientId: "•••.260.448-••", exam: "Ressonância magnética", unit: "Unidade Sul", date: "2026-12-03", time: "09:20", priority: "Rotina", status: "Agendado" },
  { id: "AG-2045", patient: "Camila Ferreira", patientId: "•••.942.331-••", exam: "Ecocardiograma", unit: "Unidade Leste", date: "2026-12-03", time: "09:45", priority: "Urgente", status: "Confirmado" },
  { id: "AG-2046", patient: "Lucas Almeida", patientId: "•••.103.772-••", exam: "Raio-X de tórax", unit: "Unidade Norte", date: "2026-12-03", time: "10:15", priority: "Rotina", status: "Aguardando confirmação" },
  { id: "AG-2047", patient: "Beatriz Rodrigues", patientId: "•••.687.219-••", exam: "Doppler vascular", unit: "Unidade Sul", date: "2026-12-03", time: "10:40", priority: "Prioritária", status: "Agendado" },
  { id: "AG-2048", patient: "Pedro Henrique Souza", patientId: "•••.598.061-••", exam: "Endoscopia digestiva", unit: "Unidade Leste", date: "2026-12-03", time: "11:00", priority: "Urgente", status: "Em contingência" }
];

export const INITIAL_STATE = {
  round: 1,
  paused: false,
  containedIocs: [],
  backupValidated: false,
  appointments: INITIAL_APPOINTMENTS,
  contingency: [
    { id: "CONT-1001", patient: "Ana Beatriz Santos", patientId: "•••.771.506-••", exam: "Mamografia bilateral", unit: "Unidade Centro", date: "2026-12-03", time: "09:00", priority: "Prioritária", notes: "Paciente confirmada por telefone.", reconciliation: "" },
    { id: "CONT-1002", patient: "Helena Martins", patientId: "•••.327.908-••", exam: "Tomografia computadorizada", unit: "Unidade Norte", date: "2026-12-03", time: "09:35", priority: "Urgente", notes: "Encaminhada pela equipe de emergência.", reconciliation: "" }
  ],
  decisions: [],
  actionPlan: "Validar cópias de backup isoladas; revisar contatos de contingência; realizar exercício de conciliação com as unidades; documentar evidências e responsáveis.",
  theme: "light",
  viewMode: "Central",
  profile: "Central de Atendimento"
};

export const UNITS = ["Todas as unidades", "Unidade Centro", "Unidade Norte", "Unidade Sul", "Unidade Leste"];
export const PRIORITIES = ["Todas", "Prioritária", "Urgente", "Rotina"];
export const APPOINTMENT_STATUSES = ["Confirmado", "Aguardando confirmação", "Agendado", "Em contingência"];
export const USER_ROLES = ["Central de Atendimento", "Facilitador"];

export const DECISION_OPTIONS = [
  "Ativar a contingência manual",
  "Priorizar exames urgentes e prioritários",
  "Validar integridade do backup antes da retomada",
  "Comunicar indisponibilidade às unidades",
  "Iniciar conciliação e retorno controlado"
];

export const ROUND_QUESTIONS = {
  0: [
    "Quem pode declarar a ativação do plano de continuidade?",
    "Quais canais alternativos estão disponíveis para as unidades?",
    "Como a equipe confirmará que os procedimentos estão atualizados?"
  ],
  1: [
    "Quando a contingência deve ser ativada e quem autoriza?",
    "Como garantir o atendimento prioritário sem consultar a agenda?",
    "Qual canal será usado para comunicar a indisponibilidade?"
  ],
  2: [
    "Quais unidades e exames devem receber prioridade nesta rodada?",
    "Como registrar atendimentos de forma segura e compartilhada?",
    "Quem confirma o recebimento das orientações pelas equipes?"
  ],
  3: [
    "Que evidências são necessárias antes de confiar no backup?",
    "Como impedir a restauração de dados comprometidos?",
    "Quais critérios autorizam o retorno do agendamento?"
  ],
  4: [
    "Como verificar duplicidade antes de promover cada registro?",
    "Quem aprova a conciliação e trata divergências?",
    "Como acompanhar pendências após a retomada?"
  ]
};

export function createInitialState() {
  return JSON.parse(JSON.stringify(INITIAL_STATE));
}
