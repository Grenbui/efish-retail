import type {
  ProductResponse,
  ProductVariantResponse,
  CategoryResponse,
  InventoryStockResponse,
  ProductWithStock,
  CartResponse,
} from '@/types'

// Dữ liệu danh mục cá cảnh, cây cảnh, phụ kiện
const MOCK_CATEGORIES: CategoryResponse[] = [
  {
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    categoryDescription: 'Các dòng cá bơi đàn, cá dọn bể cho hồ thủy sinh',
  },
  {
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    categoryDescription: 'Cá cảnh nước ngọt màu sắc sặc sỡ, đuôi vây xòe đẹp',
  },
  {
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    categoryDescription: 'Cá đĩa, cá rồng, cá thần tiên kích thước vừa và lớn',
  },
  {
    categoryId: 'c104-uuid',
    categoryName: 'Tép & Sinh Vật Cảnh',
    categoryDescription: 'Tép kiểng, ốc cảnh dọn rêu và cân bằng sinh thái',
  },
  {
    categoryId: 'c105-uuid',
    categoryName: 'Cây Cảnh Thủy Sinh',
    categoryDescription: 'Cây cắt cắm, ráy lá nhỏ, tiêu thảo, rêu thủy sinh tự nhiên',
  },
  {
    categoryId: 'c106-uuid',
    categoryName: 'Phụ Kiện Bể Cá',
    categoryDescription: 'Đèn LED WRGB, lọc thùng, máy sủi oxy, thức ăn dinh dưỡng',
  },
]

