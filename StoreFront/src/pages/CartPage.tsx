import React, { useState } from 'react'
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Tag,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Home,
  X,
} from 'lucide-react'
import type { CartResponse, CartItemResponse } from '@/types'
import { Header } from '@/components/common/Header'
import { QuantitySelector } from '@/components/common/QuantitySelector'
import { formatVND } from '@/lib/utils'
import { Toaster, toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'

export interface CartPageProps {
  cart: CartResponse
  setCart: React.Dispatch<React.SetStateAction<CartResponse>>
  onNavigateTab?: (tabId: string) => void
  onSelectProduct?: (productId: string) => void
}

export const CartPage: React.FC<CartPageProps> = ({
  cart,
  setCart,
  onNavigateTab,
  onSelectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [itemToDelete, setItemToDelete] = useState<CartItemResponse | null>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isSuccessOpen, setIsSuccessOpen] = useState(false)

  // Coupon state
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(null)

  // Checkout form state
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    note: '',
    paymentMethod: 'cod', // 'cod' | 'banking'
  })
  const [orderId, setOrderId] = useState('')

  // Cart operations
  const handleUpdateQuantity = (variantId: string, quantity: number) => {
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

  const handleConfirmDelete = () => {
    if (itemToDelete) {
      handleUpdateQuantity(itemToDelete.variantId, 0)
      toast.success(`Đã xóa "${itemToDelete.productName}" khỏi giỏ hàng`)
      setItemToDelete(null)
    }
  }

  // Calculate pricing
  const subTotal = cart.totalAmount
  const discountAmount = appliedCoupon ? Math.round((subTotal * appliedCoupon.discountPercent) / 100) : 0
  // Miễn phí vận chuyển cho đơn hàng từ 500k trở lên
  const shippingFee = subTotal >= 500000 || subTotal === 0 ? 0 : 30000
  const finalTotal = Math.max(0, subTotal - discountAmount + shippingFee)

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    const code = couponCode.trim().toUpperCase()
    if (!code) return

    if (code === 'EFISH2026' || code === 'GIAM10') {
      setAppliedCoupon({ code, discountPercent: 10 })
      toast.success(`Đã áp dụng mã giảm giá ${code} (-10%)`)
      setCouponCode('')
    } else if (code === 'FREESHIP') {
      setAppliedCoupon({ code, discountPercent: 5 })
      toast.success('Đã áp dụng mã giảm giá FREESHIP (-5%)')
      setCouponCode('')
    } else {
      toast.error('Mã giảm giá không hợp lệ hoặc đã hết hạn')
    }
  }

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin giao hàng')
      return
    }

    const generatedOrderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000)
    setOrderId(generatedOrderId)
    setIsCheckoutOpen(false)
    setIsSuccessOpen(true)

    // Reset giỏ hàng
    setCart((prev) => ({
      ...prev,
      items: [],
      totalQuantity: 0,
      totalAmount: 0,
    }))
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Toaster position="bottom-right" richColors />

      {/* Header */}
      <Header
        cartCount={cart.totalQuantity}
        cartItems={cart.items}
        onOpenCart={() => {}}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab=""
        onTabChange={onNavigateTab}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <button
              onClick={() => onNavigateTab?.('home')}
              className="hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <button
              onClick={() => onNavigateTab?.('products')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span>Sản phẩm</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-semibold text-slate-900">Giỏ hàng</span>
          </div>

          <button
            onClick={() => onNavigateTab?.('products')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tiếp tục mua hàng</span>
          </button>
        </div>

        {/* Page Title */}
        <div className="mb-8 pb-4 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Giỏ hàng của bạn
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Kiểm tra danh sách cá cảnh, cây thủy sinh và phụ kiện trước khi thanh toán
          </p>
        </div>

        {/* 2-COLUMN LAYOUT */}
        {cart.items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-xs my-8">
            <div className="w-20 h-20 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-5">
              <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Giỏ hàng của bạn đang trống</h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
              Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá các giống cá cảnh tuyệt đẹp, cây thủy sinh và phụ kiện của eFish ngay!
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab?.('products')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-md hover:shadow-blue-500/25 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Khám phá sản phẩm ngay</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CỘT TRÁI (col-span-8): Hiển thị sản phẩm (cartItems) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span>Chi tiết sản phẩm ({cart.items.length})</span>
                  <span className="hidden sm:inline">Số lượng & Thành tiền</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {cart.items.map((item) => (
                    <div
                      key={item.cartItemId || item.productId}
                      className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50/50"
                    >
                      {/* Product Thumbnail & Title */}
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div
                          onClick={() => onSelectProduct?.(item.productId)}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 cursor-pointer group relative"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-medium">
                              eFish
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3
                            onClick={() => onSelectProduct?.(item.productId)}
                            className="text-sm sm:text-base font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer truncate"
                          >
                            {item.productName}
                          </h3>

                          {item.variantName && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              Phân loại: <span className="font-medium text-slate-700">{item.variantName}</span>
                            </p>
                          )}

                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-xs text-slate-400">Đơn giá:</span>
                            <span className="text-sm font-semibold text-slate-800">
                              {formatVND(item.productPrice)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity Selector & Subtotal */}
                      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        {/* Selector */}
                        <div>
                          <QuantitySelector
                            quantity={item.quantity}
                            max={99}
                            onDecrease={() => {
                              if (item.quantity <= 1) {
                                setItemToDelete(item)
                              } else {
                                handleUpdateQuantity(item.variantId, item.quantity - 1)
                              }
                            }}
                            onIncrease={() => {
                              handleUpdateQuantity(item.variantId, item.quantity + 1)
                            }}
                            size="md"
                          />
                        </div>

                        {/* SubTotal */}
                        <div className="text-right min-w-[100px]">
                          <span className="block sm:hidden text-[11px] text-slate-400">Thành tiền:</span>
                          <span className="text-base font-bold text-blue-600">
                            {formatVND(item.subTotal)}
                          </span>
                        </div>

                        {/* Remove item button */}
                        <button
                          type="button"
                          onClick={() => setItemToDelete(item)}
                          aria-label={`Xóa ${item.productName}`}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Free Shipping Notification Strip */}
              <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-4 flex items-center gap-3 text-xs sm:text-sm text-blue-900">
                <Truck className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="flex-1">
                  {subTotal >= 500000 ? (
                    <span className="font-medium text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" />
                      Đơn hàng của bạn đã đủ điều kiện nhận <strong>Miễn phí vận chuyển hỏa tốc toàn quốc</strong>!
                    </span>
                  ) : (
                    <span>
                      Mua thêm <strong className="text-blue-700">{formatVND(500000 - subTotal)}</strong> để được hưởng ưu đãi <strong>Miễn phí vận chuyển hỏa tốc 2h</strong>.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CỘT PHẢI (col-span-4): Tổng số lượng, Tổng số tiền và Nút thanh toán */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-slate-100 flex items-center justify-between">
                  <span>Tóm tắt đơn hàng</span>
                  <span className="text-xs font-normal text-slate-400">({cart.totalQuantity} món)</span>
                </h2>

                {/* Price Breakdown */}
                <div className="py-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Tổng số lượng sản phẩm</span>
                    <span className="font-semibold text-slate-900">{cart.totalQuantity}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span>Tạm tính tiền hàng</span>
                    <span className="font-semibold text-slate-900">{formatVND(subTotal)}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1">
                      <span>Phí giao hàng</span>
                      <span className="text-[10px] text-slate-400" title="Giao hỏa tốc đóng oxy">(Hỏa tốc 2h)</span>
                    </span>
                    {shippingFee === 0 ? (
                      <span className="font-semibold text-emerald-600">Miễn phí</span>
                    ) : (
                      <span className="font-semibold text-slate-900">{formatVND(shippingFee)}</span>
                    )}
                  </div>

                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-emerald-600 font-medium pt-1">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Mã giảm ({appliedCoupon.code})</span>
                      </span>
                      <span>-{formatVND(discountAmount)}</span>
                    </div>
                  )}
                </div>

                {/* Coupon Input Form */}
                <form onSubmit={handleApplyCoupon} className="pt-2 pb-4 border-t border-slate-100">
                  <label htmlFor="coupon" className="block text-xs font-medium text-slate-600 mb-2">
                    Mã ưu đãi / Khuyến mãi
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="coupon"
                      type="text"
                      placeholder="Nhập mã (VD: EFISH2026)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs uppercase font-medium text-slate-900 placeholder:normal-case placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      Áp dụng
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between mt-2 text-xs text-emerald-600 font-medium">
                      <span>Đã áp dụng mã: {appliedCoupon.code}</span>
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="text-slate-400 hover:text-slate-600 underline text-[11px] cursor-pointer"
                      >
                        Gỡ bỏ
                      </button>
                    </div>
                  )}
                </form>

                {/* Grand Total */}
                <div className="pt-4 border-t border-slate-200">
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-base font-bold text-slate-900">Tổng thanh toán</span>
                    <div className="text-right">
                      <span className="text-2xl font-black text-blue-600 tracking-tight">
                        {formatVND(finalTotal)}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 text-right mb-5">
                    (Đã bao gồm VAT & đóng gói oxy chuyên dụng)
                  </p>

                  {/* Nút Thanh Toán */}
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(true)}
                    disabled={cart.items.length === 0}
                    className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-base transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Tiến hành thanh toán</span>
                  </button>
                </div>
              </div>

              {/* Trust badges sidebar */}
              <div className="bg-slate-100/80 rounded-2xl p-5 border border-slate-200/60 space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-900">Cam kết sống khỏe 100%:</strong> Cá được đóng bao oxy chuyên dụng và cách nhiệt đảm bảo sống khỏe an toàn.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-900">Giao nhanh 2 giờ:</strong> Áp dụng cho khu vực nội thành TP.HCM và Hà Nội.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-slate-900">Hỗ trợ 24/7:</strong> Hotline chăm sóc khách hàng 1900 6868 sẵn sàng tư vấn xử lý nước trước khi thả cá.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Delete Item Confirmation Dialog */}
      <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent className="max-w-md bg-white rounded-2xl p-6 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-slate-900">
              Xóa sản phẩm khỏi giỏ hàng?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              Bạn có chắc chắn muốn xóa &ldquo;{itemToDelete?.productName}&rdquo; khỏi giỏ hàng không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 flex gap-2">
            <AlertDialogCancel className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer">
              Giữ lại
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
            >
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Checkout Modal Dialog */}
      {isCheckoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsCheckoutOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Thông tin thanh toán & nhận hàng</h3>
                <p className="text-xs text-slate-500">Giao hàng đảm bảo nhiệt độ và oxy chuyên dụng</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Họ và tên người nhận <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Số điện thoại nhận hàng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0987654321"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Địa chỉ giao hàng chi tiết <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phương thức thanh toán
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                      formData.paymentMethod === 'cod'
                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={() => setFormData({ ...formData, paymentMethod: 'cod' })}
                      className="text-blue-600"
                    />
                    <span>Thanh toán COD khi nhận cá</span>
                  </label>

                  <label
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                      formData.paymentMethod === 'banking'
                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="banking"
                      checked={formData.paymentMethod === 'banking'}
                      onChange={() => setFormData({ ...formData, paymentMethod: 'banking' })}
                      className="text-blue-600"
                    />
                    <span>Chuyển khoản Ngân hàng (QR)</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-600">Tổng thanh toán:</span>
                <span className="text-xl font-bold text-blue-600">{formatVND(finalTotal)}</span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Xác nhận đặt hàng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isSuccessOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-1">Đặt hàng thành công!</h3>
            <p className="text-xs text-slate-500 mb-4">
              Mã đơn hàng: <strong className="text-blue-600 font-mono">{orderId}</strong>
            </p>

            <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-600 text-left space-y-2 mb-6">
              <p>
                <strong>Người nhận:</strong> {formData.fullName} ({formData.phone})
              </p>
              <p>
                <strong>Địa chỉ:</strong> {formData.address}
              </p>
              <p>
                <strong>Phương thức:</strong>{' '}
                {formData.paymentMethod === 'cod' ? 'Thanh toán tiền mặt khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng'}
              </p>
              <p className="text-blue-600 font-medium pt-1 border-t border-slate-200">
                Nhân viên chăm sóc eFish sẽ gọi điện xác nhận và hướng dẫn chuẩn bị nước trước khi giao hàng hỏa tốc.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsSuccessOpen(false)
                onNavigateTab?.('home')
              }}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-md cursor-pointer"
            >
              Về Trang chủ
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

