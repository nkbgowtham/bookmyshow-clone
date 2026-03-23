# BookMyShow Clone - UI Component Tree

## Tech Stack
- React 18 + TypeScript
- Vite (build tool)
- TanStack Query v5 (data fetching)
- Zustand (state management)
- React Router v6 (routing)
- Axios (HTTP client)
- Tailwind CSS (styling)

---

## Shared Infrastructure

### Axios Client Setup
```
File: src/lib/axios.ts

- baseURL: "http://localhost:8080/api/v1" (from env VITE_API_BASE_URL)
- Request interceptor:
    - Reads access_token from authStore
    - Attaches Authorization: Bearer <token> header
- Response interceptor:
    - On 401: attempt token refresh using refresh_token from authStore
    - If refresh succeeds: retry original request with new token
    - If refresh fails: clear authStore, redirect to /auth/login
    - On other errors: reject with formatted error
```

### TanStack Query Client Setup
```
File: src/lib/queryClient.ts

- staleTime: 5 * 60 * 1000 (5 minutes)
- gcTime: 10 * 60 * 1000 (10 minutes)
- retry: 1 (single retry on failure)
- retryDelay: 1000ms
- refetchOnWindowFocus: false
```

### Zustand Store Structure

#### authStore (src/stores/authStore.ts)
```
{
    user: { id, name, email, phone, role } | null
    accessToken: string | null
    refreshToken: string | null
    isAuthenticated: boolean (computed from user !== null)

    actions:
        setAuth(user, accessToken, refreshToken) → void
        clearAuth() → void
        setTokens(accessToken, refreshToken) → void
}

Persistence: localStorage via zustand/middleware persist (only user and tokens)
```

#### bookingStore (src/stores/bookingStore.ts)
```
{
    selectedMovie: { id, title, posterUrl, durationMinutes } | null
    selectedShowtime: { id, startTime, endTime, theatreName, screenName, basePrice } | null
    selectedSeats: Array<{ id, rowLabel, seatNumber, seatType, price }>
    lockExpiresAt: string | null
    totalAmount: number (computed from selectedSeats sum)
    bookingId: int | null
    bookingRef: string | null

    actions:
        setMovie(movie) → void
        setShowtime(showtime) → void
        setSeats(seats) → void
        setLockExpiry(expiresAt) → void
        setBookingResult(bookingId, bookingRef) → void
        clearBooking() → void
}

Persistence: sessionStorage (cleared on tab close)
```

---

## Shared Layout Components

### AppLayout (src/components/layout/AppLayout.tsx)
Wraps all pages. Contains Navbar and Footer.
```
- Navbar
    - Logo (links to /)
    - CitySelector (dropdown, stored in localStorage)
    - SearchBar (navigates to /movies/search?q=...)
    - NavLinks (Home, Bookings)
    - AuthButtons
        - If logged out: Login | Register
        - If logged in: UserMenu (dropdown: Profile, My Bookings, Logout)
        - If admin: AdminMenu (dropdown: Movies, Theatres, Showtimes)
- <Outlet /> (React Router)
- Footer
    - Copyright text
    - Links (About, Contact, Terms)
```

### ProtectedRoute (src/components/auth/ProtectedRoute.tsx)
- Reads authStore.isAuthenticated
- If not authenticated: redirect to /auth/login with returnUrl
- Otherwise: render children

### AdminRoute (src/components/auth/AdminRoute.tsx)
- Extends ProtectedRoute
- Also checks authStore.user.role === 'ADMIN'
- If not admin: redirect to / with toast notification

---

## PAGE: HomePage
- ROUTE: /
- AUTH: none
- ZUSTAND: authStore (for city preference)
- QUERY_HOOKS: useMovies(cityId, filters)
- API_CALLS: GET /api/v1/movies?city_id=&page=&page_size=

### Components
- HomePage
    - HeroBanner (featured movies carousel, static or from first few movies)
    - FilterBar (genre filter chips, language filter dropdown)
    - MovieGrid (responsive grid of movie cards)
        - MovieCard (poster image, title, rating badge, genres, language)
            - Links to /movies/:id on click
    - Pagination (page numbers, prev/next)
    - LoadingSpinner (shown while query is loading)
    - EmptyState (shown when no movies match filters)

---

