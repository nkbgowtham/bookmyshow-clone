CREATE TABLE bookings (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id         BIGINT UNSIGNED NOT NULL,
    showtime_id     BIGINT UNSIGNED NOT NULL,
    total_amount    DECIMAL(10,2)   NOT NULL,
    status          ENUM('PENDING', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    booking_ref     VARCHAR(20)     NOT NULL COMMENT 'Human-readable reference e.g. BMS-A1B2C3D4',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_bookings_ref (booking_ref),
    INDEX idx_bookings_user_id (user_id),
    INDEX idx_bookings_showtime_id (showtime_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_user_created (user_id, created_at DESC),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
