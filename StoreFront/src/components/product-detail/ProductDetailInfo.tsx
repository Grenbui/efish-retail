import React, { useEffect, useMemo, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'
import type { ProductVariantResponse, ProductWithStock } from '@/types'
import { formatVND } from '@/lib/utils'
import { getDefaultVariant } from '@/services/api'
import { QuantitySelector } from '@/components/common/QuantitySelector'

interface ProductDetailInfoProps {
  product: ProductWithStock
  onAddToCart: (
    product: ProductWithStock,
    variant: ProductVariantResponse,
    quantity: number
  ) => boolean | { success: boolean; message?: string }
  onVariantChange?: (variant: ProductVariantResponse | undefined) => void
}

export const ProductDetailInfo: React.FC<ProductDetailInfoProps> = ({
  product,
  onAddToCart,
  onVariantChange,
}) => {
  const defaultVariant = useMemo(() => getDefaultVariant(product), [product])
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    defaultVariant?.variantId
  )
  const [selectedQty, setSelectedQty] = useState(1)

  useEffect(() => {
    setSelectedVariantId(defaultVariant?.variantId)
    setSelectedQty(1)
  }, [product.productId, defaultVariant?.variantId])

  const selectedVariant = useMemo(
    () =>
      product.variants?.find((v) => v.variantId === selectedVariantId) ||
      defaultVariant,
    [product.variants, selectedVariantId, defaultVariant]
  )

  useEffect(() => {
    onVariantChange?.(selectedVariant)
  }, [selectedVariant, onVariantChange])

  const variantStock = selectedVariant?.availableQty ?? product.availableQty
  const isOutOfStock =
    variantStock <= 0 || !product.active || (selectedVariant ? !selectedVariant.active : false)
  const displayPrice = selectedVariant?.sellingPrice ?? product.minPrice

  // Group variants by variantGroup for clean display
  const groupedVariants = useMemo(() => {
    const groups = new Map<string, ProductVariantResponse[]>()
    for (const v of product.variants || []) {
      const groupName = v.variantGroup?.trim() || 'Phân loại'
      const list = groups.get(groupName) || []
      list.push(v)
      groups.set(groupName, list)
    }
    return Array.from(groups.entries())
  }, [product.variants])

  const handleAdd = () => {
    if (!selectedVariant) {
      toast.error('Sản phẩm chưa có phân loại để đặt hàng')
      return
    }
    if (isOutOfStock) {
      toast.error('Phân loại này hiện đã hết hàng')
      return
    }

    try {
      const res = onAddToCart(product, selectedVariant, selectedQty)
      if (typeof res === 'object') {
        if (res.success) {
          toast.success(`Đã thêm ${selectedQty} sản phẩm (${selectedVariant.variantName}) vào giỏ hàng`)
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
      {/* 1. Product Title & SKU */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
          {product.productName}
        </h1>
        {selectedVariant?.sku && (
          <span className="inline-block mt-1.5 text-xs font-mono text-slate-400">
            SKU: {selectedVariant.sku}
          </span>
        )}
      </div>

      {/* 2. Price */}
      <div className="py-1">
        <span className="block text-xs text-slate-400 font-medium">Giá bán</span>
        <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {formatVND(displayPrice)}
        </span>
      </div>

      {/* 3. Variant Selector */}
      {groupedVariants.length > 0 && (
        <div className="flex flex-col gap-3">
          {groupedVariants.map(([groupName, variants]) => (
            <div key={groupName} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {groupName}
                </span>
                <span className="text-xs text-slate-400">
                  Còn {variantStock} sản phẩm
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const isSelected = variant.variantId === selectedVariant?.variantId
                  const variantUnavailable =
                    !variant.active || (variant.availableQty !== undefined && variant.availableQty <= 0)
                  return (
                    <button
                      key={variant.variantId}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.variantId)
                        setSelectedQty(1)
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : variantUnavailable
                            ? 'bg-slate-50 text-slate-400 border-slate-200 hover:border-slate-300'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {variant.variantName}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Quantity & Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Số lượng:
          </span>
          <QuantitySelector
            size="md"
            quantity={selectedQty}
            max={Math.max(1, variantStock)}
            onIncrease={() => setSelectedQty((prev) => Math.min(prev + 1, variantStock))}
            onDecrease={() => setSelectedQty((prev) => Math.max(prev - 1, 1))}
            disabled={isOutOfStock}
          />
        </div>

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

      {/* 5. Product Description */}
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
