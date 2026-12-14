// Safe localStorage wrapper: never throws (private mode, blocked storage, corrupted JSON).
const PREFIX = 'lumira.v1.';

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Anonymous id of this browser. Used to find "My Orders" without asking people to create an account.
export function getDeviceId() {
  let id = load('device', null);
  if (typeof id !== 'string' || id.length < 8) {
    id = window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : `dev-${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
    save('device', id);
  }
  return id;
}
