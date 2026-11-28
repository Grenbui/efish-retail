import React, { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import type { ProductWithStock } from '@/types'
import { formatVND } from '@/lib/utils'
import { QuantitySelector } from '@/components/common/QuantitySelector'

interface ProductDetailInfoProps {
  product: ProductWithStock
  onAddToCart: (product: ProductWithStock, quantity: number) => boolean | { success: boolean; message?: string }
}

export const ProductDetailInfo: React.FC<ProductDetailInfoProps> = ({
  product,
  onAddToCart,
}) => {
  const [selectedQty, setSelectedQty] = useState(1)
  const isOutOfStock = product.availableQty <= 0 || !product.active

  const handleAdd = () => {
    if (isOutOfStock) {
      toast.error('Sản phẩm hiện đã hết hàng')
      return
    }

    try {
      const res = onAddToCart(product, selectedQty)
      if (typeof res === 'object') {
        if (res.success) {
          toast.success(`Đã thêm ${selectedQty} sản phẩm vào giỏ hàng`)
        } else {
          toast.error(res.message || 'Không thể thêm sản phẩm vào giỏ hàng')
        }
      } else if (res === false) {
        toast.error('Số lượng trong giỏ đã đạt giới hạn tồn kho')
      } else {
        toast.success(`Đã thêm ${selectedQty} sản phẩm vào giỏ hàng`)
      }
    } catch {
      toast.error('Có lỗi xảy ra khi thêm vào giỏ hàng')
    }
  }

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* 1. Product Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
          {product.productName}
        </h1>
      </div>

      {/* 2. Price */}
      <div className="py-1">
        <span className="block text-xs text-slate-400 font-medium">Giá bán</span>
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {formatVND(product.sellingPrice)}
        </span>
      </div>

      {/* 3. Quantity & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Quantity Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Số lượng:
          </span>
          <QuantitySelector
            size="md"
            quantity={selectedQty}
            max={product.availableQty}
            onIncrease={() => setSelectedQty((prev) => Math.min(prev + 1, product.availableQty))}
            onDecrease={() => setSelectedQty((prev) => Math.max(prev - 1, 1))}
            disabled={isOutOfStock}
          />
        </div>

        {/* Add to Cart button / Out of stock button */}
        <div className="flex-1">
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="w-full h-11 px-6 rounded-md bg-zinc-100 text-zinc-400 border border-zinc-200 text-sm font-semibold cursor-not-allowed select-none flex items-center justify-center gap-2"
            >
              Hết hàng
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="w-full h-11 px-6 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Thêm vào giỏ hàng</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Product Description */}
      {product.productDescription && (
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Mô tả sản phẩm
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
            {product.productDescription}
          </p>
        </div>
      )}
    </div>
  )
}
