export interface ProductVariantResponse {
  variantId: string;
  productId: string;
  sku: string;
  variantGroup?: string;
  variantName: string;
  sellingPrice: number;
  imageUrl?: string;
  isDefault: boolean;
  active: boolean;
  availableQty?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductResponse {
  productId: string;
  categoryId: string;
  categoryName: string;
  productName: string;
  productDescription: string;
  imageUrl: string;
  active: boolean;
  minPrice: number;
  maxPrice: number;
  variants: ProductVariantResponse[];
  createdAt?: string;
  updatedAt?: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  soldCount?: number;
  rating?: number;
  badge?: string;
}

export interface CategoryResponse {
  categoryId: string;
  categoryName: string;
  categoryDescription: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryStockResponse {
  variantId: string;
  availableQty: number;
  avgCost?: number;
  version?: number;
  updatedAt?: string;
}

export interface CartItemResponse {
  cartItemId: string;
  productId: string;
  variantId: string;
  productName: string;
  variantName?: string;
  productPrice: number;
  quantity: number;
  subTotal: number;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  cartId: string;
  customerId?: string;
  sessionId: string;
  items: CartItemResponse[];
  totalAmount: number;
  totalQuantity: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItemRequest {
  variantId: string;
  productId?: string;
  quantity: number;
}

export interface ProductWithStock extends ProductResponse {
  availableQty: number;
}
