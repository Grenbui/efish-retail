import { Toaster as Sonner, type ToasterProps } from 'sonner'

export const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-white group-[.toaster]:text-slate-900 group-[.toaster]:border-slate-200 group-[.toaster]:shadow-sm font-sans text-xs',
          description: 'group-[.toast]:text-slate-500',
          actionButton:
            'group-[.toast]:bg-slate-900 group-[.toast]:text-white font-medium',
          cancelButton:
            'group-[.toast]:bg-slate-100 group-[.toast]:text-slate-600',
          success: 'group-[.toaster]:text-emerald-800 group-[.toaster]:border-emerald-200 group-[.toaster]:bg-emerald-50/50',
          error: 'group-[.toaster]:text-rose-800 group-[.toaster]:border-rose-200 group-[.toaster]:bg-rose-50/50',
        },
      }}
      {...props}
    />
  )
}
