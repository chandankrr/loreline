package service

import (
	"context"
	"errors"
	"fmt"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	s3types "github.com/aws/aws-sdk-go-v2/service/s3/types"
	"github.com/chandankrr/loreline/internal/dto"
	"github.com/chandankrr/loreline/internal/lib/aws"
	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/chandankrr/loreline/internal/lib/pdf"
	"github.com/chandankrr/loreline/internal/logger"
	"github.com/chandankrr/loreline/internal/model"
	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/chandankrr/loreline/internal/repository"
	"github.com/chandankrr/loreline/internal/server"
	"github.com/google/uuid"
)

var (
	ErrBookNotFound     = repository.ErrBookNotFound
	ErrFileNotFound     = errors.New("file not found")
	ErrIncompletePDF    = errors.New("PDF is incomplete or corrupted")
	ErrInvalidPDFHeader = errors.New("invalid PDF header")
)

type BookService struct {
	server     *server.Server
	folderRepo *repository.FolderRepository
	bookRepo   *repository.BookRepository
	awsClient  *aws.AWS
	extractor  pdf.Extractor
}

func NewBookService(
	server *server.Server,
	folderRepo *repository.FolderRepository,
	bookRepo *repository.BookRepository,
	awsClient *aws.AWS,
	extractor pdf.Extractor,
) *BookService {
	return &BookService{
		server:     server,
		folderRepo: folderRepo,
		bookRepo:   bookRepo,
		awsClient:  awsClient,
		extractor:  extractor,
	}
}

func (s *BookService) CreateBook(
	ctx context.Context,
	userID uuid.UUID,
	payload *dto.CreateBookPayload,
) (*book.Book, string, error) {
	logger := logger.GetLogger(ctx)

	if payload.FolderID != nil {
		if _, err := s.folderRepo.GetFolderByID(ctx, userID, *payload.FolderID); err != nil {
			if errors.Is(err, ErrFolderNotFound) {
				logger.Error().
					Err(err).
					Str("folder_id", payload.FolderID.String()).
					Msg("folder not found")

				return nil, "", ErrFolderNotFound
			}

			logger.Error().
				Err(err).
				Str("folder_id", payload.FolderID.String()).
				Msg("failed to get folder")

			return nil, "", err
		}
	}

	bookID := uuid.New()
	safeName := sanitizeFilename(payload.Filename)

	// Generate S3 object key
	objectKey := fmt.Sprintf(
		"users/%s/books/%s/%s",
		userID,
		bookID,
		safeName,
	)

	// Generate title if one wasn't provided
	title := payload.Title
	if title == nil || strings.TrimSpace(*title) == "" {
		detectedTitle := detectTitle(payload.Filename)
		title = &detectedTitle
	}

	// Generate presigned upload URL
	uploadURL, err := s.awsClient.S3.CreateUploadURL(
		ctx,
		objectKey,
		payload.ContentType,
		payload.FileSize,
	)
	if err != nil {
		logger.Error().
			Err(err).
			Str("object_key", objectKey).
			Msg("failed to create presigned upload URL")

		return nil, "", err
	}

	createdBook, err := s.bookRepo.CreateBook(
		ctx,
		userID,
		bookID,
		&repository.CreateBookParams{
			FolderID:         payload.FolderID,
			Title:            *title,
			Author:           payload.Author,
			ObjectKey:        objectKey,
			OriginalFilename: payload.Filename,
			FileSize:         payload.FileSize,
		},
	)
	if err != nil {
		logger.Error().
			Err(err).
			Str("title", *title).
			Msg("failed to create book")

		return nil, "", err
	}

	logger.Info().
		Str("event", "create_book").
		Str("book_id", createdBook.ID.String()).
		Str("title", createdBook.Title).
		Str("parent_id", func() string {
			if createdBook.FolderID != nil {
				return createdBook.FolderID.String()
			}
			return ""
		}()).
		Msg("book created successfully")

	return createdBook, uploadURL, nil
}

