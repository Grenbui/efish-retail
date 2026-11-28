import React, { useState } from 'react'
import type { CartResponse } from '@/types'
import { apiService } from '@/services/api'
import { HomePage } from '@/pages/HomePage'
import { ProductListPage } from '@/pages/ProductListPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { CartPage } from '@/pages/CartPage'

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'products' | 'cart'>('home')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [cart, setCart] = useState<CartResponse>(() => apiService.createInitialCart())

  const handleNavigateTab = (tabId: string) => {
    if (tabId === 'products') {
      setSelectedProductId(null)
      setCurrentPage('products')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (tabId === 'cart') {
      setSelectedProductId(null)
      setCurrentPage('cart')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (tabId === 'home') {
      setSelectedProductId(null)
      setCurrentPage('home')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (tabId === 'about') {
      setSelectedProductId(null)
      setCurrentPage('home')
      setTimeout(() => {
        const el = document.getElementById('about-section')
        if (el) {
          const yOffset = -70
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
          window.scrollTo({ top: y, behavior: 'smooth' })
        }
      }, 50)
    }
  }

  const handleOpenCart = () => {
    setSelectedProductId(null)
    setCurrentPage('cart')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNavigateToProducts = (categoryId?: string) => {
    setSelectedCategoryId(categoryId ?? null)
    setSelectedProductId(null)
    setCurrentPage('products')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (selectedProductId) {
    return (
      <ProductDetailPage
        productId={selectedProductId}
        cart={cart}
        setCart={setCart}
        onBack={() => setSelectedProductId(null)}
        onSelectProduct={(id) => setSelectedProductId(id)}
        onNavigateTab={handleNavigateTab}
        onOpenCart={handleOpenCart}
      />
    )
  }

  if (currentPage === 'cart') {
    return (
      <CartPage
        cart={cart}
        setCart={setCart}
        onNavigateTab={handleNavigateTab}
        onSelectProduct={(id) => setSelectedProductId(id)}
      />
    )
  }

  if (currentPage === 'products') {
    return (
      <ProductListPage
        cart={cart}
        setCart={setCart}
        onSelectProduct={(id) => setSelectedProductId(id)}
        onNavigateTab={handleNavigateTab}
        initialCategoryId={selectedCategoryId}
        onOpenCart={handleOpenCart}
      />
    )
  }

  return (
    <HomePage
      cart={cart}
      setCart={setCart}
      onSelectProduct={(id) => setSelectedProductId(id)}
      onNavigateToProducts={handleNavigateToProducts}
      onNavTabChange={handleNavigateTab}
      onOpenCart={handleOpenCart}
    />
  )
}
