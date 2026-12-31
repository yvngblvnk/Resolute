import * as SecureStore from 'expo-secure-store';

// Change this to your Render address (no slash at the end)
export const BASE = 'https://resolute-pmwo.onrender.com';

let token = null;
export const loadToken = async () => (token = await SecureStore.getItemAsync('token'));
export const logout = async () => { token = null; await SecureStore.deleteItemAsync('token'); };

export async function api(path, method = 'GET', body) {
  const res = await fetch(`${BASE}/api/${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Token ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) await logout();
  if (!res.ok) throw new Error(`Request failed (${res.status}) ${await res.text().then(t => t.slice(0, 150))}`);
  return res.status === 204 ? null : res.json();
}

export async function login(username, password) {
  token = null;
  const data = await api('login/', 'POST', { username, password });
  token = data.token;
  await SecureStore.setItemAsync('token', token);
}
