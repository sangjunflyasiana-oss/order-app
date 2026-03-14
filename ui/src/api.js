/**
 * COZY 커피 앱 API 클라이언트
 * 개발 시 Vite proxy로 /api -> http://localhost:3000
 */
const API_BASE = import.meta.env.VITE_API_URL ?? '/api'

async function fetchApi(path, options = {}) {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? `HTTP ${res.status}`)
  }
  return res.json()
}

export async function getMenus() {
  return fetchApi('/menus')
}

export async function createOrder({ items, totalAmount }) {
  return fetchApi('/orders', {
    method: 'POST',
    body: JSON.stringify({ items, totalAmount }),
  })
}

export async function getOrders() {
  return fetchApi('/orders')
}

export async function updateOrderStatus(orderId, status) {
  return fetchApi(`/orders/${orderId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function updateInventory(menuId, delta) {
  return fetchApi(`/menus/${menuId}/inventory`, {
    method: 'PATCH',
    body: JSON.stringify({ delta }),
  })
}
