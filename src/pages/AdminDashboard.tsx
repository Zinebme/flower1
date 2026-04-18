import { useState, useEffect, useRef } from 'react';
import {
  getOrders, getProducts, getSettings, saveSettings,
  addProduct, updateProduct, deleteProduct, updateOrderStatus, deleteOrder,
  adminLogout, isAdminLoggedIn,
} from '../store';
import type { Product, Order, SiteSettings } from '../store';
import {
  LayoutDashboard, ShoppingBag, Package, Settings, LogOut, Plus, Trash2,
  Edit3, X, Eye, EyeOff, ChevronDown, Search, Filter,
  DollarSign, Users, TrendingUp, Clock, MapPin, Phone,
  Save, Upload, Flower2, Menu as MenuIcon, ArrowLeft, Lock as LockIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Tab = 'dashboard' | 'orders' | 'products' | 'settings';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProductsState] = useState<Product[]>([]);
  const [settings, setSettingsState] = useState<SiteSettings>(getSettings());
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '', color: '', colorHex: '#000000', image: '',
    price: 1300, description: '', active: true,
  });

  // Settings form
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      navigate('/admin');
    }
  }, [navigate]);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setOrders(getOrders());
    setProductsState(getProducts());
    setSettingsState(getSettings());
    setSettingsForm(getSettings());
  };

  const handleLogout = () => {
    adminLogout();
    navigate('/admin');
  };

  // Orders
  const filteredOrders = orders.filter(o => {
    if (orderFilter !== 'all' && o.status !== orderFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return o.customerName.toLowerCase().includes(q) || o.phone.includes(q) || o.id.toLowerCase().includes(q);
    }
    return true;
  });

  const statusLabels: Record<string, string> = {
    en_attente: 'En attente', confirmee: 'Confirmée', expediee: 'Expédiée',
    livree: 'Livrée', annulee: 'Annulée',
  };

  const statusColors: Record<string, string> = {
    en_attente: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    confirmee: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    expediee: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    livree: 'bg-green-500/20 text-green-300 border-green-500/30',
    annulee: 'bg-red-500/20 text-red-300 border-red-500/30',
  };

  const handleStatusChange = (orderId: string, status: Order['status']) => {
    updateOrderStatus(orderId, status);
    refreshData();
  };

  const handleDeleteOrder = (id: string) => {
    if (confirm('Supprimer cette commande ?')) {
      deleteOrder(id);
      refreshData();
    }
  };

  // Products
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProductForm(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const openProductForm = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name, color: product.color, colorHex: product.colorHex,
        image: product.image, price: product.price,
        description: product.description, active: product.active,
      });
    } else {
      setEditingProduct(null);
      setProductForm({ name: '', color: '', colorHex: '#000000', image: '', price: 1300, description: '', active: true });
    }
    setShowProductForm(true);
  };

  const saveProductForm = () => {
    if (!productForm.name || !productForm.color || !productForm.image) return;
    if (editingProduct) {
      updateProduct(editingProduct.id, productForm);
    } else {
      addProduct(productForm);
    }
    setShowProductForm(false);
    refreshData();
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Supprimer ce produit ?')) {
      deleteProduct(id);
      refreshData();
    }
  };

  // Settings
  const handleSaveSettings = () => {
    saveSettings(settingsForm);
    if (newPassword) {
      const updated = { ...settingsForm, adminPassword: newPassword };
      saveSettings(updated);
      setNewPassword('');
    }
    refreshData();
  };

  // Stats
  const totalRevenue = orders.filter(o => o.status !== 'annulee').reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'en_attente').length;
  const deliveredOrders = orders.filter(o => o.status === 'livree').length;
  const totalOrders = orders.length;

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Tableau de bord', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'orders' as Tab, label: 'Commandes', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'products' as Tab, label: 'Produits', icon: <Package className="w-5 h-5" /> },
    { id: 'settings' as Tab, label: 'Paramètres', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex">
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#111] border-r border-white/5 flex flex-col transition-transform lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c9a96e] to-[#d4af37] flex items-center justify-center">
              <Flower2 className="w-5 h-5 text-black" />
            </div>
            <div>
              <h2 className="font-bold text-sm" style={{ fontFamily: 'Georgia, serif' }}>Flower by me</h2>
              <p className="text-[10px] text-[#c9a96e] tracking-wider">ADMIN PANEL</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}>
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all mb-2">
            <ArrowLeft className="w-5 h-5" />
            Voir le site
          </button>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-white/5 px-4 sm:px-6 py-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-white">
            <MenuIcon className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold">
            {tabs.find(t => t.id === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">{new Date().toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <ShoppingBag className="w-8 h-8 text-blue-400" />
                    <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">Total</span>
                  </div>
                  <p className="text-2xl font-bold">{totalOrders}</p>
                  <p className="text-gray-500 text-xs mt-1">Commandes</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <DollarSign className="w-8 h-8 text-green-400" />
                    <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full">Revenu</span>
                  </div>
                  <p className="text-2xl font-bold">{totalRevenue.toLocaleString()}</p>
                  <p className="text-gray-500 text-xs mt-1">DA</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <Clock className="w-8 h-8 text-yellow-400" />
                    <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full">En attente</span>
                  </div>
                  <p className="text-2xl font-bold">{pendingOrders}</p>
                  <p className="text-gray-500 text-xs mt-1">À traiter</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <TrendingUp className="w-8 h-8 text-purple-400" />
                    <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">Livrées</span>
                  </div>
                  <p className="text-2xl font-bold">{deliveredOrders}</p>
                  <p className="text-gray-500 text-xs mt-1">Complétées</p>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white/5 border border-white/10 rounded-2xl">
                <div className="p-5 border-b border-white/10 flex items-center justify-between">
                  <h3 className="font-bold">Commandes Récentes</h3>
                  <button onClick={() => setActiveTab('orders')}
                    className="text-[#c9a96e] text-sm hover:underline">Voir tout →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-gray-500 text-xs border-b border-white/5">
                        <th className="text-left p-4">ID</th>
                        <th className="text-left p-4">Cliente</th>
                        <th className="text-left p-4">Total</th>
                        <th className="text-left p-4">Statut</th>
                        <th className="text-left p-4">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map(order => (
                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-sm font-mono text-gray-400">{order.id.slice(-8)}</td>
                          <td className="p-4">
                            <p className="text-sm font-bold">{order.customerName}</p>
                            <p className="text-xs text-gray-500">{order.phone}</p>
                          </td>
                          <td className="p-4 text-sm font-bold text-[#c9a96e]">{order.total.toLocaleString()} DA</td>
                          <td className="p-4">
                            <span className={`text-xs px-2 py-1 rounded-full border ${statusColors[order.status]}`}>
                              {statusLabels[order.status]}
                            </span>
                          </td>
                          <td className="p-4 text-sm text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-gray-500">Aucune commande pour le moment</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Rechercher par nom, téléphone..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder-gray-600 focus:border-[#c9a96e] focus:outline-none" />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <select value={orderFilter} onChange={e => setOrderFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-8 py-3 text-white text-sm appearance-none focus:border-[#c9a96e] focus:outline-none">
                    <option value="all" className="bg-[#1a1a1a]">Tous les statuts</option>
                    <option value="en_attente" className="bg-[#1a1a1a]">En attente</option>
                    <option value="confirmee" className="bg-[#1a1a1a]">Confirmée</option>
                    <option value="expediee" className="bg-[#1a1a1a]">Expédiée</option>
                    <option value="livree" className="bg-[#1a1a1a]">Livrée</option>
                    <option value="annulee" className="bg-[#1a1a1a]">Annulée</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>

              {/* Orders List */}
              <div className="space-y-3">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">{order.id}</span>
                        <span className={`text-xs px-2 py-1 rounded-full border ${statusColors[order.status]}`}>
                          {statusLabels[order.status]}
                        </span>
                        <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('fr-FR')} {new Date(order.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select value={order.status}
                          onChange={e => handleStatusChange(order.id, e.target.value as Order['status'])}
                          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white appearance-none focus:border-[#c9a96e] focus:outline-none">
                          <option value="en_attente" className="bg-[#1a1a1a]">En attente</option>
                          <option value="confirmee" className="bg-[#1a1a1a]">Confirmée</option>
                          <option value="expediee" className="bg-[#1a1a1a]">Expédiée</option>
                          <option value="livree" className="bg-[#1a1a1a]">Livrée</option>
                          <option value="annulee" className="bg-[#1a1a1a]">Annulée</option>
                        </select>
                        <button onClick={() => handleDeleteOrder(order.id)}
                          className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1"><Users className="w-3 h-3" /> Cliente</p>
                        <p className="font-bold">{order.customerName}</p>
                        <p className="text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" /> {order.phone}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> Livraison</p>
                        <p className="font-bold">{order.wilaya} — {order.commune}</p>
                        <p className="text-gray-400 text-xs">{order.deliveryType === 'domicile' ? '🏠 À domicile' : '📮 Bureau de poste'}</p>
                        {order.address && <p className="text-gray-500 text-xs mt-0.5">{order.address}</p>}
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1"><ShoppingBag className="w-3 h-3" /> Articles</p>
                        {order.items.map((item, i) => (
                          <p key={i} className="text-sm">
                            <span className="font-bold">{item.productName}</span>
                            <span className="text-gray-400"> × {item.quantity} — {(item.price * item.quantity).toLocaleString()} DA</span>
                          </p>
                        ))}
                        <div className="border-t border-white/10 mt-2 pt-2">
                          <p className="text-xs text-gray-400">Livraison: {order.deliveryFee.toLocaleString()} DA</p>
                          <p className="text-[#c9a96e] font-bold">Total: {order.total.toLocaleString()} DA</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredOrders.length === 0 && (
                  <div className="text-center py-16 text-gray-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>Aucune commande trouvée</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-gray-400 text-sm">{products.length} produit{products.length > 1 ? 's' : ''}</p>
                <button onClick={() => openProductForm()}
                  className="bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg transition-all">
                  <Plus className="w-4 h-4" /> Ajouter un produit
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map(product => (
                  <div key={product.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden group">
                    <div className="aspect-video relative overflow-hidden">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${product.active ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                          {product.active ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: product.colorHex }} />
                        <h3 className="font-bold">{product.name}</h3>
                      </div>
                      <p className="text-gray-400 text-xs mb-3">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[#c9a96e] font-bold text-lg">{product.price.toLocaleString()} DA</span>
                        <div className="flex gap-2">
                          <button onClick={() => openProductForm(product)}
                            className="p-2 bg-white/5 hover:bg-[#c9a96e]/10 rounded-lg transition-colors">
                            <Edit3 className="w-4 h-4 text-[#c9a96e]" />
                          </button>
                          <button onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 bg-white/5 hover:bg-red-500/10 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Product Form Modal */}
              {showProductForm && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowProductForm(false)}>
                  <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold">{editingProduct ? 'Modifier le produit' : 'Nouveau produit'}</h3>
                      <button onClick={() => setShowProductForm(false)} className="text-gray-400 hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">Nom du produit *</label>
                        <input type="text" value={productForm.name}
                          onChange={e => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none"
                          placeholder="ex: Noir Élégant" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-400 text-sm mb-2">Couleur *</label>
                          <input type="text" value={productForm.color}
                            onChange={e => setProductForm(prev => ({ ...prev, color: e.target.value }))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none"
                            placeholder="ex: Noir" />
                        </div>
                        <div>
                          <label className="block text-gray-400 text-sm mb-2">Code couleur</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={productForm.colorHex}
                              onChange={e => setProductForm(prev => ({ ...prev, colorHex: e.target.value }))}
                              className="w-10 h-10 rounded-lg border-0 cursor-pointer" />
                            <input type="text" value={productForm.colorHex}
                              onChange={e => setProductForm(prev => ({ ...prev, colorHex: e.target.value }))}
                              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none" />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">Prix (DA) *</label>
                        <input type="number" value={productForm.price}
                          onChange={e => setProductForm(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">Description</label>
                        <textarea value={productForm.description}
                          onChange={e => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none h-20 resize-none"
                          placeholder="Description du produit..." />
                      </div>
                      <div>
                        <label className="block text-gray-400 text-sm mb-2">Image *</label>
                        <div className="flex items-center gap-3">
                          {productForm.image && (
                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                              <img src={productForm.image} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                          )}
                          <input type="file" ref={fileInputRef} onChange={handleImageUpload}
                            accept="image/*" className="hidden" />
                          <button type="button" onClick={() => fileInputRef.current?.click()}
                            className="flex-1 border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-[#c9a96e]/50 transition-colors">
                            <Upload className="w-6 h-6 mx-auto mb-2 text-gray-500" />
                            <p className="text-gray-400 text-sm">Cliquez pour upload</p>
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-gray-400 text-sm">Produit actif</label>
                        <button type="button" onClick={() => setProductForm(prev => ({ ...prev, active: !prev.active }))}
                          className={`w-12 h-6 rounded-full transition-colors ${productForm.active ? 'bg-[#c9a96e]' : 'bg-white/20'} relative`}>
                          <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${productForm.active ? 'translate-x-6' : 'translate-x-0.5'}`} />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button onClick={() => setShowProductForm(false)}
                        className="flex-1 border border-white/10 py-3 rounded-xl text-sm text-gray-400 hover:text-white transition-colors">
                        Annuler
                      </button>
                      <button onClick={saveProductForm}
                        className="flex-1 bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black py-3 rounded-xl text-sm font-bold">
                        {editingProduct ? 'Modifier' : 'Ajouter'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#c9a96e]" /> Paramètres du site
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Nom du site</label>
                    <input type="text" value={settingsForm.siteName}
                      onChange={e => setSettingsForm(prev => ({ ...prev, siteName: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Titre du hero</label>
                    <input type="text" value={settingsForm.heroTitle}
                      onChange={e => setSettingsForm(prev => ({ ...prev, heroTitle: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Sous-titre du hero</label>
                    <textarea value={settingsForm.heroSubtitle}
                      onChange={e => setSettingsForm(prev => ({ ...prev, heroSubtitle: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none h-24 resize-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Devise</label>
                    <input type="text" value={settingsForm.currency}
                      onChange={e => setSettingsForm(prev => ({ ...prev, currency: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none" />
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <LockIcon className="w-5 h-5 text-[#c9a96e]" /> Sécurité
                </h3>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Nouveau mot de passe</label>
                  <div className="relative">
                    <input type={showNewPassword ? 'text' : 'password'} value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#c9a96e] focus:outline-none pr-12"
                      placeholder="Laisser vide pour ne pas changer" />
                    <button type="button" onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button onClick={handleSaveSettings}
                className="w-full bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black py-3.5 rounded-xl font-bold tracking-wider text-sm hover:shadow-lg hover:shadow-[#c9a96e]/25 transition-all flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> Sauvegarder les paramètres
              </button>

              {/* Danger Zone */}
              <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
                <h3 className="font-bold mb-2 text-red-400">Zone Dangereuse</h3>
                <p className="text-gray-500 text-sm mb-4">Actions irréversibles</p>
                <div className="flex gap-3">
                  <button onClick={() => {
                    if (confirm('Supprimer toutes les commandes ? Cette action est irréversible.')) {
                      localStorage.removeItem('fbm_orders');
                      refreshData();
                    }
                  }} className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-xl text-sm hover:bg-red-500/20 transition-colors">
                    Vider les commandes
                  </button>
                  <button onClick={() => {
                    if (confirm('Réinitialiser tous les paramètres ?')) {
                      localStorage.removeItem('fbm_products');
                      localStorage.removeItem('fbm_settings');
                      refreshData();
                      setSettingsForm(getSettings());
                    }
                  }} className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-xl text-sm hover:bg-red-500/20 transition-colors">
                    Réinitialiser tout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
