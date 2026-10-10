package worker

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/hibiken/asynq"
)

func (w *Worker) handleWelcomeEmailTask(ctx context.Context, t *asynq.Task) error {
	var p job.WelcomeEmailPayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("failed to unmarshal welcome email payload: %w", err)
	}

	w.logger.Info().
		Str("type", "welcome").
		Str("to", p.To).
		Msg("processing welcome email task")

	err := w.email.SendWelcomeEmail(
		p.To,
		p.FirstName,
		p.BaseURL,
	)
	if err != nil {
		w.logger.Error().
			Err(err).
			Str("type", "welcome").
			Str("to", p.To).
			Msg("pailed to send welcome email")

		return err
	}

	w.logger.Info().
		Str("type", "welcome").
		Str("to", p.To).
		Msg("successfully sent welcome email")

	return nil
}

func (w *Worker) handleEmailVerificationTask(ctx context.Context, t *asynq.Task) error {
	var p job.EmailVerificationPayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("failed to unmarshal email verification payload: %w", err)
	}

	w.logger.Info().
		Str("type", "email_verification").
		Str("to", p.To).
		Msg("processing email verification task")

	err := w.email.SendEmailVerification(
		p.To,
		p.Code,
		p.BaseURL,
	)
	if err != nil {
		w.logger.Error().
			Err(err).
			Str("type", "email_verification").
			Str("to", p.To).
			Msg("failed to send email verification")

		return err
	}

	w.logger.Info().
		Str("type", "email_verification").
		Str("to", p.To).
		Msg("successfully sent email verification")

	return nil
}

func (w *Worker) handlePasswordResetTask(ctx context.Context, t *asynq.Task) error {
	var p job.PasswordResetPayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("failed to unmarshal password reset payload: %w", err)
	}

	w.logger.Info().
		Str("type", "password_reset").
		Str("to", p.To).
		Msg("processing password reset task")

	err := w.email.SendPasswordReset(
		p.To,
		p.ResetURL,
		p.BaseURL,
	)
	if err != nil {
		w.logger.Error().
			Err(err).
			Str("type", "password_reset").
			Str("to", p.To).
			Msg("failed to send password reset email")

		return err
	}

	w.logger.Info().
		Str("type", "password_reset").
		Str("to", p.To).
		Msg("successfully sent password reset email")

	return nil
}
