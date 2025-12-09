import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MedicineCard } from './components/MedicineCard';
import { AdminPanel } from './components/AdminPanel';
import { AIChat } from './components/AIChat';
import { LoginModal } from './components/LoginModal';
import { OrderHistory } from './components/OrderHistory';
import { Medicine, CartItem, ViewMode, User, Order } from './types';
import { submitOrderToSheet } from './services/googleSheetService';
import { Search, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';

// Default inventory to start with if storage is empty
const INITIAL_INVENTORY: Medicine[] = [
  {
    id: '1',
    name: 'Advanced Pain Relief',
    category: 'Pain Relief',
    price: 120,
    description: 'Fast-acting relief for headaches and muscle pain. Contains Acetaminophen.',
    imageUrl: 'https://picsum.photos/seed/med1/300/200',
    inStock: true
  },
  {
    id: '2',
    name: 'Daily Vitamin C+Zinc',
    category: 'Supplements',
    price: 350,
    description: 'Boost your immune system with our premium Vitamin C complex.',
    imageUrl: 'https://picsum.photos/seed/med2/300/200',
    inStock: true
  },
  {
    id: '3',
    name: 'Allergy Defense',
    category: 'General',
    price: 180,
    description: '24-hour relief from sneezing, runny nose, and itchy eyes.',
    imageUrl: 'https://picsum.photos/seed/med3/300/200',
    inStock: false
  },
  {
    id: '4',
    name: 'First Aid Kit Pro',
    category: 'First Aid',
    price: 1250,
    description: 'Complete kit for home and travel emergencies.',
    imageUrl: 'https://picsum.photos/seed/med4/300/200',
    inStock: true
  }
];

// Mock User Data for Simulation
const MOCK_GOOGLE_USER: User = {
  id: 'google_123456789',
  name: 'Sanju Customer',
  email: 'customer@gmail.com',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sanju&backgroundColor=c0aede'
};

// Mock Owner Data
const MOCK_OWNER_USER: User = {
  id: 'owner_admin_888',
  name: 'Sanju Owner',
  email: 'admin@sanjumedical.com',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Owner&backgroundColor=ffdfbf'
};

const App: React.FC = () => {
  const [inventory, setInventory] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<ViewMode>(ViewMode.SHOP);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // User Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Load data from local storage on mount
  useEffect(() => {
    const savedInventory = localStorage.getItem('sanju_inventory');
    if (savedInventory) {
      setInventory(JSON.parse(savedInventory));
    } else {
      setInventory(INITIAL_INVENTORY);
    }

    const savedUser = localStorage.getItem('sanju_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Auto-redirect to admin panel if the stored user is the owner
      if (parsedUser.email === MOCK_OWNER_USER.email) {
        setView(ViewMode.ADMIN);
      }
    }

    const savedOrders = localStorage.getItem('sanju_orders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
  }, []);

  // Save inventory to local storage whenever it changes
  useEffect(() => {
    if (inventory.length > 0) {
      localStorage.setItem('sanju_inventory', JSON.stringify(inventory));
    }
  }, [inventory]);

  // Save orders to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('sanju_orders', JSON.stringify(orders));
  }, [orders]);

  // Auth Handlers
  const handleLogin = (isOwner: boolean) => {
    const userToLogin = isOwner ? MOCK_OWNER_USER : MOCK_GOOGLE_USER;
    setUser(userToLogin);
    localStorage.setItem('sanju_user', JSON.stringify(userToLogin));
    setIsLoginModalOpen(false);
    
    if (isOwner) {
      setView(ViewMode.ADMIN);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sanju_user');
    setView(ViewMode.SHOP); // Ensure we don't get stuck in admin or other views
  };

  const addToCart = (medicine: Medicine) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === medicine.id);
      if (existing) {
        return prev.map(item => 
          item.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...medicine, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const addMedicine = (medicine: Medicine) => {
    setInventory(prev => [...prev, medicine]);
  };

  const updateMedicine = (updatedMedicine: Medicine) => {
    setInventory(prev => prev.map(item => item.id === updatedMedicine.id ? updatedMedicine : item));
  };

  const removeMedicine = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    if (!user) {
      setIsCartOpen(false);
      setIsLoginModalOpen(true);
      return;
    }

    const newOrder: Order = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: 'Processing'
    };

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setView(ViewMode.ORDERS);
    
    // Send order data to the owner's Google Sheet
    submitOrderToSheet(newOrder, user);
  };

  const handleOrderStatusUpdate = (orderId: string, newStatus: Order['status']) => {
    setOrders(prevOrders => prevOrders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar 
        currentView={view} 
        onViewChange={setView} 
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
        toggleCart={() => setIsCartOpen(!isCartOpen)}
        user={user}
        onLoginClick={() => setIsLoginModalOpen(true)}
        onLogoutClick={handleLogout}
      />

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLogin={handleLogin}
      />

      <main className="flex-grow">
        {view === ViewMode.ADMIN ? (
          <AdminPanel 
            inventory={inventory} 
            onAddMedicine={addMedicine} 
            onUpdateMedicine={updateMedicine}
            onRemoveMedicine={removeMedicine} 
          />
        ) : view === ViewMode.ORDERS ? (
          <OrderHistory 
            orders={orders} 
            user={user} 
            onBackToShop={() => setView(ViewMode.SHOP)}
            onUpdateStatus={handleOrderStatusUpdate}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 mb-10 text-white shadow-xl relative overflow-hidden group">
              <div className="relative z-10 max-w-2xl">
                {user && (
                  <div className="mb-2 flex items-center text-primary-200 animate-in fade-in slide-in-from-bottom-2 duration-700">
                    <ShieldCheck className="w-4 h-4 mr-2 text-green-400" />
                    <span className="text-sm font-medium text-green-400">Verified {user.email === MOCK_OWNER_USER.email ? 'Owner' : 'Customer'} Account Active</span>
                  </div>
                )}
                <h1 className="text-4xl font-extrabold mb-4 tracking-tight">
                  {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Your Health, Our Priority'}
                </h1>
                <p className="text-slate-300 text-lg mb-8 max-w-lg">
                  Sanju Medical Shop brings you quality healthcare products with the convenience of online shopping. 
                  Consult our AI Pharmacist for quick guidance.
                </p>
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search medicines, categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white/20 transition-all shadow-lg"
                  />
                </div>
              </div>
              <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 bg-[url('https://picsum.photos/seed/medical/800/600')] bg-cover bg-center hidden md:block group-hover:scale-105 transition-transform duration-1000" />
            </div>

            {/* Product Grid */}
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-800">Featured Products</h2>
              <span className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
                {filteredInventory.length} items found
              </span>
            </div>

            {filteredInventory.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredInventory.map(medicine => (
                  <MedicineCard 
                    key={medicine.id} 
                    medicine={medicine} 
                    onAddToCart={addToCart} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">No medicines found matching "{searchQuery}"</p>
                <button onClick={() => setSearchQuery('')} className="mt-4 text-primary hover:underline font-medium">Clear Search</button>
              </div>
            )}
          </div>
        )}
      </main>

      <AIChat />

      {/* Cart Drawer (Overlay) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[60] overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-md w-full flex animate-in slide-in-from-right duration-300">
            <div className="h-full w-full flex flex-col bg-white shadow-2xl">
              <div className="flex-1 overflow-y-auto py-6 px-4 sm:px-6">
                <div className="flex items-start justify-between mb-8 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center">
                    <ShoppingBag className="h-6 w-6 mr-3 text-primary" />
                    Shopping Cart
                  </h2>
                  <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors">
                    <span className="sr-only">Close panel</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-slate-500">
                    <div className="bg-slate-50 p-6 rounded-full mb-4">
                      <ShoppingBag className="h-12 w-12 text-slate-300" />
                    </div>
                    <p className="text-lg font-medium text-slate-900">Your cart is empty</p>
                    <p className="text-sm mt-1 mb-6">Looks like you haven't added anything yet.</p>
                    <button onClick={() => setIsCartOpen(false)} className="px-6 py-2 bg-primary text-white rounded-full font-medium hover:bg-sky-600 transition-colors shadow-lg shadow-primary/30">
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div className="flow-root">
                    <ul className="-my-6 divide-y divide-slate-100">
                      {cart.map((item) => (
                        <li key={item.id} className="py-6 flex">
                          <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200">
                            <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover object-center" />
                          </div>
                          <div className="ml-4 flex flex-1 flex-col">
                            <div>
                              <div className="flex justify-between text-base font-bold text-slate-900">
                                <h3 className="line-clamp-1">{item.name}</h3>
                                <p className="ml-4 text-primary">₹{(item.price * item.quantity).toFixed(2)}</p>
                              </div>
                              <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                            </div>
                            <div className="flex flex-1 items-end justify-between text-sm">
                              <div className="flex items-center bg-slate-100 rounded-lg p-1">
                                <span className="px-2 text-slate-600 font-medium">Qty {item.quantity}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="font-medium text-red-500 hover:text-red-700 transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-slate-200 py-6 px-4 sm:px-6 bg-slate-50">
                  <div className="flex justify-between text-base font-bold text-slate-900 mb-4">
                    <p>Subtotal</p>
                    <p className="text-2xl">₹{cartTotal.toFixed(2)}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 mb-6 flex items-center">
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Secure Checkout powered by Stripe
                  </p>
                  <button
                    onClick={handleCheckout}
                    className="w-full flex items-center justify-center rounded-xl border border-transparent bg-slate-900 px-6 py-4 text-base font-bold text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Checkout Now <ArrowRight className="ml-2 h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;