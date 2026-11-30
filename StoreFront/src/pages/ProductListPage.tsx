import React, { useState, useEffect, useMemo } from 'react'
import type {
  ProductWithStock,
  CategoryResponse,
  CartResponse,
  CartItemResponse,
} from '@/types'
import { apiService, getDefaultVariant } from '@/services/api'
import { Header } from '@/components/common/Header'
import { CategoryFilter } from '@/components/product/CategoryFilter'
import { ProductCard } from '@/components/product/ProductCard'
import {
  LoadingGridSkeleton,
  EmptyState,
  ErrorState,
} from '@/components/common/StateViews'
import { MiniCartDrawer } from '@/components/cart/MiniCartDrawer'
import { Toaster } from '@/components/ui/sonner'

interface ProductListPageProps {
  cart?: CartResponse
  setCart?: React.Dispatch<React.SetStateAction<CartResponse>>
  onSelectProduct?: (productId: string) => void
  onNavigateTab?: (tabId: string) => void
  initialCategoryId?: string | null
  onOpenCart?: () => void
}

export const ProductListPage: React.FC<ProductListPageProps> = ({
  cart: externalCart,
  setCart: externalSetCart,
  onSelectProduct,
  onNavigateTab,
  initialCategoryId = null,
  onOpenCart: externalOnOpenCart,
}) => {
  // Data states
  const [products, setProducts] = useState<ProductWithStock[]>([])
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(initialCategoryId)
  const [searchQuery, setSearchQuery] = useState('')

  // Network & UI status states
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState<'normal' | 'loading' | 'empty' | 'error'>('normal')

  // Cart state: Sử dụng state từ ngoài truyền vào hoặc tự khởi tạo nếu chạy độc lập
  const [internalCart, setInternalCart] = useState<CartResponse>(() => apiService.createInitialCart())
  const cart = externalCart ?? internalCart
  const setCart = externalSetCart ?? setInternalCart
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Fetch initial data
  const fetchData = async () => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const [cats, prods] = await Promise.all([
        apiService.getCategories(),
        apiService.getProducts(),
      ])
      setCategories(cats)
      setProducts(prods)
    } catch {
      setErrorMsg('Không thể nạp dữ liệu sản phẩm. Vui lòng kiểm tra lại dịch vụ backend.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Filtered products list
  const filteredProducts = useMemo(() => {
    if (demoMode === 'empty') return []
    return products.filter((p) => {
      // 1. Filter by category
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) {
        return false
      }
      // 2. Filter by search query (name or sku)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        const matchName = p.productName.toLowerCase().includes(query)
        const matchSku = (p.variants || []).some((v) => v.sku.toLowerCase().includes(query))
        if (!matchName && !matchSku) return false
      }
      return true
    })
  }, [products, selectedCategoryId, searchQuery, demoMode])

  // Cart handlers
  const handleAddToCart = (product: ProductWithStock): boolean | { success: boolean; message?: string } => {
    if (product.availableQty <= 0) {
      return { success: false, message: 'Sản phẩm đã hết hàng trong kho' }
    }

    const defaultVariant = getDefaultVariant(product)
    if (!defaultVariant) {
      return { success: false, message: 'Sản phẩm chưa có phân loại' }
    }
    const maxStock = defaultVariant.availableQty ?? product.availableQty
    const existingItem = cart.items.find((i) => i.variantId === defaultVariant.variantId)
    if (existingItem && existingItem.quantity >= maxStock) {
      return {
        success: false,
        message: `Chỉ còn tối đa ${maxStock} sản phẩm trong kho`,
      }
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.items.findIndex(
        (i) => i.variantId === defaultVariant.variantId
      )

      let updatedItems: CartItemResponse[]
      if (existingIndex > -1) {
        // Cập nhật số lượng và đưa sản phẩm lên đầu danh sách để làm sản phẩm vừa thêm gần nhất
        const itemToUpdate = prevCart.items[existingIndex]
        const newQty = Math.min(itemToUpdate.quantity + 1, maxStock)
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
          productId: product.productId,
          variantId: defaultVariant.variantId,
          productName: product.productName,
          variantName: defaultVariant.variantName,
          productPrice: defaultVariant.sellingPrice,
          quantity: 1,
          subTotal: defaultVariant.sellingPrice,
          imageUrl: defaultVariant.imageUrl || product.imageUrl,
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

  const handleUpdateCartQty = (variantId: string, quantity: number) => {
    setCart((prevCart) => {
      let updatedItems: CartItemResponse[]
      if (quantity <= 0) {
        updatedItems = prevCart.items.filter((i) => i.variantId !== variantId)
      } else {
        updatedItems = prevCart.items.map((item) => {
          if (item.variantId === variantId) {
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

  const handleRemoveFromCart = (productId: string) => {
    handleUpdateCartQty(productId, 0)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* 1. Header with brand, search, and hoverable cart */}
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

      {/* 2. Main content container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Control Bar: Category Filter & Results Counter */}
        <section className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 overflow-hidden">
            <CategoryFilter
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              totalCount={products.length}
            />
          </div>

          <div className="text-xs text-slate-500 font-medium whitespace-nowrap self-start md:self-center">
            Hiển thị{' '}
            <span className="font-semibold text-slate-800">
              {demoMode === 'loading'
                ? '...'
                : demoMode === 'empty'
                  ? '0'
                  : filteredProducts.length}
            </span>{' '}
            mặt hàng
          </div>
        </section>

        {/* 3. Products Grid with 3 mandatory state handlers */}
        {demoMode === 'error' || errorMsg ? (
          <ErrorState
            message={errorMsg || 'Không thể kết nối đến máy chủ API danh mục/sản phẩm.'}
            onRetry={fetchData}
          />
        ) : demoMode === 'loading' || isLoading ? (
          <LoadingGridSkeleton count={8} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            message="Không tìm thấy sản phẩm cá cảnh phù hợp"
            description={
              searchQuery
                ? `Không có kết quả nào cho "${searchQuery}". Vui lòng thử tìm với từ khóa khác.`
                : 'Hiện danh mục này chưa có cá cảnh hoặc đã hết hàng.'
            }
            onReset={() => {
              setSelectedCategoryId(null)
              setSearchQuery('')
              setDemoMode('normal')
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
                onAddToCart={handleAddToCart}
                onViewDetail={(id) => {
                  onSelectProduct?.(id)
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* 4. Minimalist Slide-over Cart Drawer */}
      <MiniCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
      />

      {/* 5. Sonner Toaster notification */}
      <Toaster position="bottom-right" richColors />

      {/* 6. Minimal Footer */}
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
