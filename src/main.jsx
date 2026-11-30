import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bell, ClipboardList, GraduationCap, Store, Utensils } from 'lucide-react'
import '@fontsource-variable/manrope'
import './styles.css'
import { CartDialog, Checkout, Feedback, StudentMenu, StudentOrders } from './student.jsx'
import { Staff } from './staff.jsx'
import { updateDemo, useDemo } from './store.js'
import { Brand, Notifications } from './ui.jsx'

function getPage() {
  const hash = window.location.hash
  if (hash === '#cafeteria') return 'staff'
  if (hash === '#pedidos') return 'orders'
  return 'menu'
}

function App() {
  const state = useDemo()
  const [page, setPage] = useState(getPage)
  const [cafeId, setCafeId] = useState('o')
  const [staffCafeId, setStaffCafeId] = useState('o')
  const [selectedOrder, setSelectedOrder] = useState('')
  const [modal, setModal] = useState('')
  const [feedback, setFeedback] = useState(null)
  const announced = useRef(new Set(state.orders.filter(({ readyAt }) => readyAt).map(({ id }) => id)))
  const unread = state.orders.filter(({ readyAt, readAt }) => readyAt && !readAt)
  const staff = page === 'staff'

  useEffect(() => {
    function onRoute() {
      setPage(getPage())
      setModal('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onRoute)
    return () => window.removeEventListener('hashchange', onRoute)
  }, [])

  useEffect(() => {
    if (!state.orders.length) {
      announced.current.clear()
      return
    }
    const ready = state.orders.filter(({ readyAt, id }) => readyAt && !announced.current.has(id))
    if (staff || !ready.length) return
    ready.forEach(({ id }) => announced.current.add(id))
    const [{ id }] = ready
    setFeedback({ kind: 'success', message: '¡Tu pedido ' + id + ' está listo!', id })
  }, [staff, state.orders])

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(null), feedback.kind === 'error' ? 8000 : 6500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  function showError(message) {
    setFeedback({ kind: 'error', message })
  }

  function readNotifications(id) {
    updateDemo({ type: 'read', id }).catch((error) => showError(error.message))
  }

  function openOrder(id, read = false) {
    setSelectedOrder(id)
    setModal('')
    setFeedback(null)
    if (read) readNotifications(id)
    window.location.hash = 'pedidos'
  }

  return <div className="app-shell">
    <a className="skip-link" href="#contenido" onClick={(event) => {
      event.preventDefault()
      document.getElementById('contenido').focus()
    }}>Ir al contenido</a>
    <header className="topbar">
      <div className="container top-inner">
        <Brand />
        {!staff && <nav className="main-nav" aria-label="Estudiante">
          <a className="nav-link" href="#menu" aria-current={page === 'menu' ? 'page' : undefined}><Utensils size={17} /> Explorar menú</a>
          <a className="nav-link" href="#pedidos" aria-current={page === 'orders' ? 'page' : undefined}><ClipboardList size={18} /> Mis pedidos</a>
        </nav>}
        <div className="top-actions">
          {!staff && <button className="icon-button bell-button" aria-label={unread.length ? 'Notificaciones, ' + unread.length + ' sin leer' : 'Notificaciones'}
            onClick={() => setModal('notifications')}><Bell size={20} />{unread.length > 0 && <span />}</button>}
          {staff ? <a className="button role-button" href="#menu"><GraduationCap size={19} /> Vista estudiante</a>
            : <a className="button role-button" href="#cafeteria" onClick={() => setStaffCafeId(cafeId)}><Store size={17} /> Vista cafetería</a>}
        </div>
      </div>
    </header>

    <main className="container main-content" id="contenido" tabIndex={-1}>
      {page === 'menu' && <StudentMenu state={state} cafeId={cafeId} setCafeId={setCafeId}
        onCheckout={() => setModal('checkout')} onCart={() => setModal('cart')} onError={showError} />}
      {page === 'orders' && <StudentOrders orders={state.orders} selectedOrder={selectedOrder} onSelect={setSelectedOrder} />}
      {staff && <Staff state={state} cafeId={staffCafeId} setCafeId={setStaffCafeId} onError={showError} />}
    </main>

    <footer className={'site-footer' + (page === 'menu' && Object.keys(state.carts[cafeId]).length ? ' footer-with-cart' : '')}>
      <div className="container"><strong>CampusGo</strong><span>Demostración académica · Universidad de Lima</span></div>
    </footer>

    {modal === 'cart' && <CartDialog state={state} cafeId={cafeId} onClose={() => setModal('')}
      onCheckout={() => setModal('checkout')} onError={showError} />}
    {modal === 'checkout' && <Checkout state={state} cafeId={cafeId}
      onClose={() => setModal('')} onSuccess={openOrder} />}
    {modal === 'notifications' && <Notifications orders={state.orders} onClose={() => setModal('')}
      onRead={readNotifications} onOpen={(id) => openOrder(id, true)} />}
    {feedback && (!staff || feedback.kind === 'error') && <Feedback {...feedback} onClose={() => setFeedback(null)}
      onOpen={feedback.id ? () => openOrder(feedback.id, true) : undefined} />}
  </div>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
