import type {
  ProductResponse,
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
    sku: 'FISH-NEON-01',
    productName: 'Cá Neon Vua (Cardinal Tetra)',
    productDescription: 'Dòng cá bơi đàn dạ quang xanh đỏ tuyệt đẹp, thích hợp nuôi theo đàn từ 10-20 con trong bể thủy sinh.',
    sizeLabel: 'Size S (2 - 2.5cm)',
    sellingPrice: 15000,
    imageUrl: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&auto=format&fit=crop&q=80',
    active: true,
    isBestSeller: true,
    soldCount: 840,
    rating: 4.9,
    createdAt: '2026-11-20T10:00:00Z',
  },
  {
    productId: 'p02-uuid',
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    sku: 'FISH-BETTA-HM',
    productName: 'Cá Betta Halfmoon Dumbo Thái Lan',
    productDescription: 'Vây xòe 180 độ hình bán nguyệt, tai bơi lớn màu trắng tuyết thanh lịch, dáng bơi uyển chuyển.',
    sizeLabel: 'Size M (4 - 5cm)',
    sellingPrice: 180000,
    imageUrl: 'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=600&auto=format&fit=crop&q=80',
    active: true,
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
    sku: 'FISH-GUPPY-KOI',
    productName: 'Cá Guppy Full Red Koi Gen Tuyển',
    productDescription: 'Thân đỏ rực rỡ, tai bơi bướm, khỏe mạnh, dễ thích nghi và sinh sản trong môi trường nước ổn định.',
    sizeLabel: 'Cặp trống mái (3cm)',
    sellingPrice: 75000,
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
    active: true,
    isBestSeller: true,
    soldCount: 512,
    rating: 4.8,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    productId: 'p04-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    sku: 'FISH-DISCUS-RD',
    productName: 'Cá Đĩa Đỏ Red Melon King',
    productDescription: 'Mệnh danh là nhất đại mỹ ngư hồ kính, thân hình tròn dẹt, màu sắc đỏ cam đồng đều quý phái.',
    sizeLabel: 'Size L (8 - 10cm)',
    sellingPrice: 450000,
    imageUrl: 'https://images.unsplash.com/photo-1520315342629-6ea920342047?w=600&auto=format&fit=crop&q=80',
    active: true,
    isBestSeller: true,
    soldCount: 190,
    rating: 4.9,
    createdAt: '2026-11-18T14:00:00Z',
  },
  {
    productId: 'p05-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    sku: 'FISH-OTOCIN-01',
    productName: 'Cá Chuột Oto (Otocinclus) Diệt Rêu',
    productDescription: 'Chuyên gia diệt rêu hại thân mềm kính hồ thủy sinh hàng đầu, bản tính hiền lành hòa đồng.',
    sizeLabel: 'Size S (2.5cm)',
    sellingPrice: 35000,
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&auto=format&fit=crop&q=80',
    active: true,
    isNew: true,
    soldCount: 420,
    rating: 4.7,
    createdAt: '2026-11-21T11:00:00Z',
  },
  {
    productId: 'p06-uuid',
    categoryId: 'c104-uuid',
    categoryName: 'Tép & Sinh Vật Cảnh',
    sku: 'SHRIMP-CHERRY-01',
    productName: 'Tép Cảnh Red Cherry Đỏ Đậm Super',
    productDescription: 'Tép kiểng màu đỏ tươi sáng, chăm chỉ ăn thức ăn thừa và rêu hại, giúp hồ thủy sinh luôn sạch bóng.',
    sizeLabel: 'Set 10 con (1.2 - 1.5cm)',
    sellingPrice: 120000,
    imageUrl: 'https://images.unsplash.com/photo-1584282479268-8095b2933be3?w=600&auto=format&fit=crop&q=80',
    active: true,
    isBestSeller: true,
    soldCount: 680,
    rating: 4.9,
    createdAt: '2026-11-19T07:45:00Z',
  },
  {
    productId: 'p07-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    sku: 'FISH-ALTUM-ANGEL',
    productName: 'Cá Thần Tiên Ai Cập (Altum Orinoco)',
    productDescription: 'Dáng bơi kiêu hãnh, vây lưng và vây bụng kéo dài thanh thoát. Hàng nhập khẩu tuyển chọn cao cấp.',
    sizeLabel: 'Size XL (12 - 14cm)',
    sellingPrice: 850000,
    imageUrl: 'https://images.unsplash.com/photo-1548407260-da850faa41e3?w=600&auto=format&fit=crop&q=80',
    active: true,
    isNew: true,
    soldCount: 88,
    rating: 5.0,
    createdAt: '2026-11-23T06:00:00Z',
  },
  {
    productId: 'p08-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    sku: 'FISH-RASBORA-HL',
    productName: 'Cá Tam Giác (Harlequin Rasbora)',
    productDescription: 'Mảng tam giác đen ánh xanh trên thân màu cam đồng, bơi theo đàn đồng điệu và cực kỳ dạn người.',
    sizeLabel: 'Size S (2cm)',
    sellingPrice: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=600&auto=format&fit=crop&q=80',
    active: true,
    isNew: true,
    soldCount: 310,
    rating: 4.8,
    createdAt: '2026-11-22T15:00:00Z',
  },

  // Cây cảnh thủy sinh
  {
    productId: 'p09-uuid',
    categoryId: 'c105-uuid',
    categoryName: 'Cây Cảnh Thủy Sinh',
    sku: 'PLANT-ANUBIAS-NP',
    productName: 'Ráy Nana Petite Gắn Giá Thể',
    productDescription: 'Dòng cây thủy sinh cao cấp lá xanh nhỏ bóng đẹp, sức sống bền bỉ, không cần CO2 nhiều.',
    sizeLabel: 'Bụi 10-15 lá',
    sellingPrice: 85000,
    imageUrl: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=600&auto=format&fit=crop&q=80',
    active: true,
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
    sku: 'PLANT-BUCE-01',
    productName: 'Bucephalandra Brownie Ghost Đột Biến',
    productDescription: 'Dòng bucep danh tiếng với ánh tím ánh kim ngọc lam ma mị, phát triển chậm và quý phái.',
    sizeLabel: 'Ngọn 5-7 lá cạn/nước',
    sellingPrice: 220000,
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    active: true,
    isNew: true,
    soldCount: 160,
    rating: 5.0,
    createdAt: '2026-11-22T12:00:00Z',
  },

  // Phụ kiện bể cá
  {
    productId: 'p11-uuid',
    categoryId: 'c106-uuid',
    categoryName: 'Phụ Kiện Bể Cá',
    sku: 'ACC-LIGHT-WRGB',
    productName: 'Đèn Thủy Sinh WRGB Chuyên Dụng App Pro',
    productDescription: 'Quang phổ tối ưu kích màu cá và phát triển cây thủy sinh rực rỡ, điều khiển qua Bluetooth app điện thoại.',
    sizeLabel: 'Chiều dài 60cm',
    sellingPrice: 950000,
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
    active: true,
    isBestSeller: true,
    soldCount: 290,
    rating: 4.9,
    createdAt: '2026-11-17T10:00:00Z',
  },
  {
    productId: 'p12-uuid',
    categoryId: 'c106-uuid',
    categoryName: 'Phụ Kiện Bể Cá',
    sku: 'ACC-FILTER-CANISTER',
    productName: 'Lọc Thùng Thủy Sinh Siêu Êm Tiết Kiệm Điện',
    productDescription: 'Hệ thống lọc tuần hoàn đa tầng giữ nước trong vắt pha lê, vận hành êm ái tuyệt đối.',
    sizeLabel: 'Công suất 15W (Bể 60-90cm)',
    sellingPrice: 680000,
    imageUrl: 'https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=600&auto=format&fit=crop&q=80',
    active: true,
    isNew: true,
    soldCount: 215,
    rating: 4.8,
    createdAt: '2026-11-21T16:00:00Z',
  },
]

