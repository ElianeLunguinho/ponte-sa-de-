import { createInitialState } from "../data/simulation";

const STORAGE_KEY = "ponte-saude-simulacao-v2";

export function loadState() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const savedState = stored ? JSON.parse(stored) : {};
    const themePreference = window.localStorage.getItem("ponte-saude-theme");
    const containedIocs = Array.isArray(savedState.containedIocs) ? savedState.containedIocs : [];
    const backupValidated = savedState.backupValidated === true;
    const savedRound = Number.isInteger(savedState.round) ? Math.max(0, Math.min(4, savedState.round)) : 1;
    const recoveryAuthorized = containedIocs.length > 0 && backupValidated;
    const round = savedRound === 0 ? 1 : savedRound === 4 && !recoveryAuthorized ? 3 : savedRound;
    return {
      ...createInitialState(),
      ...savedState,
      round,
      containedIocs,
      backupValidated,
      theme: themePreference || savedState.theme || "light"
    };
  } catch (error) {
    console.error("Não foi possível carregar o estado salvo do exercício.", error);
    return createInitialState();
  }
}

export function persistState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function restoreInitialState() {
  window.localStorage.removeItem(STORAGE_KEY);
  return createInitialState();
}

export const resetSimulation = restoreInitialState;

export async function syncRemoteState(state) {
  const baseUrl = import.meta.env.VITE_API_URL;
  if (!baseUrl) return null;
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/simulation/state`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state)
  });
  if (!response.ok) throw new Error(`API indisponível (${response.status}).`);
  return response;
}

export const api = { loadState, persistState, restoreInitialState, syncRemoteState };
