import React, { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Sparkles, ShieldCheck, Truck, Headphones, ArrowRight } from 'lucide-react'

interface SlideItem {
  id: number
  badge: string
  title: string
  highlight: string
  description: string
  primaryCtaText: string
  primaryCtaAnchor: string
  secondaryCtaText: string
  secondaryCtaAnchor: string
  imageUrl: string
  tagColor: string
}

const SLIDES: SlideItem[] = [
  {
    id: 1,
    badge: 'Đẳng cấp hồ kính 2026',
    title: 'Thế Giới Cá Cảnh &',
    highlight: 'Nghệ Thuật Thủy Sinh',
    description:
      'Tuyển chọn các dòng cá thủy sinh bơi đàn, cá đĩa, cá betta nhập khẩu khỏe mạnh, màu sắc rực rỡ và sức sống bền bỉ cho không gian của bạn.',
    primaryCtaText: 'Khám phá sản phẩm',
    primaryCtaAnchor: 'products',
    secondaryCtaText: 'Sản phẩm mới về',
    secondaryCtaAnchor: 'new-arrivals-section',
    imageUrl:
      'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=1400&auto=format&fit=crop&q=85',
    tagColor: 'from-blue-600 to-cyan-500',
  },
  {
    id: 2,
    badge: 'Dòng cá hoàng gia',
    title: 'Cá Betta & Guppy Tuyển',
    highlight: 'Sắc Màu Kỳ Diệu',
    description:
      'Vây xòe căng tròn 180 độ, màu sắc phong phú từ Halfmoon Dumbo tai voi đến Guppy Full Red Koi thuần chủng mang lại may mắn và tài lộc.',
    primaryCtaText: 'Xem Cá Bán Chạy',
    primaryCtaAnchor: 'best-sellers-section',
    secondaryCtaText: 'Tất cả sản phẩm',
    secondaryCtaAnchor: 'products',
    imageUrl:
      'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=1400&auto=format&fit=crop&q=85',
    tagColor: 'from-purple-600 to-pink-500',
  },
  {
    id: 3,
    badge: 'Hệ sinh thái tự nhiên',
    title: 'Cây Cảnh Thủy Sinh &',
    highlight: 'Phụ Kiện Bể Cá Cao Cấp',
    description:
      'Ráy Nana Petite, Bucep đột biến cùng hệ thống đèn quang phổ WRGB, lọc thùng siêu êm giúp kiến tạo khu rừng thủy sinh mini ngay tại nhà.',
    primaryCtaText: 'Xem sản phẩm',
    primaryCtaAnchor: 'products',
    secondaryCtaText: 'Sản phẩm bán chạy',
    secondaryCtaAnchor: 'best-sellers-section',
    imageUrl:
      'https://images.unsplash.com/photo-1548407260-da850faa41e3?w=1400&auto=format&fit=crop&q=85',
    tagColor: 'from-emerald-600 to-teal-500',
  },
]

interface HeroSliderProps {
  onNavigate?: (target: string) => void
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ onNavigate }) => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
  }, [])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
  }, [])

  // Tự động chuyển slide sau mỗi 5 giây
  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      nextSlide()
    }, 5000)
    return () => clearInterval(timer)
  }, [nextSlide, isPaused])

  const handleCtaClick = (target: string) => {
    if (target === 'products') {
      if (onNavigate) {
        onNavigate('products')
      }
      return
    }

    const el = document.getElementById(target)
    if (el) {
      const yOffset = -70
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }

  const slide = SLIDES[currentSlide]

  return (
    <div
      id="hero-section"
      className="relative w-full overflow-hidden bg-slate-950 text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Images with Crossfade Animation */}
      <div className="relative h-[480px] sm:h-[540px] md:h-[580px] w-full">
        {SLIDES.map((item, index) => {
          const isActive = index === currentSlide
          return (
            <div
              key={item.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              {/* Background image with subtle zoom animation */}
              <img
                src={item.imageUrl}
                alt={item.title}
                className={`w-full h-full object-cover transform transition-transform duration-7000 ease-out ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
              />
              {/* Gradient overlays for readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />
            </div>
          )
        })}

        {/* Content Overlay */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="max-w-2xl py-12">
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-blue-200 mb-4 animate-in fade-in duration-500">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{slide.badge}</span>
            </div>

            {/* Title with Gradient highlight */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white mb-4 drop-shadow-md">
              {slide.title} <br className="hidden sm:inline" />
              <span className={`bg-gradient-to-r ${slide.tagColor} bg-clip-text text-transparent`}>
                {slide.highlight}
              </span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base md:text-lg text-slate-200 leading-relaxed mb-8 max-w-xl line-clamp-3 sm:line-clamp-none">
              {slide.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCtaClick(slide.primaryCtaAnchor)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg hover:shadow-blue-500/30 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>{slide.primaryCtaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleCtaClick(slide.secondaryCtaAnchor)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-medium text-sm transition-all cursor-pointer"
              >
                <span>{slide.secondaryCtaText}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Previous / Next Arrow Controls */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Slide trước"
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-900/40 hover:bg-slate-900/80 backdrop-blur-md border border-white/10 text-white transition-all cursor-pointer focus:outline-none"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Slide tiếp theo"
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-slate-900/40 hover:bg-slate-900/80 backdrop-blur-md border border-white/10 text-white transition-all cursor-pointer focus:outline-none"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Indicator Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {SLIDES.map((_, index) => {
            const isActive = index === currentSlide
            return (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Đi tới slide ${index + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? 'w-8 h-2 bg-blue-500'
                    : 'w-2 h-2 bg-white/40 hover:bg-white/80'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* Trust Badges Strip */}
      {/* <div className="bg-slate-900 border-t border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-3 text-slate-300">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Cá Khỏe 100%</p>
              <p className="text-[11px] text-slate-400">Bảo hành sống khi giao nhận</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-300">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Giao Hỏa Tốc</p>
              <p className="text-[11px] text-slate-400">Đóng gói oxy chuyên dụng 2h</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-300">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Tư Vấn Hồ Kính</p>
              <p className="text-[11px] text-slate-400">Hỗ trợ setup & chăm sóc trọn đời</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-300">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-white">Nguồn Gốc Uy Tín</p>
              <p className="text-[11px] text-slate-400">Tuyển chọn trại giống chuẩn gen</p>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  )
}
