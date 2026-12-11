package dto

import (
	"time"

	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"
)

type CreateBookPayload struct {
	Filename    string     `json:"fileName" validate:"required,min=1,max=180"`
	FileSize    int64      `json:"fileSize" validate:"required,gt=0,lte=50000000"`
	ContentType string     `json:"contentType" validate:"required,oneof=application/pdf"`
	Title       *string    `json:"title" validate:"omitempty,min=1,max=180"`
	Author      *string    `json:"author" validate:"omitempty,min=1,max=60"`
	FolderID    *uuid.UUID `json:"folderId" validate:"omitempty,uuid"`
}

func (p *CreateBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type CreateBookResponse struct {
	Book      book.Book `json:"book"`
	UploadURL string    `json:"uploadUrl"`
}

type ListBooksQuery struct {
	FolderID *uuid.UUID `query:"folderId"`
	Limit    *int       `query:"limit" validate:"omitempty,min=1,max=100"`
	Cursor   *string    `query:"cursor"`
}

func (q *ListBooksQuery) Validate() error {
	validate := validator.New()
	if err := validate.Struct(q); err != nil {
		return err
	}

	// Set defaults for pagination
	if q.Limit == nil {
		defaultLimit := 20
		q.Limit = &defaultLimit
	}

	return nil
}

type GetBookPayload struct {
	ID uuid.UUID `param:"id" validate:"required,uuid"`
}

func (p *GetBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type UpdateBookPayload struct {
	ID           uuid.UUID  `param:"id" validate:"required,uuid"`
	Title        *string    `json:"title" validate:"omitempty,min=1,max=180"`
	Author       *string    `json:"author" validate:"omitempty,min=1,max=60"`
	LastPage     *int       `json:"lastPage" validate:"omitempty,min=1"`
	Progress     *float32   `json:"progress" validate:"omitempty,min=0,max=1"`
	LastOpenedAt *time.Time `json:"lastOpenedAt"`
}

func (p *UpdateBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type MoveBookPayload struct {
	ID       uuid.UUID  `param:"id" validate:"required,uuid"`
	FolderID *uuid.UUID `json:"folderId" validate:"omitempty,uuid"`
}

func (p *MoveBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type DeleteBookPayload struct {
	ID uuid.UUID `param:"id" validate:"required,uuid"`
}

func (p *DeleteBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type CompleteBookPayload struct {
	ID uuid.UUID `param:"id" validate:"required,uuid"`
}

func (p *CompleteBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type DownloadBookPayload struct {
	ID uuid.UUID `param:"id" validate:"required,uuid"`
}

func (p *DownloadBookPayload) Validate() error {
	validate := validator.New()
	return validate.Struct(p)
}

type DownloadBookResponse struct {
	URL string `json:"url"`
}
