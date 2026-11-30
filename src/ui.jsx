import { useEffect, useRef } from 'react'
import { Bell, Check, ChefHat, Coffee, LayoutGrid, PackageCheck, ShoppingBag, Utensils, X, Zap } from 'lucide-react'
import { cafes, orderStatuses } from './catalog.js'

export const statusIcons = [ShoppingBag, ChefHat, PackageCheck, Check]

export function Brand() {
  return <a href="#menu" className="brand" aria-label="CampusGo, inicio">
    <span className="brand-icon"><ShoppingBag size={22} strokeWidth={2.4} /><Zap size={9} strokeWidth={3.3} /></span>
    <span>Campus<span className="brand-go">Go</span></span>
  </a>
}

export function CafePicker({ value, onChange }) {
  return <div className="cafe-picker" aria-label="Cafeterías">
    {cafes.map((cafe) => {
      const Icon = cafe.icon === 'coffee' ? Coffee : Utensils
      return <button key={cafe.id} className="cafe-choice" type="button" aria-pressed={value === cafe.id}
        onClick={() => onChange(cafe.id)}>
        <span className="cafe-icon"><Icon size={20} /></span>
        <span><strong>{cafe.name}</strong><small>{cafe.location}</small></span>
        <span className="choice-indicator">{value === cafe.id && <Check size={12} strokeWidth={3} />}</span>
      </button>
    })}
  </div>
}

export function Status({ value }) {
  const status = orderStatuses.find(({ id }) => id === value)
  return <span className={'status status-' + value}><span />{status.label}</span>
}

export function Empty({ icon: Icon = LayoutGrid, title, children }) {
  return <div className="empty-state">
    <span className="empty-icon"><Icon size={24} /></span>
    <strong>{title}</strong>
    {children}
  </div>
}

export function Dialog({ title, description, onClose, children }) {
  const ref = useRef(null)
  const titleRef = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog.showModal()
    titleRef.current.focus()
    return () => {
      dialog.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])

  return <dialog ref={ref} className="dialog" aria-labelledby="dialog-title"
    aria-describedby={description ? 'dialog-description' : undefined}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-body">
      <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
      <h2 id="dialog-title" ref={titleRef} tabIndex={-1}>{title}</h2>
      {description && <p className="subtle" id="dialog-description">{description}</p>}
      {children}
    </div>
  </dialog>
}

export function Notifications({ orders, onClose, onRead, onOpen }) {
  const messages = orders.filter(({ readyAt }) => readyAt).sort((a, b) => b.readyAt.localeCompare(a.readyAt))
  return <Dialog title="Notificaciones" onClose={onClose}>
    {messages.length ? <>
      {messages.some(({ readAt }) => !readAt) &&
        <button className="text-button notification-read" onClick={() => onRead()}>Marcar todas como leídas</button>}
      <div className="notification-list">
        {messages.map((order) => <button className="notification" key={order.id} onClick={() => onOpen(order.id)}>
          <span className="notice-icon"><PackageCheck size={20} /></span>
          <span><strong>Tu pedido {order.id} quedó listo</strong><small>Franja de recojo {order.slot.time}</small></span>
          {!order.readAt && <span className="unread-dot" aria-label="Sin leer" />}
        </button>)}
      </div>
    </> : <Empty icon={Bell} title="Estás al día"><p>Te avisaremos aquí cuando tu pedido esté listo.</p></Empty>}
  </Dialog>
}
