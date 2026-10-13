package v1

import (
	"github.com/chandankrr/loreline/internal/handler"
	"github.com/chandankrr/loreline/internal/middleware"
	"github.com/labstack/echo/v4"
)

func registerBookRoutes(
	r *echo.Group,
	h *handler.BookHandler,
	m *middleware.AuthMiddleware,
) {
	books := r.Group("/books", m.RequiredAuth)

	books.POST("", h.CreateBook)
	books.GET("", h.ListBooks)
	books.GET("/:id", h.GetBook)
	books.PATCH("/:id", h.UpdateBook)
	books.POST("/:id/move", h.MoveBook)
	books.DELETE("/:id", h.DeleteBook)
	books.POST("/:id/complete", h.CompleteBook)
	books.GET("/:id/download-url", h.DownloadBook)
}
