-- Migration: V6__cleanup_legacy_product_columns.sql
-- Description: Contract phase - enforce NOT NULL on variant_id, switch PK/constraints, and drop legacy product columns

-- 1. inventory_stock: switch primary key from product_id to variant_id
ALTER TABLE inventory_stock ALTER COLUMN variant_id SET NOT NULL;
ALTER TABLE inventory_stock DROP CONSTRAINT IF EXISTS pk_inventory_stock;
ALTER TABLE inventory_stock ADD CONSTRAINT pk_inventory_stock PRIMARY KEY (variant_id);
DROP INDEX IF EXISTS idx_inventory_stock_variant_id;
ALTER TABLE inventory_stock DROP COLUMN IF EXISTS product_id;

-- 2. inventory_log: enforce variant_id NOT NULL and drop product_id
ALTER TABLE inventory_log ALTER COLUMN variant_id SET NOT NULL;
DROP INDEX IF EXISTS idx_inventory_log_product_id;
ALTER TABLE inventory_log DROP COLUMN IF EXISTS product_id;

-- 3. cart_item: enforce variant_id NOT NULL and switch unique constraint to (cart_id, variant_id)
ALTER TABLE cart_item ALTER COLUMN variant_id SET NOT NULL;
ALTER TABLE cart_item DROP CONSTRAINT IF EXISTS uk_cart_item_cart_product;
ALTER TABLE cart_item ADD CONSTRAINT uk_cart_item_cart_variant UNIQUE (cart_id, variant_id);

-- 4. order_item: enforce variant_id NOT NULL
ALTER TABLE order_item ALTER COLUMN variant_id SET NOT NULL;

-- 5. product: drop legacy variant columns
ALTER TABLE product DROP CONSTRAINT IF EXISTS uq_product_sku;
DROP INDEX IF EXISTS idx_product_sku;
ALTER TABLE product DROP COLUMN IF EXISTS sku;
ALTER TABLE product DROP COLUMN IF EXISTS size_label;
ALTER TABLE product DROP COLUMN IF EXISTS selling_price;
