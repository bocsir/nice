import { useSyncExternalStore } from 'react'
import { findHold, type CatalogHold } from './holds'

export type CartItems = Record<string, number>

export type CartLine = {
  hold: CatalogHold
  quantity: number
}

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

function updateCart(update: (current: CartItems) => CartItems) {
  cart = update(cart)
  saveCart()
}

export function cartLines(items: CartItems): CartLine[] {
  return Object.entries(items).flatMap(([code, quantity]) => {
    const hold = findHold(code)
    return hold ? [{ hold, quantity }] : []
  })
}

export function summarizeCart(lines: CartLine[]) {
  const summary = { itemCount: 0, total: 0 }
  for (const { hold, quantity } of lines) {
    summary.itemCount += quantity
    summary.total += hold.price * quantity
  }
  return summary
}

export function addCartItem(code: string, quantity: number) {
  if (quantity <= 0) return
  updateCart((current) => ({ ...current, [code]: (current[code] ?? 0) + quantity }))
}

export function setCartItemQuantity(code: string, quantity: number) {
  if (quantity <= 0) {
    removeCartItem(code)
    return
  }
  updateCart((current) => ({ ...current, [code]: quantity }))
}

export function removeCartItem(code: string) {
  if (!(code in cart)) return
  updateCart((current) => {
    const next = { ...current }
    delete next[code]
    return next
  })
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
