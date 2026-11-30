import { useState } from 'react'
import {
  CalendarClock, Check, CircleAlert, Clock3, Coffee, Cookie, CreditCard, MapPin, Minus, PackageCheck, Plus,
  Search, ShoppingBag, Utensils, X,
} from 'lucide-react'
import {
  cafeById, categories, foodImage, money, orderStatuses, products, shortDate,
} from './catalog.js'
import { cartItems, cartSignature, cartTotal, getSlots } from './demo.js'
import { updateDemo } from './store.js'
import { CafePicker, Dialog, Empty, Status, statusIcons } from './ui.jsx'

const filters = [['Todo el menú', Utensils], [categories[0], Utensils], [categories[1], Coffee], [categories[2], Cookie]]

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function StudentMenu({ state, cafeId, setCafeId, onCheckout, onCart, onError }) {
  const [category, setCategory] = useState(filters[0][0])
  const [search, setSearch] = useState('')
  const items = cartItems(state, cafeId)
  const count = items.reduce((total, { quantity }) => total + quantity, 0)
  const matches = products.filter((product) => product.cafeId === cafeId
    && (category === filters[0][0] || category === product.category)
    && normalize(product.name + ' ' + product.description).includes(normalize(search.trim())))

  function changeCafe(id) {
    setCafeId(id)
    setSearch('')
    setCategory(filters[0][0])
  }

  function changeQuantity(id, change) {
    updateDemo({ type: 'quantity', productId: id, change }).catch((error) => onError(error.message))
  }

  return <>
    <section className="hero" aria-labelledby="hero-title">
      <img src={foodImage('hero')} className="hero-photo" alt="" fetchPriority="high" />
      <div className="hero-copy">
        <span className="hero-campus"><MapPin size={15} /> Universidad de Lima</span>
        <h1 id="hero-title">Pide antes.<br />Recoge a tiempo.</h1>
        <p>Tus favoritos del campus, listos para recoger entre clases.</p>
        <a className="button hero-button" href="#catalogo" onClick={(event) => {
          event.preventDefault()
          const target = document.getElementById('catalogo')
          target.focus({ preventScroll: true })
          target.scrollIntoView({ behavior: 'instant' })
        }}><Utensils size={17} /> Explorar menú</a>
      </div>
    </section>

    <section className="cafe-section" aria-labelledby="cafe-title">
      <h2 id="cafe-title">Cafeterías del campus</h2>
      <CafePicker value={cafeId} onChange={changeCafe} />
    </section>

    <div className="store-layout">
      <section id="catalogo" tabIndex={-1} aria-labelledby="menu-title">
        <div className="menu-heading">
          <div><h2 id="menu-title">Menú de {cafeById[cafeId].name}</h2><p className="subtle">Elige qué comer en tu próximo descanso.</p></div>
          <label className="search-field">
            <Search size={18} /><input value={search} type="search" placeholder="Buscar en el menú" aria-label="Buscar en el menú" onChange={(event) => setSearch(event.target.value)} />
          </label>
        </div>
        <div className="category-list" aria-label="Categorías">
          {filters.map(([label, Icon]) => <button className="filter" key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>
            <Icon size={16} /> {label}
          </button>)}
        </div>
        {matches.length ? <div className="product-grid">
          {matches.map((product) => {
            const { stock, enabled } = state.products[product.id]
            const available = enabled && stock > 0
            const quantity = state.carts[cafeId][product.id] ?? 0
            return <article className="product-card" key={product.id}>
              <div className="product-photo">
                <img src={foodImage(product.image)} alt="" loading="lazy" />
                <span className={'product-label' + (available ? '' : ' sold-out')}>{available ? product.category : 'Agotado'}</span>
              </div>
              <div className="product-details">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-foot">
                  <strong>{money(product.price)}</strong>
                  {quantity ? <Quantity item={{ ...product, quantity, stock, enabled }} onChange={changeQuantity} />
                    : <button className="add-button" aria-label={'Agregar ' + product.name} disabled={!available}
                      onClick={() => changeQuantity(product.id, 1)}><Plus size={19} strokeWidth={2.6} /></button>}
                </div>
              </div>
            </article>
          })}
        </div> : <Empty icon={Search} title="No encontramos productos">
          <button className="text-button" onClick={() => { setSearch(''); setCategory(filters[0][0]) }}>Ver todo el menú</button>
        </Empty>}
      </section>
      <aside className="desktop-cart" aria-label="Resumen del carrito">
        <Cart state={state} cafeId={cafeId} onCheckout={onCheckout} onChange={changeQuantity} />
      </aside>
    </div>
    {count > 0 && <div className="mobile-cart">
      <button className="button primary flex w-full justify-between" onClick={onCart}>
        <span className="flex items-center gap-2"><ShoppingBag size={18} /> Ver mi pedido <span className="mobile-count">{count}</span></span>
        {money(cartTotal(items))}
      </button>
    </div>}
  </>
}

