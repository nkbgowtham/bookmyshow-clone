-- Seed seat_types
INSERT INTO seat_types (name, price_multiplier) VALUES
    ('REGULAR',  1.00),
    ('PREMIUM',  1.50),
    ('RECLINER', 2.00);

-- Seed languages
INSERT INTO languages (name, code) VALUES
    ('English',   'en'),
    ('Hindi',     'hi'),
    ('Tamil',     'ta'),
    ('Telugu',    'te'),
    ('Kannada',   'kn'),
    ('Malayalam', 'ml');

-- Seed genres
INSERT INTO genres (name) VALUES
    ('Action'),
    ('Comedy'),
    ('Drama'),
    ('Horror'),
    ('Romance'),
    ('Sci-Fi'),
    ('Thriller');

-- Seed cities
INSERT INTO cities (name, state) VALUES
    ('Mumbai',    'Maharashtra'),
    ('Delhi',     'Delhi'),
    ('Bangalore', 'Karnataka'),
    ('Chennai',   'Tamil Nadu'),
    ('Hyderabad', 'Telangana');
