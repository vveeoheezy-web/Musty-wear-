import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { Trash2, Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity } = useStore();

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="text-center py-24">
        <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4">Your cart is empty</h2>
        <p className="text-zinc-500 dark:text-zinc-400 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10 transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-8">Shopping Cart</h1>

      <div className="bg-white dark:bg-zinc-900 shadow-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <ul role="list" className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {cart.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 flex py-6"
            >
              <div className="flex-shrink-0 w-24 h-24 border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-center object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="ml-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between text-base font-medium text-zinc-900 dark:text-white">
                    <h3>
                      <Link to={`/product/${item.productId}`}>{item.name}</Link>
                    </h3>
                    <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    {item.color} | {item.size} {item.variant ? `| ${item.variant.name}` : ''}
                  </p>
                </div>
                <div className="flex-1 flex items-end justify-between text-sm">
                  <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-md">
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 font-medium text-zinc-900 dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="font-medium text-red-600 hover:text-red-500 flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="mt-8 bg-white dark:bg-zinc-900 shadow-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex justify-between text-base font-medium text-zinc-900 dark:text-white mb-4">
          <p>Subtotal</p>
          <p>${subtotal.toFixed(2)}</p>
        </div>
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400 mb-6">
          Shipping and taxes calculated at checkout.
        </p>
        <div className="mt-6">
          <Link
            to="/checkout"
            className="flex justify-center items-center px-6 py-4 border border-transparent rounded-xl shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            Checkout
          </Link>
        </div>
        <div className="mt-6 flex justify-center text-sm text-center text-zinc-500 dark:text-zinc-400">
          <p>
            or{' '}
            <Link to="/" className="text-indigo-600 font-medium hover:text-indigo-500">
              Continue Shopping<span aria-hidden="true"> &rarr;</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
