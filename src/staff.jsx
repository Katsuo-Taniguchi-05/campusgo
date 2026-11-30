import { useState } from 'react'
import { CalendarClock, ClipboardList, Package, RotateCcw, Store } from 'lucide-react'
import { cafeById, foodImage, orderStatuses, products, shortDate } from './catalog.js'
import { getSlots, paymentLabel } from './demo.js'
import { updateDemo } from './store.js'
import { CafePicker, Dialog, Empty, Status, statusIcons } from './ui.jsx'

const sections = [
  { id: 'orders', label: 'Pedidos', icon: ClipboardList },
  { id: 'products', label: 'Disponibilidad', icon: Package },
  { id: 'slots', label: 'Cupos de recojo', icon: CalendarClock },
]

export function Staff({ state, cafeId, setCafeId, onError }) {
  const [view, setView] = useState('orders')
  const [filter, setFilter] = useState('all')
  const [delivery, setDelivery] = useState(null)
  const [reset, setReset] = useState(false)
  const orders = state.orders.filter((order) => order.cafeId === cafeId)
  const shownOrders = filter === 'all' ? orders : orders.filter(({ status }) => status === filter)

  function changeCafe(id) {
    setCafeId(id)
    setFilter('all')
  }

  function act(action) {
    return updateDemo(action).catch((error) => onError(error.message))
  }

  return <section className="page-section">
    <div className="staff-heading">
      <div><div className="staff-kicker"><Store size={16} /> Operación de cafetería</div>
        <h1>Panel de cafetería</h1><p className="subtle">Gestiona los pedidos, el menú y los cupos de tu local.</p></div>
      <button className="button secondary" onClick={() => setReset(true)}><RotateCcw size={16} /> Reiniciar demo</button>
    </div>
    <CafePicker value={cafeId} onChange={changeCafe} />
    <div className="staff-tabs" aria-label="Secciones del panel">
      {sections.map(({ id, label, icon: Icon }) => <button className="filter" key={id} aria-pressed={view === id} onClick={() => setView(id)}><Icon size={17} />{label}</button>)}
    </div>
    {view === 'orders' && <>
      <div className="staff-stats" aria-label="Filtrar pedidos por estado">
        {orderStatuses.map(({ id, label }, index) => {
          const Icon = statusIcons[index]
          return <button className={'stat status-' + id} key={id} aria-pressed={filter === id}
            onClick={() => setFilter(filter === id ? 'all' : id)}>
            <span className="stat-icon"><Icon size={20} /></span>
            <span><strong>{orders.filter(({ status }) => status === id).length}</strong><small>{label}</small></span>
          </button>
        })}
      </div>
      <div className="section-heading"><h2>{filter === 'all' ? 'Pedidos del local' : orderStatuses.find(({ id }) => id === filter).label}</h2>
        {filter !== 'all' && <button className="text-button" onClick={() => setFilter('all')}>Ver todos</button>}
      </div>
      {shownOrders.length ? <div className="staff-orders">
        {shownOrders.map((order) => {
          const index = orderStatuses.findIndex(({ id }) => id === order.status)
          const step = orderStatuses[index]
          return <article className="panel staff-order" key={order.id}>
            <div className="tracking-heading"><div><h3>Pedido {order.id}</h3><p className="subtle">{shortDate(order.createdAt)} · {order.slot.time}</p></div><Status value={order.status} /></div>
            <ul>{order.items.map(({ id, name, quantity }) => <li key={id}><strong>{quantity} ×</strong> {name}</li>)}</ul>
            <p className="subtle">{paymentLabel(order)}</p>
            {step.action && <button className="button primary w-full" onClick={() => {
              const next = orderStatuses[index + 1].id
              if (next === 'delivered') setDelivery(order)
              else act({ type: 'status', id: order.id, status: next })
            }}>{step.action}</button>}
          </article>
        })}
      </div> : <Empty icon={ClipboardList} title={filter === 'all' ? 'Todavía no hay pedidos' : 'No hay pedidos en este estado'}>
        <p>{filter === 'all' ? 'Los pedidos de ' + cafeById[cafeId].name + ' aparecerán aquí al confirmarse.' : 'Selecciona otro estado para ver más pedidos.'}</p>
      </Empty>}
    </>}
    {view === 'products' && <div className="panel management">
      <h2>Disponibilidad del menú</h2><p className="subtle">Ajusta las unidades a la venta o pausa un producto.</p>
      {products.filter((product) => product.cafeId === cafeId).map((product) => {
        const { stock, enabled } = state.products[product.id]
        return <div className="management-row" key={product.id}>
          <img className="management-photo" src={foodImage(product.image)} alt="" />
          <div className="management-name"><strong>{product.name}</strong>
            <small>{!enabled ? 'En pausa' : stock ? 'Disponible' : 'Agotado'}</small></div>
          <NumberForm key={stock} value={stock} min={0} max={999} name={'Unidades de ' + product.name}
            save={(value) => act({ type: 'stock', id: product.id, stock: value })} />
          <button className="button secondary" onClick={() => act({ type: 'availability', id: product.id })}
            aria-label={(enabled ? 'Pausar ' : 'Reactivar ') + product.name}>{enabled ? 'Pausar' : 'Reactivar'}</button>
        </div>
      })}
    </div>}
    {view === 'slots' && <div className="panel management">
      <h2>Cupos por franja</h2><p className="subtle">Capacidad de hoy · Horario de demostración</p>
      {getSlots(state, cafeId).map((slot) => <div className="management-row" key={slot.id}>
        <span className="empty-icon"><CalendarClock size={20} /></span>
        <div className="management-name"><strong>{slot.time}</strong><small>{slot.used} reservados · {slot.remaining} libres</small></div>
        <NumberForm key={slot.capacity} value={slot.capacity} min={slot.used} max={99} name={'Cupo para ' + slot.time}
          save={(value) => act({ type: 'capacity', cafeId, id: slot.id, capacity: value })} />
      </div>)}
    </div>}
    {delivery && <DeliveryDialog order={delivery} onClose={() => setDelivery(null)} />}
    {reset && <Dialog title="¿Reiniciar la demostración?" description="Se borrarán los pedidos y carritos de este navegador y se restaurarán el stock y los cupos iniciales."
      onClose={() => setReset(false)}>
      <div className="dialog-actions">
        <button className="button secondary" onClick={() => setReset(false)}>Cancelar</button>
        <button className="button primary" onClick={async () => {
          await act({ type: 'reset' })
          setReset(false)
          setView('orders')
          setFilter('all')
        }}>Reiniciar demo</button>
      </div>
    </Dialog>}
  </section>
}

