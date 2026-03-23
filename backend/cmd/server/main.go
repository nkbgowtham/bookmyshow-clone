package main

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/grpc-ecosystem/grpc-gateway/v2/runtime"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/rs/cors"
	"go.uber.org/zap"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/reflection"

	authv1 "github.com/bookmyshow/backend/gen/auth/v1"
	bookingv1 "github.com/bookmyshow/backend/gen/booking/v1"
	moviev1 "github.com/bookmyshow/backend/gen/movie/v1"
	paymentv1 "github.com/bookmyshow/backend/gen/payment/v1"
	seatv1 "github.com/bookmyshow/backend/gen/seat/v1"
	showtimev1 "github.com/bookmyshow/backend/gen/showtime/v1"
	theatrev1 "github.com/bookmyshow/backend/gen/theatre/v1"
	"github.com/bookmyshow/backend/internal/config"
	"github.com/bookmyshow/backend/internal/database"
	"github.com/bookmyshow/backend/internal/handler"
	"github.com/bookmyshow/backend/internal/interceptor"
	"github.com/bookmyshow/backend/internal/repository"
	"github.com/bookmyshow/backend/internal/service"
	"github.com/bookmyshow/backend/pkg/jwt"
	"github.com/bookmyshow/backend/pkg/logger"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		fmt.Fprintf(os.Stderr, "failed to load config: %v\n", err)
		os.Exit(1)
	}

	if err := logger.Init(cfg.Log.Level, cfg.Server.Env); err != nil {
		fmt.Fprintf(os.Stderr, "failed to init logger: %v\n", err)
		os.Exit(1)
	}
	defer logger.Sync()
	log := logger.Get()

	// Connect to database
	db, err := database.Connect(cfg.Database)
	if err != nil {
		log.Fatal("failed to connect to database", zap.Error(err))
	}
	log.Info("connected to database")

	// JWT manager
	jwtManager := jwt.NewManager(
		cfg.JWT.Secret,
		cfg.JWT.AccessTokenTTLMinutes,
		cfg.JWT.RefreshTokenTTLDays,
	)

	// Repositories
	userRepo := repository.NewUserRepository(db)
	movieRepo := repository.NewMovieRepository(db)
	theatreRepo := repository.NewTheatreRepository(db)
	seatTemplateRepo := repository.NewSeatTemplateRepository(db)
	showtimeRepo := repository.NewShowtimeRepository(db)
	seatRepo := repository.NewSeatRepository(db)
	bookingRepo := repository.NewBookingRepository(db)
	paymentRepo := repository.NewPaymentRepository(db)

	// Services
	authSvc := service.NewAuthService(userRepo, jwtManager)
	movieSvc := service.NewMovieService(movieRepo, showtimeRepo)
	theatreSvc := service.NewTheatreService(theatreRepo, seatTemplateRepo)
	showtimeSvc := service.NewShowtimeService(showtimeRepo, movieRepo, bookingRepo)
	seatSvc := service.NewSeatService(seatRepo, showtimeRepo, cfg.SeatLock.TTLMinutes)
	bookingSvc := service.NewBookingService(bookingRepo, seatRepo, showtimeRepo)
	paymentSvc := service.NewPaymentService(paymentRepo, bookingRepo)

	// gRPC server with interceptor chain
	grpcServer := grpc.NewServer(
		grpc.ChainUnaryInterceptor(
			interceptor.Recovery(),
			interceptor.Logger(),
			interceptor.Auth(jwtManager),
			interceptor.Metrics(),
			interceptor.Tracing(),
		),
	)
	reflection.Register(grpcServer)

	// Register service handlers
	authv1.RegisterAuthServiceServer(grpcServer, handler.NewAuthHandler(authSvc, jwtManager))
	moviev1.RegisterMovieServiceServer(grpcServer, handler.NewMovieHandler(movieSvc))
	theatrev1.RegisterTheatreServiceServer(grpcServer, handler.NewTheatreHandler(theatreSvc))
	showtimev1.RegisterShowtimeServiceServer(grpcServer, handler.NewShowtimeHandler(showtimeSvc))
	seatv1.RegisterSeatServiceServer(grpcServer, handler.NewSeatHandler(seatSvc))
	bookingv1.RegisterBookingServiceServer(grpcServer, handler.NewBookingHandler(bookingSvc))
	paymentv1.RegisterPaymentServiceServer(grpcServer, handler.NewPaymentHandler(paymentSvc))

	log.Info("registered all 7 gRPC services")

	// Start gRPC
	grpcLis, err := net.Listen("tcp", fmt.Sprintf(":%d", cfg.Server.GRPCPort))
	if err != nil {
		log.Fatal("failed to listen for gRPC", zap.Error(err))
	}
	go func() {
		log.Info("gRPC server starting", zap.Int("port", cfg.Server.GRPCPort))
		if err := grpcServer.Serve(grpcLis); err != nil {
			log.Fatal("gRPC server failed", zap.Error(err))
		}
	}()

	// grpc-gateway mux
	ctx := context.Background()
	gwMux := runtime.NewServeMux()
	grpcAddr := fmt.Sprintf("localhost:%d", cfg.Server.GRPCPort)
	dialOpts := []grpc.DialOption{grpc.WithTransportCredentials(insecure.NewCredentials())}

	if err := authv1.RegisterAuthServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register auth gateway", zap.Error(err))
	}
	if err := moviev1.RegisterMovieServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register movie gateway", zap.Error(err))
	}
	if err := theatrev1.RegisterTheatreServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register theatre gateway", zap.Error(err))
	}
	if err := showtimev1.RegisterShowtimeServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register showtime gateway", zap.Error(err))
	}
	if err := seatv1.RegisterSeatServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register seat gateway", zap.Error(err))
	}
	if err := bookingv1.RegisterBookingServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register booking gateway", zap.Error(err))
	}
	if err := paymentv1.RegisterPaymentServiceHandlerFromEndpoint(ctx, gwMux, grpcAddr, dialOpts); err != nil {
		log.Fatal("failed to register payment gateway", zap.Error(err))
	}

	// CORS
	allowedOrigins := cfg.CORS.AllowedOrigins
	if len(allowedOrigins) == 0 {
		allowedOrigins = []string{"*"}
	}
	corsHandler := cors.New(cors.Options{
		AllowedOrigins:   allowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Authorization", "Content-Type", "X-Request-ID"},
		ExposedHeaders:   []string{"X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           300,
	}).Handler(gwMux)

	// HTTP mux — gateway + swagger
	httpMux := http.NewServeMux()
	httpMux.Handle("/", corsHandler)
	httpMux.Handle("/swagger/", http.StripPrefix("/swagger/", http.FileServer(http.Dir("./docs"))))

	// Start Prometheus metrics server
	go func() {
		metricsMux := http.NewServeMux()
		metricsMux.Handle("/metrics", promhttp.Handler())
		metricsAddr := fmt.Sprintf(":%d", cfg.Server.MetricsPort)
		log.Info("metrics server starting", zap.Int("port", cfg.Server.MetricsPort))
		if err := http.ListenAndServe(metricsAddr, metricsMux); err != nil {
			log.Error("metrics server failed", zap.Error(err))
		}
	}()

	// Start cleanup job
	cleanupCtx, cleanupCancel := context.WithCancel(context.Background())
	defer cleanupCancel()
	service.StartCleanupJob(cleanupCtx, seatRepo, cfg.SeatLock.CleanupInterval)

	// Start HTTP gateway
	httpServer := &http.Server{
		Addr:    fmt.Sprintf(":%d", cfg.Server.HTTPPort),
		Handler: httpMux,
	}
	go func() {
		log.Info("HTTP gateway starting", zap.Int("port", cfg.Server.HTTPPort))
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal("HTTP server failed", zap.Error(err))
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Info("shutting down...")
	cleanupCancel()
	grpcServer.GracefulStop()
	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer shutdownCancel()
	if err := httpServer.Shutdown(shutdownCtx); err != nil {
		log.Error("HTTP server shutdown error", zap.Error(err))
	}
	log.Info("server stopped")
}
