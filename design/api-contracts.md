# BookMyShow Clone - API Contracts

All services use Protocol Buffers v3 syntax. HTTP mappings use `google.api.http` annotations.
All timestamps are `google.protobuf.Timestamp`. All IDs are `int64`.

Common error codes used across all services:
- `INVALID_ARGUMENT (400)` — bad input
- `UNAUTHENTICATED (401)` — missing or invalid JWT
- `PERMISSION_DENIED (403)` — insufficient role
- `NOT_FOUND (404)` — resource not found
- `INTERNAL (500)` — server error

---

## SERVICE: AuthService
- PROTO_PACKAGE: auth.v1
- FILE: proto/auth/v1/auth.proto

### RPC: Register
- INPUT: RegisterRequest { name: string, email: string, password: string, phone: string }
- OUTPUT: RegisterResponse { user: User { id: int64, name: string, email: string, phone: string, role: string } }
- HTTP_MAPPING: POST /api/v1/auth/register
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400) for missing/invalid fields, ALREADY_EXISTS(409) for duplicate email
- NOTES: Password must be >= 8 chars. Password is bcrypt hashed before storage. Default role is USER.

### RPC: Login
- INPUT: LoginRequest { email: string, password: string }
- OUTPUT: LoginResponse { access_token: string, refresh_token: string, expires_in: int32, user: User }
- HTTP_MAPPING: POST /api/v1/auth/login
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400), UNAUTHENTICATED(401) for wrong email/password
- NOTES: Returns JWT access token (15 min TTL) and opaque refresh token (7 day TTL). Refresh token stored as SHA-256 hash in DB.

### RPC: RefreshToken
- INPUT: RefreshTokenRequest { refresh_token: string }
- OUTPUT: RefreshTokenResponse { access_token: string, refresh_token: string, expires_in: int32 }
- HTTP_MAPPING: POST /api/v1/auth/refresh
- AUTH: none
- ERRORS: UNAUTHENTICATED(401) for invalid/expired refresh token
- NOTES: Token rotation — old refresh token is deleted, new one issued. Both access and refresh tokens are returned.

### RPC: Logout
- INPUT: LogoutRequest {}
- OUTPUT: LogoutResponse {}
- HTTP_MAPPING: POST /api/v1/auth/logout
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401)
- NOTES: Deletes all refresh tokens for the authenticated user. Access token remains valid until expiry.

---

## SERVICE: MovieService
- PROTO_PACKAGE: movie.v1
- FILE: proto/movie/v1/movie.proto

### Message: MovieImage
```
MovieImage {
    id: int64
    url: string
    image_type: string (POSTER, BANNER, THUMBNAIL, STILL)
    display_order: int32
}
```

### Message: Movie
```
Movie {
    id: int64
    title: string
    description: string
    duration_minutes: int32
    release_date: string (YYYY-MM-DD)
    rating: double
    languages: repeated Language { id: int64, name: string, code: string }
    images: repeated MovieImage
    genres: repeated Genre { id: int64, name: string }
    is_active: bool
    created_at: google.protobuf.Timestamp
    updated_at: google.protobuf.Timestamp
}
```

### RPC: ListMovies
- INPUT: ListMoviesRequest { city_id: int64, language_id: int64, genre_id: int64, page: int32, page_size: int32 }
- NOTES on language_id filter: filters movies that have at least one entry in movie_languages for the given language_id.
- OUTPUT: ListMoviesResponse { movies: repeated Movie, total_count: int32, page: int32, page_size: int32 }
- HTTP_MAPPING: GET /api/v1/movies
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400) for invalid page/page_size
- NOTES: Filters are optional. If city_id provided, only returns movies that have active showtimes in theatres in that city. Default page_size = 20, max = 100. Returns only is_active=true movies.

### RPC: GetMovie
- INPUT: GetMovieRequest { id: int64 }
- OUTPUT: GetMovieResponse { movie: Movie }
- HTTP_MAPPING: GET /api/v1/movies/{id}
- AUTH: none
- ERRORS: NOT_FOUND(404), INVALID_ARGUMENT(400)
- NOTES: Returns full movie details including language and genres.

### RPC: SearchMovies
- INPUT: SearchMoviesRequest { query: string, page: int32, page_size: int32 }
- OUTPUT: SearchMoviesResponse { movies: repeated Movie, total_count: int32 }
- HTTP_MAPPING: GET /api/v1/movies/search
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400)
- NOTES: Searches by title using SQL LIKE. Query must be >= 2 characters.

