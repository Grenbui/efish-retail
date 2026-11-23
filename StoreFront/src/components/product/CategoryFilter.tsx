import React from 'react'
import type { CategoryResponse } from '@/types'

interface CategoryFilterProps {
  categories: CategoryResponse[]
  selectedCategoryId: string | null
  onSelectCategory: (id: string | null) => void
  totalCount: number
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  totalCount,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {/* Tab: Tất cả */}
      <button
        type="button"
        onClick={() => onSelectCategory(null)}
        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors border ${
          selectedCategoryId === null
            ? 'bg-slate-900 text-white border-slate-900'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        Tất cả ({totalCount})
      </button>

      {/* Tabs theo từng Category từ DTO CategoryResponse */}
      {categories.map((cat) => {
        const isSelected = selectedCategoryId === cat.categoryId
        return (
          <button
            key={cat.categoryId}
            type="button"
            onClick={() => onSelectCategory(cat.categoryId)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors border ${
              isSelected
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {cat.categoryName}
          </button>
        )
      })}
    </div>
  )
}
