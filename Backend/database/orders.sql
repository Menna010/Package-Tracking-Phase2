-- Create orders schema
CREATE SCHEMA IF NOT EXISTS orders;

-- Create orders table
CREATE TABLE IF NOT EXISTS orders.orders (
    order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    customer_id UUID NOT NULL,

    order_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (
            order_status IN (
                'PENDING',
                'PICKED_UP',
                'IN_TRANSIT',
                'DELIVERED',
                'CANCELLED'
            )
        ),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,

    receiver_name VARCHAR(255) NOT NULL,
    receiver_phone VARCHAR(50) NOT NULL,

    package_description TEXT,

    package_type VARCHAR(20) NOT NULL
        CHECK (
            package_type IN (
                'DOCUMENT',
                'BOX',
                'ELECTRONICS',
                'CLOTHING',
                'OTHER'
            )
        ),

    special_handling BOOLEAN NOT NULL DEFAULT FALSE,

    delivery_date DATE,
    delivery_time TIME,

    pickup_time TIMESTAMP
);

-- Index for retrieving orders by customer
CREATE INDEX IF NOT EXISTS idx_orders_customer_id
ON orders.orders(customer_id);

-- Index for sorting orders by creation date
CREATE INDEX IF NOT EXISTS idx_orders_created_at
ON orders.orders(created_at DESC);
