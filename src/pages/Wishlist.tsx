import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { Heart, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useStore();

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="text-center py-24">
        <Heart className="w-16 h-16 mx-auto text-zinc-300 dark:text-zinc-700 mb-6" />
        <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4">Your wishlist is empty</h2>
        <p className="text-zinc-500 dark:text-zinc-400 mb-8">Save items you love to your wishlist to review them later.</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10 transition-colors"
        >
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-8">Your Wishlist</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {wishlist.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-white dark:bg-zinc-900 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-zinc-200 dark:border-zinc-800"
          >
            <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 xl:aspect-w-7 xl:aspect-h-8">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(product);
                }}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm shadow-sm hover:scale-110 transition-transform z-10"
              >
                <Trash2 className="w-5 h-5 text-red-500" />
              </button>
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-64 w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                <Link to={`/product/${product.id}`}>
                  <span aria-hidden="true" className="absolute inset-0" />
                  {product.name}
                </Link>
              </h3>
              <div className="flex items-center justify-between mt-4">
                <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
