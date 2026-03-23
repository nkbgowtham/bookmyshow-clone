CREATE TABLE movie_genres (
    movie_id        BIGINT UNSIGNED NOT NULL,
    genre_id        BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (movie_id, genre_id),
    INDEX idx_movie_genres_genre_id (genre_id),
    CONSTRAINT fk_movie_genres_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_movie_genres_genre FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
