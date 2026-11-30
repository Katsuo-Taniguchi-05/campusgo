export const cafes = [
  { id: 'o', name: 'Cafetería O', location: 'Edificio O', pickup: 'Mostrador de recojo · Edificio O', icon: 'utensils', capacity: [4, 6, 6, 5, 5, 4] },
  { id: 'f2', name: 'Cafetería F2', location: 'Edificio F2', pickup: 'Mostrador de recojo · Edificio F2', icon: 'coffee', capacity: [3, 4, 4, 4, 3, 3] },
]

const dishes = {
  bowl: { name: 'Bowl de pollo', description: 'Pollo a la brasa, arroz, palta y verduras frescas.', category: 'Almuerzos', price: 1450, stock: 12 },
  sandwich: { name: 'Sándwich de pollo', description: 'Pollo a la plancha, lechuga y tomate en pan brioche.', category: 'Almuerzos', price: 900, stock: 16 },
  maracuya: { name: 'Jugo de maracuyá', description: 'Maracuyá natural servido bien frío.', category: 'Bebidas', price: 300, stock: 18 },
  latte: { name: 'Latte helado', description: 'Espresso con leche y hielo.', category: 'Bebidas', price: 750, stock: 10 },
  empanadas: { name: 'Empanadas de carne', description: 'Dos empanadas horneadas con ají de la casa.', category: 'Snacks', price: 650, stock: 8 },
  cookie: { name: 'Galleta chocochip', description: 'Galleta suave con trozos de chocolate.', category: 'Snacks', price: 400, stock: 0 },
}

export const categories = ['Almuerzos', 'Bebidas', 'Snacks']

const menus = {
  o: ['bowl', 'sandwich', 'maracuya', 'empanadas', 'latte', 'cookie'],
  f2: ['latte', 'empanadas', 'cookie', 'sandwich', 'maracuya'],
}

export const products = cafes.flatMap(({ id: cafeId }) =>
  menus[cafeId].map((dish) => ({
    ...dishes[dish],
    id: cafeId + '-' + dish,
    cafeId,
    image: dish,
    stock: cafeId === 'f2' && dish === 'cookie' ? 10 : dishes[dish].stock,
  })),
)

export const cafeById = Object.fromEntries(cafes.map((cafe) => [cafe.id, cafe]))
export const productById = Object.fromEntries(products.map((product) => [product.id, product]))
export const money = (amount) => 'S/ ' + (amount / 100).toFixed(2)
export const foodImage = (name) => import.meta.env.BASE_URL + 'food/' + name + '.webp'

export const slotTimes = [
  '11:15–11:30', '11:30–11:45', '11:45–12:00',
  '12:00–12:15', '12:15–12:30', '12:30–12:45',
]

export const orderStatuses = [
  { id: 'received', label: 'Recibido', action: 'Iniciar preparación' },
  { id: 'preparing', label: 'En preparación', action: 'Marcar como listo' },
  { id: 'ready', label: 'Listo para recoger', action: 'Registrar entrega' },
  { id: 'delivered', label: 'Entregado' },
]

export const peruDay = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', dateStyle: 'short' }).format(date)

export function shortDate(date) {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima', day: 'numeric', month: 'short',
  }).format(new Date(date))
}