// Mock tồn kho theo Product ID
const MOCK_STOCKS: Record<string, number> = {
  'p01-uuid': 45,
  'p02-uuid': 18,
  'p03-uuid': 25,
  'p04-uuid': 10,
  'p05-uuid': 30,
  'p06-uuid': 60,
  'p07-uuid': 12,
  'p08-uuid': 35,
  'p09-uuid': 40,
  'p10-uuid': 15,
  'p11-uuid': 20,
  'p12-uuid': 16,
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
      
      const productsWithStock = await Promise.all(
        products.map(async (p) => {
          try {
            const stockRes = await fetch(`/api/inventory/stock/${p.productId}`, { signal: AbortSignal.timeout(1500) })
            if (stockRes.ok) {
              const stockData: InventoryStockResponse = await stockRes.json()
              return { ...p, availableQty: stockData.availableQty }
            }
          } catch {
            // fallback
          }
          return { ...p, availableQty: MOCK_STOCKS[p.productId] ?? 15 }
        })
      )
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
        let availableQty = 15
        try {
          const stockRes = await fetch(`/api/inventory/stock/${id}`, { signal: AbortSignal.timeout(1500) })
          if (stockRes.ok) {
            const stockData: InventoryStockResponse = await stockRes.json()
            availableQty = stockData.availableQty
          }
        } catch {
          // fallback
        }
        return { ...product, availableQty }
      }
    } catch {
      // fallback
    }

    const mock = MOCK_PRODUCTS.find((p) => p.productId === id)
    if (mock) {
      return {
        ...mock,
        availableQty: MOCK_STOCKS[mock.productId] ?? 15,
      }
    }
    return null
  },

  getMockProductsWithStock(): ProductWithStock[] {
    return MOCK_PRODUCTS.map((p) => ({
      ...p,
      availableQty: MOCK_STOCKS[p.productId] ?? 15,
    }))
  },

  async getNewArrivals(): Promise<ProductWithStock[]> {
    const all = await this.getProducts()
    // Lấy những sản phẩm đánh dấu isNew hoặc sắp xếp theo ngày thêm mới nhất
    const newItems = all.filter((p) => p.isNew)
    return newItems.length > 0 ? newItems : all.slice(0, 4)
  },

  async getBestSellers(): Promise<ProductWithStock[]> {
    const all = await this.getProducts()
    // Lấy những sản phẩm bán chạy nhất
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
