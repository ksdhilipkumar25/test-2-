import React, { useState } from 'react';
import { X, Lock, Loader2, Shield } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (isOwner: boolean) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setIsLoading(true);
    // Simulate API delay for realism
    setTimeout(() => {
      setIsLoading(false);
      onLogin(false); // Customer
    }, 1500);
  };

  const handleOwnerLogin = () => {
    onLogin(true); // Owner
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
          onClick={onClose}
        />
        
        <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-md border border-slate-100 scale-100">
          <div className="bg-white px-4 pb-8 pt-6 sm:p-8">
            <div className="absolute right-4 top-4">
              <button 
                onClick={onClose} 
                className="text-slate-400 hover:text-slate-500 hover:bg-slate-100 rounded-full p-1 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-6">
                 <Lock className="h-7 w-7 text-primary" />
              </div>
              
              <h3 className="text-2xl font-bold leading-6 text-slate-900 mb-2">Welcome Back</h3>
              <p className="text-sm text-slate-500 mb-8 max-w-xs mx-auto">
                Sign in to manage your prescriptions, track orders, and save your favorite medicines.
              </p>

              <div className="w-full space-y-4">
                <button 
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-slate-700 font-semibold shadow-sm hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                  ) : (
                    <>
                      <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                      <span>Continue with Google</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative my-6 w-full">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400 font-medium">For Shop Owners</span>
                </div>
              </div>

              <button
                onClick={handleOwnerLogin}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center justify-center space-x-1 mx-auto hover:underline"
              >
                <Shield className="w-3 h-3 mr-1" />
                Login as Shop Owner (Admin)
              </button>

              <p className="mt-8 text-xs text-slate-400">
                By continuing, you agree to Sanju Medical's Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};