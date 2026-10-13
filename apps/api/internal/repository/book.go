package repository

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/chandankrr/loreline/internal/dto"
	"github.com/chandankrr/loreline/internal/lib/utils/pagination"
	"github.com/chandankrr/loreline/internal/model"
	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/chandankrr/loreline/internal/server"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

var ErrBookNotFound = errors.New("book not found")

type BookRepository struct {
	server *server.Server
}

func NewBookRepository(server *server.Server) *BookRepository {
	return &BookRepository{server: server}
}

func (r *BookRepository) CreateBook(
	ctx context.Context,
	userID, bookID uuid.UUID,
	params *CreateBookParams,
) (*book.Book, error) {
	stmt := `
		INSERT INTO
			books (
				id,
				user_id,
				folder_id,
				title,
				author,
				object_key,
				original_filename,
				file_size
			)
		VALUES
			(
				@book_id,
				@user_id,
				@folder_id,
				@title,
				@author,
				@object_key,
				@original_filename,
				@file_size
			)
		RETURNING
        *
	`

	rows, err := r.server.DB.Pool.Query(ctx, stmt, pgx.NamedArgs{
		"book_id":           bookID,
		"user_id":           userID,
		"folder_id":         params.FolderID,
		"title":             params.Title,
		"author":            params.Author,
		"object_key":        params.ObjectKey,
		"original_filename": params.OriginalFilename,
		"file_size":         params.FileSize,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to create book: %w", err)
	}

	bookItem, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		return nil, fmt.Errorf("failed to collect book: %w", err)
	}

	return &bookItem, nil
}

func (r *BookRepository) GetBooks(
	ctx context.Context,
	userID uuid.UUID,
	query *dto.ListBooksQuery,
) (*model.PaginatedResponse[book.Book], error) {
	stmt := `
		SELECT
			b.*
		FROM books b
	`

	args := pgx.NamedArgs{
		"user_id": userID,
		"limit":   *query.Limit + 1,
	}

	conditions := []string{
		"b.user_id = @user_id",
	}

	if query.FolderID != nil {
		conditions = append(conditions, "b.folder_id = @folder_id")
		args["folder_id"] = query.FolderID
	} else {
		// Only root-level books
		conditions = append(
			conditions,
			"b.folder_id IS NULL",
		)
	}

	if query.Cursor != nil {
		cursor, err := pagination.Decode[book.BookCursor](*query.Cursor)
		if err != nil {
			return nil, fmt.Errorf("invalid pagination cursor: %w", err)
		}

		conditions = append(conditions, `
			(
				b.last_opened_at < @cursor_last_opened_at
				OR (
					b.last_opened_at = @cursor_last_opened_at
					AND b.id < @cursor_id
				)
			)
		`)

		args["cursor_last_opened_at"] = cursor.LastOpenedAt
		args["cursor_id"] = cursor.ID
	}

	stmt += " WHERE " + strings.Join(conditions, " AND ")

	stmt += `
		ORDER BY
			b.last_opened_at DESC,
			b.id DESC
		LIMIT @limit
	`

	rows, err := r.server.DB.Pool.Query(ctx, stmt, args)
	if err != nil {
		return nil, fmt.Errorf("failed to get books: %w", err)
	}

	books, err := pgx.CollectRows(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		return nil, fmt.Errorf("failed to collect books: %w", err)
	}

	hasMore := len(books) > *query.Limit

	if hasMore {
		books = books[:*query.Limit]
	}

	var nextCursor *string

	if hasMore {
		lastBook := books[len(books)-1]

		cursor := book.BookCursor{
			LastOpenedAt: lastBook.LastOpenedAt,
			ID:           lastBook.ID,
		}

		encodedCursor, err := pagination.Encode(cursor)
		if err != nil {
			return nil, fmt.Errorf("failed to encode pagination cursor: %w", err)
		}

		nextCursor = &encodedCursor
	}

	return &model.PaginatedResponse[book.Book]{
		Data:       books,
		NextCursor: nextCursor,
		HasMore:    hasMore,
	}, nil
}

func (r *BookRepository) GetBookByID(
	ctx context.Context,
	userID, bookID uuid.UUID,
) (*book.Book, error) {
	stmt := `
		SELECT
			*
		FROM books
		WHERE
			id = @book_id
			AND user_id = @user_id
	`

	rows, err := r.server.DB.Pool.Query(ctx, stmt, pgx.NamedArgs{
		"book_id": bookID,
		"user_id": userID,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to get book by id: %w", err)
	}

	bookItem, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect book: %w", err)
	}

	return &bookItem, nil
}

