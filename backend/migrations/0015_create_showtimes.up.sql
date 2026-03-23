CREATE TABLE showtimes (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    movie_id        BIGINT UNSIGNED NOT NULL,
    screen_id       BIGINT UNSIGNED NOT NULL,
    language_id     BIGINT UNSIGNED NOT NULL COMMENT 'Language of this specific screening',
    start_time      DATETIME(3)     NOT NULL,
    end_time        DATETIME(3)     NOT NULL,
    base_price      DECIMAL(10,2)   NOT NULL COMMENT 'Base ticket price before seat type multiplier',
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    INDEX idx_showtimes_movie_id (movie_id),
    INDEX idx_showtimes_screen_id (screen_id),
    INDEX idx_showtimes_language_id (language_id),
    INDEX idx_showtimes_start_time (start_time),
    INDEX idx_showtimes_movie_start (movie_id, start_time),
    INDEX idx_showtimes_movie_lang_start (movie_id, language_id, start_time),
    INDEX idx_showtimes_screen_start (screen_id, start_time),
    INDEX idx_showtimes_is_active (is_active),
    CONSTRAINT fk_showtimes_movie    FOREIGN KEY (movie_id)    REFERENCES movies(id)    ON DELETE RESTRICT,
    CONSTRAINT fk_showtimes_screen   FOREIGN KEY (screen_id)   REFERENCES screens(id)   ON DELETE RESTRICT,
    CONSTRAINT fk_showtimes_language FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
