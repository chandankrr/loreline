package service

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"time"

	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/chandankrr/loreline/internal/lib/pdf"
	"github.com/chandankrr/loreline/internal/lib/utils/chunk"
	"github.com/chandankrr/loreline/internal/logger"
	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/chandankrr/loreline/internal/repository"
	"github.com/google/uuid"
)

const unreadablePDFMessage = "Loreline couldn't read this PDF. Try a standard, unlocked PDF."

// PrepareBook downloads the uploaded PDF, extracts its text, chunks it and
// stores the chunks. Scanned (image-only) PDFs end up ready but with indexing
// marked failed, so the book stays readable.
func (s *BookService) PrepareBook(
	ctx context.Context,
	userID uuid.UUID,
	bookID uuid.UUID,
) error {
	logger := logger.GetLogger(ctx)

	existingBook, err := s.bookRepo.GetBookByID(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			// Deleted while the job was queued
			logger.Warn().
				Str("book_id", bookID.String()).
				Msg("book not found, skipping prepare")

			return nil
		}

		return err
	}

	if existingBook.Status == book.BookStatusReady {
		return nil
	}

	pages, err := s.extractPages(ctx, existingBook)
	if err != nil {
		if errors.Is(err, pdf.ErrPasswordRequired) ||
			errors.Is(err, pdf.ErrUnreadable) {
			logger.Warn().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("PDF cannot be read, marking book failed")

			s.markPrepareFailed(ctx, userID, bookID, unreadablePDFMessage)

			return nil // terminal failure, don't retry
		}

		return err // transient, let asynq retry
	}

	chunks := chunk.ChunkPages(pages, chunk.MaxCharacters, chunk.OverlapCharacters)

	preparedBook, err := s.bookRepo.SavePreparedBook(
		ctx,
		userID,
		bookID,
		len(pages),
		chunks,
	)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			return nil
		}

		return fmt.Errorf("failed to save prepared book: %w", err)
	}

	if preparedBook.TotalChunks > 0 {
		task, err := job.NewBookIndexTask(bookID, userID)
		if err == nil {
			_, err = s.server.Job.Enqueue(ctx, task)
		}

		if err != nil {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("failed to enqueue book index task")
		}
	}

	logger.Info().
		Str("event", "prepare_book").
		Str("book_id", bookID.String()).
		Int("pages", len(pages)).
		Int("chunks", len(chunks)).
		Str("indexing_status", string(preparedBook.IndexingStatus)).
		Msg("book prepared successfully")

	return nil
}

func (s *BookService) extractPages(
	ctx context.Context,
	b *book.Book,
) ([]string, error) {
	body, err := s.awsClient.S3.GetObject(ctx, b.ObjectKey)
	if err != nil {
		return nil, fmt.Errorf("failed to download PDF: %w", err)
	}
	defer body.Close()

	file, err := os.CreateTemp("", "loreline-book-*.pdf")
	if err != nil {
		return nil, fmt.Errorf("failed to create temp file: %w", err)
	}
	defer os.Remove(file.Name())
	defer file.Close()

	size, err := io.Copy(file, body)
	if err != nil {
		return nil, fmt.Errorf("failed to buffer PDF: %w", err)
	}

	return s.extractor.ExtractPages(ctx, file, size)
}

func (s *BookService) markPrepareFailed(
	ctx context.Context,
	userID, bookID uuid.UUID,
	message string,
) {
	failed := book.BookStatusFailed
	indexingFailed := book.BookIndexingStatusFailed
	indexingMessage := "Search indexing waits for a readable PDF."
	now := time.Now()

	if _, err := s.bookRepo.UpdateBook(
		ctx,
		userID,
		bookID,
		&repository.UpdateBookParams{
			Status:            &failed,
			ErrorMessage:      &message,
			IndexingStatus:    &indexingFailed,
			IndexingError:     &indexingMessage,
			IndexingUpdatedAt: &now,
		}); err != nil {
		logger.GetLogger(ctx).Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to mark book as failed")
	}
}
