package service

import (
	"context"

	"github.com/google/uuid"
)

func (s *BookService) IndexBook(
	ctx context.Context,
	userID uuid.UUID,
	bookID uuid.UUID,
) error {
	return nil
}