## PAGE: MovieDetailPage
- ROUTE: /movies/:id
- AUTH: none
- ZUSTAND: bookingStore (to set selected movie)
- QUERY_HOOKS: useMovie(id), useShowtimes(movieId, cityId, date)
- API_CALLS: GET /api/v1/movies/{id}, GET /api/v1/showtimes?movie_id=&city_id=&date=

### Components
- MovieDetailPage
    - MovieBanner (poster, title, description, duration, rating, language, genres)
    - DateSelector (horizontal scrollable date pills for next 7 days)
    - TheatreShowtimeList (list of theatres with their showtimes)
        - TheatreShowtimeCard (theatre name, address)
            - ShowtimeChip (clickable time pill showing start_time, base_price)
                - On click: sets bookingStore.movie + navigates to /movies/:id/book/:showtimeId/seats
    - LoadingSpinner
    - EmptyState ("No showtimes available for this date")

---

## PAGE: ShowtimeSelectionPage
- ROUTE: /movies/:id/book
- AUTH: none
- ZUSTAND: bookingStore
- QUERY_HOOKS: useShowtimes(movieId, cityId, date)
- API_CALLS: GET /api/v1/showtimes?movie_id=&city_id=&date=

### Components
- ShowtimeSelectionPage
    - MovieSummaryHeader (small poster, title, duration — from bookingStore or fetched)
    - DateSelector (same as MovieDetailPage)
    - TheatreShowtimeList
        - TheatreShowtimeCard
            - ShowtimeChip (on click → navigate to seat selection)
    - BackButton (return to movie detail)

---

## PAGE: SeatSelectionPage
- ROUTE: /movies/:id/book/:showtimeId/seats
- AUTH: required
- ZUSTAND: bookingStore (set selected seats, lock expiry)
- QUERY_HOOKS: useSeatMap(showtimeId), useLockSeats(), useUnlockSeats()
- API_CALLS: GET /api/v1/showtimes/{showtimeId}/seats, POST /api/v1/seats/lock, POST /api/v1/seats/unlock

### Components
- SeatSelectionPage
    - MovieSummaryHeader (movie + showtime + theatre info)
    - SeatLegend (color key: Available, Selected, Locked, Booked)
    - ScreenIndicator (visual "screen this way" bar)
    - SeatMap (the main interactive seat grid)
        - SeatRow (row label + seats)
            - Seat (individual seat button)
                - Color-coded by status (available=green, selected=blue, locked=yellow, booked=gray)
                - Clickable only if AVAILABLE
                - Shows seat_type via shape or icon variant
                - On click: toggles selection in local component state
    - SeatTypePricing (shows price per seat type: Regular $X, Premium $Y, Recliner $Z)
    - BookingSummary (sticky bottom bar)
        - Selected seat count and list (e.g., "A1, A2, B3")
        - Total price (calculated from selected seats)
        - LockTimer (countdown from lockExpiresAt, shown after seats are locked)
        - LockSeatsButton (calls POST /seats/lock, then shows timer)
        - ProceedToBookingButton (enabled after seats locked, navigates to /booking/confirm)
    - LoadingOverlay (while locking seats)
    - ErrorToast (if lock fails — seats taken by another user)

---

## PAGE: BookingConfirmPage
- ROUTE: /booking/confirm
- AUTH: required
- ZUSTAND: bookingStore (read selected movie, showtime, seats, lock expiry)
- QUERY_HOOKS: useCreateBooking()
- API_CALLS: POST /api/v1/bookings

### Components
- BookingConfirmPage
    - LockTimer (countdown — warns user to complete before lock expires)
    - BookingDetails
        - MovieInfo (title, poster thumbnail)
        - ShowtimeInfo (date, time, theatre, screen)
        - SeatList (row-number pairs with individual prices)
        - PriceSummary (itemized: seats breakdown, total)
    - ConfirmBookingButton (calls POST /bookings, then navigates to /booking/payment)
    - BackToSeatsButton (return to seat selection)
    - LoadingOverlay

---

## PAGE: PaymentPage
- ROUTE: /booking/payment
- AUTH: required
- ZUSTAND: bookingStore (bookingId, totalAmount)
- QUERY_HOOKS: useInitiatePayment(), usePaymentCallback(), usePaymentStatus(bookingId)
- API_CALLS: POST /api/v1/payments/initiate, POST /api/v1/payments/callback, GET /api/v1/payments/{bookingId}/status

