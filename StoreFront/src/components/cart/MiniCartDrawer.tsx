import React, { useState } from 'react'
import { X, Trash2, ShoppingBag } from 'lucide-react'
import type { CartResponse, CartItemResponse } from '@/types'
import { formatVND } from '@/lib/utils'
import { QuantitySelector } from '@/components/common/QuantitySelector'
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

interface MiniCartDrawerProps {
  isOpen: boolean
  onClose: () => void
  cart: CartResponse
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemoveItem: (productId: string) => void
}

export const MiniCartDrawer: React.FC<MiniCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  // Quản lý sản phẩm đang được chọn để xác nhận xóa
  const [itemToDelete, setItemToDelete] = useState<CartItemResponse | null>(null)

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-xl flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-slate-700" />
                <h2 className="text-base font-semibold text-slate-900">
                  Giỏ hàng của bạn ({cart.totalQuantity})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng giỏ hàng"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Item List */}
            <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mb-3" />
                  <p className="text-sm font-medium text-slate-800">Giỏ hàng đang trống</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Hãy thêm một số sản phẩm cá cảnh vào giỏ hàng để bắt đầu.
                  </p>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.productId} className="py-4 first:pt-0 last:pb-0 flex gap-3">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-md bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">eFish</span>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-slate-900 line-clamp-1">
                            {item.productName}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setItemToDelete(item)}
                            aria-label="Xóa sản phẩm"
                            className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.variantName && (
                          <span className="inline-block text-[11px] text-sky-700 font-medium mt-0.5">
                            {item.variantName}
                          </span>
                        )}

                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatVND(item.productPrice)}
                        </p>
                      </div>

                      {/* Quantity controls & SubTotal */}
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-50">
                        <QuantitySelector
                          size="sm"
                          quantity={item.quantity}
                          max={99}
                          onIncrease={() => onUpdateQuantity(item.variantId, item.quantity + 1)}
                          onDecrease={() => {
                            if (item.quantity === 1) {
                              // Nếu đang là 1 mà bấm giảm -> kích hoạt hộp thoại xác nhận xóa
                              setItemToDelete(item)
                            } else {
                              onUpdateQuantity(item.variantId, item.quantity - 1)
                            }
                          }}
                        />
                        <span className="text-xs font-bold text-slate-900">
                          {formatVND(item.subTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary - Đã loại bỏ nút "Xóa giỏ" */}
            {cart.items.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Số lượng sản phẩm</span>
                  <span className="font-medium text-slate-800">{cart.totalQuantity}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">Tổng tiền tạm tính</span>
                  <span className="font-bold text-base text-slate-900">
                    {formatVND(cart.totalAmount)}
                  </span>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => alert('Chức năng đặt hàng sẽ kết nối tiếp theo!')}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors text-center cursor-pointer"
                  >
                    Tiến hành đặt hàng
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alert Dialog xác nhận xóa sản phẩm */}
      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(open) => {
          if (!open) setItemToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa sản phẩm khỏi giỏ hàng?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa{' '}
              <span className="font-semibold text-slate-800">
                "{itemToDelete?.productName}"
              </span>{' '}
              khỏi giỏ hàng không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (itemToDelete) {
                  onRemoveItem(itemToDelete.variantId)
                  setItemToDelete(null)
                }
              }}
            >
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
