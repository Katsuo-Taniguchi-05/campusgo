import { useSyncExternalStore } from 'react'
import { applyAction, initialData } from './demo.js'

const key = 'campusgo.demo.v1'
const listeners = new Set()

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved?.carts && saved.products && saved.capacities && Array.isArray(saved.orders)) return saved
  } catch {
    // Return demo data if this browser has no usable saved session.
  }
  return initialData()
}

let snapshot = read()
let memoryOnly = false

function publish(next) {
  snapshot = next
  listeners.forEach((listener) => listener())
}

window.addEventListener('storage', (event) => {
  if (!memoryOnly && (event.key === key || event.key === null)) publish(read())
})

export function updateDemo(action) {
  const commit = () => {
    const current = memoryOnly ? snapshot : read()
    const next = applyAction(current, action)
    if (!memoryOnly) {
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        memoryOnly = true
      }
    }
    publish(next)
    return next
  }

  if (navigator.locks) return navigator.locks.request(key, commit)
  return Promise.resolve().then(commit)
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useDemo() {
  return useSyncExternalStore(subscribe, () => snapshot)
}