const MOCK_PRODUCTS: ProductResponse[] = [
  // Cá cảnh mới & bán chạy
  {
    productId: 'p01-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    productName: 'Cá Neon Vua (Cardinal Tetra)',
    productDescription: 'Dòng cá bơi đàn dạ quang xanh đỏ tuyệt đẹp, thích hợp nuôi theo đàn từ 10-20 con trong bể thủy sinh.',
    imageUrl: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 15000,
    maxPrice: 25000,
    variants: [
      {
        variantId: 'v01-s-uuid',
        productId: 'p01-uuid',
        sku: 'FISH-NEON-S',
        variantGroup: 'Kích cỡ',
        variantName: 'Size S (2 - 2.5cm)',
        sellingPrice: 15000,
        isDefault: true,
        active: true,
      },
      {
        variantId: 'v01-m-uuid',
        productId: 'p01-uuid',
        sku: 'FISH-NEON-M',
        variantGroup: 'Kích cỡ',
        variantName: 'Size M (3 - 3.5cm)',
        sellingPrice: 25000,
        isDefault: false,
        active: true,
      },
    ],
    isBestSeller: true,
    soldCount: 840,
    rating: 4.9,
    createdAt: '2026-11-20T10:00:00Z',
  },
  {
    productId: 'p02-uuid',
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    productName: 'Cá Betta Halfmoon Dumbo Thái Lan',
    productDescription: 'Vây xòe 180 độ hình bán nguyệt, tai bơi lớn màu trắng tuyết thanh lịch, dáng bơi uyển chuyển.',
    imageUrl: 'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 180000,
    maxPrice: 180000,
    variants: [
      {
        variantId: 'v02-m-uuid',
        productId: 'p02-uuid',
        sku: 'FISH-BETTA-HM',
        variantGroup: 'Kích cỡ',
        variantName: 'Size M (4 - 5cm)',
        sellingPrice: 180000,
        isDefault: true,
        active: true,
      },
    ],
    isBestSeller: true,
    isNew: true,
    soldCount: 320,
    rating: 5.0,
    createdAt: '2026-11-22T08:30:00Z',
  },
  {
    productId: 'p03-uuid',
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    productName: 'Cá Guppy Full Red Koi Gen Tuyển',
    productDescription: 'Thân đỏ rực rỡ, tai bơi bướm, khỏe mạnh, dễ thích nghi và sinh sản trong môi trường nước ổn định.',
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 75000,
    maxPrice: 75000,
    variants: [
      {
        variantId: 'v03-pair-uuid',
        productId: 'p03-uuid',
        sku: 'FISH-GUPPY-KOI',
        variantGroup: 'Quy cách',
        variantName: 'Cặp trống mái (3cm)',
        sellingPrice: 75000,
        isDefault: true,
        active: true,
      },
    ],
    isBestSeller: true,
    soldCount: 512,
    rating: 4.8,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    productId: 'p04-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    productName: 'Cá Đĩa Đỏ Red Melon King',
    productDescription: 'Mệnh danh là nhất đại mỹ ngư hồ kính, thân hình tròn dẹt, màu sắc đỏ cam đồng đều quý phái.',
    imageUrl: 'https://images.unsplash.com/photo-1520315342629-6ea920342047?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 450000,
    maxPrice: 450000,
    variants: [
      {
        variantId: 'v04-l-uuid',
        productId: 'p04-uuid',
        sku: 'FISH-DISCUS-RD',
        variantGroup: 'Kích cỡ',
        variantName: 'Size L (8 - 10cm)',
        sellingPrice: 450000,
        isDefault: true,
        active: true,
      },
    ],
    isBestSeller: true,
    soldCount: 190,
    rating: 4.9,
    createdAt: '2026-11-18T14:00:00Z',
  },
  {
    productId: 'p05-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    productName: 'Cá Chuột Oto (Otocinclus) Diệt Rêu',
    productDescription: 'Chuyên gia diệt rêu hại thân mềm kính hồ thủy sinh hàng đầu, bản tính hiền lành hòa đồng.',
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 35000,
    maxPrice: 35000,
    variants: [
      {
        variantId: 'v05-s-uuid',
        productId: 'p05-uuid',
        sku: 'FISH-OTOCIN-01',
        variantGroup: 'Kích cỡ',
        variantName: 'Size S (2.5cm)',
        sellingPrice: 35000,
        isDefault: true,
        active: true,
      },
    ],
    isNew: true,
    soldCount: 420,
    rating: 4.7,
    createdAt: '2026-11-21T11:00:00Z',
  },
  {
    productId: 'p06-uuid',
    categoryId: 'c104-uuid',
    categoryName: 'Tép & Sinh Vật Cảnh',
    productName: 'Tép Cảnh Red Cherry Đỏ Đậm Super',
    productDescription: 'Tép kiểng màu đỏ tươi sáng, chăm chỉ ăn thức ăn thừa và rêu hại, giúp hồ thủy sinh luôn sạch bóng.',
    imageUrl: 'https://images.unsplash.com/photo-1584282479268-8095b2933be3?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 120000,
    maxPrice: 120000,
    variants: [
      {
        variantId: 'v06-10-uuid',
        productId: 'p06-uuid',
        sku: 'SHRIMP-CHERRY-01',
        variantGroup: 'Quy cách',
        variantName: 'Set 10 con (1.2 - 1.5cm)',
        sellingPrice: 120000,
        isDefault: true,
        active: true,
      },
    ],
    isBestSeller: true,
    soldCount: 680,
    rating: 4.9,
    createdAt: '2026-11-19T07:45:00Z',
  },
  {
    productId: 'p07-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    productName: 'Cá Thần Tiên Ai Cập (Altum Orinoco)',
    productDescription: 'Dáng bơi kiêu hãnh, vây lưng và vây bụng kéo dài thanh thoát. Hàng nhập khẩu tuyển chọn cao cấp.',
    imageUrl: 'https://images.unsplash.com/photo-1548407260-da850faa41e3?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 850000,
    maxPrice: 850000,
    variants: [
      {
        variantId: 'v07-xl-uuid',
        productId: 'p07-uuid',
        sku: 'FISH-ALTUM-ANGEL',
        variantGroup: 'Kích cỡ',
        variantName: 'Size XL (12 - 14cm)',
        sellingPrice: 850000,
        isDefault: true,
        active: true,
      },
    ],
    isNew: true,
    soldCount: 88,
    rating: 5.0,
    createdAt: '2026-11-23T06:00:00Z',
  },
  {
    productId: 'p08-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    productName: 'Cá Tam Giác (Harlequin Rasbora)',
    productDescription: 'Mảng tam giác đen ánh xanh trên thân màu cam đồng, bơi theo đàn đồng điệu và cực kỳ dạn người.',
    imageUrl: 'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 18000,
    maxPrice: 18000,
    variants: [
      {
        variantId: 'v08-s-uuid',
        productId: 'p08-uuid',
        sku: 'FISH-RASBORA-HL',
        variantGroup: 'Kích cỡ',
        variantName: 'Size S (2cm)',
        sellingPrice: 18000,
        isDefault: true,
        active: true,
      },
    ],
    isNew: true,
    soldCount: 310,
    rating: 4.8,
    createdAt: '2026-11-22T15:00:00Z',
  },
  {
    productId: 'p09-uuid',
    categoryId: 'c105-uuid',
    categoryName: 'Cây Cảnh Thủy Sinh',
    productName: 'Ráy Nana Petite Gắn Giá Thể',
    productDescription: 'Dòng cây thủy sinh cao cấp lá xanh nhỏ bóng đẹp, sức sống bền bỉ, không cần CO2 nhiều.',
    imageUrl: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 85000,
    maxPrice: 85000,
    variants: [
      {
        variantId: 'v09-uuid',
        productId: 'p09-uuid',
        sku: 'PLANT-ANUBIAS-NP',
        variantGroup: 'Quy cách',
        variantName: 'Bụi 10-15 lá',
        sellingPrice: 85000,
        isDefault: true,
        active: true,
      },
    ],
    isNew: true,
    isBestSeller: true,
    soldCount: 430,
    rating: 4.9,
    createdAt: '2026-11-23T04:00:00Z',
  },
  {
    productId: 'p10-uuid',
    categoryId: 'c105-uuid',
    categoryName: 'Cây Cảnh Thủy Sinh',
    productName: 'Bucephalandra Brownie Ghost Đột Biến',
    productDescription: 'Dòng bucep danh tiếng với ánh tím ánh kim ngọc lam ma mị, phát triển chậm và quý phái.',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 220000,
    maxPrice: 220000,
    variants: [
      {
        variantId: 'v10-uuid',
        productId: 'p10-uuid',
        sku: 'PLANT-BUCE-01',
        variantGroup: 'Quy cách',
        variantName: 'Ngọn 5-7 lá',
        sellingPrice: 220000,
        isDefault: true,
        active: true,
      },
    ],
    isNew: true,
    soldCount: 160,
    rating: 5.0,
    createdAt: '2026-11-22T12:00:00Z',
  },
  {
    productId: 'p11-uuid',
    categoryId: 'c106-uuid',
    categoryName: 'Phụ Kiện Bể Cá',
    productName: 'Đèn Thủy Sinh WRGB Chuyên Dụng App Pro',
    productDescription: 'Quang phổ tối ưu kích màu cá và phát triển cây thủy sinh rực rỡ, điều khiển qua Bluetooth app điện thoại.',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 750000,
    maxPrice: 950000,
    variants: [
      {
        variantId: 'v11-45-uuid',
        productId: 'p11-uuid',
        sku: 'ACC-LIGHT-45',
        variantGroup: 'Kích thước bể',
        variantName: 'Chiều dài 45cm',
        sellingPrice: 750000,
        isDefault: false,
        active: true,
      },
      {
        variantId: 'v11-60-uuid',
        productId: 'p11-uuid',
        sku: 'ACC-LIGHT-60',
        variantGroup: 'Kích thước bể',
        variantName: 'Chiều dài 60cm',
        sellingPrice: 950000,
        isDefault: true,
        active: true,
      },
    ],
    isBestSeller: true,
    soldCount: 290,
    rating: 4.9,
    createdAt: '2026-11-17T10:00:00Z',
  },
  {
    productId: 'p12-uuid',
    categoryId: 'c106-uuid',
    categoryName: 'Phụ Kiện Bể Cá',
    productName: 'Lọc Thùng Thủy Sinh Siêu Êm Tiết Kiệm Điện',
    productDescription: 'Hệ thống lọc tuần hoàn đa tầng giữ nước trong vắt pha lê, vận hành êm ái tuyệt đối.',
    imageUrl: 'https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=600&auto=format&fit=crop&q=80',
    active: true,
    minPrice: 680000,
    maxPrice: 890000,
    variants: [
      {
        variantId: 'v12-15w-uuid',
        productId: 'p12-uuid',
        sku: 'ACC-FILTER-15W',
        variantGroup: 'Công suất',
        variantName: '15W (Bể 60-90cm)',
        sellingPrice: 680000,
        isDefault: true,
        active: true,
      },
      {
        variantId: 'v12-25w-uuid',
        productId: 'p12-uuid',
        sku: 'ACC-FILTER-25W',
        variantGroup: 'Công suất',
        variantName: '25W (Bể 90-120cm)',
        sellingPrice: 890000,
        isDefault: false,
        active: true,
      },
    ],
    isNew: true,
    soldCount: 215,
    rating: 4.8,
    createdAt: '2026-11-21T16:00:00Z',
  },
]

