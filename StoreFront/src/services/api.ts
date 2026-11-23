import type {
  ProductResponse,
  CategoryResponse,
  InventoryStockResponse,
  ProductWithStock,
  CartResponse,
  CartItemResponse,
} from '@/types'

// Dữ liệu mẫu chuẩn cấu trúc DTO phòng khi Backend chưa khởi chạy hoặc chưa có DB seed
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
    categoryDescription: 'Cá đĩa, cá rồng, cá la hán kích thước vừa và lớn',
  },
  {
    categoryId: 'c104-uuid',
    categoryName: 'Tép & Cây Thủy Sinh',
    categoryDescription: 'Tép kiểng và rêu, thực vật thủy sinh',
  },
]

const MOCK_PRODUCTS: ProductResponse[] = [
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
  },
  {
    productId: 'p02-uuid',
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    sku: 'FISH-BETTA-HM',
    productName: 'Cá Betta Halfmoon Dumbo',
    productDescription: 'Vây xòe 180 độ hình bán nguyệt, tai bơi lớn màu trắng tuyết thanh lịch.',
    sizeLabel: 'Size M (4 - 5cm)',
    sellingPrice: 180000,
    imageUrl: 'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p03-uuid',
    categoryId: 'c102-uuid',
    categoryName: 'Cá Betta & Guppy',
    sku: 'FISH-GUPPY-KOI',
    productName: 'Cá Guppy Full Red Koi Gen',
    productDescription: 'Thân đỏ rực, tai bơi bướm, khỏe mạnh, dễ sinh sản trong môi trường nước ổn định.',
    sizeLabel: 'Cặp trống mái (3cm)',
    sellingPrice: 75000,
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p04-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    sku: 'FISH-DISCUS-RD',
    productName: 'Cá Đĩa Đỏ Red Melon',
    productDescription: 'Mệnh danh là nhất đại mỹ ngư hồ kính, thân hình tròn dẹt, màu sắc đỏ cam đồng đều quý phái.',
    sizeLabel: 'Size L (8 - 10cm)',
    sellingPrice: 450000,
    imageUrl: 'https://images.unsplash.com/photo-1520315342629-6ea920342047?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p05-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    sku: 'FISH-OTOCIN-01',
    productName: 'Cá Chuột Oto (Otocinclus)',
    productDescription: 'Chuyên gia diệt rêu hại thân mềm kính hồ thủy sinh hàng đầu, bản tính hiền lành hòa đồng.',
    sizeLabel: 'Size S (2.5cm)',
    sellingPrice: 35000,
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p06-uuid',
    categoryId: 'c104-uuid',
    categoryName: 'Tép & Cây Thủy Sinh',
    sku: 'SHRIMP-CHERRY-01',
    productName: 'Tép Cảnh Red Cherry Đỏ Đậm',
    productDescription: 'Tép kiểng màu đỏ tươi, dọn thức ăn thừa và rêu hại cực tốt.',
    sizeLabel: 'Size 1.2 - 1.5cm',
    sellingPrice: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1584282479268-8095b2933be3?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p07-uuid',
    categoryId: 'c103-uuid',
    categoryName: 'Cá Cảnh Lớn',
    sku: 'FISH-ALTUM-ANGEL',
    productName: 'Cá Thần Tiên Ai Cập (Altum Angel)',
    productDescription: 'Dáng bơi kiêu hãnh, vây lưng và vây bụng kéo dài thanh thoát. Hàng nhập khẩu sông Orinoco.',
    sizeLabel: 'Size XL (12 - 14cm)',
    sellingPrice: 850000,
    imageUrl: 'https://images.unsplash.com/photo-1548407260-da850faa41e3?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    productId: 'p08-uuid',
    categoryId: 'c101-uuid',
    categoryName: 'Cá Thủy Sinh',
    sku: 'FISH-RASBORA-HL',
    productName: 'Cá Tam Giác (Harlequin Rasbora)',
    productDescription: 'Mảng tam giác đen ánh xanh trên thân màu cam đồng, bơi theo đàn gắn kết.',
    sizeLabel: 'Size S (2cm)',
    sellingPrice: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=600&auto=format&fit=crop&q=80',
    active: true,
  },
]

// Mock tồn kho theo Product ID (Cố tình để p04 có stock = 0 để kiểm tra hành vi Hết Hàng)
const MOCK_STOCKS: Record<string, number> = {
  'p01-uuid': 45,
  'p02-uuid': 8,
  'p03-uuid': 12,
  'p04-uuid': 0, // HẾT HÀNG để test Badge Hết hàng & Disable nút mua
  'p05-uuid': 19,
  'p06-uuid': 60,
  'p07-uuid': 0, // HẾT HÀNG để test
  'p08-uuid': 30,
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
      
      // Ghép tồn kho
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
          return { ...p, availableQty: MOCK_STOCKS[p.productId] ?? 10 }
        })
      )
      return productsWithStock.length > 0 ? productsWithStock : this.getMockProductsWithStock()
    } catch {
      return this.getMockProductsWithStock()
    }
  },

  getMockProductsWithStock(): ProductWithStock[] {
    return MOCK_PRODUCTS.map((p) => ({
      ...p,
      availableQty: MOCK_STOCKS[p.productId] ?? 10,
    }))
  },

  // Mock giỏ hàng khởi tạo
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
