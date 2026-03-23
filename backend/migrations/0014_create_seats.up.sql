CREATE TABLE seats (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    screen_id       BIGINT UNSIGNED NOT NULL,
    row_label       VARCHAR(5)      NOT NULL COMMENT 'e.g. A, B, C',
    seat_number     INT UNSIGNED    NOT NULL COMMENT 'e.g. 1, 2, 3',
    seat_type_id    BIGINT UNSIGNED NOT NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seats_screen_row_number (screen_id, row_label, seat_number),
    INDEX idx_seats_screen_id (screen_id),
    INDEX idx_seats_seat_type_id (seat_type_id),
    CONSTRAINT fk_seats_screen FOREIGN KEY (screen_id) REFERENCES screens(id) ON DELETE CASCADE,
    CONSTRAINT fk_seats_seat_type FOREIGN KEY (seat_type_id) REFERENCES seat_types(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
