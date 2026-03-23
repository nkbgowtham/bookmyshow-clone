CREATE TABLE movies (
    id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    title             VARCHAR(255)    NOT NULL,
    description       TEXT            DEFAULT NULL,
    duration_minutes  INT UNSIGNED    NOT NULL,
    release_date      DATE            NOT NULL,
    rating            DECIMAL(3,1)    DEFAULT NULL COMMENT 'e.g. 8.5 out of 10',
    is_active         TINYINT(1)      NOT NULL DEFAULT 1,
    created_at        DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at        DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    deleted_at        DATETIME(3)     DEFAULT NULL,

    PRIMARY KEY (id),
    INDEX idx_movies_title (title),
    INDEX idx_movies_release_date (release_date),
    INDEX idx_movies_is_active (is_active),
    INDEX idx_movies_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
