import React, { useState } from 'react';

export default function ImageWidget({ widget }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  
  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };
  
  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const defaultImageUrl = import.meta.env.VITE_DEFAULT_IMAGE_URL || "https://via.placeholder.com/300x200/3B82F6/FFFFFF?text=Image+Widget";
  
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 h-full transition-colors duration-300 flex flex-col">
      <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200 flex-shrink-0">
        {widget.title || ""}
      </h3>
      <div className="flex-1 relative overflow-hidden rounded">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}
        <img
          src={widget.imageUrl || defaultImageUrl}
          alt={widget.altText || "Dashboard Image"}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imageLoading ? 'opacity-0' : 'opacity-100'
          }`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          style={{ display: imageError ? 'none' : 'block' }}
        />
        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-gray-50 dark:bg-gray-700">
            <div className="text-4xl mb-2">🖼️</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {widget.altText || "Image not available"}
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Check the image URL in properties
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