func (s *BookService) GetBooks(
	ctx context.Context,
	userID uuid.UUID,
	query *dto.ListBooksQuery,
) (*model.PaginatedResponse[book.Book], error) {
	logger := logger.GetLogger(ctx)

	books, err := s.bookRepo.GetBooks(ctx, userID, query)
	if err != nil {
		logger.Error().
			Err(err).
			Msg("failed to fetch books")

		return nil, err
	}

	return books, nil
}

func (s *BookService) GetBook(
	ctx context.Context,
	userID uuid.UUID,
	bookID uuid.UUID,
) (*book.Book, error) {
	logger := logger.GetLogger(ctx)

	existingBook, err := s.bookRepo.GetBookByID(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to get book")

		return nil, err
	}

	return existingBook, nil
}

func (s *BookService) UpdateBook(
	ctx context.Context,
	userID uuid.UUID,
	payload *dto.UpdateBookPayload,
) (*book.Book, error) {
	logger := logger.GetLogger(ctx)

	existingBook, err := s.bookRepo.GetBookByID(ctx, userID, payload.ID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", payload.ID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", payload.ID.String()).
			Msg("failed to get book for updating")

		return nil, err
	}

	var lastPage *int

	if payload.LastPage != nil {
		value := min(*payload.LastPage, existingBook.PageCount)
		lastPage = &value
	}

	updatedBook, err := s.bookRepo.UpdateBook(
		ctx,
		userID,
		payload.ID,
		&repository.UpdateBookParams{
			Title:        payload.Title,
			Author:       payload.Author,
			LastPage:     lastPage,
			Progress:     payload.Progress,
			LastOpenedAt: payload.LastOpenedAt,
		},
	)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", payload.ID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", payload.ID.String()).
			Msg("failed to update book")

		return nil, err
	}

	fieldsMap := make(map[string]any)

	if payload.Title != nil {
		fieldsMap["title"] = *payload.Title
	}

	if payload.Author != nil {
		fieldsMap["author"] = *payload.Author
	}

	if payload.LastPage != nil {
		fieldsMap["last_page"] = *lastPage
	}

	if payload.Progress != nil {
		fieldsMap["progress"] = *payload.Progress
	}

	if payload.LastOpenedAt != nil {
		fieldsMap["last_opened_at"] = *payload.LastOpenedAt
	}

	logger.Info().
		Str("event", "update_book").
		Str("book_id", updatedBook.ID.String()).
		Fields(fieldsMap).
		Msg("book updated successfully")

	return updatedBook, nil
}

func (s *BookService) MoveBook(
	ctx context.Context,
	userID uuid.UUID,
	bookID uuid.UUID,
	folderID *uuid.UUID,
) (*book.Book, error) {
	logger := logger.GetLogger(ctx)

	if folderID != nil {
		if _, err := s.folderRepo.GetFolderByID(ctx, userID, *folderID); err != nil {
			if errors.Is(err, ErrFolderNotFound) {
				logger.Error().
					Err(err).
					Str("folder_id", folderID.String()).
					Msg("folder not found")

				return nil, ErrFolderNotFound
			}

			logger.Error().
				Err(err).
				Str("folder_id", folderID.String()).
				Msg("failed to get folder")

			return nil, err
		}
	}

	movedBook, err := s.bookRepo.MoveBook(ctx, userID, bookID, folderID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to move book")

		return nil, err
	}

	logger.Info().
		Str("event", "move_book").
		Str("book_id", movedBook.ID.String()).
		Str("folder_id", func() string {
			if movedBook.FolderID != nil {
				return movedBook.FolderID.String()
			}
			return ""
		}()).
		Msg("book moved successfully")

	return movedBook, nil
}

func (s *BookService) DeleteBook(
	ctx context.Context,
	userID uuid.UUID,
	bookID uuid.UUID,
) error {
	logger := logger.GetLogger(ctx)

	deletedBook, err := s.bookRepo.DeleteBook(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to delete book")

		return err
	}

	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()

		if err := s.awsClient.S3.DeleteObject(ctx, deletedBook.ObjectKey); err != nil {
			logger.Error().
				Err(err).
				Str("object_key", deletedBook.ObjectKey).
				Msg("failed to delete book object from S3")
		}
	}()

	logger.Info().
		Str("event", "delete_book").
		Str("book_id", deletedBook.ID.String()).
		Msg("book deleted successfully")

	return nil
}

