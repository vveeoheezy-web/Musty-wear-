import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, onSnapshot, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth, signInWithGoogle } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useStore } from '../store';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Heart, Star } from 'lucide-react';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!id) return;
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedReviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      fetchedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setReviews(fetchedReviews);
    }, (error) => {
      console.error("Error fetching reviews:", error);
    });
    return () => unsubscribe();
  }, [id]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProduct({ id: docSnap.id, ...data });
          if (data.colors?.length > 0) setSelectedColor(data.colors[0]);
          if (data.sizes?.length > 0) setSelectedSize(data.sizes[0]);
          if (data.variants?.length > 0) setSelectedVariant(data.variants[0]);
        } else {
          toast.error('Product not found');
          navigate('/');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `products/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedColor && product.colors?.length > 0) {
      toast.error('Please select a color');
      return;
    }
    if (!selectedSize && product.sizes?.length > 0) {
      toast.error('Please select a size');
      return;
    }
    if (!selectedVariant && product.variants?.length > 0) {
      toast.error('Please select a variant');
      return;
    }

    addToCart({
      id: `${product.id}-${selectedColor}-${selectedSize}-${selectedVariant?.id || 'base'}`,
      productId: product.id,
      name: product.name,
      price: selectedVariant?.price || product.price,
      color: selectedColor,
      size: selectedSize,
      variant: selectedVariant,
      quantity,
      imageUrl: selectedVariant?.imageUrl || product.imageUrls?.[0] || 'https://picsum.photos/seed/clothes/400/500'
    });

    toast.success('Added to cart!');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to leave a review');
      return;
    }
    if (!comment.trim()) {
      toast.error('Please enter a comment');
      return;
    }
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId: id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString()
      });
      setComment('');
      setRating(5);
      toast.success('Review submitted successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
    : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!product) return null;

  const displayPrice = selectedVariant?.price || product.price;
  const displayImage = selectedVariant?.imageUrl || product.imageUrls?.[0] || 'https://picsum.photos/seed/clothes/800/1000';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
        {/* Image gallery */}
        <div className="flex flex-col-reverse">
          <div className="mt-6 w-full max-w-2xl mx-auto sm:block lg:max-w-none">
            <div className="grid grid-cols-4 gap-6" aria-orientation="horizontal" role="tablist">
              {product.imageUrls?.map((url: string, index: number) => (
                <button
                  key={index}
                  className="relative h-24 bg-white dark:bg-zinc-800 rounded-md flex items-center justify-center text-sm font-medium uppercase text-zinc-900 cursor-pointer hover:bg-zinc-50 focus:outline-none focus:ring focus:ring-opacity-50 focus:ring-offset-4"
                >
                  <span className="absolute inset-0 rounded-md overflow-hidden">
                    <img src={url} alt="" className="w-full h-full object-center object-cover" referrerPolicy="no-referrer" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="w-full aspect-w-1 aspect-h-1 rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800">
            <img
              src={displayImage}
              alt={product.name}
              className="w-full h-full object-center object-cover sm:rounded-lg"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Product info */}
        <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{product.name}</h1>

          <div className="mt-4">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl text-indigo-600 dark:text-indigo-400 font-bold">${displayPrice.toFixed(2)}</p>
          </div>

          <div className="mt-6">
            <h3 className="sr-only">Description</h3>
            <div className="text-base text-zinc-700 dark:text-zinc-300 space-y-6">
              <p>{product.description}</p>
            </div>
          </div>

          <div className="mt-8">
            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm text-zinc-900 dark:text-white font-medium">Color</h3>
                <div className="mt-2 flex items-center space-x-3">
                  {product.colors.map((color: string) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`relative p-0.5 rounded-full flex items-center justify-center focus:outline-none ${
                        selectedColor === color ? 'ring-2 ring-offset-2 ring-indigo-600 dark:ring-offset-zinc-900' : ''
                      }`}
                    >
                      <span className="sr-only">{color}</span>
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 border border-black border-opacity-10 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm text-zinc-900 dark:text-white font-medium">Size</h3>
                </div>

                <div className="mt-2 grid grid-cols-4 gap-4 sm:grid-cols-8 lg:grid-cols-4">
                  {product.sizes.map((size: string) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`group relative border rounded-md py-3 px-4 flex items-center justify-center text-sm font-medium uppercase hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:outline-none sm:flex-1 ${
                        selectedSize === size
                          ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-600'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm text-zinc-900 dark:text-white font-medium">Variant</h3>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {product.variants.map((variant: any) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`group relative border rounded-md py-3 px-4 flex flex-col items-center justify-center text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:outline-none sm:flex-1 ${
                        selectedVariant?.id === variant.id
                          ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-600'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <span className="uppercase">{variant.name}</span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{variant.type}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-8">
              <h3 className="text-sm text-zinc-900 dark:text-white font-medium">Quantity</h3>
              <div className="mt-2 flex items-center border border-zinc-300 dark:border-zinc-700 rounded-md w-32">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  -
                </button>
                <span className="flex-1 text-center text-zinc-900 dark:text-white font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-10 flex sm:flex-col1 gap-4">
              <button
                onClick={handleAddToCart}
                className="max-w-xs flex-1 bg-indigo-600 border border-transparent rounded-xl py-4 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-50 focus:ring-indigo-500 sm:w-full transition-colors"
              >
                Add to cart
              </button>
              <button
                onClick={() => {
                  toggleWishlist({
                    id: product.id,
                    name: product.name,
                    price: displayPrice,
                    imageUrl: displayImage
                  });
                }}
                className="flex items-center justify-center p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <Heart className={`w-6 h-6 ${wishlist?.some(i => i.id === product.id) ? 'fill-red-500 text-red-500' : 'text-zinc-400'}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 border-t border-zinc-200 dark:border-zinc-800 pt-10">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Reviews List */}
          <div>
            <div className="flex items-center mb-6">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={`w-5 h-5 ${star <= Math.round(averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-300 dark:text-zinc-700'}`} />
                ))}
              </div>
              <p className="ml-3 text-sm text-zinc-500 dark:text-zinc-400">
                Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="space-y-8">
              {reviews.length === 0 ? (
                <p className="text-zinc-500 dark:text-zinc-400">No reviews yet. Be the first to review this product!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="border-b border-zinc-200 dark:border-zinc-800 pb-8 last:border-0">
                    <div className="flex items-center mb-2">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-300 dark:text-zinc-700'}`} />
                        ))}
                      </div>
                      <p className="ml-3 text-sm font-medium text-zinc-900 dark:text-white">{review.userName}</p>
                      <p className="ml-4 text-sm text-zinc-500 dark:text-zinc-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Write a Review */}
          <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 h-fit">
            <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-4">Write a Review</h3>
            {!user ? (
              <div className="text-center py-6">
                <p className="text-zinc-500 dark:text-zinc-400 mb-4">Please sign in to share your thoughts.</p>
                <button
                  onClick={signInWithGoogle}
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
                >
                  Sign in with Google
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star className={`w-8 h-8 transition-colors ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-300 dark:text-zinc-700 hover:text-yellow-200'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="comment" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Comment</label>
                  <textarea
                    id="comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="block w-full rounded-xl border-zinc-300 dark:border-zinc-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-zinc-800 dark:text-white p-3 border"
                    placeholder="What did you like or dislike?"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
