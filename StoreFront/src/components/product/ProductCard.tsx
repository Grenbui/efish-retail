import React, { useState } from 'react'
import { Plus, ImageOff, Flame, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { ProductWithStock } from '@/types'
import { formatVND } from '@/lib/utils'
import { getDefaultVariant } from '@/services/api'

interface ProductCardProps {
  product: ProductWithStock
  onAddToCart: (product: ProductWithStock) => boolean | { success: boolean; message?: string }
  onViewDetail?: (productId: string) => void
  showBadge?: boolean
  badgeType?: 'new' | 'bestseller'
  badgeText?: string
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onViewDetail,
  showBadge = false,
  badgeType,
  badgeText,
}) => {
  const [imgError, setImgError] = useState(false)
  const defaultVariant = getDefaultVariant(product)
  const isOutOfStock = product.availableQty <= 0 || !product.active
  const hasPriceRange = product.minPrice !== product.maxPrice
  const variantSummary =
    product.variants && product.variants.length > 1
      ? `${product.variants.length} phân loại`
      : defaultVariant?.variantName

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (isOutOfStock) {
      toast.error('Sản phẩm hiện đã hết hàng')
      return
    }

    try {
      const res = onAddToCart(product)
      if (typeof res === 'object') {
        if (res.success) {
          toast.success('Đã thêm sản phẩm vào giỏ hàng')
        } else {
          toast.error(res.message || 'Không thể thêm sản phẩm vào giỏ hàng')
        }
      } else if (res === false) {
        toast.error('Số lượng trong giỏ đã đạt giới hạn tồn kho')
      } else {
        toast.success('Đã thêm sản phẩm vào giỏ hàng')
      }
    } catch {
      toast.error('Có lỗi xảy ra khi thêm vào giỏ hàng')
    }
  }

  // Tự động suy ra badge nếu được bật
  const determinedBadgeType = badgeType || (product.isNew ? 'new' : product.isBestSeller ? 'bestseller' : undefined)
  const determinedBadgeText = badgeText || (determinedBadgeType === 'new' ? 'MỚI VỀ' : determinedBadgeType === 'bestseller' ? 'BÁN CHẠY' : undefined)

  return (
    <div
      onClick={() => onViewDetail?.(product.productId)}
      className="group relative bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all flex flex-col overflow-hidden text-left cursor-pointer"
    >
      {/* 1. Image Thumbnail container */}
      <div className="relative aspect-[4/3] w-full bg-slate-50 border-b border-slate-100 overflow-hidden flex items-center justify-center">
        {/* Floating badge if enabled */}
        {showBadge && determinedBadgeText && (
          <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-xs">
            {determinedBadgeType === 'new' ? (
              <span className="bg-emerald-600/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {determinedBadgeText}
              </span>
            ) : (
              <span className="bg-amber-600/90 backdrop-blur-xs text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                <Flame className="w-3 h-3" />
                {determinedBadgeText}
              </span>
            )}
          </div>
        )}

        {!imgError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.productName}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''
            }`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-300 gap-1 p-4">
            <ImageOff className="w-8 h-8 stroke-[1.5]" />
            <span className="text-[11px] text-slate-400 font-medium">Hình ảnh eFish</span>
          </div>
        )}
      </div>

      {/* 2. Content Info */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        {/* Product Title */}
        <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
          {product.productName}
        </h3>

        {/* Variant summary if available */}
        {variantSummary && (
          <span className="text-[11px] text-slate-400 font-medium -mt-1">
            {variantSummary}
          </span>
        )}

        {/* Price & Action Container at the bottom */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {/* Price */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium leading-none">
              {hasPriceRange ? 'Giá từ' : 'Giá bán'}
            </span>
            <span className="text-base font-bold text-slate-900 tracking-tight">
              {formatVND(product.minPrice)}
            </span>
          </div>

          {/* Cart Actions */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center"
          >
            {isOutOfStock ? (
              <button
                type="button"
                disabled
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed select-none"
              >
                Hết hàng
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 hover:bg-slate-800 text-white transition-colors border border-transparent shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Thêm</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
