import { useSyncExternalStore } from 'react'
import { holds } from './holds'

export type CartItems = Record<string, number>

const storageKey = 'niceholds.cart'
const listeners = new Set<() => void>()

function loadCart(): CartItems {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const items: CartItems = {}
    for (const [code, quantity] of Object.entries(parsed)) {
      if (typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0) {
        items[code] = quantity
      }
    }
    return items
  } catch {
    return {}
  }
}

let cart = loadCart()

function emitChange() {
  for (const listener of listeners) listener()
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart))
  } catch {
    // Storage can be unavailable; the in-memory cart still works for this page.
  }
  emitChange()
}

export function addCartItem(code: string, quantity: number) {
  if (quantity <= 0) return
  cart = { ...cart, [code]: (cart[code] ?? 0) + quantity }
  saveCart()
}

export function setCartItemQuantity(code: string, quantity: number) {
  if (quantity <= 0) {
    removeCartItem(code)
    return
  }
  cart = { ...cart, [code]: quantity }
  saveCart()
}

export function removeCartItem(code: string) {
  if (!(code in cart)) return
  const next = { ...cart }
  delete next[code]
  cart = next
  saveCart()
}

export function getCartTotal() {
  return Object.entries(cart).reduce((total, [code, quantity]) => {
    const hold = holds.find((candidate) => candidate.code === code)
    return total + (hold ? hold.price * quantity : 0)
  }, 0)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useCart() {
  return useSyncExternalStore(
    subscribe,
    () => cart,
    () => cart,
  )
}

export function useCartTotal() {
  return useSyncExternalStore(subscribe, getCartTotal, getCartTotal)
}
