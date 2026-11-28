import React, { useState } from 'react'
import { ImageOff } from 'lucide-react'

interface ProductDetailImageProps {
  imageUrl?: string
  productName: string
  isOutOfStock: boolean
}

export const ProductDetailImage: React.FC<ProductDetailImageProps> = ({
  imageUrl,
  productName,
  isOutOfStock,
}) => {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="w-full aspect-square sm:aspect-[4/3] md:aspect-square bg-slate-50 rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center shadow-xs">
      {!imgError && imageUrl ? (
        <img
          src={imageUrl}
          alt={productName}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isOutOfStock ? 'opacity-60 grayscale-[20%]' : ''
          }`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-slate-300 gap-2 p-8">
          <ImageOff className="w-16 h-16 stroke-[1.2]" />
          <span className="text-xs text-slate-400 font-medium">Hình ảnh eFish</span>
        </div>
      )}
    </div>
  )
}
