package repository

import (
	"time"

	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/google/uuid"
)

type CreateBookParams struct {
	FolderID         *uuid.UUID
	Title            string
	Author           *string
	ObjectKey        string
	OriginalFilename string
	FileSize         int64
}

type UpdateBookParams struct {
	Title             *string
	Author            *string
	PageCount         *int
	Status            *book.BookStatus
	IndexingStatus    *book.BookIndexingStatus
	TotalChunks       *int
	IndexedChunks     *int
	IndexingAttempts  *int
	IndexingError     *string
	IndexingUpdatedAt *time.Time
	LastPage          *int
	Progress          *float32
	ErrorMessage      *string
	LastOpenedAt      *time.Time
}
