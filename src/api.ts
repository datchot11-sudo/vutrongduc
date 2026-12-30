/** Gọi API của server. Mỗi tab giữ phiên đăng nhập riêng nên có thể mở 2 tab với 2 vai trò. */

const TOKEN_KEY = 'thuy_nguyen_token';
const GUEST_KEY = 'thuy_nguyen_guest_key';

export function setToken(token: string | null): void {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

/** Mã ngẫu nhiên giúp khách chưa đăng nhập xem và hủy được phiếu mình vừa đặt. */
function guestKey(): string {
  let key = localStorage.getItem(GUEST_KEY);
  if (!key) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(GUEST_KEY, key);
  }
  return key;
}

export function apiHeaders(): Record<string, string> {
  const token = sessionStorage.getItem(TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    'X-Guest-Key': guestKey(),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: apiHeaders(),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng hoặc máy chủ web rồi thử lại.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Máy chủ báo lỗi (HTTP ${response.status}).`);
  return data as T;
}

/** Đường dẫn an toàn cho mã có ký tự đặc biệt. */
export const idPath = (collection: string, id: string) => `/${collection}/${encodeURIComponent(id)}`;