### Components
- PaymentPage
    - PaymentSummary (booking ref, amount, movie, showtime)
    - MockPaymentForm (simulated payment since this is a clone)
        - CardNumberInput (dummy, any 16 digits accepted)
        - ExpiryInput (dummy)
        - CVVInput (dummy)
        - PayButton (initiates payment → calls callback with SUCCESS → redirects)
    - PaymentProcessing (loading state while payment processes)
    - PaymentSuccess (shown on success)
        - SuccessIcon (checkmark animation)
        - BookingRef display
        - ViewBookingButton (navigates to /bookings)
        - DownloadTicketButton (future feature, disabled)
    - PaymentFailed (shown on failure)
        - RetryButton (re-initiates payment)
        - CancelButton (navigates to /bookings)

---

## PAGE: BookingHistoryPage
- ROUTE: /bookings
- AUTH: required
- ZUSTAND: authStore
- QUERY_HOOKS: useUserBookings(page)
- API_CALLS: GET /api/v1/bookings?page=&page_size=

### Components
- BookingHistoryPage
    - BookingList
        - BookingCard (for each booking)
            - StatusBadge (CONFIRMED=green, PENDING=yellow, CANCELLED=red)
            - MoviePoster (thumbnail)
            - BookingInfo (movie title, date/time, theatre, screen)
            - SeatInfo (seat numbers, total amount)
            - BookingRef (copyable reference code)
            - CancelButton (shown only for CONFIRMED bookings with future showtime)
            - ViewDetailsButton (expands or navigates to full booking view)
    - Pagination
    - EmptyState ("No bookings yet. Browse movies to get started!")
    - LoadingSpinner

---

## PAGE: LoginPage
- ROUTE: /auth/login
- AUTH: none (redirects to / if already logged in)
- ZUSTAND: authStore (setAuth on success)
- QUERY_HOOKS: useLogin()
- API_CALLS: POST /api/v1/auth/login

### Components
- LoginPage
    - LoginForm
        - EmailInput (with validation)
        - PasswordInput (with show/hide toggle)
        - LoginButton (submit)
        - ErrorMessage (shown on login failure)
    - RegisterLink ("Don't have an account? Register")
    - LoadingSpinner (during login request)

---

## PAGE: RegisterPage
- ROUTE: /auth/register
- AUTH: none (redirects to / if already logged in)
- ZUSTAND: authStore (setAuth on success — auto-login after register)
- QUERY_HOOKS: useRegister()
- API_CALLS: POST /api/v1/auth/register

### Components
- RegisterPage
    - RegisterForm
        - NameInput (with validation, min 2 chars)
        - EmailInput (with validation)
        - PhoneInput (optional, with format validation)
        - PasswordInput (with strength indicator, min 8 chars)
        - ConfirmPasswordInput (must match)
        - RegisterButton (submit)
        - ErrorMessage (shown on failure, e.g., "Email already exists")
    - LoginLink ("Already have an account? Login")
    - LoadingSpinner

---

## PAGE: AdminMoviesPage
- ROUTE: /admin/movies
- AUTH: admin
- ZUSTAND: authStore
- QUERY_HOOKS: useMovies(), useCreateMovie(), useUpdateMovie(), useDeleteMovie()
- API_CALLS: GET /api/v1/movies, POST /api/v1/movies, PUT /api/v1/movies/{id}, DELETE /api/v1/movies/{id}

### Components
- AdminMoviesPage
    - PageHeader ("Manage Movies" + AddMovieButton)
    - MovieTable (data table with columns: ID, Title, Language, Duration, Rating, Active, Actions)
        - TableRow
            - EditButton (opens MovieFormModal in edit mode)
            - DeleteButton (confirmation dialog, then soft delete)
            - ToggleActiveSwitch
    - MovieFormModal (shared for create + edit)
        - TitleInput
        - DescriptionTextarea
        - DurationInput (minutes)
        - ReleaseDatePicker
        - PosterUrlInput
        - RatingInput (0-10, step 0.1)
        - LanguageSelect (dropdown from languages list)
        - GenreMultiSelect (checkboxes or multi-select from genres list)
        - SaveButton / CancelButton
    - Pagination
    - SearchInput (filter table by title)
    - LoadingSpinner

---

## PAGE: AdminTheatresPage
- ROUTE: /admin/theatres
- AUTH: admin
- ZUSTAND: authStore
- QUERY_HOOKS: useTheatres(), useCreateTheatre(), useUpdateTheatre(), useScreens(theatreId), useCreateScreen()
- API_CALLS: GET /api/v1/theatres, POST /api/v1/theatres, PUT /api/v1/theatres/{id}, GET /api/v1/theatres/{id}/screens, POST /api/v1/theatres/{id}/screens

