package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"time"

	"github.com/chandankrr/loreline/internal/config"
	"github.com/chandankrr/loreline/internal/database"
	"github.com/chandankrr/loreline/internal/handler"
	"github.com/chandankrr/loreline/internal/lib/oauth"
	"github.com/chandankrr/loreline/internal/logger"
	"github.com/chandankrr/loreline/internal/repository"
	"github.com/chandankrr/loreline/internal/router"
	"github.com/chandankrr/loreline/internal/server"
	"github.com/chandankrr/loreline/internal/service"
	"github.com/chandankrr/loreline/internal/worker"
)

const DefaultContextTimeout = 30

func main() {
	cfg, err := config.LoadConfig()
	if err != nil {
		panic("failed to load config: " + err.Error())
	}

	// Initialize New Relic logger service
	loggerService := logger.NewLoggerService(cfg.Observability)
	defer loggerService.Shutdown()

	log := logger.NewLoggerWithService(cfg.Observability, loggerService)

	if cfg.Primary.Env != "local" {
		if err := database.Migrate(context.Background(), &log, cfg); err != nil {
			log.Fatal().Err(err).Msg("failed to migrate database")
		}
	}

	// Initialize server
	srv, err := server.New(cfg, &log, loggerService)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to initialize server")
	}

	// Register OAuth providers
	oauth.Setup(cfg)

	// Initialize repositories, services, and handlers
	repos := repository.NewRepositories(srv)
	services, serviceErr := service.NewServices(srv, repos)
	if serviceErr != nil {
		log.Fatal().Err(serviceErr).Msg("could not create services")
	}
	handlers := handler.NewHandlers(srv, services)

	// Initialize router
	r := router.NewRouter(srv, handlers, services)

	// Setup HTTP server
	srv.SetupHTTPServer(r)

	// Initialize worker
	w := worker.New(cfg, &log, services)
	if err := w.Start(); err != nil {
		log.Fatal().Err(err).Msg("failed to start background worker")
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	// Start server
	go func() {
		if err = srv.Start(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatal().Err(err).Msg("failed to start server")
		}

		stop()
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	<-ctx.Done()
	shutdownCtx, cancel := context.WithTimeout(
		context.Background(),
		DefaultContextTimeout*time.Second,
	)
	defer cancel()

	// 1. Stop HTTP so nothing new gets enqueued
	if err = srv.Shutdown(shutdownCtx); err != nil {
		log.Fatal().Err(err).Msg("server forced to shutdown")
	}

	// 2. Stop background worker
	w.Stop()

	// 3. Close job client, DB, and Redis
	if err := srv.Close(); err != nil {
		log.Error().Err(err).Msg("failed to close server resources")
	}

	log.Info().Msg("server exited properly")
}
