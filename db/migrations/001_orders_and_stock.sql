-- Kris Krafts orders and stock: initial schema (PostgreSQL 14+).
-- Money is whole Jamaican dollars. Stock never goes below zero: the database enforces it.

CREATE TABLE staff (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username      text NOT NULL UNIQUE CHECK (username = lower(username)),
  password_hash text NOT NULL,
  role          text NOT NULL CHECK (role IN ('owner', 'helper')),
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Only a hash of each session token is stored, so a leaked table can't be used to sign in.
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  staff_id   integer NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

-- Counts recent attempts, for limiting sign-ins and order requests.
CREATE TABLE rate_events (
  key text NOT NULL,
  at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rate_events_key_at ON rate_events (key, at);

CREATE TABLE products (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku           text NOT NULL UNIQUE,
  name          text NOT NULL,
  category      text NOT NULL,
  price         integer NOT NULL CHECK (price >= 0),
  made_to_order boolean NOT NULL DEFAULT false,
  active        boolean NOT NULL DEFAULT true,
  stock         integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock_at  integer NOT NULL DEFAULT 2 CHECK (low_stock_at >= 0)
);

CREATE TABLE orders (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference      text NOT NULL UNIQUE,
  customer_name  text NOT NULL,
  contact_method text NOT NULL CHECK (contact_method IN ('instagram', 'whatsapp', 'email')),
  contact        text NOT NULL,
  fulfilment     text NOT NULL CHECK (fulfilment IN ('pickup', 'delivery')),
  note           text NOT NULL DEFAULT '',
  source         text NOT NULL CHECK (source IN ('website', 'instagram', 'market')),
  status         text NOT NULL DEFAULT 'new'
                 CHECK (status IN ('new', 'confirmed', 'ready', 'completed', 'cancelled')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  completed_at   timestamptz,
  CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);
CREATE INDEX orders_status_created ON orders (status, created_at DESC);
CREATE INDEX orders_completed ON orders (completed_at) WHERE status = 'completed';

-- unit_price is copied at the time of ordering, so later price changes don't rewrite old sales.
CREATE TABLE order_items (
  order_id   integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id integer NOT NULL REFERENCES products (id),
  quantity   integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  unit_price integer NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (order_id, product_id)
);
CREATE INDEX order_items_product ON order_items (product_id);

-- Who moved an order from one status to another, and when.
CREATE TABLE order_events (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id    integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  from_status text,
  to_status   text NOT NULL,
  staff_id    integer REFERENCES staff (id),
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_events_order ON order_events (order_id, at);

-- Every stock change, so products.stock can always be explained and re-checked.
CREATE TABLE stock_movements (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products (id),
  change     integer NOT NULL CHECK (change <> 0),
  reason     text NOT NULL CHECK (reason IN ('made', 'count', 'damaged', 'order', 'returned')),
  order_id   integer REFERENCES orders (id),
  staff_id   integer REFERENCES staff (id),
  at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stock_movements_product ON stock_movements (product_id, at DESC);

CREATE VIEW order_totals AS
  SELECT order_id, sum(quantity)::int AS pieces, sum(quantity * unit_price)::int AS total
  FROM order_items
  GROUP BY order_id;
