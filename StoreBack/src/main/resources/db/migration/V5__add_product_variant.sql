-- Migration: V5__add_product_variant.sql
-- Description: Expand schema with product_variant table, backfill default variants, and add variant_id to inventory/order tables

CREATE TABLE IF NOT EXISTS product_variant (
    id UUID NOT NULL,
    product_id UUID NOT NULL,
    sku VARCHAR(50) NOT NULL,
    variant_group VARCHAR(50),
    variant_name VARCHAR(100) NOT NULL,
    selling_price NUMERIC(12, 2) NOT NULL,
    image_url VARCHAR(500),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_product_variant PRIMARY KEY (id),
    CONSTRAINT fk_product_variant_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE,
    CONSTRAINT uq_product_variant_sku UNIQUE (sku)
);

CREATE INDEX IF NOT EXISTS idx_product_variant_product_id ON product_variant(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variant_sku ON product_variant(sku);

-- Backfill 1 default variant for each existing product
INSERT INTO product_variant (
    id, product_id, sku, variant_group, variant_name,
    selling_price, image_url, is_default, active, created_at, updated_at
)
SELECT
    gen_random_uuid(),
    p.id,
    p.sku,
    CASE WHEN p.size_label IS NOT NULL AND p.size_label <> '' THEN 'Kích cỡ' ELSE 'Mặc định' END,
    COALESCE(NULLIF(p.size_label, ''), 'Mặc định'),
    p.selling_price,
    p.image_url,
    TRUE,
    p.active,
    p.created_at,
    p.updated_at
FROM product p
WHERE NOT EXISTS (
    SELECT 1 FROM product_variant pv WHERE pv.product_id = p.id
);

-- Expand inventory and order tables with variant_id (nullable during transition)
ALTER TABLE inventory_stock ADD COLUMN IF NOT EXISTS variant_id UUID;
ALTER TABLE inventory_log ADD COLUMN IF NOT EXISTS variant_id UUID;
ALTER TABLE cart_item ADD COLUMN IF NOT EXISTS variant_id UUID;
ALTER TABLE cart_item ADD COLUMN IF NOT EXISTS variant_name VARCHAR(100);
ALTER TABLE order_item ADD COLUMN IF NOT EXISTS variant_id UUID;
ALTER TABLE order_item ADD COLUMN IF NOT EXISTS sku_snap VARCHAR(50);
ALTER TABLE order_item ADD COLUMN IF NOT EXISTS variant_name_snap VARCHAR(100);

UPDATE inventory_stock s
SET variant_id = pv.id
FROM product_variant pv
WHERE pv.product_id = s.product_id AND pv.is_default = TRUE AND s.variant_id IS NULL;

UPDATE inventory_log l
SET variant_id = pv.id
FROM product_variant pv
WHERE pv.product_id = l.product_id AND pv.is_default = TRUE AND l.variant_id IS NULL;

UPDATE cart_item ci
SET variant_id = pv.id,
    variant_name = pv.variant_name
FROM product_variant pv
WHERE pv.product_id = ci.product_id AND pv.is_default = TRUE AND ci.variant_id IS NULL;

UPDATE order_item oi
SET variant_id = pv.id,
    sku_snap = pv.sku,
    variant_name_snap = pv.variant_name
FROM product_variant pv
WHERE pv.product_id = oi.product_id AND pv.is_default = TRUE AND oi.variant_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_inventory_stock_variant_id ON inventory_stock(variant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_log_variant_id ON inventory_log(variant_id);
CREATE INDEX IF NOT EXISTS idx_cart_item_variant_id ON cart_item(variant_id);
CREATE INDEX IF NOT EXISTS idx_order_item_variant_id ON order_item(variant_id);

-- Relax NOT NULL on legacy product columns during transition (cleaned up in V6)
ALTER TABLE product ALTER COLUMN sku DROP NOT NULL;
ALTER TABLE product ALTER COLUMN selling_price DROP NOT NULL;
