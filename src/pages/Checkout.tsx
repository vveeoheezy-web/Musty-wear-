import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useStore } from '../store';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Smartphone, Landmark, Banknote } from 'lucide-react';

export default function Checkout() {
  const { cart, clearCart } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    paymentMethod: 'airtel',
  });

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/');
    }

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'store');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data());
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, [cart, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error('Please fill in all details');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        items: cart,
        total: subtotal,
        status: 'pending',
        customerName: formData.name,
        customerPhone: formData.phone,
        paymentMethod: formData.paymentMethod,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      clearCart();
      toast.success('Order placed successfully!');
      
      // If whatsapp is configured, redirect to whatsapp
      if (settings?.whatsappNumber) {
        const message = `Hi, I just placed an order! Name: ${formData.name}, Total: $${subtotal.toFixed(2)}, Payment: ${formData.paymentMethod}`;
        window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
      }
      
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-8">Checkout</h1>

      <div className="bg-white dark:bg-zinc-900 shadow-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
                <div className="mt-1">
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="block w-full border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-800 dark:text-white p-3 border"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
                <div className="mt-1">
                  <input
                    type="tel"
                    id="phone"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="block w-full border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-zinc-800 dark:text-white p-3 border"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-4">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label
                className={`relative flex cursor-pointer rounded-xl border p-4 focus:outline-none transition-colors ${
                  formData.paymentMethod === 'airtel'
                    ? 'bg-indigo-50 border-indigo-600 dark:bg-indigo-900/20 dark:border-indigo-500'
                    : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="airtel"
                  className="sr-only"
                  checked={formData.paymentMethod === 'airtel'}
                  onChange={() => setFormData({ ...formData, paymentMethod: 'airtel' })}
                />
                <span className="flex flex-1">
                  <span className="flex flex-col items-center justify-center w-full text-center">
                    <Smartphone className={`w-8 h-8 mb-2 ${formData.paymentMethod === 'airtel' ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'}`} />
                    <span className={`block text-sm font-medium ${formData.paymentMethod === 'airtel' ? 'text-indigo-900 dark:text-indigo-200' : 'text-zinc-900 dark:text-white'}`}>
                      Airtel Money
                    </span>
                  </span>
                </span>
              </label>

              <label
                className={`relative flex cursor-pointer rounded-xl border p-4 focus:outline-none transition-colors ${
                  formData.paymentMethod === 'bank'
                    ? 'bg-indigo-50 border-indigo-600 dark:bg-indigo-900/20 dark:border-indigo-500'
                    : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank"
                  className="sr-only"
                  checked={formData.paymentMethod === 'bank'}
                  onChange={() => setFormData({ ...formData, paymentMethod: 'bank' })}
                />
                <span className="flex flex-1">
                  <span className="flex flex-col items-center justify-center w-full text-center">
                    <Landmark className={`w-8 h-8 mb-2 ${formData.paymentMethod === 'bank' ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'}`} />
                    <span className={`block text-sm font-medium ${formData.paymentMethod === 'bank' ? 'text-indigo-900 dark:text-indigo-200' : 'text-zinc-900 dark:text-white'}`}>
                      Bank Transfer
                    </span>
                  </span>
                </span>
              </label>

              <label
                className={`relative flex cursor-pointer rounded-xl border p-4 focus:outline-none transition-colors ${
                  formData.paymentMethod === 'cash'
                    ? 'bg-indigo-50 border-indigo-600 dark:bg-indigo-900/20 dark:border-indigo-500'
                    : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  className="sr-only"
                  checked={formData.paymentMethod === 'cash'}
                  onChange={() => setFormData({ ...formData, paymentMethod: 'cash' })}
                />
                <span className="flex flex-1">
                  <span className="flex flex-col items-center justify-center w-full text-center">
                    <Banknote className={`w-8 h-8 mb-2 ${formData.paymentMethod === 'cash' ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'}`} />
                    <span className={`block text-sm font-medium ${formData.paymentMethod === 'cash' ? 'text-indigo-900 dark:text-indigo-200' : 'text-zinc-900 dark:text-white'}`}>
                      Cash on Delivery
                    </span>
                  </span>
                </span>
              </label>
            </div>
          </div>

          {/* Payment Instructions */}
          {settings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-zinc-50 dark:bg-zinc-800 p-6 rounded-xl border border-zinc-200 dark:border-zinc-700"
            >
              <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-2">Payment Instructions</h3>
              {formData.paymentMethod === 'airtel' && (
                <p className="text-zinc-600 dark:text-zinc-400">
                  Please send <strong>${subtotal.toFixed(2)}</strong> to Airtel Number: <br/>
                  <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{settings.airtelNumber || 'Not configured'}</span>
                </p>
              )}
              {formData.paymentMethod === 'bank' && (
                <p className="text-zinc-600 dark:text-zinc-400">
                  Please transfer <strong>${subtotal.toFixed(2)}</strong> to:<br/>
                  Bank: <span className="font-semibold">{settings.bankName || 'Not configured'}</span><br/>
                  Account: <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{settings.bankAccount || 'Not configured'}</span>
                </p>
              )}
              {formData.paymentMethod === 'cash' && (
                <p className="text-zinc-600 dark:text-zinc-400">
                  You will pay <strong>${subtotal.toFixed(2)}</strong> in cash when your order is delivered. Please have the exact amount ready if possible.
                </p>
              )}
              <p className="mt-4 text-sm text-zinc-500">
                After placing the order, we will contact you via WhatsApp or phone to confirm your order.
              </p>
            </motion.div>
          )}

          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-8">
            <div className="flex justify-between text-xl font-bold text-zinc-900 dark:text-white mb-6">
              <p>Total</p>
              <p>${subtotal.toFixed(2)}</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 border border-transparent rounded-xl shadow-sm py-4 px-4 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
