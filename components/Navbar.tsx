import React, { useState } from 'react';
import { ShoppingCart, HeartPulse, LogOut, User as UserIcon, LogIn, Package, LayoutDashboard } from 'lucide-react';
import { ViewMode, User } from '../types';

interface NavbarProps {
  currentView: ViewMode;
  cartCount: number;
  onViewChange: (view: ViewMode) => void;
  toggleCart: () => void;
  user: User | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentView, 
  cartCount, 
  onViewChange, 
  toggleCart,
  user,
  onLoginClick,
  onLogoutClick
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Section */}
          <div 
            className="flex items-center cursor-pointer group" 
            onClick={() => onViewChange(ViewMode.SHOP)}
            title="Go to Home"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onViewChange(ViewMode.SHOP)}
          >
            <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
              <HeartPulse className="h-6 w-6 text-primary" />
            </div>
            <span className="ml-2 text-xl font-bold text-slate-800 tracking-tight">
              Sanju<span className="text-primary">Medical</span>
            </span>
          </div>

          {/* Actions Section */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {currentView === ViewMode.ADMIN ? (
              <button
                onClick={() => onViewChange(ViewMode.SHOP)}
                className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Exit Admin Dashboard"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Exit Admin
              </button>
            ) : (
              <>
                {/* User Authentication Status */}
                {user ? (
                  <div className="relative">
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center space-x-2 pl-3 pr-2 py-1.5 rounded-full border border-slate-200 hover:border-primary/50 hover:bg-slate-50 transition-all"
                      title="User Profile Menu"
                      aria-label="User Profile Menu"
                      aria-expanded={isProfileOpen}
                    >
                      <img 
                        src={user.avatarUrl} 
                        alt={user.name} 
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span className="text-sm font-medium text-slate-700 hidden sm:block max-w-[100px] truncate">
                        {user.name}
                      </span>
                    </button>
                    
                    {/* Dropdown Menu */}
                    {isProfileOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setIsProfileOpen(false)} 
                        />
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 z-20 py-1 origin-top-right animate-in fade-in zoom-in-95 duration-100">
                          <div className="px-4 py-3 border-b border-slate-100">
                            <p className="text-xs text-slate-500">Signed in as</p>
                            <p className="text-sm font-medium text-slate-900 truncate">{user.email}</p>
                          </div>
                          
                          {/* Owner-specific Menu Item */}
                          {user.email === 'admin@sanjumedical.com' && (
                            <button
                              onClick={() => {
                                onViewChange(ViewMode.ADMIN);
                                setIsProfileOpen(false);
                              }}
                              className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center"
                              title="Go to Admin Dashboard"
                            >
                              <LayoutDashboard className="h-4 w-4 mr-2 text-slate-500" />
                              Admin Dashboard
                            </button>
                          )}

                          <button
                            onClick={() => {
                              onViewChange(ViewMode.ORDERS);
                              setIsProfileOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center"
                            title="View Past Orders"
                          >
                            <Package className="h-4 w-4 mr-2 text-slate-500" />
                            My Orders
                          </button>
                          
                          <div className="border-t border-slate-100 my-1"></div>
                          
                          <button
                            onClick={() => {
                              onLogoutClick();
                              setIsProfileOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                            title="Sign Out"
                          >
                            <LogOut className="h-4 w-4 mr-2" />
                            Sign out
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={onLoginClick}
                    className="flex items-center px-4 py-2 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-full transition-all shadow-md hover:shadow-lg active:scale-95"
                    title="Sign In with Google"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Log In</span>
                    <span className="sm:hidden">Log In</span>
                  </button>
                )}

                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                <button
                  onClick={toggleCart}
                  className="relative p-2.5 text-slate-600 hover:text-primary transition-colors rounded-full hover:bg-slate-100"
                  aria-label="Shopping Cart"
                  title="View Shopping Cart"
                >
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full min-w-[1.25rem] shadow-sm ring-2 ring-white">
                      {cartCount}
                    </span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}