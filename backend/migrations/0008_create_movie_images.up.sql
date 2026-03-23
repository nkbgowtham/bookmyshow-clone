CREATE TABLE movie_images (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    movie_id        BIGINT UNSIGNED NOT NULL,
    url             VARCHAR(500)    NOT NULL,
    image_type      ENUM('POSTER', 'BANNER', 'THUMBNAIL', 'STILL') NOT NULL DEFAULT 'POSTER',
    display_order   INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT 'Lower = shown first',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    INDEX idx_movie_images_movie_id      (movie_id),
    INDEX idx_movie_images_movie_type    (movie_id, image_type),
    CONSTRAINT fk_movie_images_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
