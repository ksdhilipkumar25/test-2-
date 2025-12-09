import React, { useState, useRef } from 'react';
import { PlusCircle, Trash2, Package, DollarSign, Image as ImageIcon, FileText, Tag, Upload, X, Pencil, Save, RotateCcw } from 'lucide-react';
import { Medicine } from '../types';

interface AdminPanelProps {
  inventory: Medicine[];
  onAddMedicine: (medicine: Medicine) => void;
  onUpdateMedicine: (medicine: Medicine) => void;
  onRemoveMedicine: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ inventory, onAddMedicine, onUpdateMedicine, onRemoveMedicine }) => {
  const [formData, setFormData] = useState<Partial<Medicine>>({
    name: '',
    category: 'General',
    price: 0,
    description: '',
    imageUrl: '',
    inStock: true
  });
  
  // Track which ID is being edited. If null, we are in "Add Mode".
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.price) {
      if (editingId) {
        // UPDATE MODE
        const updatedMedicine: Medicine = {
          id: editingId,
          name: formData.name,
          category: formData.category || 'General',
          price: Number(formData.price),
          description: formData.description || '',
          imageUrl: formData.imageUrl || `https://picsum.photos/seed/${Math.random()}/300/200`,
          inStock: formData.inStock ?? true
        };
        onUpdateMedicine(updatedMedicine);
        // Clear edit state
        setEditingId(null);
      } else {
        // ADD MODE
        const newMedicine: Medicine = {
          id: crypto.randomUUID(),
          name: formData.name,
          category: formData.category || 'General',
          price: Number(formData.price),
          description: formData.description || '',
          imageUrl: formData.imageUrl || `https://picsum.photos/seed/${Math.random()}/300/200`,
          inStock: formData.inStock ?? true
        };
        onAddMedicine(newMedicine);
      }
      
      // Reset form
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'General',
      price: 0,
      description: '',
      imageUrl: '',
      inStock: true
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEdit = (item: Medicine) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      imageUrl: item.imageUrl,
      inStock: item.inStock
    });
    // Smooth scroll to the form at the top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simple size check (limit to ~2MB to prevent localStorage overflow)
      if (file.size > 2 * 1024 * 1024) {
        alert("Image size is too large. Please choose an image under 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Owner Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage your shop inventory, add new items, or update existing ones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add/Edit Medicine Form */}
        <div className="lg:col-span-1">
          <div className={`rounded-xl shadow-sm border p-6 sticky top-24 transition-colors ${editingId ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold flex items-center ${editingId ? 'text-amber-800' : 'text-slate-800'}`}>
                {editingId ? (
                  <>
                    <Pencil className="w-5 h-5 mr-2" />
                    Edit Medicine
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-5 h-5 mr-2 text-primary" />
                    Add New Medicine
                  </>
                )}
              </h2>
              {editingId && (
                <button 
                  onClick={cancelEdit}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center bg-white px-2 py-1 rounded border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="w-3 h-3 mr-1" /> Cancel
                </button>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name</label>
                <div className="relative">
                  <Package className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
                    placeholder="e.g. Paracetamol 500mg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price || ''}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm appearance-none bg-white"
                    >
                      <option value="General">General</option>
                      <option value="Pain Relief">Pain Relief</option>
                      <option value="Antibiotics">Antibiotics</option>
                      <option value="Supplements">Supplements</option>
                      <option value="First Aid">First Aid</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                    placeholder="Short description of the medicine..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Image</label>
                
                {!formData.imageUrl ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="space-y-1 text-center">
                      <div className="mx-auto h-12 w-12 text-slate-400">
                        <Upload className="h-full w-full" />
                      </div>
                      <div className="flex text-sm text-slate-600 justify-center">
                        <span className="relative font-medium text-primary rounded-md focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary">
                          Upload a file
                        </span>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-slate-500">
                        PNG, JPG, GIF up to 2MB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative mt-1 rounded-lg border border-slate-200 overflow-hidden group">
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        type="button"
                        onClick={clearImage}
                        className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                        title="Remove image"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={formData.inStock}
                  onChange={(e) => setFormData({...formData, inStock: e.target.checked})}
                  className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"
                />
                <label htmlFor="inStock" className="ml-2 block text-sm text-slate-900">
                  Item is In Stock
                </label>
              </div>

              <button
                type="submit"
                className={`w-full py-2 px-4 rounded-lg font-medium text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  editingId 
                    ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-600' 
                    : 'bg-slate-900 hover:bg-slate-800 focus:ring-slate-900'
                }`}
              >
                {editingId ? (
                  <span className="flex items-center justify-center">
                    <Save className="w-4 h-4 mr-2" /> Update Product
                  </span>
                ) : (
                  'Add to Inventory'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Inventory List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-900">Current Inventory ({inventory.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {inventory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        No medicines in inventory yet. Add some on the left!
                      </td>
                    </tr>
                  ) : (
                    inventory.map((item) => (
                      <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${editingId === item.id ? 'bg-amber-50 hover:bg-amber-50' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              <img className="h-10 w-10 rounded-full object-cover" src={item.imageUrl} alt="" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-slate-900">{item.name}</div>
                              <div className="text-xs text-slate-500 truncate max-w-[150px]">{item.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          ₹{item.price.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.inStock ? (
                            <span className="text-xs text-green-600 font-medium">In Stock</span>
                          ) : (
                            <span className="text-xs text-red-500 font-medium">Out of Stock</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className={`p-2 rounded-full transition-colors ${
                                editingId === item.id 
                                  ? 'bg-amber-100 text-amber-700' 
                                  : 'text-slate-500 hover:text-amber-600 hover:bg-amber-50'
                              }`}
                              title="Edit Item"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete this medicine?')) {
                                  onRemoveMedicine(item.id);
                                  if (editingId === item.id) cancelEdit();
                                }
                              }}
                              className="text-slate-500 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                              title="Delete Item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
