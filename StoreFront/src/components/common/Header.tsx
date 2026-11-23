import React from 'react'
import { ShoppingBag, Search, Layers } from 'lucide-react'
import type { CartItemResponse } from '@/types'
import { HoverCard, HoverCardTrigger, HoverCardContent } from '@/components/ui/hover-card'
import { CartItem_popup } from '@/components/cart/CartItem_popup'

interface HeaderProps {
  cartCount: number
  cartItems: CartItemResponse[]
  onOpenCart: () => void
  searchQuery: string
  onSearchChange: (q: string) => void
  currentMode: 'normal' | 'loading' | 'empty' | 'error'
  onModeChange: (mode: 'normal' | 'loading' | 'empty' | 'error') => void
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  cartItems,
  onOpenCart,
  searchQuery,
  onSearchChange,
  currentMode,
  onModeChange,
}) => {
  // Lấy tối đa 4 sản phẩm mới nhất được thêm vào giỏ
  const recentItems = cartItems.slice(0, 4)

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {/* Dev helper strip to switch between Normal, Loading, Empty, Error */}
      <div className="bg-slate-100/80 border-b border-slate-200/60 px-4 py-1 text-xs text-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-medium">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <span>Kiểm tra trạng thái UI:</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onModeChange('normal')}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              currentMode === 'normal'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            Bình thường
          </button>
          <button
            onClick={() => onModeChange('loading')}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              currentMode === 'loading'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            Đang tải (Loading)
          </button>
          <button
            onClick={() => onModeChange('empty')}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              currentMode === 'empty'
                ? 'bg-slate-900 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            Trống (Empty)
          </button>
          <button
            onClick={() => onModeChange('error')}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              currentMode === 'error'
                ? 'bg-rose-700 text-white font-medium'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            Lỗi (Error)
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-baseline gap-1.5 group">
            <span className="text-xl font-bold tracking-tight text-slate-900">
              eFish
            </span>
          </a>
          <span className="hidden md:inline-block text-xs text-slate-400 pl-2 border-l border-slate-200">
            Cá cảnh & Thủy sinh cao cấp
          </span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md mx-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên cá hoặc mã SKU..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-sm text-slate-900 placeholder-slate-400 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 transition-colors"
            />
          </div>
        </div>

        {/* Actions / Cart Icon Button with HoverCard */}
        <div className="flex items-center gap-3">
          <HoverCard openDelay={100} closeDelay={150}>
            <HoverCardTrigger asChild>
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Xem giỏ hàng"
                className="relative p-2.5 rounded-md border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-colors text-slate-900 flex items-center justify-center cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-slate-800" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-slate-900 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </HoverCardTrigger>

            <HoverCardContent className="w-80 p-3 shadow-lg border-slate-200" align="end">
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
                  Giỏ hàng trống
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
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
                    className="w-full py-1.5 text-center text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded border border-slate-200 transition-colors"
                  >
                    Xem chi tiết giỏ hàng
                  </button>
                </div>
              )}
            </HoverCardContent>
          </HoverCard>
        </div>
      </div>
    </header>
  )
}
