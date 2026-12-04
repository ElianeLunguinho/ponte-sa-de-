export function getRoundGateMessage(state, nextRound = state.round + 1) {
  if ((nextRound === 3 || nextRound === 4) && !(state.containedIocs || []).length) {
    return "Avanço bloqueado: contenha ao menos um IOC simulado antes de iniciar a validação de backups.";
  }
  if (nextRound === 4 && !state.backupValidated) {
    return "Avanço bloqueado: valide um backup íntegro antes de autorizar a retomada.";
  }
  return "";
}

export function isRecoveryAuthorized(state) {
  return state.round === 4 && (state.containedIocs || []).length > 0 && state.backupValidated === true;
}
