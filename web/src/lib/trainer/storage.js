export function readLocalStorage(key) {
  try {
    if (!("localStorage" in window)) return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

export function writeLocalStorage(key, payload) {
  try {
    if (!("localStorage" in window)) return false;
    localStorage.setItem(key, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function readWindowName(key) {
  try {
    const raw = String(window.name || "");
    const prefix = `${key}=`;
    if (!raw.startsWith(prefix)) return null;
    const data = JSON.parse(raw.slice(prefix.length));
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

export function writeWindowName(key, payload) {
  try {
    const prefix = `${key}=`;
    window.name = prefix + JSON.stringify(payload);
  } catch {
    // ignore
  }
}