### RPC: CreateMovie
- INPUT: CreateMovieRequest { title: string, description: string, duration_minutes: int32, release_date: string, rating: double, language_ids: repeated int64, genre_ids: repeated int64 }
- OUTPUT: CreateMovieResponse { movie: Movie }
- HTTP_MAPPING: POST /api/v1/movies
- AUTH: ADMIN
- ERRORS: INVALID_ARGUMENT(400), PERMISSION_DENIED(403), ALREADY_EXISTS(409)
- NOTES: At least one language_id required. Validates all language_ids and genre_ids exist. Creates movie, movie_languages, and movie_genres rows in a single transaction. Images are managed separately via AddMovieImage.

### RPC: UpdateMovie
- INPUT: UpdateMovieRequest { id: int64, title: string, description: string, duration_minutes: int32, release_date: string, rating: double, language_ids: repeated int64, genre_ids: repeated int64 }
- OUTPUT: UpdateMovieResponse { movie: Movie }
- HTTP_MAPPING: PUT /api/v1/movies/{id}
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), INVALID_ARGUMENT(400), PERMISSION_DENIED(403)
- NOTES: Full replacement of movie_languages and movie_genres on update (delete old, insert new). Images are managed separately.

### RPC: AddMovieImage
- INPUT: AddMovieImageRequest { movie_id: int64, url: string, image_type: string, display_order: int32 }
- OUTPUT: AddMovieImageResponse { image: MovieImage }
- HTTP_MAPPING: POST /api/v1/movies/{movie_id}/images
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), INVALID_ARGUMENT(400), PERMISSION_DENIED(403)
- NOTES: image_type must be one of POSTER, BANNER, THUMBNAIL, STILL.

### RPC: DeleteMovieImage
- INPUT: DeleteMovieImageRequest { movie_id: int64, image_id: int64 }
- OUTPUT: DeleteMovieImageResponse {}
- HTTP_MAPPING: DELETE /api/v1/movies/{movie_id}/images/{image_id}
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), PERMISSION_DENIED(403)
- NOTES: Hard delete.

### RPC: DeleteMovie
- INPUT: DeleteMovieRequest { id: int64 }
- OUTPUT: DeleteMovieResponse {}
- HTTP_MAPPING: DELETE /api/v1/movies/{id}
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), PERMISSION_DENIED(403)
- NOTES: Soft delete — sets deleted_at and is_active=false. Fails if movie has future active showtimes (FAILED_PRECONDITION 400).

---

## SERVICE: TheatreService
- PROTO_PACKAGE: theatre.v1
- FILE: proto/theatre/v1/theatre.proto

### Message: Theatre
```
Theatre {
    id: int64
    name: string
    city: City { id: int64, name: string, state: string }
    address: string
    is_active: bool
    screens: repeated Screen (only in GetTheatre)
    created_at: google.protobuf.Timestamp
}
```

### Message: Screen
```
Screen {
    id: int64
    theatre_id: int64
    name: string
    seat_template_id: int64
    total_seats: int32
    created_at: google.protobuf.Timestamp
}
```

### Message: SeatTemplate
```
SeatTemplate {
    id: int64
    name: string
    total_seats: int32
    layout_config: string (JSON)
    created_at: google.protobuf.Timestamp
}
```

### RPC: ListTheatres
- INPUT: ListTheatresRequest { city_id: int64, page: int32, page_size: int32 }
- OUTPUT: ListTheatresResponse { theatres: repeated Theatre, total_count: int32 }
- HTTP_MAPPING: GET /api/v1/theatres
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400)
- NOTES: city_id is optional. Returns only is_active=true theatres. Does not include screens list (use GetTheatre for that).

### RPC: GetTheatre
- INPUT: GetTheatreRequest { id: int64 }
- OUTPUT: GetTheatreResponse { theatre: Theatre }
- HTTP_MAPPING: GET /api/v1/theatres/{id}
- AUTH: none
- ERRORS: NOT_FOUND(404)
- NOTES: Returns theatre with all its screens.

### RPC: CreateTheatre
- INPUT: CreateTheatreRequest { name: string, city_id: int64, address: string }
- OUTPUT: CreateTheatreResponse { theatre: Theatre }
- HTTP_MAPPING: POST /api/v1/theatres
- AUTH: ADMIN
- ERRORS: INVALID_ARGUMENT(400), PERMISSION_DENIED(403)
- NOTES: Validates city_id exists.

### RPC: UpdateTheatre
- INPUT: UpdateTheatreRequest { id: int64, name: string, city_id: int64, address: string, is_active: bool }
- OUTPUT: UpdateTheatreResponse { theatre: Theatre }
- HTTP_MAPPING: PUT /api/v1/theatres/{id}
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), INVALID_ARGUMENT(400), PERMISSION_DENIED(403)
- NOTES: Can be used to deactivate a theatre.

