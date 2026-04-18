import { wilayas } from './data/algeria';

export interface Product {
  id: string;
  name: string;
  color: string;
  colorHex: string;
  image: string;
  price: number;
  description: string;
  active: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  deliveryType: 'domicile' | 'bureau';
  address: string;
  items: { productId: string; productName: string; color: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'en_attente' | 'confirmee' | 'expediee' | 'livree' | 'annulee';
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  currency: string;
  adminPassword: string;
  whatsappNumber: string;
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Noir Élégant',
    color: 'Noir',
    colorHex: '#1a1a1a',
    image: '/images/noir.jpg',
    price: 1300,
    description: 'Le noir intemporel, un classique indispensable pour chaque garde-robe.',
    active: true,
  },
  {
    id: '2',
    name: 'Beige Doux',
    color: 'Beige',
    colorHex: '#c8b89a',
    image: '/images/beige.jpg',
    price: 1300,
    description: 'Un beige chaleureux qui s\'accorde avec toutes vos tenues.',
    active: true,
  },
  {
    id: '3',
    name: 'Rose Poudré',
    color: 'Rose',
    colorHex: '#c9a0a0',
    image: '/images/rose.jpg',
    price: 1300,
    description: 'Un rose délicat et féminin pour un look raffiné.',
    active: true,
  },
  {
    id: '4',
    name: 'Anis Tendre',
    color: 'Anis',
    colorHex: '#9db098',
    image: '/images/anis.jpg',
    price: 1300,
    description: 'Un vert anis frais et élégant, parfait pour toutes les saisons.',
    active: true,
  },
];

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'Flower by me',
  heroTitle: 'L\'Élégance à Portée de Main',
  heroSubtitle: 'Découvrez notre collection de foulards premium, prêts à enfiler, confectionnés avec soin pour sublimer votre beauté au quotidien.',
  currency: 'DA',
  adminPassword: 'flower2024',
  whatsappNumber: '',
};

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaultValue;
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Products
export function getProducts(): Product[] {
  return getFromStorage('fbm_products', DEFAULT_PRODUCTS);
}

export function saveProducts(products: Product[]): void {
  saveToStorage('fbm_products', products);
}

export function addProduct(product: Omit<Product, 'id'>): Product {
  const products = getProducts();
  const newProduct: Product = { ...product, id: Date.now().toString() };
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id: string, updates: Partial<Product>): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    products[index] = { ...products[index], ...updates };
    saveProducts(products);
  }
}

export function deleteProduct(id: string): void {
  const products = getProducts().filter(p => p.id !== id);
  saveProducts(products);
}

// Orders
export function getOrders(): Order[] {
  return getFromStorage('fbm_orders', []);
}

export function addOrder(order: Omit<Order, 'id' | 'createdAt' | 'status'>): Order {
  const orders = getOrders();
  const newOrder: Order = {
    ...order,
    id: 'ORD-' + Date.now().toString(),
    status: 'en_attente',
    createdAt: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  saveToStorage('fbm_orders', orders);
  return newOrder;
}

export function updateOrderStatus(id: string, status: Order['status']): void {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    orders[index].status = status;
    saveToStorage('fbm_orders', orders);
  }
}

export function deleteOrder(id: string): void {
  const orders = getOrders().filter(o => o.id !== id);
  saveToStorage('fbm_orders', orders);
}

// Settings
export function getSettings(): SiteSettings {
  return getFromStorage('fbm_settings', DEFAULT_SETTINGS);
}

export function saveSettings(settings: SiteSettings): void {
  saveToStorage('fbm_settings', settings);
}

// Admin auth
export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem('fbm_admin') === 'true';
}

export function adminLogin(password: string): boolean {
  const settings = getSettings();
  if (password === settings.adminPassword) {
    sessionStorage.setItem('fbm_admin', 'true');
    return true;
  }
  return false;
}

export function adminLogout(): void {
  sessionStorage.removeItem('fbm_admin');
}

// Delivery fee calculation
export function getDeliveryFee(wilayaName: string, type: 'domicile' | 'bureau'): number {
  const wilaya = wilayas.find(w => w.name === wilayaName);
  if (!wilaya) return 600;
  return type === 'domicile' ? wilaya.deliveryHome : wilaya.deliveryOffice;
}
