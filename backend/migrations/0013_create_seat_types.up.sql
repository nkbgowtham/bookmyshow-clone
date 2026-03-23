CREATE TABLE seat_types (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name                ENUM('REGULAR', 'PREMIUM', 'RECLINER') NOT NULL,
    price_multiplier    DECIMAL(4,2)    NOT NULL DEFAULT 1.00 COMMENT '1.00 = base, 1.50 = 50% extra',

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seat_types_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
