export function isDuplicate(record, appointments) {
  const normalize = (value) => String(value || "").trim().toLocaleLowerCase("pt-BR");
  return appointments.some((appointment) =>
    patientMatches(record, appointment, normalize) &&
    normalize(appointment.exam) === normalize(record.exam) &&
    normalize(appointment.unit) === normalize(record.unit) &&
    normalize(appointment.date) === normalize(record.date) &&
    normalize(appointment.time) === normalize(record.time)
  );
}

function patientMatches(record, appointment, normalize) {
  const recordId = normalize(record.patientId);
  const appointmentId = normalize(appointment.patientId);
  if (recordId && appointmentId) return recordId === appointmentId;
  return Boolean(normalize(record.patient)) && normalize(record.patient) === normalize(appointment.patient);
}

export function reconcileRecords(records, appointments, createId = () => `AG-${Date.now().toString().slice(-5)}`) {
  const updatedRecords = records.map((record) => ({ ...record }));
  const promotedAppointments = [];
  const candidates = [...appointments];

  for (const record of updatedRecords) {
    if (record.reconciliation) continue;
    if (isDuplicate(record, candidates)) {
      record.reconciliation = "Duplicidade evitada";
      continue;
    }
    const appointment = { ...record, id: createId(), status: "Confirmado" };
    record.reconciliation = "Conciliado";
    record.promotedId = appointment.id;
    candidates.push(appointment);
    promotedAppointments.push(appointment);
  }

  return { records: updatedRecords, appointments: promotedAppointments };
}
