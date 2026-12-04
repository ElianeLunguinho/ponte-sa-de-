export function PriorityBadge({ value }) {
  const tone = value === "Urgente" ? "badge-danger" : value === "Prioritária" ? "badge-warning" : "badge-neutral";
  return <span className={`badge ${tone}`}><i />{value}</span>;
}

export function StatusBadge({ value }) {
  const tone = value === "Confirmado" || value === "Conciliado" ? "badge-success" : value === "Em contingência" || value === "Aguardando confirmação" || value === "Duplicidade evitada" ? "badge-warning" : "badge-neutral";
  return <span className={`badge ${tone}`}><i />{value}</span>;
}
