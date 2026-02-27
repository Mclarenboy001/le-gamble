// All state lives in localStorage under "casino_state"

const DEFAULT_STATE = {
  username: null,
  chips: 0,
  lastClaim: null,
  wheelSpinsToday: 0,
  wheelSpinDate: null,
  history: [],
  totalWon: 0,
};

export function getState() {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem('casino_state');
    return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE;
  } catch { return DEFAULT_STATE; }
}

export function setState(updates) {
  const current = getState();
  const next = { ...current, ...updates };
  localStorage.setItem('casino_state', JSON.stringify(next));
  return next;
}

export function addChips(amount) {
  const s = getState();
  return setState({ chips: Math.max(0, s.chips + amount) });
}

export function recordGame(game, bet, outcome, payout) {
  const s = getState();
  const history = [{ game, bet, outcome, payout, date: Date.now() }, ...s.history.slice(0, 49)];
  const totalWon = s.totalWon + (payout > bet ? payout - bet : 0);
  return setState({ chips: Math.max(0, s.chips - bet + payout), history, totalWon });
}

export function canClaimDaily() {
  const s = getState();
  if (!s.lastClaim) return true;
  return (Date.now() - new Date(s.lastClaim).getTime()) >= 24 * 60 * 60 * 1000;
}

export function claimDaily() {
  return setState({ chips: getState().chips + 20, lastClaim: new Date().toISOString() });
}

export function getWheelSpinsToday() {
  const s = getState();
  const today = new Date().toDateString();
  if (s.wheelSpinDate !== today) return 0;
  return s.wheelSpinsToday || 0;
}

export function recordWheelSpin(chipsWon) {
  const s = getState();
  const today = new Date().toDateString();
  const spins = s.wheelSpinDate === today ? (s.wheelSpinsToday || 0) : 0;
  return setState({
    chips: Math.max(0, s.chips + chipsWon),
    wheelSpinsToday: spins + 1,
    wheelSpinDate: today,
  });
}