func (r *BookRepository) UpdateBook(
	ctx context.Context,
	userID, bookID uuid.UUID,
	params *UpdateBookParams,
) (*book.Book, error) {
	stmt := "UPDATE books SET "
	args := pgx.NamedArgs{
		"book_id": bookID,
		"user_id": userID,
	}
	setClauses := []string{}

	if params.Title != nil {
		setClauses = append(setClauses, "title = @title")
		args["title"] = *params.Title
	}

	if params.Author != nil {
		setClauses = append(setClauses, "author = @author")
		args["author"] = *params.Author
	}

	if params.PageCount != nil {
		setClauses = append(setClauses, "page_count = @page_count")
		args["page_count"] = *params.PageCount
	}

	if params.Status != nil {
		setClauses = append(setClauses, "status = @status")
		args["status"] = *params.Status
	}

	if params.IndexingStatus != nil {
		setClauses = append(setClauses, "indexing_status = @indexing_status")
		args["indexing_status"] = *params.IndexingStatus
	}

	if params.TotalChunks != nil {
		setClauses = append(setClauses, "total_chunks = @total_chunks")
		args["total_chunks"] = *params.TotalChunks
	}

	if params.IndexedChunks != nil {
		setClauses = append(setClauses, "indexed_chunks = @indexed_chunks")
		args["indexed_chunks"] = *params.IndexedChunks
	}

	if params.IndexingAttempts != nil {
		setClauses = append(setClauses, "indexing_attempts = @indexing_attempts")
		args["indexing_attempts"] = *params.IndexingAttempts
	}

	if params.IndexingError != nil {
		setClauses = append(setClauses, "indexing_error = @indexing_error")
		args["indexing_error"] = *params.IndexingError
	}

	if params.IndexingUpdatedAt != nil {
		setClauses = append(setClauses, "indexing_updated_at = @indexing_updated_at")
		args["indexing_updated_at"] = *params.IndexingUpdatedAt
	}

	if params.LastPage != nil {
		setClauses = append(setClauses, "last_page = @last_page")
		args["last_page"] = *params.LastPage
	}

	if params.Progress != nil {
		setClauses = append(setClauses, "progress = @progress")
		args["progress"] = *params.Progress
	}

	if params.ErrorMessage != nil {
		setClauses = append(setClauses, "error_message = @error_message")
		args["error_message"] = *params.ErrorMessage
	}

	if params.LastOpenedAt != nil {
		setClauses = append(setClauses, "last_opened_at = @last_opened_at")
		args["last_opened_at"] = *params.LastOpenedAt
	}

	if len(setClauses) == 0 {
		return nil, errors.New("no fields to update")
	}

	stmt += strings.Join(setClauses, ", ")
	stmt += " WHERE id = @book_id AND user_id = @user_id RETURNING *"

	rows, err := r.server.DB.Pool.Query(ctx, stmt, args)
	if err != nil {
		return nil, fmt.Errorf("failed to update book: %w", err)
	}

	updatedBook, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect book: %w", err)
	}

	return &updatedBook, nil
}

func (r *BookRepository) MoveBook(
	ctx context.Context,
	userID, bookID uuid.UUID,
	folderID *uuid.UUID,
) (*book.Book, error) {
	stmt := `
		UPDATE books
		SET
			folder_id = @folder_id
		WHERE
			id = @book_id
			AND user_id = @user_id
		RETURNING
		*
	`

	rows, err := r.server.DB.Pool.Query(ctx, stmt, pgx.NamedArgs{
		"folder_id": folderID,
		"book_id":   bookID,
		"user_id":   userID,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to move book: %w", err)
	}

	bookItem, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect book: %w", err)
	}

	return &bookItem, nil
}

func (r *BookRepository) DeleteBook(
	ctx context.Context,
	userID, bookID uuid.UUID,
) (*book.Book, error) {
	stmt := `
        DELETE
        FROM
            books
        WHERE
            id = @book_id
            AND user_id = @user_id
		RETURNING
		*
    `

	rows, err := r.server.DB.Pool.Query(ctx, stmt, pgx.NamedArgs{
		"book_id": bookID,
		"user_id": userID,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to delete book: %w", err)
	}

	deletedBook, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect deleted book: %w", err)
	}

	return &deletedBook, nil
}

func (r *BookRepository) MarkBookProcessing(
	ctx context.Context,
	userID, bookID uuid.UUID,
) (*book.Book, error) {
	stmt := `
		UPDATE books
		SET
			status = 'processing',
			error_message = NULL,
			indexing_status = 'pending',
    		indexing_error = NULL
		WHERE
			id = @book_id
			AND user_id = @user_id
		RETURNING
		*
	`

	rows, err := r.server.DB.Pool.Query(ctx, stmt, pgx.NamedArgs{
		"book_id": bookID,
		"user_id": userID,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to mark book processing: %w", err)
	}

	bookItem, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[book.Book])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}

		return nil, fmt.Errorf("failed to collect book: %w", err)
	}

	return &bookItem, nil
}
