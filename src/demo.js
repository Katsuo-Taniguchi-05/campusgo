import { cafeById, cafes, money, orderStatuses, peruDay, productById, products, slotTimes } from './catalog.js'

export function initialData() {
  return {
    carts: Object.fromEntries(cafes.map(({ id }) => [id, {}])),
    products: Object.fromEntries(products.map(({ id, stock }) => [id, { stock, enabled: true }])),
    capacities: {},
    orders: [],
    sequence: 100,
  }
}

export function cartItems(state, cafeId) {
  return Object.entries(state.carts[cafeId]).map(([id, quantity]) => ({
    ...productById[id], ...state.products[id], quantity,
  }))
}

export function cartTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0)
}

export function getSlots(state, cafeId, day = peruDay()) {
  return slotTimes.map((time, index) => {
    const id = day + '/' + cafeId + '/' + index
    const used = state.orders.filter((order) => order.slot.id === id).length
    const capacity = state.capacities[id] ?? cafeById[cafeId].capacity[index]
    return { id, time, used, capacity, remaining: Math.max(0, capacity - used) }
  })
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

export function applyAction(state, action, now = new Date()) {
  const timestamp = now.toISOString()
  const day = peruDay(now)

  switch (action.type) {
    case 'quantity': {
      const { productId, change } = action
      const product = productById[productId]
      const cafeId = product.cafeId
      const cart = { ...state.carts[cafeId] }
      const quantity = Math.max(0, (cart[productId] ?? 0) + change)
      const { enabled, stock } = state.products[productId]
      assert(change < 0 || (enabled && stock >= quantity), 'Esta cantidad ya no está disponible.')
      if (quantity) cart[productId] = quantity
      else delete cart[productId]
      return { ...state, carts: { ...state.carts, [cafeId]: cart } }
    }
    case 'order': {
      const { cafeId, slotId, payment, expectedCart } = action
      const items = cartItems(state, cafeId)
      assert(items.length, 'Agrega productos a tu pedido.')
      assert(cartSignature(items) === expectedCart, 'Tu carrito cambió. Revisa los productos y vuelve a confirmar.')
      assert(['Yape', 'Plin'].includes(payment), 'Elige un método de pago.')
      const slot = getSlots(state, cafeId, day).find(({ id }) => id === slotId)
      assert(slot?.remaining > 0, 'Esta franja ya no tiene cupos. Elige otra.')
      const inventory = { ...state.products }
      for (const { id, name, quantity, stock, enabled } of items) {
        assert(enabled && stock >= quantity, 'Actualiza la cantidad de ' + name + ' en tu carrito.')
        inventory[id] = { enabled, stock: stock - quantity }
      }
      const sequence = state.sequence + 1
      const order = {
        id: 'CG-' + sequence,
        code: String(3200 + sequence),
        cafeId,
        slot: { id: slot.id, time: slot.time },
        payment,
        items: items.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
        total: cartTotal(items),
        status: 'received',
        createdAt: timestamp,
      }
      return {
        ...state, sequence, products: inventory,
        orders: [order, ...state.orders],
        carts: { ...state.carts, [cafeId]: {} },
      }
    }
    case 'status': {
      const order = state.orders.find(({ id }) => id === action.id)
      const step = orderStatuses.findIndex(({ id }) => id === order?.status)
      assert(step >= 0 && orderStatuses[step + 1]?.id === action.status, 'El pedido ya cambió de estado. Revisa el panel.')
      if (action.status === 'delivered') {
        assert(action.code?.trim() === order.code, 'El código de recojo no coincide.')
      }
      const updated = { ...order, status: action.status }
      if (action.status === 'ready') updated.readyAt = timestamp
      if (action.status === 'delivered') updated.deliveredAt = timestamp
      return { ...state, orders: state.orders.map((item) => item.id === order.id ? updated : item) }
    }
    case 'stock': {
      assert(Number.isInteger(action.stock) && action.stock >= 0 && action.stock <= 999, 'Ingresa entre 0 y 999 unidades.')
      return {
        ...state,
        products: { ...state.products, [action.id]: { ...state.products[action.id], stock: action.stock } },
      }
    }
    case 'availability': {
      const item = state.products[action.id]
      return {
        ...state,
        products: { ...state.products, [action.id]: { ...item, enabled: !item.enabled } },
      }
    }
    case 'capacity': {
      const slot = getSlots(state, action.cafeId, day).find(({ id }) => id === action.id)
      assert(slot && Number.isInteger(action.capacity) && action.capacity >= slot.used && action.capacity <= 99,
        'Ingresa un cupo entre las reservas existentes y 99.')
      return { ...state, capacities: { ...state.capacities, [action.id]: action.capacity } }
    }
    case 'read':
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.readyAt && !order.readAt && (!action.id || order.id === action.id)
            ? { ...order, readAt: timestamp } : order),
      }
    case 'reset':
      return initialData()
    default:
      throw new Error('No se pudo guardar el cambio.')
  }
}

export function cartSignature(items) {
  return JSON.stringify(items.map(({ id, quantity }) => [id, quantity]).sort(([a], [b]) => a.localeCompare(b)))
}

export function paymentLabel(order) {
  return order.payment + ' simulado · ' + money(order.total)
}
