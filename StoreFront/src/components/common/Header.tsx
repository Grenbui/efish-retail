import React, { useState } from 'react'
import { ShoppingBag, Search, Layers, Menu, X, Info, Home, LayoutGrid } from 'lucide-react'
import type { CartItemResponse } from '@/types'
import { HoverCard, HoverCardTrigger, HoverCardContent } from '@/components/ui/hover-card'
import { CartItem_popup } from '@/components/cart/CartItem_popup'

export interface HeaderProps {
  cartCount: number
  cartItems: CartItemResponse[]
  onOpenCart: () => void
  searchQuery?: string
  onSearchChange?: (q: string) => void
  currentMode?: 'normal' | 'loading' | 'empty' | 'error'
  onModeChange?: (mode: 'normal' | 'loading' | 'empty' | 'error') => void
  activeTab?: string
  onTabChange?: (tabId: string) => void
}

export const NAV_TABS = [
  { id: 'home', label: 'Trang chủ', icon: Home, anchor: 'hero-section' },
  { id: 'about', label: 'Giới thiệu', icon: Info, anchor: 'about-section' },
  { id: 'products', label: 'Sản phẩm', icon: LayoutGrid, anchor: '' },
]

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  cartItems,
  onOpenCart,
  searchQuery = '',
  onSearchChange = () => { },
  currentMode = 'normal',
  onModeChange = () => { },
  activeTab = 'home',
  onTabChange,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [currentActiveTab, setCurrentActiveTab] = useState(activeTab)

  // Đồng bộ prop activeTab khi có thay đổi từ ngoài
  React.useEffect(() => {
    if (activeTab) setCurrentActiveTab(activeTab)
  }, [activeTab])

  const handleTabClick = (tabId: string, anchor?: string) => {
    setCurrentActiveTab(tabId)
    if (onTabChange) {
      onTabChange(tabId)
    }

    // Điều hướng cuộn trang mượt mà nếu có anchor trên trang hiện tại
    if (anchor && anchor !== '') {
      if (tabId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        const el = document.getElementById(anchor)
        if (el) {
          const yOffset = -70 // Chiều cao header sticky
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
          window.scrollTo({ top: y, behavior: 'smooth' })
        }
      }
    }

    setMobileMenuOpen(false)
  }

  // Tối đa 4 sản phẩm gần nhất trong giỏ hàng
  const recentItems = cartItems.slice(0, 4)

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      {/* Dev helper strip to switch between Normal, Loading, Empty, Error */}
      <div className="bg-slate-100/90 border-b border-slate-200/60 px-4 py-1 text-xs text-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-medium">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Kiểm tra trạng thái UI:</span>
          <span className="sm:hidden">Trạng thái:</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onModeChange('normal')}
            className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${currentMode === 'normal'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
              }`}
          >
            Bình thường
          </button>
          <button
            onClick={() => onModeChange('loading')}
            className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${currentMode === 'loading'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
              }`}
          >
            Đang tải
          </button>
          <button
            onClick={() => onModeChange('empty')}
            className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${currentMode === 'empty'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
              }`}
          >
            Trống
          </button>
          <button
            onClick={() => onModeChange('error')}
            className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer ${currentMode === 'error'
                ? 'bg-rose-700 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
              }`}
          >
            Lỗi
          </button>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md focus:outline-none"
          aria-label="Mở menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleTabClick('home', 'hero-section')}
            className="flex items-baseline gap-1.5 text-left group cursor-pointer focus:outline-none"
          >
            <span className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-1">
              eFish
            </span>
          </button>
          <span className="hidden xl:inline-block text-xs text-slate-400 pl-2.5 border-l border-slate-200">
            Cá cảnh & Thủy sinh cao cấp
          </span>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {NAV_TABS.map((tab) => {
            const isActive = currentActiveTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id, tab.anchor)}
                className={`relative px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 cursor-pointer ${isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-blue-600 rounded-full" />
                )}
              </button>
            )
          })}
        </nav>

        {/* Search */}
        <div className="flex-1 max-w-xs sm:max-w-sm hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên cá, cây, phụ kiện..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-sm text-slate-900 placeholder-slate-400 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Actions / Cart Icon Button with HoverCard */}
        <div className="flex items-center gap-2">
          <HoverCard openDelay={100} closeDelay={150}>
            <HoverCardTrigger asChild>
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Xem giỏ hàng"
                className="relative p-2.5 rounded-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-colors text-slate-900 flex items-center justify-center cursor-pointer shadow-2xs"
              >
                <ShoppingBag className="w-4 h-4 text-slate-800" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {cartCount}
                  </span>
                )}
              </button>
            </HoverCardTrigger>

            <HoverCardContent className="w-80 p-3 shadow-xl border-slate-200 rounded-xl" align="end">
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-900">
                  Sản phẩm vừa thêm ({cartCount})
                </span>
                {cartCount > 4 && (
                  <span className="text-[11px] text-slate-400">
                    +{cartCount - 4} khác
                  </span>
                )}
              </div>

              {recentItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 font-medium">
                  Giỏ hàng chưa có sản phẩm
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {recentItems.map((item) => (
                    <CartItem_popup
                      key={item.cartItemId || item.productId}
                      item={item}
                    />
                  ))}
                </div>
              )}

              {recentItems.length > 0 && (
                <div className="pt-2 mt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="w-full py-1.5 text-center text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors cursor-pointer"
                  >
                    Xem chi tiết giỏ hàng
                  </button>
                </div>
              )}
            </HoverCardContent>
          </HoverCard>
        </div>
      </div>

      {/* Mobile Search & Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 space-y-3 animate-in slide-in-from-top duration-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên cá, cây, phụ kiện..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 border border-slate-200 rounded-lg focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-1">
            {NAV_TABS.map((tab) => {
              const isActive = currentActiveTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id, tab.anchor)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}
