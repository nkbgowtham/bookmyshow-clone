CREATE TABLE movie_languages (
    movie_id        BIGINT UNSIGNED NOT NULL,
    language_id     BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (movie_id, language_id),
    INDEX idx_movie_languages_language_id (language_id),
    CONSTRAINT fk_movie_languages_movie    FOREIGN KEY (movie_id)    REFERENCES movies(id)    ON DELETE CASCADE,
    CONSTRAINT fk_movie_languages_language FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
