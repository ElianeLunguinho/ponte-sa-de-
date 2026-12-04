import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { getRoundGateMessage, isRecoveryAuthorized } from "../utils/exerciseGates";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(api.loadState);
  const [remoteStatus, setRemoteStatus] = useState("local");

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    window.localStorage.setItem("ponte-saude-theme", state.theme);
  }, [state.theme]);

  useEffect(() => {
    try {
      api.persistState(state);
    } catch (error) {
      console.error("Não foi possível salvar o exercício neste navegador.", error);
    }
    if (import.meta.env.VITE_API_URL) {
      setRemoteStatus("syncing");
      api.syncRemoteState(state)
        .then(() => setRemoteStatus("online"))
        .catch((error) => {
          setRemoteStatus("error");
          console.error("Falha ao sincronizar com a API configurada.", error);
        });
    }
  }, [state]);

  const update = useCallback((updater) => setState((current) =>
    typeof updater === "function" ? updater(current) : { ...current, ...updater }
  ), []);
  const serviceStatus = useMemo(() => ({
    agenda: isRecoveryAuthorized(state) ? "Disponível" : "Indisponível",
    backup: state.round === 3 && !state.backupValidated ? "Em verificação" : state.round >= 3 && state.backupValidated ? "Íntegro" : "Disponível",
    notifications: state.round === 1 ? "Indisponível" : "Ativos",
    contingency: state.round > 0 && state.round < 4 ? "Ativa" : "Disponível"
  }), [state.round, state.containedIocs, state.backupValidated]);
  const value = useMemo(() => ({
    state,
    setState,
    update,
    remoteStatus,
    serviceStatus,
    incidentActive: state.round > 0 && !isRecoveryAuthorized(state),
    setRound: (round) => update((current) => {
      const target = Math.max(0, Math.min(4, round));
      if (target === 0 && current.round > 0) return current;
      if (target > current.round && (target !== current.round + 1 || getRoundGateMessage(current, target))) return current;
      return { ...current, round: target };
    }),
    advanceRound: () => update((current) => {
      const target = Math.min(4, current.round + 1);
      if (getRoundGateMessage(current, target)) return current;
      return { ...current, round: target, paused: false };
    }),
    setViewMode: (viewMode) => update({ viewMode }),
    toggleTheme: () => update((current) => ({ ...current, theme: current.theme === "light" ? "dark" : "light" }))
  }), [state, update, remoteStatus, serviceStatus]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp deve ser usado dentro de AppProvider.");
  return context;
}