func (s *BookService) CompleteBookUpload(
	ctx context.Context,
	userID, bookID uuid.UUID,
) (*book.Book, error) {
	logger := logger.GetLogger(ctx)

	existingBook, err := s.bookRepo.GetBookByID(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to get book for upload completion")

		return nil, err
	}

	if existingBook.Status == book.BookStatusReady {
		return existingBook, nil
	}

	head, err := s.awsClient.S3.HeadObject(ctx, existingBook.ObjectKey)
	if err != nil {
		var noKey *s3types.NoSuchKey
		var notFound *s3types.NotFound
		if errors.As(err, &noKey) || errors.As(err, &notFound) {
			logger.Warn().
				Str("book_id", bookID.String()).
				Str("object_key", existingBook.ObjectKey).
				Msg("uploaded file not found in S3")

			return nil, ErrFileNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Str("object_key", existingBook.ObjectKey).
			Msg("failed to verify uploaded file")

		return nil, fmt.Errorf("failed to verify uploaded file: %w", err)
	}

	if head.ContentLength == nil ||
		*head.ContentLength != existingBook.FileSize {
		logger.Warn().
			Str("book_id", bookID.String()).
			Int64("expected_size", existingBook.FileSize).
			Int64("actual_size", *head.ContentLength).
			Msg("uploaded file size mismatch (incomplete PDF)")

		return nil, ErrIncompletePDF
	}

	signature, err := s.awsClient.S3.ReadObjectPrefix(ctx, existingBook.ObjectKey)
	if err != nil {
		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to read PDF header")

		return nil, fmt.Errorf("failed to read PDF signature: %w", err)
	}

	if string(signature) != "%PDF-" {
		logger.Warn().
			Str("book_id", bookID.String()).
			Str("detected_signature", string(signature)).
			Msg("invalid PDF file signature")

		return nil, ErrInvalidPDFHeader
	}

	updatedBook, err := s.bookRepo.MarkBookProcessing(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return nil, ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to mark book processing")

		return nil, err
	}

	task, err := job.NewBookPrepareTask(bookID, userID)
	if err != nil {
		return nil, err
	}

	if _, err := s.server.Job.Enqueue(ctx, task); err != nil {
		logger.Error().
			Err(err).
			Msg("failed to enqueue book prepare task")

		return nil, fmt.Errorf("failed to schedule book prepare task: %w", err)
	}

	return updatedBook, nil
}

func (s *BookService) GetBookDownloadURL(
	ctx context.Context,
	userID, bookID uuid.UUID,
) (string, error) {
	logger := logger.GetLogger(ctx)

	book, err := s.bookRepo.GetBookByID(ctx, userID, bookID)
	if err != nil {
		if errors.Is(err, ErrBookNotFound) {
			logger.Error().
				Err(err).
				Str("book_id", bookID.String()).
				Msg("book not found")

			return "", ErrBookNotFound
		}

		logger.Error().
			Err(err).
			Str("book_id", bookID.String()).
			Msg("failed to get book")

		return "", err
	}

	downloadURL, err := s.awsClient.S3.CreateDownloadURL(ctx, book.ObjectKey)
	if err != nil {
		logger.Error().
			Err(err).
			Str("object_key", book.ObjectKey).
			Msg("failed to create presigned download URL")

		return "", err
	}

	return downloadURL, nil
}

func sanitizeFilename(filename string) string {
	name := regexp.MustCompile(`[^a-zA-Z0-9._-]`).ReplaceAllString(filename, "-")

	if len(name) > 120 {
		name = name[len(name)-120:]
	}

	return name
}

func detectTitle(filename string) string {
	title := strings.TrimSuffix(filename, filepath.Ext(filename))
	title = strings.NewReplacer(
		"+", " ",
		"-", " ",
		"_", " ",
	).Replace(title)

	return strings.Join(strings.Fields(title), " ")
}