### Components
- AdminTheatresPage
    - PageHeader ("Manage Theatres" + AddTheatreButton)
    - TheatreTable (ID, Name, City, Screens Count, Active, Actions)
        - TableRow
            - EditButton (opens TheatreFormModal)
            - ManageScreensButton (opens ScreensPanel)
            - ToggleActiveSwitch
    - TheatreFormModal
        - NameInput
        - CitySelect (dropdown from cities list)
        - AddressTextarea
        - SaveButton / CancelButton
    - ScreensPanel (slide-over or expandable section)
        - ScreenList
            - ScreenCard (name, total seats, seat type breakdown)
        - AddScreenForm
            - ScreenNameInput
            - SeatLayoutBuilder
                - RowConfigurator (add/remove rows)
                    - RowLabelInput (A, B, C...)
                    - SeatCountInput (number of seats in row)
                    - SeatTypeSelect (REGULAR/PREMIUM/RECLINER)
                - LayoutPreview (visual preview of seat arrangement)
            - SaveScreenButton
    - Pagination
    - LoadingSpinner

---

## PAGE: AdminShowtimesPage
- ROUTE: /admin/showtimes
- AUTH: admin
- ZUSTAND: authStore
- QUERY_HOOKS: useShowtimes(), useCreateShowtime(), useUpdateShowtime(), useMovies(), useTheatres(), useScreens()
- API_CALLS: GET /api/v1/showtimes, POST /api/v1/showtimes, PUT /api/v1/showtimes/{id}, GET /api/v1/movies, GET /api/v1/theatres, GET /api/v1/theatres/{id}/screens

### Components
- AdminShowtimesPage
    - PageHeader ("Manage Showtimes" + AddShowtimeButton)
    - FilterBar
        - DatePicker (filter by date)
        - TheatreFilter (dropdown)
        - MovieFilter (dropdown)
    - ShowtimeTable (ID, Movie, Theatre, Screen, Start Time, End Time, Base Price, Active, Actions)
        - TableRow
            - EditButton (opens ShowtimeFormModal)
            - ToggleActiveSwitch
    - ShowtimeFormModal
        - MovieSelect (dropdown, shows title + duration)
        - TheatreSelect (dropdown, on change loads screens)
        - ScreenSelect (dropdown, populated from selected theatre)
        - StartTimePicker (date + time picker)
        - EndTimeDisplay (auto-calculated, read-only)
        - BasePriceInput (decimal)
        - SaveButton / CancelButton
        - OverlapWarning (shown if selected time conflicts with existing showtime)
    - Pagination
    - LoadingSpinner

---

## Query Hooks Organization

```
src/hooks/
├── useAuth.ts          — useLogin(), useRegister(), useRefreshToken(), useLogout()
├── useMovies.ts        — useMovies(filters), useMovie(id), useSearchMovies(query)
├── useAdminMovies.ts   — useCreateMovie(), useUpdateMovie(), useDeleteMovie()
├── useTheatres.ts      — useTheatres(cityId), useTheatre(id), useScreens(theatreId)
├── useAdminTheatres.ts — useCreateTheatre(), useUpdateTheatre(), useCreateScreen()
├── useShowtimes.ts     — useShowtimes(filters), useShowtime(id)
├── useAdminShowtimes.ts— useCreateShowtime(), useUpdateShowtime()
├── useSeats.ts         — useSeatMap(showtimeId), useLockSeats(), useUnlockSeats()
├── useBookings.ts      — useCreateBooking(), useBooking(id), useUserBookings(page), useCancelBooking()
└── usePayments.ts      — useInitiatePayment(), usePaymentCallback(), usePaymentStatus(bookingId)
```

Each hook file exports custom hooks that wrap TanStack Query's `useQuery` or `useMutation`:
- `useQuery` hooks: automatic caching, background refetch, loading/error states
- `useMutation` hooks: onSuccess invalidates relevant query keys, provides loading state
- Query key convention: `[resource, ...params]` e.g., `['movies', { cityId, page }]`, `['movie', id]`

---

## Route Configuration

