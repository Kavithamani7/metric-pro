// History management for Metric-Pro

export interface HistoryItem {
  id: string;
  inputValue: number;
  inputUnit: string;
  outputValue: number;
  outputUnit: string;
  unitType: string;
  timestamp: number;
}

const STORAGE_KEY = 'metric-pro-history';
const MAX_HISTORY_ITEMS = 50;

export function saveToHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return;
  
  const history = getHistory();
  const newItem: HistoryItem = {
    ...item,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };
  
  history.unshift(newItem);
  
  // Keep only the most recent items
  if (history.length > MAX_HISTORY_ITEMS) {
    history.splice(MAX_HISTORY_ITEMS);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function getHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

