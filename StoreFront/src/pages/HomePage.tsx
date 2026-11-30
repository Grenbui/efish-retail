import React, { useState, useEffect, useMemo } from 'react'
import {
  Sparkles,
  Flame,
  Fish,
  Sprout,
  Wrench,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronRight,
  X,
  Star,
} from 'lucide-react'
import type {
  ProductWithStock,
  CategoryResponse,
  CartResponse,
  CartItemResponse,
} from '@/types'
import { apiService, getDefaultVariant } from '@/services/api'
import { Header } from '@/components/common/Header'
import { HeroSlider } from '@/components/home/HeroSlider'
import { ProductCard } from '@/components/product/ProductCard'
import {
  LoadingGridSkeleton,
  EmptyState,
  ErrorState,
} from '@/components/common/StateViews'
import { MiniCartDrawer } from '@/components/cart/MiniCartDrawer'
import { Toaster, toast } from 'sonner'
import { formatVND } from '@/lib/utils'

interface HomePageProps {
  initialCart?: CartResponse
  cart?: CartResponse
  setCart?: React.Dispatch<React.SetStateAction<CartResponse>>
  onSelectProduct?: (productId: string) => void
  onNavigateToProducts?: (categoryId?: string) => void
  onNavTabChange?: (tabId: string) => void
  onOpenCart?: () => void
}

