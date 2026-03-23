# BookMyShow Clone - Database Schema

## Database: MySQL 8.0+

All tables use `InnoDB` engine for transaction support and row-level locking.
All `id` fields are `BIGINT UNSIGNED AUTO_INCREMENT`.
All timestamps use `DATETIME(3)` for millisecond precision.
Soft deletes use nullable `deleted_at DATETIME(3)` (GORM convention).

---

## Table: users

Stores registered users and admin accounts.

```sql
CREATE TABLE users (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)    NOT NULL,
    email           VARCHAR(255)    NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    phone           VARCHAR(20)     DEFAULT NULL,
    role            ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    deleted_at      DATETIME(3)     DEFAULT NULL,

    PRIMARY KEY (id),
    UNIQUE INDEX idx_users_email (email),
    INDEX idx_users_phone (phone),
    INDEX idx_users_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: refresh_tokens

Stores hashed refresh tokens for JWT rotation.

```sql
CREATE TABLE refresh_tokens (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id         BIGINT UNSIGNED NOT NULL,
    token_hash      VARCHAR(64)     NOT NULL COMMENT 'SHA-256 hash of refresh token',
    expires_at      DATETIME(3)     NOT NULL,
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_refresh_tokens_hash (token_hash),
    INDEX idx_refresh_tokens_user_id (user_id),
    INDEX idx_refresh_tokens_expires_at (expires_at),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: cities

Lookup table for theatre locations.

```sql
CREATE TABLE cities (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)    NOT NULL,
    state           VARCHAR(100)    NOT NULL,
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_cities_name_state (name, state)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: languages

Lookup table for movie languages.

```sql
CREATE TABLE languages (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(50)     NOT NULL,
    code            VARCHAR(10)     NOT NULL COMMENT 'ISO 639-1 code e.g. en, hi, ta',

    PRIMARY KEY (id),
    UNIQUE INDEX idx_languages_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: genres

Lookup table for movie genres.

```sql
CREATE TABLE genres (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(50)     NOT NULL,

    PRIMARY KEY (id),
    UNIQUE INDEX idx_genres_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: movies

Stores movie catalog information.

```sql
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
```

---

## Table: movie_languages

Many-to-many join table — which languages a movie is available in.

```sql
CREATE TABLE movie_languages (
    movie_id        BIGINT UNSIGNED NOT NULL,
    language_id     BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (movie_id, language_id),
    INDEX idx_movie_languages_language_id (language_id),
    CONSTRAINT fk_movie_languages_movie    FOREIGN KEY (movie_id)    REFERENCES movies(id)    ON DELETE CASCADE,
    CONSTRAINT fk_movie_languages_language FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: movie_images

Stores multiple media assets per movie (poster, banner, thumbnail, promotional stills).

```sql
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
```

---

## Table: movie_genres

Many-to-many join table between movies and genres.

```sql
CREATE TABLE movie_genres (
    movie_id        BIGINT UNSIGNED NOT NULL,
    genre_id        BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (movie_id, genre_id),
    INDEX idx_movie_genres_genre_id (genre_id),
    CONSTRAINT fk_movie_genres_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
    CONSTRAINT fk_movie_genres_genre FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: theatres

Stores theatre/cinema hall information.

```sql
CREATE TABLE theatres (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(200)    NOT NULL,
    city_id         BIGINT UNSIGNED NOT NULL,
    address         TEXT            NOT NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    INDEX idx_theatres_city_id (city_id),
    INDEX idx_theatres_is_active (is_active),
    CONSTRAINT fk_theatres_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: seat_templates

Reusable seat layout templates. Screens reference a template; seats are auto-generated from it on screen creation.

```sql
CREATE TABLE seat_templates (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)    NOT NULL COMMENT 'e.g. Standard 200, IMAX 150',
    layout_config   JSON            NOT NULL COMMENT 'Array of zone configs: [{row_start, row_end, seats_per_row, seat_type_id}]',
    total_seats     INT UNSIGNED    NOT NULL COMMENT 'Pre-calculated total, derived from layout_config',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seat_templates_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**layout_config JSON example:**
```json
[
  { "row_start": "A", "row_end": "E", "seats_per_row": 20, "seat_type_id": 1 },
  { "row_start": "F", "row_end": "H", "seats_per_row": 20, "seat_type_id": 2 },
  { "row_start": "I", "row_end": "J", "seats_per_row": 10, "seat_type_id": 3 }
]
```

---

## Table: screens

Each theatre has one or more screens (auditoriums). References a seat_template; individual seat rows are auto-generated on creation.

```sql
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
```

---

## Table: seat_types

Lookup table for seat categories with pricing multipliers.

```sql
CREATE TABLE seat_types (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name                ENUM('REGULAR', 'PREMIUM', 'RECLINER') NOT NULL,
    price_multiplier    DECIMAL(4,2)    NOT NULL DEFAULT 1.00 COMMENT '1.00 = base, 1.50 = 50% extra',

    PRIMARY KEY (id),
    UNIQUE INDEX idx_seat_types_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: seats

Individual seats in a screen. Pre-populated when a screen is created.

```sql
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
```

---

## Table: showtimes

A specific movie showing at a specific screen and time.

```sql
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
```

---

## Table: seat_locks

Temporary locks on seats during the booking process. Rows are ephemeral and cleaned up by a background job.

```sql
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
```

**Key design decisions:**
- `UNIQUE INDEX (seat_id, showtime_id)` prevents double-locking at the DB level
- `INDEX (expires_at)` enables fast cleanup of expired locks
- No soft delete: locks are hard-deleted when expired or converted to bookings

---

## Table: bookings

A user's ticket booking for a specific showtime.

```sql
CREATE TABLE bookings (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id         BIGINT UNSIGNED NOT NULL,
    showtime_id     BIGINT UNSIGNED NOT NULL,
    total_amount    DECIMAL(10,2)   NOT NULL,
    status          ENUM('PENDING', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    booking_ref     VARCHAR(20)     NOT NULL COMMENT 'Human-readable reference e.g. BMS-A1B2C3D4',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_bookings_ref (booking_ref),
    INDEX idx_bookings_user_id (user_id),
    INDEX idx_bookings_showtime_id (showtime_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_user_created (user_id, created_at DESC),
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_showtime FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Table: booking_seats

Join table linking bookings to individual seats with per-seat pricing.

```sql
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
```

---

## Table: payments

Tracks payment transactions for bookings. One payment per booking.

```sql
CREATE TABLE payments (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id      BIGINT UNSIGNED NOT NULL,
    amount          DECIMAL(10,2)   NOT NULL,
    status          ENUM('PENDING', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
    gateway_ref     VARCHAR(255)    DEFAULT NULL COMMENT 'Payment gateway transaction reference',
    created_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at      DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (id),
    UNIQUE INDEX idx_payments_booking_id (booking_id),
    INDEX idx_payments_status (status),
    INDEX idx_payments_gateway_ref (gateway_ref),
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Entity-Relationship Summary

```
users 1──* refresh_tokens
users 1──* seat_locks
users 1──* bookings

cities 1──* theatres
theatres 1──* screens
seat_templates 1──* screens
screens 1──* seats

languages *──* movies  (via movie_languages)
movies *──* genres     (via movie_genres)
movies 1──* movie_images

movies 1──* showtimes
screens 1──* showtimes
languages 1──* showtimes   (screening language)

seats 1──* seat_locks    (per showtime)
showtimes 1──* seat_locks

seat_types 1──* seats

bookings 1──* booking_seats
seats 1──* booking_seats
showtimes 1──* bookings

bookings 1──1 payments
```

---

## Common Query Patterns and Their Indexes

| Query Pattern | Index Used |
|---|---|
| Login by email | `idx_users_email` |
| Refresh token lookup | `idx_refresh_tokens_hash` |
| Movies by language | `idx_movie_languages_language_id` |
| Movies by release date | `idx_movies_release_date` |
| Showtimes by movie + language + date | `idx_showtimes_movie_lang_start` |
| Movie images by type | `idx_movie_images_movie_type` |
| Theatres by city | `idx_theatres_city_id` |
| Screens by theatre | `idx_screens_theatre_id` |
| Seats by screen | `idx_seats_screen_id` |
| Seat uniqueness | `idx_seats_screen_row_number` |
| Showtimes by movie + date | `idx_showtimes_movie_start` |
| Showtimes by screen + date | `idx_showtimes_screen_start` |
| Check seat lock existence | `idx_seat_locks_seat_showtime` |
| Cleanup expired locks | `idx_seat_locks_expires_at` |
| User booking history | `idx_bookings_user_created` |
| Booking by reference | `idx_bookings_ref` |
| Payment by booking | `idx_payments_booking_id` |

---

## Seed Data

The following tables should be pre-seeded on first deploy:

### seat_types
| name | price_multiplier |
|------|-----------------|
| REGULAR | 1.00 |
| PREMIUM | 1.50 |
| RECLINER | 2.00 |

### languages (sample)
| name | code |
|------|------|
| English | en |
| Hindi | hi |
| Tamil | ta |
| Telugu | te |
| Kannada | kn |
| Malayalam | ml |

### genres (sample)
| name |
|------|
| Action |
| Comedy |
| Drama |
| Horror |
| Romance |
| Sci-Fi |
| Thriller |

### cities (sample)
| name | state |
|------|-------|
| Mumbai | Maharashtra |
| Delhi | Delhi |
| Bangalore | Karnataka |
| Chennai | Tamil Nadu |
| Hyderabad | Telangana |
