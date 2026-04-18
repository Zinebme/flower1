import { useState, useEffect, useRef } from 'react';
import { getProducts, getSettings, addOrder, getDeliveryFee } from '../store';
import { wilayas } from '../data/algeria';
import type { Product } from '../store';
import { 
  Check, Star, Truck, ShieldCheck, Sparkles, Heart,
  Phone, MapPin, ShoppingBag, ChevronDown, X, Menu,
  Clock, Palette, Ruler, Gift, ArrowRight, Minus, Plus,
  MessageCircle, Camera
} from 'lucide-react';

export default function LandingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState(getSettings());
  const [selectedColors, setSelectedColors] = useState<Map<string, number>>(new Map());
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    wilaya: '',
    commune: '',
    deliveryType: 'domicile' as 'domicile' | 'bureau',
    address: '',
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [communes, setCommunes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const orderRef = useRef<HTMLDivElement>(null);
  const collectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProducts(getProducts().filter(p => p.active));
    setSettings(getSettings());
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (formData.wilaya) {
      const w = wilayas.find(w => w.name === formData.wilaya);
      setCommunes(w ? w.communes : []);
      setFormData(prev => ({ ...prev, commune: '' }));
    }
  }, [formData.wilaya]);

  const toggleColor = (productId: string) => {
    setSelectedColors(prev => {
      const next = new Map(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.set(productId, 1);
      }
      return next;
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setSelectedColors(prev => {
      const next = new Map(prev);
      const current = next.get(productId) || 1;
      const newVal = Math.max(1, Math.min(10, current + delta));
      next.set(productId, newVal);
      return next;
    });
  };

  const getSelectedProducts = (): (Product & { quantity: number })[] => {
    return Array.from(selectedColors.entries())
      .map(([id, qty]) => {
        const product = products.find(p => p.id === id);
        return product ? { ...product, quantity: qty } : null;
      })
      .filter(Boolean) as (Product & { quantity: number })[];
  };

  const selectedProducts = getSelectedProducts();
  const subtotal = selectedProducts.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const deliveryFee = formData.wilaya ? getDeliveryFee(formData.wilaya, formData.deliveryType) : 0;
  const total = subtotal + deliveryFee;
  const totalItems = selectedProducts.reduce((sum, p) => sum + p.quantity, 0);

  const scrollToOrder = () => {
    orderRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (selectedColors.size === 0) newErrors.colors = 'Veuillez sélectionner au moins une couleur';
    if (!formData.customerName.trim()) newErrors.customerName = 'Nom requis';
    if (!formData.phone.trim()) newErrors.phone = 'Téléphone requis';
    if (!formData.wilaya) newErrors.wilaya = 'Wilaya requise';
    if (!formData.commune) newErrors.commune = 'Commune requise';
    if (formData.deliveryType === 'domicile' && !formData.address.trim()) newErrors.address = 'Adresse requise pour la livraison à domicile';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addOrder({
      customerName: formData.customerName,
      phone: formData.phone,
      wilaya: formData.wilaya,
      commune: formData.commune,
      deliveryType: formData.deliveryType,
      address: formData.address,
      items: selectedProducts.map(p => ({
        productId: p.id,
        productName: p.name,
        color: p.color,
        quantity: p.quantity,
        price: p.price,
      })),
      subtotal,
      deliveryFee,
      total,
    });

    setShowSuccess(true);
    setSelectedColors(new Map());
    setFormData({ customerName: '', phone: '', wilaya: '', commune: '', deliveryType: 'domicile', address: '' });
    
    setTimeout(() => setShowSuccess(false), 5000);
    
    orderRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const advantages = [
    { icon: <Clock className="w-8 h-8" />, title: 'Prêt à Enfiler', desc: 'Précousu et prêt à porter en quelques secondes. Fini les longs minutes devant le miroir.' },
    { icon: <Sparkles className="w-8 h-8" />, title: 'Tissu Premium', desc: 'Matière douce et luxueuse, conçue pour un confort optimal tout au long de la journée.' },
    { icon: <Palette className="w-8 h-8" />, title: 'Finitions Soignées', desc: 'Chaque foulard est confectionné avec une attention méticuleuse aux détails.' },
    { icon: <Truck className="w-8 h-8" />, title: 'Livraison Rapide', desc: 'Livraison à domicile ou au bureau de poste dans toutes les wilayas d\'Algérie.' },
  ];

  const fabricDetails = [
    { icon: <Ruler className="w-6 h-6" />, title: 'Coupe Parfaite', desc: 'Dimensions étudiées pour s\'adapter à tous les styles de port.' },
    { icon: <ShieldCheck className="w-6 h-6" />, title: 'Tissu Extensible', desc: 'Matière stretch qui épouse les contours sans comprimer.' },
    { icon: <Heart className="w-6 h-6" />, title: 'Douceur Inégalée', desc: 'Contact ultra-doux avec la peau, aucun inconfort.' },
    { icon: <Star className="w-6 h-6" />, title: 'Qualité Durale', desc: 'Résiste aux lavages et garde sa forme et sa couleur.' },
    { icon: <Gift className="w-6 h-6" />, title: 'Couture Invisible', desc: 'Finitions cousues main avec des coutures discrètes.' },
    { icon: <Sparkles className="w-6 h-6" />, title: 'Anti-Dérapant', desc: 'Reste en place toute la journée sans épingles ni accessoires.' },
  ];



  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-[#0a0a0a]/95 backdrop-blur-md shadow-2xl shadow-black/50 py-3' : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c9a96e] to-[#d4af37] flex items-center justify-center">
              <span className="text-black font-bold text-lg">F</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wider" style={{ fontFamily: 'Georgia, serif' }}>
                {settings.siteName}
              </h1>
              <p className="text-[10px] tracking-[0.3em] text-[#c9a96e] uppercase">Premium Collection</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#accueil" className="text-sm tracking-wider hover:text-[#c9a96e] transition-colors">Accueil</a>
            <a href="#collection" className="text-sm tracking-wider hover:text-[#c9a96e] transition-colors">Collection</a>
            <a href="#details" className="text-sm tracking-wider hover:text-[#c9a96e] transition-colors">Détails</a>
            <button onClick={scrollToOrder} className="bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black px-6 py-2.5 text-sm font-bold tracking-wider hover:shadow-lg hover:shadow-[#c9a96e]/25 transition-all">
              COMMANDER
            </button>
          </div>

          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden text-white">
            {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-[#0a0a0a]/98 backdrop-blur-md border-t border-[#c9a96e]/20 mt-3">
            <div className="px-6 py-4 space-y-4">
              <a href="#accueil" onClick={() => setMobileMenu(false)} className="block text-sm tracking-wider hover:text-[#c9a96e]">Accueil</a>
              <a href="#collection" onClick={() => setMobileMenu(false)} className="block text-sm tracking-wider hover:text-[#c9a96e]">Collection</a>
              <a href="#details" onClick={() => setMobileMenu(false)} className="block text-sm tracking-wider hover:text-[#c9a96e]">Détails</a>
              <button onClick={() => { setMobileMenu(false); scrollToOrder(); }} className="w-full bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black py-3 text-sm font-bold tracking-wider">
                COMMANDER
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="accueil" className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/hero.jpg" alt="Hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0a0a0a]" />
        </div>
        
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#c9a96e] rounded-full blur-[120px]" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#d4af37] rounded-full blur-[150px]" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto pt-20">
          <div className="inline-flex items-center gap-2 bg-[#c9a96e]/10 border border-[#c9a96e]/30 rounded-full px-5 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-[#c9a96e]" />
            <span className="text-[#c9a96e] text-sm tracking-wider">NOUVELLE COLLECTION 2024</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-6" style={{ fontFamily: 'Georgia, serif' }}>
            {settings.heroTitle}
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            {settings.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button onClick={scrollToCollection} className="group bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black px-8 py-4 text-sm font-bold tracking-widest hover:shadow-2xl hover:shadow-[#c9a96e]/30 transition-all flex items-center gap-3">
              DÉCOUVRIR LA COLLECTION
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button onClick={scrollToOrder} className="border border-white/30 px-8 py-4 text-sm tracking-widest hover:border-[#c9a96e] hover:text-[#c9a96e] transition-all">
              COMMANDER MAINTENANT
            </button>
          </div>

          <div className="mt-16 flex items-center justify-center gap-8 sm:gap-12 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-[#c9a96e]">5000+</p>
              <p className="text-xs text-gray-400 tracking-wider mt-1">Clientes satisfaites</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-[#c9a96e]">4.9/5</p>
              <p className="text-xs text-gray-400 tracking-wider mt-1">Note moyenne</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-[#c9a96e]">58</p>
              <p className="text-xs text-gray-400 tracking-wider mt-1">Wilayas livrées</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-[#c9a96e]" />
        </div>
      </section>

      {/* Avantages Section */}
      <section className="py-20 sm:py-28 bg-[#faf8f5] text-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-[#c9a96e] tracking-[0.3em] text-sm mb-3">POURQUOI NOUS CHOISIR</p>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
              L'Excellence dans Chaque Détail
            </h2>
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent mx-auto mt-6" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {advantages.map((adv, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-gray-100 group">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#c9a96e]/10 to-[#d4af37]/10 flex items-center justify-center mx-auto mb-5 text-[#c9a96e] group-hover:from-[#c9a96e] group-hover:to-[#d4af37] group-hover:text-white transition-all duration-500">
                  {adv.icon}
                </div>
                <h3 className="text-lg font-bold mb-3" style={{ fontFamily: 'Georgia, serif' }}>{adv.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{adv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <section id="collection" ref={collectionRef} className="py-20 sm:py-28 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-[#c9a96e] tracking-[0.3em] text-sm mb-3">NOTRE COLLECTION</p>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
              Choisissez Vos Couleurs
            </h2>
            <p className="text-gray-400 mt-4 max-w-lg mx-auto">
              Sélectionnez une ou plusieurs couleurs. Chaque foulard est vendu à <span className="text-[#c9a96e] font-bold">1 300 DA</span>.
            </p>
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent mx-auto mt-6" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map(product => {
              const isSelected = selectedColors.has(product.id);
              const quantity = selectedColors.get(product.id) || 1;
              return (
                <div key={product.id} onClick={() => toggleColor(product.id)}
                  className={`relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-500 group ${
                    isSelected 
                      ? 'ring-2 ring-[#c9a96e] ring-offset-2 ring-offset-[#0a0a0a] shadow-2xl shadow-[#c9a96e]/20 scale-[1.02]' 
                      : 'hover:shadow-xl hover:shadow-black/50'
                  }`}>
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {isSelected && (
                    <div className="absolute top-3 right-3 w-8 h-8 bg-[#c9a96e] rounded-full flex items-center justify-center animate-[scaleIn_0.3s_ease]">
                      <Check className="w-5 h-5 text-black" strokeWidth={3} />
                    </div>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full border-2 border-white/50" style={{ backgroundColor: product.colorHex }} />
                      <h3 className="text-white font-bold text-sm sm:text-base" style={{ fontFamily: 'Georgia, serif' }}>{product.name}</h3>
                    </div>
                    <p className="text-gray-300 text-xs leading-relaxed mb-2 line-clamp-2">{product.description}</p>
                    <p className="text-[#c9a96e] font-bold text-lg">{product.price.toLocaleString()} DA</p>
                  </div>

                  {isSelected && (
                    <div className="absolute top-3 left-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-1">
                        <button onClick={() => updateQuantity(product.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-white hover:text-[#c9a96e] transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white text-sm font-bold w-6 text-center">{quantity}</span>
                        <button onClick={() => updateQuantity(product.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-white hover:text-[#c9a96e] transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {selectedColors.size > 0 && (
            <div className="mt-10 bg-gradient-to-r from-[#c9a96e]/10 to-[#d4af37]/10 border border-[#c9a96e]/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-[#c9a96e] text-sm tracking-wider mb-1">VOTRE SÉLECTION</p>
                <p className="text-white text-lg font-bold">
                  {totalItems} article{totalItems > 1 ? 's' : ''} — {subtotal.toLocaleString()} DA
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  {selectedProducts.map(p => `${p.color} (×${p.quantity})`).join(' • ')}
                </p>
              </div>
              <button onClick={scrollToOrder}
                className="bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black px-8 py-3 font-bold tracking-wider text-sm hover:shadow-lg hover:shadow-[#c9a96e]/25 transition-all whitespace-nowrap flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                COMMANDER
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Fabric Details Section */}
      <section id="details" className="py-20 sm:py-28 bg-[#faf8f5] text-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[#c9a96e] tracking-[0.3em] text-sm mb-3">QUALITÉ PREMIUM</p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={{ fontFamily: 'Georgia, serif' }}>
                Un Tissu d'Exception
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                Nos foulards sont confectionnés à partir d'un tissu premium soigneusement sélectionné pour sa douceur, son élasticité et sa durabilité. Chaque pièce est précousue avec des finitions impeccables pour vous offrir un confort incomparable au quotidien.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fabricDetails.map((detail, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-lg hover:border-[#c9a96e]/30 transition-all duration-300">
                    <div className="w-10 h-10 rounded-lg bg-[#c9a96e]/10 flex items-center justify-center text-[#c9a96e] shrink-0">
                      {detail.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-1">{detail.title}</h4>
                      <p className="text-gray-500 text-xs leading-relaxed">{detail.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/noir.jpg" alt="Détail tissu" className="w-full h-48 object-cover" />
                  </div>
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/rose.jpg" alt="Détail tissu" className="w-full h-64 object-cover" />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/beige.jpg" alt="Détail tissu" className="w-full h-64 object-cover" />
                  </div>
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/anis.jpg" alt="Détail tissu" className="w-full h-48 object-cover" />
                  </div>
                </div>
              </div>
              <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-[#c9a96e]/20 rounded-full blur-[80px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials / Trust */}
      <section className="py-16 bg-[#0a0a0a] border-t border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-8 sm:gap-16 items-center opacity-50">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="flex items-center gap-1 text-[#c9a96e]">
                <Star className="w-5 h-5 fill-[#c9a96e]" />
                <Star className="w-5 h-5 fill-[#c9a96e]" />
                <Star className="w-5 h-5 fill-[#c9a96e]" />
                <Star className="w-5 h-5 fill-[#c9a96e]" />
                <Star className="w-5 h-5 fill-[#c9a96e]" />
              </div>
            ))}
          </div>
          <p className="text-center text-gray-400 mt-6 text-sm italic">
            "Le meilleur foulard que j'ai jamais porté. Doux, facile à enfiler et la couleur est magnifique!" — Sarah, Alger
          </p>
        </div>
      </section>

      {/* Order Form Section */}
      <section ref={orderRef} className="py-20 sm:py-28 bg-gradient-to-b from-[#0a0a0a] to-[#111]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-[#c9a96e] tracking-[0.3em] text-sm mb-3">PASSEZ VOTRE COMMANDE</p>
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
              Commandez Maintenant
            </h2>
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent mx-auto mt-6" />
          </div>

          {showSuccess && (
            <div className="mb-8 bg-green-900/30 border border-green-500/50 rounded-2xl p-6 text-center animate-[scaleIn_0.3s_ease]">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-green-300 text-xl font-bold mb-2">Commande Envoyée avec Succès !</h3>
              <p className="text-green-400/80 text-sm">Nous vous contacterons bientôt pour confirmer votre commande.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Selected Colors Summary */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-[#c9a96e] font-bold mb-4 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Vos Articles
              </h3>
              {selectedColors.size === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 mb-3">Aucune couleur sélectionnée</p>
                  <button type="button" onClick={scrollToCollection}
                    className="text-[#c9a96e] text-sm hover:underline flex items-center gap-1 mx-auto">
                    Choisir des couleurs <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedProducts.map(p => (
                    <div key={p.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-sm">{p.name}</p>
                          <p className="text-gray-400 text-xs">× {p.quantity}</p>
                        </div>
                      </div>
                      <p className="text-[#c9a96e] font-bold">{(p.price * p.quantity).toLocaleString()} DA</p>
                    </div>
                  ))}
                  <div className="border-t border-white/10 pt-3 flex justify-between">
                    <span className="text-gray-400">Sous-total</span>
                    <span className="font-bold">{subtotal.toLocaleString()} DA</span>
                  </div>
                </div>
              )}
              {errors.colors && <p className="text-red-400 text-sm mt-2">{errors.colors}</p>}
            </div>

            {/* Personal Info */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-[#c9a96e] font-bold mb-4 flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Informations Personnelles
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Nom complet *</label>
                  <input type="text" value={formData.customerName}
                    onChange={e => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:border-[#c9a96e] focus:outline-none transition-colors"
                    placeholder="Votre nom" />
                  {errors.customerName && <p className="text-red-400 text-xs mt-1">{errors.customerName}</p>}
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Numéro de téléphone *</label>
                  <input type="tel" value={formData.phone}
                    onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:border-[#c9a96e] focus:outline-none transition-colors"
                    placeholder="0X XX XX XX XX" />
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-[#c9a96e] font-bold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Informations de Livraison
              </h3>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Wilaya *</label>
                  <div className="relative">
                    <select value={formData.wilaya}
                      onChange={e => setFormData(prev => ({ ...prev, wilaya: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:border-[#c9a96e] focus:outline-none transition-colors">
                      <option value="" className="bg-[#1a1a1a]">Sélectionner la wilaya</option>
                      {wilayas.map(w => (
                        <option key={w.code} value={w.name} className="bg-[#1a1a1a]">{w.code} - {w.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {errors.wilaya && <p className="text-red-400 text-xs mt-1">{errors.wilaya}</p>}
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Commune *</label>
                  <div className="relative">
                    <select value={formData.commune}
                      onChange={e => setFormData(prev => ({ ...prev, commune: e.target.value }))}
                      disabled={!formData.wilaya}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:border-[#c9a96e] focus:outline-none transition-colors disabled:opacity-50">
                      <option value="" className="bg-[#1a1a1a]">Sélectionner la commune</option>
                      {communes.map(c => (
                        <option key={c} value={c} className="bg-[#1a1a1a]">{c}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {errors.commune && <p className="text-red-400 text-xs mt-1">{errors.commune}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Type de livraison *</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button"
                      onClick={() => setFormData(prev => ({ ...prev, deliveryType: 'domicile' }))}
                      className={`p-3 rounded-xl border text-center text-sm transition-all ${
                        formData.deliveryType === 'domicile'
                          ? 'border-[#c9a96e] bg-[#c9a96e]/10 text-[#c9a96e]'
                          : 'border-white/10 text-gray-400 hover:border-white/30'
                      }`}>
                      <Truck className="w-5 h-5 mx-auto mb-1" />
                      À Domicile
                    </button>
                    <button type="button"
                      onClick={() => setFormData(prev => ({ ...prev, deliveryType: 'bureau' }))}
                      className={`p-3 rounded-xl border text-center text-sm transition-all ${
                        formData.deliveryType === 'bureau'
                          ? 'border-[#c9a96e] bg-[#c9a96e]/10 text-[#c9a96e]'
                          : 'border-white/10 text-gray-400 hover:border-white/30'
                      }`}>
                      <MapPin className="w-5 h-5 mx-auto mb-1" />
                      Bureau de Poste
                    </button>
                  </div>
                </div>
                {formData.deliveryType === 'domicile' && (
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Adresse complète *</label>
                    <input type="text" value={formData.address}
                      onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:border-[#c9a96e] focus:outline-none transition-colors"
                      placeholder="Rue, quartier, numéro..." />
                    {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
                  </div>
                )}
              </div>

              {formData.wilaya && (
                <div className="bg-[#c9a96e]/5 border border-[#c9a96e]/20 rounded-xl p-4">
                  <p className="text-[#c9a96e] text-sm">
                    🚚 Frais de livraison vers <span className="font-bold">{formData.wilaya}</span> ({formData.deliveryType === 'domicile' ? 'à domicile' : 'bureau de poste'}) : <span className="font-bold">{deliveryFee.toLocaleString()} DA</span>
                  </p>
                </div>
              )}
            </div>

            {/* Total & Submit */}
            <div className="bg-gradient-to-r from-[#c9a96e]/10 to-[#d4af37]/10 border border-[#c9a96e]/30 rounded-2xl p-6">
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-gray-300">
                  <span>Sous-total ({totalItems} article{totalItems > 1 ? 's' : ''})</span>
                  <span>{subtotal.toLocaleString()} DA</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Livraison</span>
                  <span>{formData.wilaya ? `${deliveryFee.toLocaleString()} DA` : '—'}</span>
                </div>
                <div className="border-t border-[#c9a96e]/30 pt-3 flex justify-between">
                  <span className="text-xl font-bold">Total</span>
                  <span className="text-2xl font-bold text-[#c9a96e]">{total.toLocaleString()} DA</span>
                </div>
              </div>

              <button type="submit"
                className="w-full bg-gradient-to-r from-[#c9a96e] to-[#d4af37] text-black py-4 rounded-xl font-bold tracking-widest text-sm hover:shadow-2xl hover:shadow-[#c9a96e]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={selectedColors.size === 0}>
                <ShoppingBag className="w-5 h-5" />
                CONFIRMER LA COMMANDE — {total.toLocaleString()} DA
              </button>

              <p className="text-center text-gray-500 text-xs mt-4">
                🔒 Paiement à la livraison • Votre commande sera confirmée par téléphone
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050505] border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c9a96e] to-[#d4af37] flex items-center justify-center">
                <span className="text-black font-bold text-lg">F</span>
              </div>
              <div>
                <h3 className="font-bold tracking-wider" style={{ fontFamily: 'Georgia, serif' }}>{settings.siteName}</h3>
                <p className="text-gray-500 text-xs">Premium Collection © {new Date().getFullYear()}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <a href="#" className="text-gray-400 hover:text-[#c9a96e] transition-colors">
                <Camera className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-[#c9a96e] transition-colors">
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div className="border-t border-white/5 mt-8 pt-8 text-center">
            <p className="text-gray-600 text-xs">
              Foulard pratique luxe premium — Prêt à enfiler, précousu — Livraison dans toutes les wilayas d'Algérie
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