### RPC: ListScreens
- INPUT: ListScreensRequest { theatre_id: int64 }
- OUTPUT: ListScreensResponse { screens: repeated Screen }
- HTTP_MAPPING: GET /api/v1/theatres/{theatre_id}/screens
- AUTH: none
- ERRORS: NOT_FOUND(404) if theatre doesn't exist
- NOTES: Returns all screens for the given theatre.

### RPC: CreateScreen
- INPUT: CreateScreenRequest { theatre_id: int64, name: string, seat_template_id: int64 }
- OUTPUT: CreateScreenResponse { screen: Screen }
- HTTP_MAPPING: POST /api/v1/theatres/{theatre_id}/screens
- AUTH: ADMIN
- ERRORS: INVALID_ARGUMENT(400), NOT_FOUND(404), PERMISSION_DENIED(403)
- NOTES: Validates seat_template_id exists. Within a transaction: creates the screen record, then auto-generates all individual seat rows from the template's layout_config. total_seats is copied from the template.

### RPC: CreateSeatTemplate
- INPUT: CreateSeatTemplateRequest { name: string, layout_config: string (JSON) }
- OUTPUT: CreateSeatTemplateResponse { template: SeatTemplate }
- HTTP_MAPPING: POST /api/v1/seat-templates
- AUTH: ADMIN
- ERRORS: INVALID_ARGUMENT(400), PERMISSION_DENIED(403), ALREADY_EXISTS(409)
- NOTES: Validates layout_config is valid JSON matching the zone schema. Calculates and stores total_seats from the config.

### RPC: ListSeatTemplates
- INPUT: ListSeatTemplatesRequest {}
- OUTPUT: ListSeatTemplatesResponse { templates: repeated SeatTemplate }
- HTTP_MAPPING: GET /api/v1/seat-templates
- AUTH: ADMIN
- ERRORS: PERMISSION_DENIED(403)
- NOTES: Returns all available seat layout templates for selection when creating a screen.

---

## SERVICE: ShowtimeService
- PROTO_PACKAGE: showtime.v1
- FILE: proto/showtime/v1/showtime.proto

### Message: Showtime
```
Showtime {
    id: int64
    movie: Movie { id, title, duration_minutes, rating, images: repeated MovieImage }
    screen: Screen { id, name, theatre_id }
    theatre: Theatre { id, name }
    language: Language { id: int64, name: string, code: string }
    start_time: google.protobuf.Timestamp
    end_time: google.protobuf.Timestamp
    base_price: double
    is_active: bool
    created_at: google.protobuf.Timestamp
}
```

### RPC: ListShowtimes
- INPUT: ListShowtimesRequest { movie_id: int64, city_id: int64, language_id: int64, date: string (YYYY-MM-DD), theatre_id: int64, page: int32, page_size: int32 }
- OUTPUT: ListShowtimesResponse { showtimes: repeated Showtime, total_count: int32 }
- HTTP_MAPPING: GET /api/v1/showtimes
- AUTH: none
- ERRORS: INVALID_ARGUMENT(400)
- NOTES: At least movie_id or theatre_id required. date is optional (defaults to today). Returns only future showtimes where is_active=true. Results include theatre and screen info for display.

### RPC: GetShowtime
- INPUT: GetShowtimeRequest { id: int64 }
- OUTPUT: GetShowtimeResponse { showtime: Showtime }
- HTTP_MAPPING: GET /api/v1/showtimes/{id}
- AUTH: none
- ERRORS: NOT_FOUND(404)
- NOTES: Returns showtime with movie, screen, and theatre details.

### RPC: CreateShowtime
- INPUT: CreateShowtimeRequest { movie_id: int64, screen_id: int64, language_id: int64, start_time: google.protobuf.Timestamp, base_price: double }
- OUTPUT: CreateShowtimeResponse { showtime: Showtime }
- HTTP_MAPPING: POST /api/v1/showtimes
- AUTH: ADMIN
- ERRORS: INVALID_ARGUMENT(400), PERMISSION_DENIED(403), FAILED_PRECONDITION(400) for overlapping showtime
- NOTES: language_id must exist in movie_languages for the given movie_id (can only schedule a showtime in a language the movie supports). end_time is auto-calculated as start_time + movie.duration_minutes + 30 min (cleanup buffer). Validates no overlapping showtime on the same screen.

