import React from 'react'
import type { CartItemResponse } from '@/types'
import { formatVND } from '@/lib/utils'

interface CartItemPopupProps {
  item: CartItemResponse
}

export const CartItem_popup: React.FC<CartItemPopupProps> = ({ item }) => {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-b-0">
      {/* 1. Hình ảnh sản phẩm (thumbnail) */}
      <div className="w-10 h-10 rounded bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.productName}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-[9px] text-slate-400">eFish</span>
        )}
      </div>

      {/* 2. Tên sản phẩm */}
      <div className="flex-1 min-w-0">
        <h5 className="text-xs font-medium text-slate-900 truncate leading-snug">
          {item.productName}
        </h5>
        <span className="text-[11px] text-slate-400">
          SL: {item.quantity}
        </span>
      </div>

      {/* 3. Tổng số tiền của riêng loại sản phẩm đó (đơn giá × số lượng) */}
      <div className="text-right shrink-0">
        <span className="text-xs font-semibold text-slate-900">
          {formatVND(item.subTotal ?? item.productPrice * item.quantity)}
        </span>
      </div>
    </div>
  )
}