function Quantity({ item, onChange }) {
  return <div className="quantity">
    <button aria-label={'Quitar una unidad de ' + item.name} onClick={() => onChange(item.id, -1)}><Minus size={14} /></button>
    <span aria-label={'Cantidad ' + item.quantity}>{item.quantity}</span>
    <button aria-label={'Agregar una unidad de ' + item.name} disabled={!item.enabled || item.quantity >= item.stock}
      onClick={() => onChange(item.id, 1)}><Plus size={14} /></button>
  </div>
}

function Cart({ state, cafeId, onCheckout, onChange, compact }) {
  const items = cartItems(state, cafeId)
  const count = items.reduce((total, { quantity }) => total + quantity, 0)
  const conflicts = items.some(({ enabled, stock, quantity }) => !enabled || stock < quantity)
  return <div className={compact ? 'cart cart-compact' : 'cart'}>
    {!compact && <div className="cart-heading">
      <span className="cart-heading-icon"><ShoppingBag size={20} /></span><h2>Mi pedido</h2><span className="count">{count}</span>
    </div>}
    {items.length ? <div className="cart-items">
      {items.map((item) => <div className="cart-line" key={item.id}>
        <div><strong>{item.name}</strong><small>{money(item.price * item.quantity)}</small>
          {(!item.enabled || item.stock < item.quantity) && <small className="error-text">
            {!item.enabled || !item.stock ? 'Agotado. Retíralo para continuar.' : 'Solo quedan ' + item.stock + ' unidades.'}
          </small>}
        </div>
        <Quantity item={item} onChange={onChange} />
      </div>)}
    </div> : <Empty icon={ShoppingBag} title="Tu carrito está vacío"><p>Agrega tus favoritos para empezar.</p></Empty>}
    <div className="cart-total"><span>Total</span><strong>{money(cartTotal(items))}</strong></div>
    <button className="button primary w-full" disabled={!items.length || conflicts} onClick={onCheckout}>Continuar pedido</button>
    {!compact && <p className="cart-note"><Clock3 size={14} /> Recoge en la franja que elijas.</p>}
  </div>
}

export function CartDialog({ state, cafeId, onClose, onCheckout, onError }) {
  return <Dialog title="Mi pedido" description={cafeById[cafeId].name} onClose={onClose}>
    <Cart state={state} cafeId={cafeId} onCheckout={onCheckout} compact
      onChange={(id, change) => updateDemo({ type: 'quantity', productId: id, change }).catch((error) => onError(error.message))} />
  </Dialog>
}

