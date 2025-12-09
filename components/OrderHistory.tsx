import React from 'react';
import { Package, Clock, CheckCircle, Truck, Calendar, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Order, User, ViewMode } from '../types';

interface OrderHistoryProps {
  orders: Order[];
  user: User | null;
  onBackToShop: () => void;
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({ orders, user, onBackToShop, onUpdateStatus }) => {
  if (!user) return null;

  // Filter orders for the current user and sort by date (newest first)
  const userOrders = orders
    .filter(order => order.userId === user.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'text-green-600 bg-green-100 hover:bg-green-200';
      case 'Shipped': return 'text-blue-600 bg-blue-100 hover:bg-blue-200';
      default: return 'text-amber-600 bg-amber-100 hover:bg-amber-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'Shipped': return <Truck className="w-3.5 h-3.5" />;
      default: return <Clock className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <button 
            onClick={onBackToShop}
            className="flex items-center text-sm text-slate-500 hover:text-primary mb-2 transition-colors"
            title="Return to Shop Inventory"
            aria-label="Return to Shop"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Shop
          </button>
          <h1 className="text-3xl font-bold text-slate-900">Order History</h1>
          <p className="text-slate-500 mt-1">Track your past purchases and current orders.</p>
        </div>
        <div className="bg-white p-3 rounded-full shadow-sm border border-slate-100" title="Order History">
          <Package className="w-6 h-6 text-primary" />
        </div>
      </div>

      {userOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <div className="mx-auto bg-slate-50 h-20 w-20 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No orders yet</h3>
          <p className="text-slate-500 mb-8">You haven't placed any orders with Sanju Medical yet.</p>
          <button 
            onClick={onBackToShop}
            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
            title="Start Shopping"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {userOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
              {/* Order Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap gap-4 justify-between items-center">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Order Placed</p>
                    <div className="flex items-center text-sm font-medium text-slate-900">
                      <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                      {new Date(order.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                  <div className="hidden sm:block w-px h-8 bg-slate-200"></div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Order ID</p>
                    <p className="text-sm font-medium text-slate-900">#{order.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold text-right">Total Amount</p>
                    <p className="text-lg font-bold text-slate-900">₹{order.total.toFixed(2)}</p>
                  </div>
                  
                  {/* Status Dropdown */}
                  <div className="relative group" title="Change Order Status">
                    <div className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${getStatusColor(order.status).split(' ')[0]}`}>
                      {getStatusIcon(order.status)}
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => onUpdateStatus(order.id, e.target.value as Order['status'])}
                      className={`appearance-none pl-8 pr-8 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border-0 focus:ring-2 focus:ring-offset-1 focus:ring-primary/50 cursor-pointer transition-colors ${getStatusColor(order.status)}`}
                      aria-label={`Change status for order ${order.id}`}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                    <div className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 ${getStatusColor(order.status).split(' ')[0]}`}>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="px-6 py-4">
                <ul className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <li key={`${order.id}-${idx}`} className="py-4 flex items-center">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200">
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover object-center" />
                      </div>
                      <div className="ml-4 flex-1">
                        <div className="flex justify-between">
                          <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                          <p className="text-sm font-medium text-slate-600">₹{item.price.toFixed(2)}</p>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{item.category}</p>
                        <div className="mt-2 text-xs text-slate-500">
                          Qty: <span className="font-medium text-slate-900">{item.quantity}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-200">
                <button 
                  className="text-sm font-medium text-primary hover:text-sky-700 transition-colors"
                  title="Download Invoice PDF"
                >
                  View Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};