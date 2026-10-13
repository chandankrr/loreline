package job

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
	"github.com/hibiken/asynq"
)

const (
	TaskBookPrepare = "book:prepare"
	TaskBookIndex   = "book:index"
)

type BookPreparePayload struct {
	BookID uuid.UUID `json:"book_id"`
	UserID uuid.UUID `json:"user_id"`
}

func NewBookPrepareTask(bookID uuid.UUID, userID uuid.UUID) (*asynq.Task, error) {
	payload, err := json.Marshal(BookPreparePayload{
		BookID: bookID,
		UserID: userID,
	})
	if err != nil {
		return nil, err
	}

	return asynq.NewTask(TaskBookPrepare, payload,
		asynq.MaxRetry(3),
		asynq.Queue("default"),
		asynq.Timeout(10*time.Minute),
		asynq.Unique(15*time.Minute),
	), nil
}

type BookIndexPayload struct {
	BookID uuid.UUID `json:"book_id"`
	UserID uuid.UUID `json:"user_id"`
}

func NewBookIndexTask(bookID uuid.UUID, userID uuid.UUID) (*asynq.Task, error) {
	payload, err := json.Marshal(BookIndexPayload{
		BookID: bookID,
		UserID: userID,
	})
	if err != nil {
		return nil, err
	}

	return asynq.NewTask(TaskBookIndex, payload,
		asynq.MaxRetry(3),
		asynq.Queue("default"),
		asynq.Timeout(30*time.Minute),
		asynq.Unique(30*time.Minute),
	), nil
}
