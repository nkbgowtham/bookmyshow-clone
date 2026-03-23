CREATE TABLE booking_seats (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id      BIGINT UNSIGNED NOT NULL,
    seat_id         BIGINT UNSIGNED NOT NULL,
    price           DECIMAL(10,2)   NOT NULL COMMENT 'Final price = base_price * seat_type multiplier',

    PRIMARY KEY (id),
    UNIQUE INDEX idx_booking_seats_booking_seat (booking_id, seat_id),
    INDEX idx_booking_seats_seat_id (seat_id),
    CONSTRAINT fk_booking_seats_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_seats_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
