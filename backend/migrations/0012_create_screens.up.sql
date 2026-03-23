CREATE TABLE screens (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    theatre_id          BIGINT UNSIGNED NOT NULL,
    name                VARCHAR(50)     NOT NULL COMMENT 'e.g. Screen 1, IMAX',
    seat_template_id    BIGINT UNSIGNED NOT NULL,
    total_seats         INT UNSIGNED    NOT NULL COMMENT 'Copied from seat_template.total_seats at creation time',
    created_at          DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    INDEX idx_screens_theatre_id (theatre_id),
    INDEX idx_screens_template_id (seat_template_id),
    UNIQUE INDEX idx_screens_theatre_name (theatre_id, name),
    CONSTRAINT fk_screens_theatre  FOREIGN KEY (theatre_id)       REFERENCES theatres(id)       ON DELETE CASCADE,
    CONSTRAINT fk_screens_template FOREIGN KEY (seat_template_id) REFERENCES seat_templates(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
