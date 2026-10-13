package book

import (
	"github.com/chandankrr/loreline/internal/model"
	"github.com/google/uuid"
	"github.com/pgvector/pgvector-go"
)

type BookChunk struct {
	model.BaseWithId
	model.BaseWithCreatedAt
	BookID       uuid.UUID        `json:"bookId" db:"book_id"`
	UserID       uuid.UUID        `json:"userId" db:"user_id"`
	PageStart    int              `json:"pageStart" db:"page_start"`
	PageEnd      int              `json:"pageEnd" db:"page_end"`
	Content      string           `json:"content" db:"content"`
	SearchVector *string          `json:"searchVector,omitempty" db:"search_vector"`
	Embedding    *pgvector.Vector `json:"embedding,omitempty" db:"embedding"`
}
