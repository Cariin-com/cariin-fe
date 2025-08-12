"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

interface Product {
  id: number;
  name: string;
  price: string;
  sku: string;
  images: string[];
  specs: Record<string, string>;
  availability: string;
  estimate: string;
  store_info: string;
  warranty: string;
  src: string;
}

const ProductDetailPage = () => {
  const params = useParams();
  const { id } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          setLoading(true);
          const res = await fetch(`http://localhost:3001/api/product/${id}`);
          if (!res.ok) {
            throw new Error('Failed to fetch product');
          }
          const data = await res.json();
          setProduct(data.data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
          setLoading(false);
        }
      };

      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-center mt-10 text-red-500">Error: {error}</div>;
  }

  if (!product) {
    return <div className="text-center mt-10">Product not found</div>;
  }

  return (
    <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-4">
            <img 
              className="h-auto w-full max-h-[500px] object-contain rounded-lg" 
              src={product.images[0] || 'https://via.placeholder.com/400'}
              alt={product.name} 
            />
          </div>
          <div className="p-8">
            <p className="text-sm text-gray-500 uppercase tracking-wider">{product.availability}</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
            <p className="text-gray-600 mt-2">SKU: {product.sku}</p>
            <p className="text-4xl font-extrabold text-blue-600 my-4">{product.price}</p>
            
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800">Specifications</h2>
              <ul className="mt-2 space-y-2 text-gray-700">
                {Object.entries(product.specs).map(([key, value]) => (
                  <li key={key} className="flex justify-between">
                    <span className="font-medium">{key}:</span> 
                    <span>{value}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800">Store Information</h2>
              <p className="mt-2 text-gray-700">{product.store_info}</p>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800">Warranty</h2>
              <p className="mt-2 text-gray-700">{product.warranty}</p>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800">Estimated Delivery</h2>
              <p className="mt-2 text-gray-700">{product.estimate}</p>
            </div>

             <div className="mt-8">
              <a 
                href={product.src} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-block bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-600 transition duration-300"
              >
                View on Bhinneka
              </a>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;