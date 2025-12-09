import React from 'react';
import { Plus, Check } from 'lucide-react';
import { Medicine } from '../types';

interface MedicineCardProps {
  medicine: Medicine;
  onAddToCart: (medicine: Medicine) => void;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onAddToCart }) => {
  const [isAdded, setIsAdded] = React.useState(false);

  const handleAdd = () => {
    onAddToCart(medicine);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <img 
          src={medicine.imageUrl} 
          alt={medicine.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${medicine.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {medicine.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-medium text-primary uppercase tracking-wider">{medicine.category}</span>
            <h3 className="text-lg font-bold text-slate-800 mt-1">{medicine.name}</h3>
          </div>
          <span className="text-lg font-bold text-slate-900">₹{medicine.price.toFixed(2)}</span>
        </div>
        
        <p className="text-sm text-slate-500 mb-6 line-clamp-2 flex-grow">
          {medicine.description}
        </p>

        <button
          onClick={handleAdd}
          disabled={!medicine.inStock}
          className={`w-full flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-bold transition-all duration-200
            ${isAdded 
              ? 'bg-green-600 text-white' 
              : !medicine.inStock 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-slate-900 text-white hover:bg-primary active:scale-95'
            }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Added to Cart
            </>
          ) : !medicine.inStock ? (
            'Unavailable'
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
};