export function Checkout({ state, cafeId, onClose, onSuccess }) {
  const [slotId, setSlotId] = useState('')
  const [payment, setPayment] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const slots = getSlots(state, cafeId)
  const items = cartItems(state, cafeId)
  const conflicts = items.some(({ enabled, stock, quantity }) => !enabled || stock < quantity)
  const canSubmit = items.length && !conflicts && slots.some((slot) => slot.id === slotId && slot.remaining > 0) && payment

  async function confirm(event) {
    event.preventDefault()
    if (pending || !canSubmit) return
    setPending(true)
    setError('')
    try {
      const next = await updateDemo({ type: 'order', cafeId, slotId, payment, expectedCart: cartSignature(items) })
      onSuccess(next.orders[0].id)
    } catch (error) {
      setError(error.message)
      setPending(false)
    }
  }

  return <Dialog title="Confirma tu pedido" description={cafeById[cafeId].pickup} onClose={() => { if (!pending) onClose() }}>
    <form className="checkout-form" onSubmit={confirm}>
      <fieldset>
        <legend><CalendarClock size={19} /> Hora de recojo</legend>
        <p className="subtle">Franjas de hoy · Horario de demostración</p>
        <div className="slot-grid">
          {slots.map((slot) => <label className="radio-card" key={slot.id}>
            <input type="radio" name="slot" value={slot.id} checked={slotId === slot.id} disabled={!slot.remaining || pending}
              onChange={() => { setSlotId(slot.id); setError('') }} />
            <strong>{slot.time}</strong><small>{slot.remaining ? slot.remaining + (slot.remaining === 1 ? ' cupo' : ' cupos') : 'Sin cupos'}</small>
          </label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend><CreditCard size={19} /> Método de pago</legend>
        <div className="payment-grid">
          {['Yape', 'Plin'].map((method) => <label className="radio-card payment-card" key={method}>
            <input type="radio" name="payment" value={method} checked={payment === method} disabled={pending} onChange={() => setPayment(method)} />
            <span className={'wallet wallet-' + method.toLowerCase()} aria-hidden="true">{method[0]}</span><strong>{method}</strong>
          </label>)}
        </div>
        <p className="subtle">El pago es simulado. No se solicitarán datos bancarios ni se hará un cobro.</p>
      </fieldset>
      {conflicts && <p className="error-text" role="alert">La disponibilidad cambió. Vuelve al carrito para ajustar las cantidades.</p>}
      {slotId && !slots.some((slot) => slot.id === slotId && slot.remaining > 0) &&
        <p className="error-text" role="alert">Esta franja ya no tiene cupos. Elige otra.</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="cart-total"><span>Total del pedido</span><strong>{money(cartTotal(items))}</strong></div>
      <button className="button primary w-full" type="submit" disabled={pending || !canSubmit}>
        <Check size={18} /> {pending ? 'Confirmando…' : 'Confirmar pedido'}
      </button>
    </form>
  </Dialog>
}

export function StudentOrders({ orders, selectedOrder, onSelect }) {
  if (!orders.length) return <section className="page-section">
    <h1>Mis pedidos</h1>
    <Empty icon={ShoppingBag} title="Aún no tienes pedidos">
      <p>Elige tus favoritos y reserva una hora de recojo.</p>
      <a className="button primary" href="#menu">Explorar menú</a>
    </Empty>
  </section>

  const order = orders.find(({ id }) => id === selectedOrder) ?? orders[0]
  const current = orderStatuses.findIndex(({ id }) => id === order.status)
  const cafe = cafeById[order.cafeId]
  return <section className="page-section">
    <h1>Mis pedidos</h1><p className="subtle">Consulta el estado y el código de recojo de tus pedidos.</p>
    <div className="orders-layout">
      <div className="order-list" aria-label="Historial de pedidos">
        {orders.map((item) => <button key={item.id} className="order-list-item" onClick={() => onSelect(item.id)} aria-pressed={item.id === order.id}>
          <span><strong>{item.id}</strong><small>{cafeById[item.cafeId].name} · {shortDate(item.createdAt)}</small></span>
          <Status value={item.status} />
        </button>)}
      </div>
      <article className="panel tracking">
        <div className="tracking-heading">
          <div><h2>Pedido {order.id}</h2><p className="subtle">{cafe.name} · {shortDate(order.createdAt)}</p></div>
          <Status value={order.status} />
        </div>
        <ol className="timeline" aria-label="Progreso del pedido">
          {orderStatuses.map(({ id, label }, index) => {
            const Icon = statusIcons[index]
            return <li key={id} data-complete={index <= current} aria-current={index === current ? 'step' : undefined}>
              <span><Icon size={21} /></span><strong>{label}</strong>
            </li>
          })}
        </ol>
        <div className={'pickup-card' + (order.status === 'ready' ? ' pickup-ready' : '')}>
          <div className="flex gap-3">
            <span className="notice-icon"><PackageCheck size={22} /></span>
            <div><h3>{order.status === 'ready' ? '¡Tu pedido está listo!' : order.status === 'delivered' ? 'Recojo completado' : 'Tu recojo está reservado'}</h3>
              <p>{cafe.pickup}</p><strong>{order.slot.time}</strong></div>
          </div>
          <div className="pickup-code"><small>Código de recojo</small><strong>{order.code}</strong></div>
        </div>
        <div className="order-summary">
          {order.items.map((item) => <div key={item.id}><span>{item.quantity} × {item.name}</span><strong>{money(item.price * item.quantity)}</strong></div>)}
          <div className="order-summary-total"><span>{order.payment} · Pago simulado</span><strong>{money(order.total)}</strong></div>
        </div>
      </article>
    </div>
  </section>
}

export function Feedback({ message, kind, onClose, onOpen }) {
  const Icon = kind === 'error' ? CircleAlert : PackageCheck
  return <div className={'feedback feedback-' + kind} role={kind === 'error' ? 'alert' : 'status'}>
    <span className="notice-icon"><Icon size={21} /></span>
    <span><strong>{message}</strong>{onOpen && <button className="text-button" onClick={onOpen}>Ver pedido</button>}</span>
    <button className="icon-button" aria-label="Cerrar aviso" onClick={onClose}><X size={18} /></button>
  </div>
}