### RPC: UpdateShowtime
- INPUT: UpdateShowtimeRequest { id: int64, start_time: google.protobuf.Timestamp, base_price: double, is_active: bool }
- OUTPUT: UpdateShowtimeResponse { showtime: Showtime }
- HTTP_MAPPING: PUT /api/v1/showtimes/{id}
- AUTH: ADMIN
- ERRORS: NOT_FOUND(404), INVALID_ARGUMENT(400), PERMISSION_DENIED(403), FAILED_PRECONDITION(400)
- NOTES: Cannot change movie_id or screen_id after creation. Cannot deactivate if there are confirmed bookings. Overlap check if start_time changes.

---

## SERVICE: SeatService
- PROTO_PACKAGE: seat.v1
- FILE: proto/seat/v1/seat.proto

### Message: SeatInfo
```
SeatInfo {
    id: int64
    row_label: string
    seat_number: int32
    seat_type: SeatType { id: int64, name: string, price_multiplier: double }
    status: SeatStatus (AVAILABLE, LOCKED, BOOKED)
    price: double (base_price * price_multiplier, calculated)
}
```

### RPC: GetSeatMap
- INPUT: GetSeatMapRequest { showtime_id: int64 }
- OUTPUT: GetSeatMapResponse { showtime_id: int64, screen_name: string, rows: repeated SeatRow { row_label: string, seats: repeated SeatInfo } }
- HTTP_MAPPING: GET /api/v1/showtimes/{showtime_id}/seats
- AUTH: none
- ERRORS: NOT_FOUND(404) if showtime doesn't exist
- NOTES: Returns all seats for the showtime's screen, grouped by row. Each seat includes its status: AVAILABLE (no lock, no booking), LOCKED (lock exists and not expired), BOOKED (booking exists with status PENDING or CONFIRMED). Price is calculated as showtime.base_price * seat_type.price_multiplier.

### RPC: LockSeats
- INPUT: LockSeatsRequest { showtime_id: int64, seat_ids: repeated int64 }
- OUTPUT: LockSeatsResponse { lock_id: string, expires_at: google.protobuf.Timestamp, locked_seats: repeated SeatInfo }
- HTTP_MAPPING: POST /api/v1/seats/lock
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), INVALID_ARGUMENT(400) for empty seat_ids or > 10 seats, FAILED_PRECONDITION(400) if any seat is already locked/booked, NOT_FOUND(404) if showtime or seats don't exist
- NOTES: Maximum 10 seats per lock request. Uses SELECT FOR UPDATE to prevent race conditions. Creates seat_locks rows with 15-minute TTL. lock_id is a UUID grouping identifier stored in user context (not in DB — the user_id + showtime_id is the effective lock group). All-or-nothing: if any seat can't be locked, none are locked. A user can only have one active lock group per showtime — calling LockSeats again for the same showtime releases previous locks first.

### RPC: UnlockSeats
- INPUT: UnlockSeatsRequest { showtime_id: int64, seat_ids: repeated int64 }
- OUTPUT: UnlockSeatsResponse {}
- HTTP_MAPPING: POST /api/v1/seats/unlock
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), FAILED_PRECONDITION(400) if seats are not locked by this user
- NOTES: Only the user who locked the seats can unlock them. Deletes the seat_locks rows.

---

## SERVICE: BookingService
- PROTO_PACKAGE: booking.v1
- FILE: proto/booking/v1/booking.proto

### Message: Booking
```
Booking {
    id: int64
    user_id: int64
    showtime: Showtime { id, movie, screen, theatre, start_time, end_time }
    seats: repeated BookingSeat { seat_id: int64, row_label: string, seat_number: int32, seat_type: string, price: double }
    total_amount: double
    status: string (PENDING, CONFIRMED, CANCELLED)
    booking_ref: string
    payment: Payment (optional, included when available)
    created_at: google.protobuf.Timestamp
}
```

### RPC: CreateBooking
- INPUT: CreateBookingRequest { showtime_id: int64, seat_ids: repeated int64 }
- OUTPUT: CreateBookingResponse { booking: Booking }
- HTTP_MAPPING: POST /api/v1/bookings
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), FAILED_PRECONDITION(400) if seats are not locked by this user or locks expired, NOT_FOUND(404), INVALID_ARGUMENT(400)
- NOTES: Validates that the user holds active locks on all specified seats for this showtime. Within a transaction: creates booking (PENDING), creates booking_seats with calculated prices, deletes seat_locks. Generates booking_ref as "BMS-" + 8-char uppercase alphanumeric. total_amount = SUM(base_price * seat_type.price_multiplier) for each seat.

