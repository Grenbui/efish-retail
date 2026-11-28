export interface ProductResponse {
  productId: string;
  categoryId: string;
  categoryName: string;
  sku: string;
  productName: string;
  productDescription: string;
  sizeLabel: string;
  sellingPrice: number;
  imageUrl: string;
  active: boolean;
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
  productId: string;
  availableQty: number;
  avgCost?: number;
  version?: number;
  updatedAt?: string;
}

export interface CartItemResponse {
  cartItemId: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subTotal: number;
  imageUrl?: string;
  sizeLabel?: string;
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
  productId: string;
  quantity: number;
}

export interface ProductWithStock extends ProductResponse {
  availableQty: number;
}
