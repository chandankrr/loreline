package worker

import (
	"github.com/chandankrr/loreline/internal/config"
	"github.com/chandankrr/loreline/internal/lib/email"
	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/chandankrr/loreline/internal/service"
	"github.com/hibiken/asynq"
	"github.com/rs/zerolog"
)

type Worker struct {
	server   *asynq.Server
	logger   *zerolog.Logger
	email    *email.Client
	services *service.Services
}

func New(cfg *config.Config, logger *zerolog.Logger, services *service.Services) *Worker {
	srv := asynq.NewServer(job.RedisOpt(cfg), asynq.Config{
		Concurrency: 10,
		Queues:      job.QueueWeights,
	})

	return &Worker{
		server:   srv,
		logger:   logger,
		email:    email.NewClient(cfg, logger),
		services: services,
	}
}

func (w *Worker) Start() error {
	mux := asynq.NewServeMux()

	// Register task handlers
	mux.HandleFunc(job.TaskWelcome, w.handleWelcomeEmailTask)
	mux.HandleFunc(job.TaskEmailVerification, w.handleEmailVerificationTask)
	mux.HandleFunc(job.TaskPasswordReset, w.handlePasswordResetTask)

	mux.HandleFunc(job.TaskBookPrepare, w.handleBookPrepareTask)
	mux.HandleFunc(job.TaskBookIndex, w.handleBookIndexTask)

	w.logger.Info().Msg("starting background job server")
	if err := w.server.Start(mux); err != nil {
		return err
	}

	return nil
}

func (w *Worker) Stop() {
	w.logger.Info().Msg("stopping background job server")
	w.server.Shutdown()
}