function NumberForm({ value, min, max, name, save }) {
  const [draft, setDraft] = useState(String(value))
  const [saving, setSaving] = useState(false)
  return <form className="number-form" onSubmit={async (event) => {
    event.preventDefault()
    setSaving(true)
    try { await save(Number(draft)) }
    finally { setSaving(false) }
  }}>
    <input type="number" inputMode="numeric" aria-label={name} min={min} max={max} required value={draft}
      onChange={(event) => setDraft(event.target.value)} />
    <button className="button secondary" disabled={saving || draft === '' || Number(draft) === value}>Guardar</button>
  </form>
}

function DeliveryDialog({ order, onClose }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  return <Dialog title="Registrar entrega" description={'Pide al estudiante el código de recojo de ' + order.id + '.'}
    onClose={() => { if (!pending) onClose() }}>
    <form className="delivery-form" onSubmit={async (event) => {
      event.preventDefault()
      if (pending) return
      setPending(true)
      setError('')
      try {
        await updateDemo({ type: 'status', id: order.id, status: 'delivered', code })
        onClose()
      } catch (error) {
        setError(error.message)
        setPending(false)
      }
    }}>
      <label>Código de recojo
        <input inputMode="numeric" autoComplete="off" pattern="[0-9]+" required value={code}
          onChange={(event) => { setCode(event.target.value); setError('') }} />
      </label>
      {error && <p className="error-text" role="alert">{error}</p>}
      <button className="button primary w-full" disabled={!code || pending}>Confirmar entrega</button>
    </form>
  </Dialog>
}
