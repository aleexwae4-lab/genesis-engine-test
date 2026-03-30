-- GENESIS ENGINE: POSTGRES SCHEMA DEFINITION v5.0
-- Target: Vercel Postgres (PostgreSQL 15+)

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url TEXT,
    category TEXT DEFAULT 'General',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_zone TEXT DEFAULT 'Global',
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Order Items Table (Relational Mapping)
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_at_purchase_cents INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 6. Initial Seed Data (Optional)
INSERT INTO products (name, description, price_cents, stock, image_url, category)
VALUES 
('Café Premium Génesis', 'Granos seleccionados de altura.', 1500, 50, 'https://picsum.photos/seed/coffee/800/600', 'Gourmet'),
('Miel Orgánica Silvestre', '100% pura de abeja.', 850, 20, 'https://picsum.photos/seed/honey/800/600', 'Natural'),
('Pan Artesanal de Masa Madre', 'Horneado diariamente.', 450, 15, 'https://picsum.photos/seed/bread/800/600', 'Panadería')
-- 7. Supabase SaaS Schema (LeadDM AI)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS leads_ai (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE leads_ai ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user owns leads" ON leads_ai;
CREATE POLICY "user owns leads" ON leads_ai 
  FOR ALL 
  USING (auth.uid() = user_id);