### RPC: GetBooking
- INPUT: GetBookingRequest { id: int64 }
- OUTPUT: GetBookingResponse { booking: Booking }
- HTTP_MAPPING: GET /api/v1/bookings/{id}
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), NOT_FOUND(404), PERMISSION_DENIED(403) if booking belongs to different user (unless ADMIN)
- NOTES: Returns full booking with showtime details, seats, and payment info.

### RPC: ListUserBookings
- INPUT: ListUserBookingsRequest { page: int32, page_size: int32 }
- OUTPUT: ListUserBookingsResponse { bookings: repeated Booking, total_count: int32 }
- HTTP_MAPPING: GET /api/v1/bookings
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401)
- NOTES: Returns bookings for the authenticated user, ordered by created_at DESC.

### RPC: CancelBooking
- INPUT: CancelBookingRequest { id: int64 }
- OUTPUT: CancelBookingResponse { booking: Booking }
- HTTP_MAPPING: POST /api/v1/bookings/{id}/cancel
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), NOT_FOUND(404), PERMISSION_DENIED(403), FAILED_PRECONDITION(400) if booking already cancelled or showtime already started
- NOTES: Sets booking status to CANCELLED. If payment was SUCCESS, sets payment status to FAILED (in production this would trigger a refund). Cannot cancel if showtime start_time is in the past.

---

## SERVICE: PaymentService
- PROTO_PACKAGE: payment.v1
- FILE: proto/payment/v1/payment.proto

### Message: Payment
```
Payment {
    id: int64
    booking_id: int64
    amount: double
    status: string (PENDING, SUCCESS, FAILED)
    gateway_ref: string
    created_at: google.protobuf.Timestamp
    updated_at: google.protobuf.Timestamp
}
```

### RPC: InitiatePayment
- INPUT: InitiatePaymentRequest { booking_id: int64 }
- OUTPUT: InitiatePaymentResponse { payment: Payment, payment_url: string }
- HTTP_MAPPING: POST /api/v1/payments/initiate
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), NOT_FOUND(404) if booking not found, FAILED_PRECONDITION(400) if booking not PENDING or payment already exists, PERMISSION_DENIED(403) if booking belongs to another user
- NOTES: Creates a payment record with status PENDING. In mock implementation, payment_url points to a simulated payment page. amount is copied from booking.total_amount. gateway_ref is generated as a mock reference.

### RPC: PaymentCallback
- INPUT: PaymentCallbackRequest { gateway_ref: string, status: string, transaction_id: string }
- OUTPUT: PaymentCallbackResponse { success: bool }
- HTTP_MAPPING: POST /api/v1/payments/callback
- AUTH: none (webhook from payment gateway — validated by gateway_ref)
- ERRORS: NOT_FOUND(404) if gateway_ref not found, INVALID_ARGUMENT(400) for invalid status
- NOTES: This is called by the payment gateway (or simulated by the frontend in mock mode). If status=SUCCESS: updates payment status to SUCCESS, updates booking status to CONFIRMED. If status=FAILED: updates payment status to FAILED, booking remains PENDING (user can retry). In mock mode, the frontend calls this endpoint directly to simulate payment completion.

### RPC: GetPaymentStatus
- INPUT: GetPaymentStatusRequest { booking_id: int64 }
- OUTPUT: GetPaymentStatusResponse { payment: Payment }
- HTTP_MAPPING: GET /api/v1/payments/{booking_id}/status
- AUTH: USER
- ERRORS: UNAUTHENTICATED(401), NOT_FOUND(404), PERMISSION_DENIED(403)
- NOTES: Returns the payment associated with the given booking. User can only query their own bookings' payments (unless ADMIN).

---

## Proto Imports Required

All proto files should import:
```protobuf
import "google/api/annotations.proto";
import "google/protobuf/timestamp.proto";
```

## Error Response Format

grpc-gateway automatically maps gRPC status codes to HTTP status codes. The response body for errors follows this format:
```json
{
    "code": 3,
    "message": "invalid email format",
    "details": []
}
```

gRPC to HTTP status code mapping:
| gRPC Code | HTTP Code | Usage |
|---|---|---|
| OK | 200 | Success |
| INVALID_ARGUMENT | 400 | Validation errors |
| UNAUTHENTICATED | 401 | Missing/invalid token |
| PERMISSION_DENIED | 403 | Insufficient role |
| NOT_FOUND | 404 | Resource not found |
| ALREADY_EXISTS | 409 | Duplicate resource |
| FAILED_PRECONDITION | 400 | Business rule violation |
| INTERNAL | 500 | Server error |
