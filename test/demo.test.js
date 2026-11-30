import test from 'node:test'
import assert from 'node:assert/strict'
import { peruDay } from '../src/catalog.js'
import { applyAction, cartItems, cartSignature, cartTotal, getSlots, initialData } from '../src/demo.js'

const today = new Date('2026-11-30T16:00:00Z')
const tomorrow = new Date('2026-12-01T16:00:00Z')
const run = (state, action, now = today) => applyAction(state, action, now)
const add = (state, productId, change = 1) => run(state, { type: 'quantity', productId, change })

function checkout(state, cafeId = 'o', payment = 'Yape') {
  return {
    type: 'order', payment, cafeId, slotId: getSlots(state, cafeId, peruDay(today))[0].id,
    expectedCart: cartSignature(cartItems(state, cafeId)),
  }
}

test('keeps separate carts and records totals in soles without rounding errors', () => {
  const state = add(add(add(initialData(), 'o-sandwich'), 'o-maracuya'), 'f2-latte')
  assert.equal(cartTotal(cartItems(state, 'o')), 1200)
  const next = run(state, checkout(state))
  assert.deepEqual(cartItems(next, 'o'), [])
  assert.equal(cartTotal(cartItems(next, 'f2')), 750)
  assert.equal(next.products['o-sandwich'].stock, 15)
  assert.equal(next.orders[0].total, 1200)
  assert.equal(next.orders[0].status, 'received')
  assert.equal(next.orders[0].payment, 'Yape')
  assert.equal(getSlots(next, 'o', peruDay(today))[0].remaining, 3)
  assert.equal(getSlots(next, 'f2', peruDay(today))[0].remaining, 3)
})

test('rejects paused products and stale checkouts without consuming stock or a slot', () => {
  const state = add(initialData(), 'o-bowl')
  const action = checkout(state, 'o', 'Plin')
  const paused = run(state, { type: 'availability', id: 'o-bowl' })
  assert.throws(() => add(paused, 'o-bowl'), /cantidad/)
  assert.throws(() => run(paused, action), /Actualiza la cantidad/)
  assert.throws(() => run(add(state, 'o-maracuya'), action), /carrito cambió/)
  assert.throws(() => run(state, { ...action, payment: 'otro' }), /método de pago/)
  assert.equal(paused.products['o-bowl'].stock, 12)
  assert.equal(paused.orders.length, 0)
  assert.equal(cartItems(add(paused, 'o-bowl', -1), 'o').length, 0)
})

test('revalidates slots at checkout and enforces capacity by cafeteria and day', () => {
  const state = add(initialData(), 'o-sandwich')
  const action = checkout(state)
  const cap = (capacity) => ({ type: 'capacity', id: action.slotId, cafeId: 'o', capacity })
  assert.throws(() => run(run(state, cap(0)), action), /ya no tiene cupos/)
  const confirmed = run(run(state, cap(1)), action)
  assert.throws(() => run(confirmed, cap(0)), /reservas existentes/)
  assert.throws(() => run(confirmed, action), /Agrega productos/)
  const secondCart = add(confirmed, 'o-sandwich')
  assert.throws(() => run(secondCart, action), /ya no tiene cupos/)
  assert.throws(() => run(secondCart, action, tomorrow), /ya no tiene cupos/)
  assert.equal(getSlots(confirmed, 'o', peruDay(tomorrow))[0].remaining, 4)
})

test('tracks preparation, produces one persistent notification and requires pickup code', () => {
  const state = add(initialData(), 'f2-latte')
  let next = run(state, checkout(state, 'f2', 'Plin'))
  const [{ id, code }] = next.orders
  const status = (target, input) => ({ type: 'status', id, status: target, code: input })
  assert.equal(next.orders[0].payment, 'Plin')
  assert.throws(() => run(next, status('ready')), /cambió de estado/)
  next = run(next, status('preparing'))
  assert.equal(next.orders[0].readyAt, undefined)
  next = run(next, status('ready'))
  assert.equal(next.orders[0].readyAt, today.toISOString())
  assert.throws(() => run(next, status('ready')), /cambió de estado/)
  assert.throws(() => run(next, status('delivered', '0000')), /no coincide/)
  next = run(next, status('delivered', code))
  assert.equal(next.orders[0].status, 'delivered')
  assert.equal(next.orders[0].readyAt, today.toISOString())
  next = run(next, { type: 'read', id })
  assert.ok(next.orders[0].readAt)
  assert.deepEqual(run(next, { type: 'reset' }), initialData())
})
