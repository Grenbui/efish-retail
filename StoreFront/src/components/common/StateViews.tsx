import React from 'react'
import { AlertCircle, PackageX, RefreshCw } from 'lucide-react'

// 1. Loading Skeleton Grid
export const LoadingGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-lg border border-slate-200 overflow-hidden animate-pulse flex flex-col"
        >
          {/* Image skeleton */}
          <div className="aspect-[4/3] bg-slate-200/70" />

          {/* Body skeleton - Phù hợp với ProductCard tối giản mới */}
          <div className="p-4 flex flex-col flex-1 gap-2">
            <div className="h-4 w-4/5 bg-slate-200 rounded" />
            <div className="h-3 w-1/2 bg-slate-200/50 rounded" />

            <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <div className="h-2 w-8 bg-slate-200/50 rounded" />
                <div className="h-4 w-16 bg-slate-200 rounded" />
              </div>
              <div className="h-7 w-16 bg-slate-200 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// 2. Empty State
interface EmptyStateProps {
  message?: string
  description?: string
  onReset?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  message = 'Không tìm thấy sản phẩm nào',
  description = 'Vui lòng thử tìm kiếm với từ khóa khác hoặc bỏ chọn bộ lọc danh mục.',
  onReset,
}) => {
  return (
    <div className="min-h-[380px] bg-white rounded-lg border border-slate-200 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-4 border border-slate-200">
        <PackageX className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-1">{message}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-5">{description}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-md transition-colors"
        >
          Đặt lại bộ lọc
        </button>
      )}
    </div>
  )
}

// 3. Error State
interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Không thể tải dữ liệu từ máy chủ API',
  onRetry,
}) => {
  return (
    <div className="min-h-[340px] bg-white rounded-lg border border-red-200 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4 border border-red-100">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-1">Đã xảy ra sự cố</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-5">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-md transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Thử lại kết nối</span>
        </button>
      )}
    </div>
  )
}
