import React, { useState, useEffect } from 'react'
import { ArrowLeft, ChevronRight, Home } from 'lucide-react'
import type { ProductWithStock, ProductVariantResponse, CartResponse, CartItemResponse } from '@/types'
import { apiService } from '@/services/api'
import { Header } from '@/components/common/Header'
import { MiniCartDrawer } from '@/components/cart/MiniCartDrawer'
import { Toaster } from '@/components/ui/sonner'
import { ProductDetailImage } from '@/components/product-detail/ProductDetailImage'
import { ProductDetailInfo } from '@/components/product-detail/ProductDetailInfo'
import { ProductDetailSkeleton } from '@/components/product-detail/ProductDetailSkeleton'
import { ErrorState, EmptyState } from '@/components/common/StateViews'

interface ProductDetailPageProps {
  productId: string
  cart: CartResponse
  setCart: React.Dispatch<React.SetStateAction<CartResponse>>
  onBack: () => void
  onSelectProduct: (productId: string) => void
  onNavigateTab?: (tabId: string) => void
  onOpenCart?: () => void
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productId,
  cart,
  setCart,
  onBack,
  onSelectProduct,
  onNavigateTab,
  onOpenCart: externalOnOpenCart,
}) => {
  const [product, setProduct] = useState<ProductWithStock | null>(null)
  const [activeVariant, setActiveVariant] = useState<ProductVariantResponse | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [demoMode, setDemoMode] = useState<'normal' | 'loading' | 'empty' | 'error'>('normal')

  const fetchProduct = async () => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const data = await apiService.getProductById(productId)
      setProduct(data)
    } catch {
      setErrorMsg('Không thể tải thông tin chi tiết sản phẩm. Vui lòng kiểm tra lại dịch vụ backend.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProduct()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [productId])

  // Cart handler
  const handleAddToCart = (
    productToAdd: ProductWithStock,
    variant: ProductVariantResponse,
    quantityToAdd: number = 1
  ): boolean | { success: boolean; message?: string } => {
    const maxStock = variant.availableQty ?? productToAdd.availableQty
    if (maxStock <= 0) {
      return { success: false, message: 'Phân loại này đã hết hàng trong kho' }
    }

    const existingItem = cart.items.find((i) => i.variantId === variant.variantId)
    const currentQtyInCart = existingItem ? existingItem.quantity : 0
    if (currentQtyInCart + quantityToAdd > maxStock) {
      return {
        success: false,
        message: `Chỉ còn tối đa ${maxStock} sản phẩm trong kho (Đã có ${currentQtyInCart} trong giỏ)`,
      }
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.items.findIndex(
        (i) => i.variantId === variant.variantId
      )

      let updatedItems: CartItemResponse[]
      if (existingIndex > -1) {
        const itemToUpdate = prevCart.items[existingIndex]
        const newQty = itemToUpdate.quantity + quantityToAdd
        const updatedItem: CartItemResponse = {
          ...itemToUpdate,
          quantity: newQty,
          subTotal: newQty * itemToUpdate.productPrice,
        }
        const remainingItems = prevCart.items.filter((_, idx) => idx !== existingIndex)
        updatedItems = [updatedItem, ...remainingItems]
      } else {
        const newItem: CartItemResponse = {
          cartItemId: 'item-' + Math.random().toString(36).substring(2, 9),
          productId: productToAdd.productId,
          variantId: variant.variantId,
          productName: productToAdd.productName,
          variantName: variant.variantName,
          productPrice: variant.sellingPrice,
          quantity: quantityToAdd,
          subTotal: quantityToAdd * variant.sellingPrice,
          imageUrl: variant.imageUrl || productToAdd.imageUrl,
        }
        updatedItems = [newItem, ...prevCart.items]
      }

      const totalQuantity = updatedItems.reduce((acc, curr) => acc + curr.quantity, 0)
      const totalAmount = updatedItems.reduce((acc, curr) => acc + curr.subTotal, 0)

      return {
        ...prevCart,
        items: updatedItems,
        totalQuantity,
        totalAmount,
      }
    })

    return { success: true }
  }

  const handleUpdateCartQty = (targetVariantId: string, quantity: number) => {
    setCart((prevCart) => {
      let updatedItems: CartItemResponse[]
      if (quantity <= 0) {
        updatedItems = prevCart.items.filter((i) => i.variantId !== targetVariantId)
      } else {
        updatedItems = prevCart.items.map((item) => {
          if (item.variantId === targetVariantId) {
            return {
              ...item,
              quantity,
              subTotal: quantity * item.productPrice,
            }
          }
          return item
        })
      }

      const totalQuantity = updatedItems.reduce((acc, curr) => acc + curr.quantity, 0)
      const totalAmount = updatedItems.reduce((acc, curr) => acc + curr.subTotal, 0)

      return {
        ...prevCart,
        items: updatedItems,
        totalQuantity,
        totalAmount,
      }
    })
  }

  const handleRemoveFromCart = (targetVariantId: string) => {
    handleUpdateCartQty(targetVariantId, 0)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* 1. Header */}
      <Header
        cartCount={cart.totalQuantity}
        cartItems={cart.items}
        onOpenCart={externalOnOpenCart || (() => setIsCartOpen(true))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentMode={demoMode}
        onModeChange={setDemoMode}
        activeTab="products"
        onTabChange={onNavigateTab}
      />

      {/* 2. Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation bar: Back button & Breadcrumbs đặt kế bên nhau */}
        <div className="mb-6 flex items-center gap-3 text-xs overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer font-medium shadow-2xs shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại</span>
          </button>

          {product && demoMode === 'normal' && !isLoading && (
            <>
              <span className="text-slate-300 shrink-0">/</span>
              <div className="flex items-center gap-1.5 text-slate-500 truncate">
                <span
                  onClick={onBack}
                  className="hover:text-slate-900 cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Trang chủ</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="shrink-0">{product.categoryName}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-slate-900 font-medium truncate">
                  {product.productName}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 3. Product Detail Content Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 lg:p-10 shadow-2xs">
          {demoMode === 'error' || errorMsg ? (
            <ErrorState
              message={errorMsg || 'Không thể kết nối đến máy chủ API chi tiết sản phẩm.'}
              onRetry={fetchProduct}
            />
          ) : demoMode === 'loading' || isLoading ? (
            <ProductDetailSkeleton />
          ) : demoMode === 'empty' || !product ? (
            <EmptyState
              message="Không tìm thấy sản phẩm"
              description="Sản phẩm này có thể đã bị xóa hoặc đường dẫn không còn tồn tại."
              onReset={onBack}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
              {/* Left Column: Big Product Image */}
              <ProductDetailImage
                imageUrl={activeVariant?.imageUrl || product.imageUrl}
                productName={product.productName}
                isOutOfStock={
                  (activeVariant?.availableQty ?? product.availableQty) <= 0 ||
                  !product.active ||
                  (activeVariant ? !activeVariant.active : false)
                }
              />

              {/* Right Column: Information, Pricing, Variant, Actions */}
              <ProductDetailInfo
                product={product}
                onAddToCart={handleAddToCart}
                onVariantChange={setActiveVariant}
              />
            </div>
          )}
        </div>
      </main>

      {/* 4. MiniCart Drawer */}
      <MiniCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
      />

      {/* 5. Toast Notifications */}
      <Toaster position="bottom-right" richColors />

      {/* 6. Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>eFish Aquatic Store © 2026. Chuẩn DTO Spring Boot Backend.</span>
          <span className="font-mono text-slate-400">
            React 19 + Tailwind v4 + Minimalist Style
          </span>
        </div>
      </footer>
    </div>
  )
}
