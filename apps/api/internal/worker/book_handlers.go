package worker

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/hibiken/asynq"
)

func (w *Worker) handleBookPrepareTask(ctx context.Context, t *asynq.Task) error {
	var p job.BookPreparePayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("failed to unmarshal book prepare payload: %w", err)
	}

	w.logger.Info().
		Str("type", "book_prepare").
		Str("book_id", p.BookID.String()).
		Str("user_id", p.UserID.String()).
		Msg("processing book prepare task")

	if err := w.services.Book.PrepareBook(ctx, p.UserID, p.BookID); err != nil {
		w.logger.Error().
			Err(err).
			Str("book_id", p.BookID.String()).
			Str("user_id", p.UserID.String()).
			Msg("failed to process book prepare task")

		return err
	}

	w.logger.Info().
		Str("type", "book_prepare").
		Str("book_id", p.BookID.String()).
		Str("user_id", p.UserID.String()).
		Msg("successfully processed book prepare task")

	return nil
}

func (w *Worker) handleBookIndexTask(ctx context.Context, t *asynq.Task) error {
	var p job.BookIndexPayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("failed to unmarshal book index payload: %w", err)
	}

	w.logger.Info().
		Str("type", "book_index").
		Str("book_id", p.BookID.String()).
		Str("user_id", p.UserID.String()).
		Msg("processing book index task")

	if err := w.services.Book.IndexBook(ctx, p.UserID, p.BookID); err != nil {
		w.logger.Error().
			Err(err).
			Str("book_id", p.BookID.String()).
			Str("user_id", p.UserID.String()).
			Msg("failed to process book index task")

		return err
	}

	w.logger.Info().
		Str("type", "book_index").
		Str("book_id", p.BookID.String()).
		Str("user_id", p.UserID.String()).
		Msg("successfully processed book index task")

	return nil
}