// Mock tồn kho theo Variant ID
const MOCK_STOCKS: Record<string, number> = {
  'v01-s-uuid': 45,
  'v01-m-uuid': 20,
  'v02-m-uuid': 18,
  'v03-pair-uuid': 25,
  'v04-l-uuid': 10,
  'v05-s-uuid': 30,
  'v06-10-uuid': 60,
  'v07-xl-uuid': 12,
  'v08-s-uuid': 35,
  'v09-uuid': 40,
  'v10-uuid': 15,
  'v11-45-uuid': 12,
  'v11-60-uuid': 20,
  'v12-15w-uuid': 16,
  'v12-25w-uuid': 8,
}

export function getDefaultVariant(product: ProductResponse): ProductVariantResponse | undefined {
  if (!product.variants || product.variants.length === 0) return undefined
  return (
    product.variants.find((v) => v.isDefault && v.active) ||
    product.variants.find((v) => v.active) ||
    product.variants[0]
  )
}

async function attachVariantStocks(product: ProductResponse): Promise<ProductWithStock> {
  const variantsWithStock = await Promise.all(
    (product.variants || []).map(async (v) => {
      try {
        const stockRes = await fetch(`/api/inventory/stock/${v.variantId}`, {
          signal: AbortSignal.timeout(1500),
        })
        if (stockRes.ok) {
          const stockData: InventoryStockResponse = await stockRes.json()
          return { ...v, availableQty: stockData.availableQty }
        }
      } catch {
        // fallback
      }
      return { ...v, availableQty: MOCK_STOCKS[v.variantId] ?? 15 }
    })
  )

  const totalQty = variantsWithStock.reduce((sum, v) => sum + (v.availableQty ?? 0), 0)
  return {
    ...product,
    variants: variantsWithStock,
    availableQty: totalQty,
  }
}

