CREATE TABLE order_status_history (
  history_id UUID PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders.orders(order_id),
  status VARCHAR(20) NOT NULL
    CHECK (status IN ('PENDING', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED')),
  changed_by VARCHAR(20) NOT NULL
    CHECK (changed_by IN ('CUSTOMER', 'COURIER', 'ADMIN')),
  changed_by_user_id UUID NOT NULL,
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
