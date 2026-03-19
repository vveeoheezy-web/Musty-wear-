import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    airtelNumber: '',
    bankAccount: '',
    bankName: '',
    whatsappNumber: '',
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'store');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFormData({
            airtelNumber: data.airtelNumber || '',
            bankAccount: data.bankAccount || '',
            bankName: data.bankName || '',
            whatsappNumber: data.whatsappNumber || '',
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        ...formData,
        updatedAt: new Date().toISOString(),
      });
      toast.success('Settings saved successfully');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8">Store Settings</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-zinc-50 dark:bg-zinc-800 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-6">
          <h2 className="text-lg font-medium text-zinc-900 dark:text-white">Payment Methods</h2>
          
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Airtel Money Number</label>
            <input 
              type="text" 
              value={formData.airtelNumber} 
              onChange={e => setFormData({...formData, airtelNumber: e.target.value})} 
              className="mt-1 block w-full border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-900 dark:text-white" 
              placeholder="e.g. +254 7XX XXX XXX"
            />
          </div>

          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Bank Name</label>
              <input 
                type="text" 
                value={formData.bankName} 
                onChange={e => setFormData({...formData, bankName: e.target.value})} 
                className="mt-1 block w-full border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-900 dark:text-white" 
                placeholder="e.g. National Bank"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Bank Account Number</label>
              <input 
                type="text" 
                value={formData.bankAccount} 
                onChange={e => setFormData({...formData, bankAccount: e.target.value})} 
                className="mt-1 block w-full border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-900 dark:text-white" 
                placeholder="Account Number"
              />
            </div>
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-800 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-6">
          <h2 className="text-lg font-medium text-zinc-900 dark:text-white">Contact & Notifications</h2>
          
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">WhatsApp Number (for order notifications)</label>
            <input 
              type="text" 
              value={formData.whatsappNumber} 
              onChange={e => setFormData({...formData, whatsappNumber: e.target.value})} 
              className="mt-1 block w-full border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-900 dark:text-white" 
              placeholder="e.g. 2547XXXXXXXX (include country code, no plus)"
            />
            <p className="mt-2 text-sm text-zinc-500">When customers place an order, they will be redirected to WhatsApp to message this number.</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
