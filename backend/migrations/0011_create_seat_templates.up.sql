CREATE TABLE seat_templates (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)    NOT NULL COMMENT 'e.g. Standard 200, IMAX 150',
    layout_config   JSON            NOT NULL COMMENT 'Array of zone configs: [{row_start, row_end, seats_per_row, seat_type_id}]',
    total_seats     INT UNSIGNED    NOT NULL COMMENT 'Pre-calculated total, derived from layout_config',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seat_templates_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