export const HomePage: React.FC<HomePageProps> = ({
  initialCart,
  cart: externalCart,
  setCart: externalSetCart,
  onSelectProduct,
  onNavigateToProducts,
  onNavTabChange,
  onOpenCart,
}) => {
  // Data states
  const [products, setProducts] = useState<ProductWithStock[]>([])
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeNavTab, setActiveNavTab] = useState<string>('home')

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState<'normal' | 'loading' | 'empty' | 'error'>('normal')

  // Cart state
  const [internalCart, setInternalCart] = useState<CartResponse>(() => initialCart ?? apiService.createInitialCart())
  const cart = externalCart ?? internalCart
  const setCart = externalSetCart ?? setInternalCart
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Selected product modal state (for previewing directly from home page)
  const [previewProduct, setPreviewProduct] = useState<ProductWithStock | null>(null)
  const [previewQty, setPreviewQty] = useState(1)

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
      setErrorMsg('Không thể nạp dữ liệu từ máy chủ. Vui lòng thử lại sau.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Header Tab Navigation Handler
  const handleNavTabChange = (tabId: string) => {
    setActiveNavTab(tabId)

    if (tabId === 'products') {
      if (onNavigateToProducts) {
        onNavigateToProducts()
      } else if (onNavTabChange) {
        onNavTabChange('products')
      }
      return
    }

    if (tabId === 'about') {
      scrollToSection('about-section')
    } else if (tabId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    if (onNavTabChange) {
      onNavTabChange(tabId)
    }
  }

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const yOffset = -70
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }

  // Danh sách sản phẩm mới thêm gần đây (isNew = true hoặc 4 sản phẩm mới nhất)
  const newArrivals = useMemo(() => {
    if (demoMode === 'empty') return []
    const items = products.filter((p) => p.isNew)
    return items.length > 0 ? items.slice(0, 4) : products.slice(0, 4)
  }, [products, demoMode])

  // Danh sách sản phẩm bán chạy nhất (isBestSeller = true hoặc top bán chạy)
  const bestSellers = useMemo(() => {
    if (demoMode === 'empty') return []
    const items = products.filter((p) => p.isBestSeller)
    return items.length > 0 ? items.slice(0, 4) : products.slice(2, 6)
  }, [products, demoMode])

  // Cart handlers
  const handleAddToCart = (product: ProductWithStock, qty: number = 1): boolean | { success: boolean; message?: string } => {
    const defaultVariant = getDefaultVariant(product)
    if (!defaultVariant) {
      return { success: false, message: 'Sản phẩm chưa có phân loại' }
    }
    const maxStock = defaultVariant.availableQty ?? product.availableQty
    if (maxStock <= 0) {
      return { success: false, message: 'Sản phẩm đã hết hàng trong kho' }
    }

    const existingItem = cart.items.find((i) => i.variantId === defaultVariant.variantId)
    const currentQtyInCart = existingItem ? existingItem.quantity : 0
    if (currentQtyInCart + qty > maxStock) {
      return {
        success: false,
        message: `Chỉ còn tối đa ${maxStock} sản phẩm trong kho (Đã có ${currentQtyInCart} trong giỏ)`,
      }
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.items.findIndex(
        (i) => i.variantId === defaultVariant.variantId
      )

      let updatedItems: CartItemResponse[]
      if (existingIndex > -1) {
        const itemToUpdate = prevCart.items[existingIndex]
        const newQty = itemToUpdate.quantity + qty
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
          quantity: qty,
          subTotal: qty * defaultVariant.sellingPrice,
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

  const handleRemoveItem = (variantId: string) => {
    handleUpdateCartQty(variantId, 0)
  }

  const handleProductClick = (productId: string) => {
    if (onSelectProduct) {
      onSelectProduct(productId)
    } else {
      const found = products.find((p) => p.productId === productId)
      if (found) {
        setPreviewProduct(found)
        setPreviewQty(1)
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Toaster position="bottom-right" richColors />

      {/* Header with Navigation Tabs (Trang chủ, Giới thiệu, Sản phẩm) */}
      <Header
        cartCount={cart.totalQuantity}
        cartItems={cart.items}
        onOpenCart={onOpenCart || (() => setIsCartOpen(true))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentMode={demoMode}
        onModeChange={setDemoMode}
        activeTab={activeNavTab}
        onTabChange={handleNavTabChange}
      />

      <main className="flex-1">
        {/* 1. Animation Slider Hero */}
        <HeroSlider onNavigate={(target) => {
          if (target === 'products') {
            onNavigateToProducts?.()
          }
        }} />

        {/* Quick Category Feature Cards -> Chuyển sang trang Sản Phẩm */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <button
              onClick={() => onNavigateToProducts?.('c101-uuid')}
              className="bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200/80 hover:border-blue-400 shadow-sm hover:shadow-md transition-all text-left flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Fish className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Cá Cảnh
                </h4>
                <p className="text-[11px] text-slate-500">Thuần chủng, khỏe đẹp</p>
              </div>
            </button>

            <button
              onClick={() => onNavigateToProducts?.('c105-uuid')}
              className="bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200/80 hover:border-emerald-400 shadow-sm hover:shadow-md transition-all text-left flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                  Cây Thủy Sinh
                </h4>
                <p className="text-[11px] text-slate-500">Ráy, Bucep, rêu tự nhiên</p>
              </div>
            </button>

            <button
              onClick={() => onNavigateToProducts?.('c106-uuid')}
              className="bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200/80 hover:border-amber-400 shadow-sm hover:shadow-md transition-all text-left flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                  Phụ Kiện Bể
                </h4>
                <p className="text-[11px] text-slate-500">Đèn WRGB, lọc thùng</p>
              </div>
            </button>

            <button
              onClick={() => onNavigateToProducts?.('c104-uuid')}
              className="bg-white/95 backdrop-blur-md p-4 rounded-xl border border-slate-200/80 hover:border-purple-400 shadow-sm hover:shadow-md transition-all text-left flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                  Tép & Ốc Cảnh
                </h4>
                <p className="text-[11px] text-slate-500">Dọn rêu, cân bằng nước</p>
              </div>
            </button>
          </div>
        </section>

        {/* 2. MỤC HIỂN THỊ CÁC SẢN PHẨM MỚI (Sản phẩm mới thêm gần đây) */}
        <section id="new-arrivals-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Mới cập bến showroom</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Sản phẩm mới thêm gần đây
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Các giống cá thuần chủng và thực vật thủy sinh vừa được tuyển chọn nhập về trong tuần
              </p>
            </div>

            <button
              onClick={() => onNavigateToProducts?.()}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer group"
            >
              <span>Xem tất cả sản phẩm</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* New Arrivals Grid */}
          {isLoading || demoMode === 'loading' ? (
            <LoadingGridSkeleton />
          ) : demoMode === 'error' || errorMsg ? (
            <ErrorState message={errorMsg || 'Không thể tải danh sách sản phẩm mới.'} onRetry={fetchData} />
          ) : newArrivals.length === 0 ? (
            <EmptyState onReset={() => setDemoMode('normal')} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard
                  key={product.productId}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetail={handleProductClick}
                  showBadge={true}
                  badgeType="new"
                  badgeText="MỚI VỀ"
                />
              ))}
            </div>
          )}
        </section>

        {/* Banner Khuyến Mãi / Highlight Box */}
        {/* <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 sm:p-12 text-white shadow-xl">
            <div className="relative z-10 max-w-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-3">
                Ưu đãi hồ cá 2026
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                Setup Bể Cá Trọn Gói - Tặng Ngay Gói Vi Sinh & Thức Ăn Cao Cấp
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                Áp dụng cho mọi đơn hàng cá cảnh và phụ kiện từ 500.000đ. Đội ngũ chuyên gia eFish tư vấn bố cục thủy sinh phù hợp phong thủy và không gian sống.
              </p>
              <button
                onClick={() => onNavigateToProducts?.()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-900 hover:bg-slate-100 font-semibold text-sm transition-all cursor-pointer shadow-md"
              >
                <span>Xem bộ sưu tập sản phẩm</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div> */}

            {/* Decorative background circle */}
            {/* <div className="absolute right-0 top-0 -bottom-10 w-1/2 opacity-20 pointer-events-none bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full blur-3xl transform translate-x-1/3" />
          </div>
        </section> */}

        {/* 3. MỤC HIỂN THỊ CÁC SẢN PHẨM BÁN CHẠY */}
        <section id="best-sellers-section" className="bg-slate-100/60 py-14 border-y border-slate-200/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold mb-2">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  <span>Top được yêu thích nhất</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Sản phẩm bán chạy nhất
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Những dòng cá cảnh và trang thiết bị hồ thủy sinh được khách hàng tin tưởng lựa chọn nhiều nhất
                </p>
              </div>

              <button
                onClick={() => onNavigateToProducts?.()}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer group"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Best Sellers Grid */}
            {isLoading || demoMode === 'loading' ? (
              <LoadingGridSkeleton />
            ) : demoMode === 'error' || errorMsg ? (
              <ErrorState message={errorMsg || 'Không thể tải danh sách sản phẩm bán chạy.'} onRetry={fetchData} />
            ) : bestSellers.length === 0 ? (
              <EmptyState onReset={() => setDemoMode('normal')} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {bestSellers.map((product) => (
                  <ProductCard
                    key={product.productId}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onViewDetail={handleProductClick}
                    showBadge={true}
                    badgeType="bestseller"
                    badgeText="BÁN CHẠY"
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4. MỤC GIỚI THIỆU VỀ EFISH (Tương ứng với tab Giới thiệu ở Header) */}
        <section id="about-section" className="bg-white py-16 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Về thương hiệu eFish</span>
                </div>
                <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-snug">
                  Đem Không Gian Thủy Sinh & Cá Cảnh Nghệ Thuật Đến Từng Ngôi Nhà
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed mt-4">
                  Được thành lập từ niềm đam mê bất tận với thế giới sinh vật dưới nước, <strong>eFish</strong> tự hào là một trong những đơn vị tiên phong cung cấp cá cảnh thuần chủng, cây thủy sinh sạch mầm bệnh và trang thiết bị hiện đại hàng đầu Việt Nam.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700">
                      <strong>Quy trình dưỡng cá tiêu chuẩn y tế:</strong> Cá nhập về được cách ly, tắm muối và kiểm tra sức khỏe 72 giờ trước khi trao tới tay người chơi.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700">
                      <strong>Đóng gói oxy chuyên dụng:</strong> Đảm bảo cá khỏe mạnh 100% trong quá trình vận chuyển toàn quốc.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700">
                      <strong>Bảo hành & tư vấn trọn đời:</strong> Hướng dẫn cân bằng vi sinh, xử lý nước và chọn lọc dinh dưỡng tối ưu.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-900">4.9/5</span>
                    <span className="text-xs text-slate-400">(Hơn 2,500 khách hàng đánh giá)</span>
                  </div>
                </div>
              </div>

              {/* Showroom visual */}
              <div className="relative">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop&q=80"
                    alt="Showroom cá cảnh eFish"
                    className="w-full h-80 sm:h-96 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
                    <div className="text-white">
                      <p className="text-xs font-semibold text-blue-300 uppercase tracking-wider">Showroom chính</p>
                      <h4 className="text-lg font-bold">Không gian trưng bày hơn 100+ loài cá & hồ mẫu</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Col 1 */}
            <div className="space-y-3">
              <span className="text-2xl font-black tracking-tight text-white flex items-center gap-1">
                e<span className="text-blue-400">Fish</span>
              </span>
              <p className="text-xs text-slate-400 leading-relaxed">
                Hệ sinh thái cá cảnh, cây thủy sinh và phụ kiện hồ kính chất lượng cao. Đảm bảo sức sống và vẻ đẹp tự nhiên cho ngôi nhà của bạn.
              </p>
              <div className="flex items-center gap-2 pt-2 text-slate-400 text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Cam kết cá sống 100% khi mở hộp</span>
              </div>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Danh Mục Chính</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button onClick={() => onNavigateToProducts?.('c101-uuid')} className="hover:text-white transition-colors cursor-pointer">
                    Cá Cảnh Thủy Sinh
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigateToProducts?.('c102-uuid')} className="hover:text-white transition-colors cursor-pointer">
                    Cá Betta & Guppy Hoàng Gia
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigateToProducts?.('c105-uuid')} className="hover:text-white transition-colors cursor-pointer">
                    Cây Thủy Sinh Tự Nhiên
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigateToProducts?.('c106-uuid')} className="hover:text-white transition-colors cursor-pointer">
                    Đèn Thủy Sinh & Lọc Thùng
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3 */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Chính Sách & Hỗ Trợ</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>Chính sách bảo hành cá 48h</li>
                <li>Hướng dẫn thả cá vào hồ mới</li>
                <li>Quy trình đóng gói vận chuyển hỏa tốc</li>
                <li>Phương thức thanh toán & bảo mật</li>
              </ul>
            </div>

            {/* Col 4 */}
            <div className="space-y-2 text-xs text-slate-400">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Liên Hệ Showroom</h4>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Số 123 Đường Thủy Sinh, Quận 1, TP. Hồ Chí Minh</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Hotline: 1900 6868 - 0987 654 321</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>support@efish.vn</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Mở cửa: 08:00 - 21:00 hàng ngày</span>
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
            © 2026 eFish - Bản quyền thuộc về Cửa hàng cá cảnh & Thủy sinh cao cấp eFish.
          </div>
        </div>
      </footer>

      {/* Mini Cart Drawer */}
      <MiniCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveItem}
      />

      {/* Quick View Product Modal (if user clicks card) */}
      {previewProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setPreviewProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 text-left animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
              <img
                src={previewProduct.imageUrl}
                alt={previewProduct.productName}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {previewProduct.categoryName}
                </span>
                <span className="text-xs text-slate-400">
                  SKU: {getDefaultVariant(previewProduct)?.sku || 'N/A'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {previewProduct.productName}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 mb-4 line-clamp-3">
                {previewProduct.productDescription}
              </p>

              {getDefaultVariant(previewProduct)?.variantName && (
                <div className="text-xs text-slate-500 mb-4">
                  <strong>{getDefaultVariant(previewProduct)?.variantGroup || 'Phân loại'}:</strong>{' '}
                  {getDefaultVariant(previewProduct)?.variantName}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-medium">Giá bán</span>
                  <div className="text-xl font-bold text-blue-600">
                    {formatVND(getDefaultVariant(previewProduct)?.sellingPrice ?? previewProduct.minPrice)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const res = handleAddToCart(previewProduct, previewQty)
                    if (typeof res === 'object') {
                      if (res.success) {
                        toast.success('Đã thêm sản phẩm vào giỏ hàng')
                        setPreviewProduct(null)
                      } else {
                        toast.error(res.message || 'Không thể thêm sản phẩm')
                      }
                    } else if (res) {
                      toast.success('Đã thêm sản phẩm vào giỏ hàng')
                      setPreviewProduct(null)
                    }
                  }}
                  disabled={previewProduct.availableQty <= 0}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    previewProduct.availableQty <= 0
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                  }`}
                >
                  {previewProduct.availableQty <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
