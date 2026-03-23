CREATE TABLE seat_locks (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    seat_id         BIGINT UNSIGNED NOT NULL,
    showtime_id     BIGINT UNSIGNED NOT NULL,
    user_id         BIGINT UNSIGNED NOT NULL,
    locked_at       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at      DATETIME(3)     NOT NULL,

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seat_locks_seat_showtime (seat_id, showtime_id),
    INDEX idx_seat_locks_expires_at (expires_at),
    INDEX idx_seat_locks_user_id (user_id),
    INDEX idx_seat_locks_showtime_id (showtime_id),
    CONSTRAINT fk_seat_locks_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE CASCADE,
    CONSTRAINT fk_seat_locks_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
    CONSTRAINT fk_seat_locks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
