package handler

import (
	"errors"
	"net/http"

	"github.com/chandankrr/loreline/internal/dto"
	"github.com/chandankrr/loreline/internal/errs"
	"github.com/chandankrr/loreline/internal/middleware"
	"github.com/chandankrr/loreline/internal/model"
	"github.com/chandankrr/loreline/internal/model/book"
	"github.com/chandankrr/loreline/internal/server"
	"github.com/chandankrr/loreline/internal/service"
	"github.com/labstack/echo/v4"
)

type BookHandler struct {
	Handler
	bookService *service.BookService
}

func NewBookHandler(s *server.Server, bookService *service.BookService) *BookHandler {
	return &BookHandler{
		Handler:     NewHandler(s),
		bookService: bookService,
	}
}

func (h *BookHandler) CreateBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.CreateBookPayload) (*dto.CreateBookResponse, error) {
			userID := middleware.GetUserID(c)

			createdBook, uploadUrl, err := h.bookService.CreateBook(
				c.Request().Context(),
				userID,
				payload,
			)
			if err != nil {
				if errors.Is(err, service.ErrFolderNotFound) {
					return nil, errs.NewNotFoundError("Folder doesn't exist", false, nil)
				}

				return nil, err
			}

			return &dto.CreateBookResponse{
				Book:      *dto.ToBookResponse(createdBook),
				UploadURL: uploadUrl,
			}, nil
		},
		http.StatusCreated,
		&dto.CreateBookPayload{},
	)(c)
}

func (h *BookHandler) ListBooks(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, query *dto.ListBooksQuery) (*model.PaginatedResponse[book.Book], error) {
			userID := middleware.GetUserID(c)

			return h.bookService.GetBooks(
				c.Request().Context(),
				userID,
				query,
			)
		},
		http.StatusOK,
		&dto.ListBooksQuery{},
	)(c)
}

func (h *BookHandler) GetBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.GetBookPayload) (*book.Book, error) {
			userID := middleware.GetUserID(c)

			book, err := h.bookService.GetBook(
				c.Request().Context(),
				userID,
				payload.ID,
			)
			if err != nil {
				if errors.Is(err, service.ErrBookNotFound) {
					return nil, errs.NewNotFoundError("Book doesn't exist", false, nil)
				}

				return nil, err
			}

			return book, nil
		},
		http.StatusOK,
		&dto.GetBookPayload{},
	)(c)
}

func (h *BookHandler) UpdateBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.UpdateBookPayload) (*dto.BookResponse, error) {
			userID := middleware.GetUserID(c)

			updatedBook, err := h.bookService.UpdateBook(
				c.Request().Context(),
				userID,
				payload,
			)
			if err != nil {
				if errors.Is(err, service.ErrBookNotFound) {
					return nil, errs.NewNotFoundError("Book doesn't exist", false, nil)
				}

				return nil, err
			}

			return dto.ToBookResponse(updatedBook), nil
		},
		http.StatusOK,
		&dto.UpdateBookPayload{},
	)(c)
}

func (h *BookHandler) MoveBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.MoveBookPayload) (*dto.BookResponse, error) {
			userID := middleware.GetUserID(c)

			updatedBook, err := h.bookService.MoveBook(
				c.Request().Context(),
				userID,
				payload.ID,
				payload.FolderID,
			)
			if err != nil {
				switch {
				case errors.Is(err, service.ErrBookNotFound):
					return nil, errs.NewNotFoundError("Book doesn't exist", false, nil)

				case errors.Is(err, service.ErrFolderNotFound):
					return nil, errs.NewNotFoundError("Folder doesn't exist", false, nil)

				default:
					return nil, err
				}
			}

			return dto.ToBookResponse(updatedBook), nil
		},
		http.StatusOK,
		&dto.MoveBookPayload{},
	)(c)
}

func (h *BookHandler) DeleteBook(c echo.Context) error {
	return HandleNoContent(
		h.Handler,
		func(c echo.Context, payload *dto.DeleteBookPayload) error {
			userID := middleware.GetUserID(c)

			err := h.bookService.DeleteBook(
				c.Request().Context(),
				userID,
				payload.ID)
			if err != nil {
				if errors.Is(err, service.ErrBookNotFound) {
					return errs.NewNotFoundError("Book doesn't exist", false, nil)
				}

				return err
			}

			return nil
		},
		http.StatusNoContent,
		&dto.DeleteBookPayload{},
	)(c)
}

func (h *BookHandler) CompleteBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.GetBookPayload) (*book.Book, error) {
			userID := middleware.GetUserID(c)

			result, err := h.bookService.CompleteBookUpload(
				c.Request().Context(),
				userID,
				payload.ID,
			)
			if err != nil {
				switch {
				case errors.Is(err, service.ErrBookNotFound):
					return nil, errs.NewNotFoundError("Book doesn't exist", false, nil)

				case errors.Is(err, service.ErrFileNotFound):
					return nil, errs.NewNotFoundError(
						"No uploaded file found for this book. Please upload the file first.",
						false, nil,
					)

				case errors.Is(err, service.ErrIncompletePDF):
					return nil, errs.NewUnprocessableContentError(
						"The uploaded PDF was incomplete. Please try again.",
						false, nil,
					)

				case errors.Is(err, service.ErrInvalidPDFHeader):
					return nil, errs.NewUnsupportedMediaTypeError(
						"This file is not a valid PDF.",
						false, nil,
					)

				default:
					return nil, err
				}
			}

			return result, nil
		},
		http.StatusOK,
		&dto.GetBookPayload{},
	)(c)
}

func (h *BookHandler) DownloadBook(c echo.Context) error {
	return Handle(
		h.Handler,
		func(c echo.Context, payload *dto.GetBookPayload) (*dto.DownloadBookResponse, error) {
			userID := middleware.GetUserID(c)

			url, err := h.bookService.GetBookDownloadURL(
				c.Request().Context(),
				userID,
				payload.ID,
			)
			if err != nil {
				if errors.Is(err, service.ErrBookNotFound) {
					return nil, errs.NewNotFoundError("Book doesn't exist", false, nil)
				}

				return nil, err
			}

			return &dto.DownloadBookResponse{
				URL: url,
			}, nil
		},
		http.StatusOK,
		&dto.GetBookPayload{},
	)(c)
}
