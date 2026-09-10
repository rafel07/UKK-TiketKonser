-- ============================================
-- TixY Complete Database Schema v2
-- Ticketing Platform untuk Concert/Event
-- ============================================

DROP DATABASE IF EXISTS tixy_db;
CREATE DATABASE IF NOT EXISTS tixy_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE tixy_db;

-- ============================================
-- 1. USERS (ADMIN, CUSTOMER, STAFF/PETUGAS)
-- ============================================

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    role ENUM('ADMIN', 'CUSTOMER', 'STAFF') NOT NULL DEFAULT 'CUSTOMER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_token VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_users_email (email),
    INDEX idx_users_role (role),
    INDEX idx_users_is_active (is_active)
);

-- ============================================
-- 2. ARTISTS / LINEUP
-- ============================================

CREATE TABLE artists (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    image VARCHAR(500) NULL,
    slug VARCHAR(200) NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_artists_name (name)
);

-- ============================================
-- 3. EVENT CATEGORIES
-- ============================================

CREATE TABLE event_categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL,
    icon VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_categories_slug (slug)
);

-- ============================================
-- 4. GENRES (Sub-category)
-- ============================================

CREATE TABLE genres (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category_id INT UNSIGNED NOT NULL,
    description TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_genres_category
        FOREIGN KEY (category_id) REFERENCES event_categories(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    INDEX idx_genres_category_id (category_id)
);

-- ============================================
-- 5. VENUES
-- ============================================

CREATE TABLE venues (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    province VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Indonesia',
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    total_capacity INT UNSIGNED NOT NULL,
    image VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_venues_city (city),
    INDEX idx_venues_slug (slug)
);

-- ============================================
-- 6. EVENTS (CORE)
-- ============================================

CREATE TABLE events (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NULL,
    short_description VARCHAR(500) NULL,
    
    -- Event Identity
    category_id INT UNSIGNED NOT NULL,
    venue_id INT UNSIGNED NOT NULL,
    created_by INT UNSIGNED NOT NULL,
    
    -- Images
    poster_image VARCHAR(500) NULL,
    banner_image VARCHAR(500) NULL,
    thumbnail_image VARCHAR(500) NULL,
    
    -- Layout Type: SEATING, STANDING, MIXED
    layout_type ENUM('SEATING', 'STANDING', 'MIXED') NOT NULL,
    
    -- Schedule
    event_date DATETIME NOT NULL,
    gate_open_time DATETIME NOT NULL,
    event_start_time DATETIME NOT NULL,
    event_end_time DATETIME NOT NULL,
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Jakarta',
    
    -- Capacity
    total_capacity INT UNSIGNED NOT NULL,
    
    -- Status
    status ENUM(
        'DRAFT',
        'PUBLISHED',
        'SELLING',
        'SOLD_OUT',
        'ONGOING',
        'ENDED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'DRAFT',
    
    -- Timestamps
    published_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_events_category
        FOREIGN KEY (category_id) REFERENCES event_categories(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_events_venue
        FOREIGN KEY (venue_id) REFERENCES venues(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_events_created_by
        FOREIGN KEY (created_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    INDEX idx_events_status (status),
    INDEX idx_events_event_date (event_date),
    INDEX idx_events_venue_id (venue_id),
    INDEX idx_events_category_id (category_id),
    INDEX idx_events_slug (slug)
);

-- ============================================
-- 7. EVENT ARTISTS / LINEUP
-- ============================================

CREATE TABLE event_artists (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    artist_id INT UNSIGNED NOT NULL,
    role ENUM(
        'MAIN_ARTIST',
        'GUEST_STAR',
        'OPENING_ACT',
        'DJ',
        'SPECIAL_GUEST',
        'OTHER'
    ) NOT NULL,
    position INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_event_artists_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_event_artists_artist
        FOREIGN KEY (artist_id) REFERENCES artists(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    UNIQUE KEY uq_event_artist (event_id, artist_id),
    INDEX idx_event_artists_event_id (event_id)
);

-- ============================================
-- 8. VENUE SECTIONS / TRIBUN / ZONES
-- ============================================

CREATE TABLE venue_sections (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    venue_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT NULL,
    
    -- Layout Type per section
    layout_type ENUM('SEATING', 'STANDING') NOT NULL,
    
    -- Capacity
    total_seats INT UNSIGNED NOT NULL,
    
    -- Color untuk visualization
    color VARCHAR(20) NULL DEFAULT '#6366f1',
    
    -- Position/ordering
    position INT UNSIGNED NOT NULL DEFAULT 0,
    
    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_venue_sections_venue
        FOREIGN KEY (venue_id) REFERENCES venues(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_venue_sections_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    UNIQUE KEY uq_section_code (event_id, code),
    INDEX idx_venue_sections_event_id (event_id),
    INDEX idx_venue_sections_venue_id (venue_id)
);

-- ============================================
-- 9. VENUE SEATS (Untuk SEATING sections)
-- ============================================

CREATE TABLE venue_seats (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    section_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    row_code VARCHAR(10) NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    seat_code VARCHAR(50) NOT NULL UNIQUE,
    
    -- Status: AVAILABLE, HELD, SOLD, CHECKED_IN, BLOCKED
    status ENUM(
        'AVAILABLE',
        'HELD',
        'SOLD',
        'CHECKED_IN',
        'BLOCKED'
    ) NOT NULL DEFAULT 'AVAILABLE',
    
    -- Hold tracking
    held_until DATETIME NULL,
    held_by_order_id INT UNSIGNED NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_venue_seats_section
        FOREIGN KEY (section_id) REFERENCES venue_sections(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_venue_seats_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    INDEX idx_venue_seats_section_id (section_id),
    INDEX idx_venue_seats_event_id (event_id),
    INDEX idx_venue_seats_status (status),
    INDEX idx_venue_seats_held_until (held_until)
);

-- ============================================
-- 10. ACCESS ZONES (Untuk grouping, gate access)
-- ============================================

CREATE TABLE access_zones (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT NULL,
    color VARCHAR(20) NULL DEFAULT '#10b981',
    position INT UNSIGNED NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_access_zones_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    UNIQUE KEY uq_zone_code (event_id, code),
    INDEX idx_access_zones_event_id (event_id)
);

-- ============================================
-- 11. VENUE GATES / ENTRANCE
-- ============================================

CREATE TABLE venue_gates (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_venue_gates_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    UNIQUE KEY uq_gate_code (event_id, code),
    INDEX idx_venue_gates_event_id (event_id)
);

-- ============================================
-- 12. GATE ACCESS ZONE MAPPING
-- ============================================

CREATE TABLE gate_access_zone_mapping (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    gate_id INT UNSIGNED NOT NULL,
    zone_id INT UNSIGNED NOT NULL,
    position INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_gate_access_zone_gate
        FOREIGN KEY (gate_id) REFERENCES venue_gates(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_gate_access_zone_zone
        FOREIGN KEY (zone_id) REFERENCES access_zones(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    UNIQUE KEY uq_gate_zone (gate_id, zone_id),
    INDEX idx_gate_access_zone_gate_id (gate_id)
);

-- ============================================
-- 13. TICKET TYPES / TIKET
-- ============================================

CREATE TABLE ticket_types (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT NULL,
    
    -- Pricing
    price DECIMAL(15, 2) NOT NULL,
    
    -- Inventory
    total_quota INT UNSIGNED NOT NULL,
    sold INT UNSIGNED NOT NULL DEFAULT 0,
    
    -- Layout type per ticket
    layout_type ENUM('SEATING', 'STANDING') NOT NULL,
    
    -- Access Zone (for STANDING)
    access_zone_id INT UNSIGNED NULL,
    
    -- Venue Section (for SEATING)
    section_id INT UNSIGNED NULL,
    
    -- Sales window
    sales_start DATETIME NOT NULL,
    sales_end DATETIME NOT NULL,
    
    -- Purchase limits
    max_purchase INT UNSIGNED NOT NULL DEFAULT 10,
    min_purchase INT UNSIGNED NOT NULL DEFAULT 1,
    
    -- Benefits/Description
    benefits TEXT NULL,
    
    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_ticket_types_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_ticket_types_zone
        FOREIGN KEY (access_zone_id) REFERENCES access_zones(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT fk_ticket_types_section
        FOREIGN KEY (section_id) REFERENCES venue_sections(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT chk_ticket_price
        CHECK (price >= 0),
    
    CONSTRAINT chk_ticket_quota
        CHECK (total_quota > 0),
    
    UNIQUE KEY uq_ticket_code (event_id, code),
    INDEX idx_ticket_types_event_id (event_id),
    INDEX idx_ticket_types_is_active (is_active)
);

-- ============================================
-- 14. ORDERS
-- ============================================

CREATE TABLE orders (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    user_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    
    -- Amount
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
    
    -- Status: PENDING, PAID, EXPIRED, CANCELLED, REFUNDED
    status ENUM(
        'PENDING',
        'PAID',
        'EXPIRED',
        'CANCELLED',
        'REFUNDED'
    ) NOT NULL DEFAULT 'PENDING',
    
    -- Expiry
    expired_at DATETIME NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_orders_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_orders_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT chk_orders_total
        CHECK (total_amount >= 0),
    
    INDEX idx_orders_user_id (user_id),
    INDEX idx_orders_event_id (event_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_created_at (created_at),
    INDEX idx_orders_expired_at (expired_at)
);

-- ============================================
-- 15. ORDER ITEMS
-- ============================================

CREATE TABLE order_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL,
    ticket_type_id INT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_order_items_ticket_type
        FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT chk_order_items_quantity
        CHECK (quantity > 0),
    
    CONSTRAINT chk_order_items_price
        CHECK (unit_price >= 0),
    
    INDEX idx_order_items_order_id (order_id)
);

-- ============================================
-- 16. TICKETS / E-TICKET
-- ============================================

CREATE TABLE tickets (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ticket_code VARCHAR(50) NOT NULL UNIQUE,
    qr_token VARCHAR(500) NOT NULL UNIQUE,
    
    order_id INT UNSIGNED NOT NULL,
    ticket_type_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    
    -- Seating info (if applicable)
    seat_id INT UNSIGNED NULL,
    section_id INT UNSIGNED NULL,
    access_zone_id INT UNSIGNED NULL,
    
    -- Status: UNPAID, PAID, ACTIVE, CHECKED_IN, EXPIRED, CANCELLED, REFUNDED
    status ENUM(
        'UNPAID',
        'PAID',
        'ACTIVE',
        'CHECKED_IN',
        'EXPIRED',
        'CANCELLED',
        'REFUNDED'
    ) NOT NULL DEFAULT 'UNPAID',
    
    -- Check-in info
    is_checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in_at DATETIME NULL,
    checked_in_by INT UNSIGNED NULL,
    
    -- Wristband info
    wristband_code VARCHAR(50) NULL,
    wristband_type VARCHAR(50) NULL,
    wristband_issued_at DATETIME NULL,
    wristband_issued_by INT UNSIGNED NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_tickets_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_tickets_ticket_type
        FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_tickets_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_tickets_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_tickets_seat
        FOREIGN KEY (seat_id) REFERENCES venue_seats(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT fk_tickets_section
        FOREIGN KEY (section_id) REFERENCES venue_sections(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT fk_tickets_zone
        FOREIGN KEY (access_zone_id) REFERENCES access_zones(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT fk_tickets_checked_in_by
        FOREIGN KEY (checked_in_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    INDEX idx_tickets_order_id (order_id),
    INDEX idx_tickets_user_id (user_id),
    INDEX idx_tickets_event_id (event_id),
    INDEX idx_tickets_status (status),
    INDEX idx_tickets_qr_token (qr_token),
    INDEX idx_tickets_ticket_code (ticket_code)
);

-- ============================================
-- 17. PAYMENTS
-- ============================================

CREATE TABLE payments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL UNIQUE,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'TRANSFER',
    payment_gateway VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    
    -- Status: PENDING, VERIFIED, REJECTED, CANCELLED
    payment_status ENUM(
        'PENDING',
        'VERIFIED',
        'REJECTED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'PENDING',
    
    -- Gateway specific
    payment_proof VARCHAR(500) NULL,
    transaction_id VARCHAR(100) NULL,
    transaction_time DATETIME NULL,
    verified_at DATETIME NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_payments_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    INDEX idx_payments_status (payment_status),
    INDEX idx_payments_transaction_id (transaction_id)
);

-- ============================================
-- 18. STAFF ASSIGNMENTS
-- ============================================

CREATE TABLE staff_assignments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    staff_id INT UNSIGNED NOT NULL,
    
    -- Role/Task: CHECK_IN, WRISTBAND, GATE, INFORMATION, etc
    assignment_type ENUM(
        'CHECK_IN',
        'WRISTBAND',
        'GATE',
        'INFORMATION',
        'SECURITY',
        'OTHER'
    ) NOT NULL DEFAULT 'CHECK_IN',
    
    -- Gate assignment (if applicable)
    gate_id INT UNSIGNED NULL,
    
    -- Status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_staff_assignments_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_staff_assignments_staff
        FOREIGN KEY (staff_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_staff_assignments_gate
        FOREIGN KEY (gate_id) REFERENCES venue_gates(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    UNIQUE KEY uq_staff_event (event_id, staff_id),
    INDEX idx_staff_assignments_event_id (event_id),
    INDEX idx_staff_assignments_staff_id (staff_id)
);

-- ============================================
-- 19. CHECK-INS / SCAN HISTORY
-- ============================================

CREATE TABLE checkins (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    staff_id INT UNSIGNED NOT NULL,
    gate_id INT UNSIGNED NULL,
    
    -- Result: SUCCESS, ALREADY_USED, INVALID, WRONG_EVENT, CANCELLED, UNPAID, WRONG_GATE
    result ENUM(
        'SUCCESS',
        'ALREADY_USED',
        'INVALID',
        'WRONG_EVENT',
        'CANCELLED',
        'UNPAID',
        'WRONG_GATE'
    ) NOT NULL,
    
    error_message TEXT NULL,
    
    checked_in_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_checkins_ticket
        FOREIGN KEY (ticket_id) REFERENCES tickets(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_checkins_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_checkins_staff
        FOREIGN KEY (staff_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    
    CONSTRAINT fk_checkins_gate
        FOREIGN KEY (gate_id) REFERENCES venue_gates(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    INDEX idx_checkins_ticket_id (ticket_id),
    INDEX idx_checkins_event_id (event_id),
    INDEX idx_checkins_staff_id (staff_id),
    INDEX idx_checkins_result (result),
    INDEX idx_checkins_checked_in_at (checked_in_at)
);

-- ============================================
-- 20. AUDIT LOG
-- ============================================

CREATE TABLE audit_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id INT UNSIGNED NULL,
    
    -- CRUD: CREATE, READ, UPDATE, DELETE, PUBLISH, CANCEL, etc
    operation VARCHAR(50) NOT NULL,
    
    -- Changes (JSON)
    changes JSON NULL,
    
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(500) NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    INDEX idx_audit_logs_user_id (user_id),
    INDEX idx_audit_logs_entity_type (entity_type),
    INDEX idx_audit_logs_operation (operation),
    INDEX idx_audit_logs_created_at (created_at)
);

-- ============================================
-- 21. NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    INDEX idx_notifications_user_id (user_id),
    INDEX idx_notifications_is_read (is_read),
    INDEX idx_notifications_created_at (created_at)
);

-- ============================================
-- 22. FAVORITES
-- ============================================

CREATE TABLE favorites (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    event_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_favorites_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    CONSTRAINT fk_favorites_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    
    UNIQUE KEY uq_favorite (user_id, event_id),
    INDEX idx_favorites_user_id (user_id)
);

-- ============================================
-- 23. PROMOS / DISCOUNT CODES
-- ============================================

CREATE TABLE promos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    event_id INT UNSIGNED NULL,
    
    description VARCHAR(255) NULL,
    
    -- Type: PERCENTAGE, FIXED
    discount_type ENUM('PERCENTAGE', 'FIXED') NOT NULL,
    discount_value DECIMAL(15, 2) NOT NULL,
    
    quota INT UNSIGNED NOT NULL DEFAULT 0,
    used INT UNSIGNED NOT NULL DEFAULT 0,
    
    start_at DATETIME NOT NULL,
    end_at DATETIME NOT NULL,
    
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_promos_event
        FOREIGN KEY (event_id) REFERENCES events(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    
    CONSTRAINT chk_promos_discount
        CHECK (discount_value >= 0),
    
    INDEX idx_promos_code (code),
    INDEX idx_promos_event_id (event_id),
    INDEX idx_promos_is_active (is_active)
);

-- ============================================
-- INDEXES untuk performa
-- ============================================

-- Untuk quick status checks
CREATE INDEX idx_tickets_status_event ON tickets(status, event_id);
CREATE INDEX idx_orders_status_user ON orders(status, user_id);
CREATE INDEX idx_venue_seats_status_section ON venue_seats(status, section_id);

-- Untuk real-time dashboard
CREATE INDEX idx_checkins_event_date ON checkins(event_id, checked_in_at);
CREATE INDEX idx_tickets_event_status ON tickets(event_id, status);

-- Untuk availability checks
CREATE INDEX idx_ticket_types_event_sales ON ticket_types(event_id, sales_start, sales_end);

-- Untuk gate access validation
CREATE INDEX idx_gate_access_zone_zone ON gate_access_zone_mapping(zone_id);