export const apiService = {
  async getCategories(): Promise<CategoryResponse[]> {
    try {
      const res = await fetch('/api/categories', { signal: AbortSignal.timeout(2500) })
      if (!res.ok) throw new Error('Failed to fetch categories')
      const data = await res.json()
      return data.length > 0 ? data : MOCK_CATEGORIES
    } catch {
      return MOCK_CATEGORIES
    }
  },

  async getProducts(): Promise<ProductWithStock[]> {
    try {
      const res = await fetch('/api/products', { signal: AbortSignal.timeout(2500) })
      if (!res.ok) throw new Error('Failed to fetch products')
      const products: ProductResponse[] = await res.json()
      const productsWithStock = await Promise.all(products.map(attachVariantStocks))
      return productsWithStock.length > 0 ? productsWithStock : this.getMockProductsWithStock()
    } catch {
      return this.getMockProductsWithStock()
    }
  },

  async getProductById(id: string): Promise<ProductWithStock | null> {
    try {
      const res = await fetch(`/api/product/${id}`, { signal: AbortSignal.timeout(2500) })
      if (res.ok) {
        const product: ProductResponse = await res.json()
        return await attachVariantStocks(product)
      }
    } catch {
      // fallback
    }

    const mock = MOCK_PRODUCTS.find((p) => p.productId === id)
    if (mock) {
      const variantsWithStock = mock.variants.map((v) => ({
        ...v,
        availableQty: MOCK_STOCKS[v.variantId] ?? 15,
      }))
      const totalQty = variantsWithStock.reduce((sum, v) => sum + (v.availableQty ?? 0), 0)
      return {
        ...mock,
        variants: variantsWithStock,
        availableQty: totalQty,
      }
    }
    return null
  },

  getMockProductsWithStock(): ProductWithStock[] {
    return MOCK_PRODUCTS.map((p) => {
      const variantsWithStock = p.variants.map((v) => ({
        ...v,
        availableQty: MOCK_STOCKS[v.variantId] ?? 15,
      }))
      const totalQty = variantsWithStock.reduce((sum, v) => sum + (v.availableQty ?? 0), 0)
      return {
        ...p,
        variants: variantsWithStock,
        availableQty: totalQty,
      }
    })
  },

  async getNewArrivals(): Promise<ProductWithStock[]> {
    const all = await this.getProducts()
    const newItems = all.filter((p) => p.isNew)
    return newItems.length > 0 ? newItems : all.slice(0, 4)
  },

  async getBestSellers(): Promise<ProductWithStock[]> {
    const all = await this.getProducts()
    const bestItems = all.filter((p) => p.isBestSeller)
    return bestItems.length > 0 ? bestItems : all.slice(0, 4)
  },

  createInitialCart(): CartResponse {
    return {
      cartId: 'cart-session-001',
      sessionId: 'session-' + Math.random().toString(36).substring(2, 9),
      items: [],
      totalAmount: 0,
      totalQuantity: 0,
    }
  },
}
