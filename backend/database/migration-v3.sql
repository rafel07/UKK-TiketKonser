-- Migration v3: Core Ticketing Hold, Atomic Redemption, Scan Logs, and Lifecycle Statuses
USE concert_ticket_db;

-- 1. Expand users.role to support ADMIN, USER, PETUGAS (while keeping CUSTOMER, ORGANIZER)
ALTER TABLE users
  MODIFY COLUMN role ENUM('ADMIN','CUSTOMER','ORGANIZER','USER','PETUGAS') NOT NULL DEFAULT 'USER';

-- 2. Add lifecycle_status to events (draft/published/sold_out/cancelled/finished)
ALTER TABLE events
  ADD COLUMN lifecycle_status ENUM('draft','published','sold_out','cancelled','finished') NOT NULL DEFAULT 'published';

-- 3. Add held (kuota_ditahan) to ticket_categories
ALTER TABLE ticket_categories
  ADD COLUMN held INT UNSIGNED NOT NULL DEFAULT 0 AFTER sold;

-- 4. Expand orders for 15-min hold expiry, payment, and refund tracking
ALTER TABLE orders
  MODIFY COLUMN status ENUM('PENDING','PAID','EXPIRED','FAILED','REFUNDED','CANCELLED','COMPLETED','NEEDS_REFUND_REVIEW') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN expired_at DATETIME NULL AFTER status,
  ADD COLUMN paid_at DATETIME NULL AFTER expired_at,
  ADD COLUMN refunded_at DATETIME NULL AFTER paid_at,
  ADD COLUMN refund_reason VARCHAR(255) NULL AFTER refunded_at;

-- 5. Expand tickets for atomic redemption (active/redeemed/cancelled)
ALTER TABLE tickets
  MODIFY COLUMN status ENUM('active','redeemed','cancelled','VALID','USED') NOT NULL DEFAULT 'active',
  ADD COLUMN redeemed_at DATETIME NULL AFTER used_at,
  ADD COLUMN redeemed_by INT UNSIGNED NULL AFTER redeemed_at,
  ADD COLUMN cancel_reason VARCHAR(255) NULL AFTER redeemed_by;

-- 6. Create scan_logs table for audit & double-scan dispute resolution
CREATE TABLE IF NOT EXISTS scan_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT UNSIGNED NULL,
  qr_token VARCHAR(255) NOT NULL,
  event_id INT UNSIGNED NULL,
  staff_id INT UNSIGNED NOT NULL,
  result ENUM('VALID','ALREADY_REDEEMED','CANCELLED','INVALID') NOT NULL,
  message VARCHAR(255) NOT NULL,
  scanned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_scan_ticket (ticket_id),
  INDEX idx_scan_staff (staff_id),
  INDEX idx_scan_token (qr_token),
  INDEX idx_scan_time (scanned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
