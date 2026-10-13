package repository

import (
	"context"
	"errors"
	"fmt"

	"github.com/chandankrr/loreline/internal/lib/utils/chunk"
	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

const noSearchableTextMessage = "This PDF has no searchable text. It may be a scanned document."

// SavePreparedBook replaces the book's chunks and marks the book ready, all in
// one transaction so retries can never leave duplicate or half-written chunks.
//
// If there are no chunks (for example a scanned PDF) the book is still marked
// ready, since it can be read, but indexing is marked failed.
func (r *BookRepository) SavePreparedBook(
	ctx context.Context,
	userID, bookID uuid.UUID,
	pageCount int,
	chunks []chunk.Chunk,
) (*book.Book, error) {
	tx, err := r.server.DB.Pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx, `
		DELETE FROM book_chunks
		WHERE
			book_id = @book_id
			AND user_id = @user_id
	`,
		pgx.NamedArgs{
			"book_id": bookID,
			"user_id": userID,
		}); err != nil {
		return nil, fmt.Errorf("failed to clear existing chunks: %w", err)
	}

	if len(chunks) > 0 {
		rows := make([][]any, len(chunks))
		for i, c := range chunks {
			rows[i] = []any{bookID, userID, c.PageStart, c.PageEnd, c.Content}
		}

		if _, err := tx.CopyFrom(
			ctx,
			pgx.Identifier{"book_chunks"},
			[]string{"book_id", "user_id", "page_start", "page_end", "content"},
			pgx.CopyFromRows(rows),
		); err != nil {
			return nil, fmt.Errorf("failed to insert chunks: %w", err)
		}
	}

	indexingStatus := book.BookIndexingStatusPending
	var indexingError *string

	if len(chunks) == 0 {
		indexingStatus = book.BookIndexingStatusFailed
		msg := noSearchableTextMessage
		indexingError = &msg
	}

	rows, err := tx.Query(ctx, `
		UPDATE books
		SET
			page_count = @page_count,
			status = 'ready',
			indexing_status = @indexing_status,
			total_chunks = @total_chunks,
			indexed_chunks = 0,
			indexing_error = @indexing_error,
			indexing_updated_at = now(),
			error_message = NULL
		WHERE
			id = @book_id
			AND user_id = @user_id
		RETURNING
			*
	`, pgx.NamedArgs{
		"page_count":      pageCount,
		"indexing_status": indexingStatus,
		"total_chunks":    len(chunks),
		"indexing_error":  indexingError,
		"book_id":         bookID,
		"user_id":         userID,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to update prepared book: %w", err)
	}

	bookItem, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect prepared book: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit prepared book: %w", err)
	}

	return &bookItem, nil
}
