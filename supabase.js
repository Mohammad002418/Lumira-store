// Minimal Supabase client using the public REST API (PostgREST) — no extra dependency.
// SUPABASE_URL and SUPABASE_ANON_KEY are injected at build time (see scripts/build.mjs and the publishing guide).
// The anon key is meant to be public: what visitors may do is limited by the Row Level Security policies in supabase/schema.sql.
/* global __SUPABASE_URL__, __SUPABASE_ANON_KEY__ */
const URL_BASE = (typeof __SUPABASE_URL__ !== 'undefined' ? __SUPABASE_URL__ : '').replace(/\/+$/, '');
const ANON_KEY = typeof __SUPABASE_ANON_KEY__ !== 'undefined' ? __SUPABASE_ANON_KEY__ : '';

export const supabaseEnabled = Boolean(URL_BASE && ANON_KEY);

async function call(path, { method = 'POST', body, prefer } = {}) {
  if (!supabaseEnabled) return { ok: false, skipped: true, error: 'Supabase is not configured' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
      method,
      signal: controller.signal,
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${text.slice(0, 200)}` };
    return { ok: true, data: text ? JSON.parse(text) : null };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  } finally {
    clearTimeout(timer);
  }
}

export const insertOrder = (order) =>
  call('orders', {
    prefer: 'return=minimal',
    body: {
      id: order.id,
      device_id: order.deviceId,
      status: order.status,
      total: order.total,
      items: order.items,
      customer_name: order.customer.name,
      customer_address: order.customer.address,
    },
  });

export async function fetchMyOrders(deviceId) {
  const res = await call('rpc/get_my_orders', { body: { p_device_id: deviceId } });
  if (!res.ok || !Array.isArray(res.data)) return res;
  return {
    ok: true,
    data: res.data.map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      status: r.status,
      total: Number(r.total),
      items: Array.isArray(r.items) ? r.items : [],
      synced: true,
    })),
  };
}

export const insertMessage = ({ email, message, deviceId }) =>
  call('contact_messages', { prefer: 'return=minimal', body: { email, message, device_id: deviceId } });

export const insertNotify = ({ productId, deviceId }) =>
  call('notify_requests?on_conflict=device_id,product_id', {
    prefer: 'resolution=ignore-duplicates,return=minimal',
    body: { product_id: productId, device_id: deviceId },
  });
