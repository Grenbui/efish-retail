import React from 'react'
import { Minus, Plus } from 'lucide-react'

interface QuantitySelectorProps {
  quantity: number
  max: number
  onIncrease: () => void
  onDecrease: () => void
  disabled?: boolean
  size?: 'sm' | 'md'
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  max,
  onIncrease,
  onDecrease,
  disabled = false,
  size = 'md',
}) => {
  const isSm = size === 'sm'

  return (
    <div
      className={`inline-flex items-center rounded-md border border-slate-200 bg-white ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDecrease()
        }}
        disabled={disabled || quantity <= 0}
        aria-label="Giảm số lượng"
        className={`${
          isSm ? 'p-1' : 'p-1.5'
        } text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent rounded-l transition-colors`}
      >
        <Minus className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      </button>

      <span
        className={`font-semibold text-slate-900 select-none text-center ${
          isSm ? 'w-7 text-xs' : 'w-9 text-sm'
        }`}
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onIncrease()
        }}
        disabled={disabled || quantity >= max}
        aria-label="Tăng số lượng"
        className={`${
          isSm ? 'p-1' : 'p-1.5'
        } text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent rounded-r transition-colors`}
      >
        <Plus className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      </button>
    </div>
  )
}
