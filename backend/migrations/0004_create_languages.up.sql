CREATE TABLE languages (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(50)     NOT NULL,
    code            VARCHAR(10)     NOT NULL COMMENT 'ISO 639-1 code e.g. en, hi, ta',

    PRIMARY KEY (id),
    UNIQUE INDEX idx_languages_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
