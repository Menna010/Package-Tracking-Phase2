CREATE TABLE delivery_assignments (
  assignment_id UUID PRIMARY KEY,
  order_id UUID NOT NULL,
  courier_id UUID NOT NULL,
  assigned_by UUID NOT NULL,
  assignment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
    CHECK (assignment_status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'REASSIGNED')),
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX delivery_assignments_one_current_assignment_per_order
  ON delivery_assignments (order_id)
  WHERE assignment_status IN ('PENDING', 'ACCEPTED');