```
src/router.tsx

<BrowserRouter>
  <Routes>
    <Route element={<AppLayout />}>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/movies/:id" element={<MovieDetailPage />} />
      <Route path="/movies/:id/book" element={<ShowtimeSelectionPage />} />
      <Route path="/auth/login" element={<LoginPage />} />
      <Route path="/auth/register" element={<RegisterPage />} />

      {/* Protected routes (logged-in users) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/movies/:id/book/:showtimeId/seats" element={<SeatSelectionPage />} />
        <Route path="/booking/confirm" element={<BookingConfirmPage />} />
        <Route path="/booking/payment" element={<PaymentPage />} />
        <Route path="/bookings" element={<BookingHistoryPage />} />
      </Route>

      {/* Admin routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin/movies" element={<AdminMoviesPage />} />
        <Route path="/admin/theatres" element={<AdminTheatresPage />} />
        <Route path="/admin/showtimes" element={<AdminShowtimesPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
</BrowserRouter>
```

---

## File Structure

```
frontend/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── .env                          # VITE_API_BASE_URL=http://localhost:8080/api/v1
├── src/
│   ├── main.tsx                  # ReactDOM.createRoot, QueryClientProvider, RouterProvider
│   ├── App.tsx                   # Top-level providers
│   ├── router.tsx                # Route config
│   ├── lib/
│   │   ├── axios.ts              # Axios instance + interceptors
│   │   └── queryClient.ts        # TanStack Query client
│   ├── stores/
│   │   ├── authStore.ts          # Zustand auth store
│   │   └── bookingStore.ts       # Zustand booking flow store
│   ├── hooks/                    # TanStack Query hooks (see above)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── auth/
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── AdminRoute.tsx
│   │   ├── common/
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── ErrorToast.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   ├── movies/
│   │   │   ├── MovieCard.tsx
│   │   │   ├── MovieGrid.tsx
│   │   │   ├── MovieBanner.tsx
│   │   │   └── FilterBar.tsx
│   │   ├── showtimes/
│   │   │   ├── DateSelector.tsx
│   │   │   ├── TheatreShowtimeList.tsx
│   │   │   ├── TheatreShowtimeCard.tsx
│   │   │   └── ShowtimeChip.tsx
│   │   ├── seats/
│   │   │   ├── SeatMap.tsx
│   │   │   ├── SeatRow.tsx
│   │   │   ├── Seat.tsx
│   │   │   ├── SeatLegend.tsx
│   │   │   ├── SeatTypePricing.tsx
│   │   │   ├── ScreenIndicator.tsx
│   │   │   └── BookingSummary.tsx
│   │   ├── booking/
│   │   │   ├── BookingDetails.tsx
│   │   │   ├── PriceSummary.tsx
│   │   │   ├── LockTimer.tsx
│   │   │   ├── BookingCard.tsx
│   │   │   └── BookingList.tsx
│   │   ├── payment/
│   │   │   ├── MockPaymentForm.tsx
│   │   │   ├── PaymentSummary.tsx
│   │   │   ├── PaymentSuccess.tsx
│   │   │   └── PaymentFailed.tsx
│   │   └── admin/
│   │       ├── MovieTable.tsx
│   │       ├── MovieFormModal.tsx
│   │       ├── TheatreTable.tsx
│   │       ├── TheatreFormModal.tsx
│   │       ├── ScreensPanel.tsx
│   │       ├── SeatLayoutBuilder.tsx
│   │       ├── ShowtimeTable.tsx
│   │       └── ShowtimeFormModal.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── MovieDetailPage.tsx
│   │   ├── ShowtimeSelectionPage.tsx
│   │   ├── SeatSelectionPage.tsx
│   │   ├── BookingConfirmPage.tsx
│   │   ├── PaymentPage.tsx
│   │   ├── BookingHistoryPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── admin/
│   │       ├── AdminMoviesPage.tsx
│   │       ├── AdminTheatresPage.tsx
│   │       └── AdminShowtimesPage.tsx
│   └── types/
│       ├── auth.ts               # User, LoginRequest, RegisterRequest, etc.
│       ├── movie.ts              # Movie, Genre, Language, etc.
│       ├── theatre.ts            # Theatre, Screen, City, etc.
│       ├── showtime.ts           # Showtime, etc.
│       ├── seat.ts               # SeatInfo, SeatRow, SeatStatus enum, etc.
│       ├── booking.ts            # Booking, BookingSeat, etc.
│       └── payment.ts            # Payment, etc.
```
