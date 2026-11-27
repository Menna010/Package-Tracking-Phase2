CREATE TABLE users (
  user_id UUID PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER'
    CHECK (role IN ('CUSTOMER', 'COURIER', 'ADMIN')),
  approval_status VARCHAR(20)
    CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED'))
);
