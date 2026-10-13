package pdf

import (
	"context"
	"errors"
	"fmt"
	"io"

	gpdf "github.com/giraffesyo/pdf"
)

var (
	ErrPasswordRequired = errors.New("PDF is password protected")
	ErrUnreadable       = errors.New("PDF could not be read")
)

type Extractor interface {
	ExtractPages(ctx context.Context, r io.ReaderAt, size int64) ([]string, error)
}

type GiraffesyoExtractor struct {
	opts gpdf.Options
}

func NewExtractor() *GiraffesyoExtractor {
	return &GiraffesyoExtractor{
		opts: gpdf.Options{
			IgnoreArtifacts: true,
			Layout:          gpdf.LayoutOptions{Mode: gpdf.LayoutColumns},
		},
	}
}

func (e *GiraffesyoExtractor) ExtractPages(
	ctx context.Context,
	r io.ReaderAt,
	size int64,
) ([]string, error) {
	var pages []string

	_, err := gpdf.ExtractPages(ctx, r, size, gpdf.Options{}, func(p gpdf.Page) error {
		// Page.Number is 1-based; pad in case a page is ever skipped.
		for len(pages) < p.Number-1 {
			pages = append(pages, "")
		}

		pages = append(pages, p.Text())

		return nil
	})
	if err != nil {
		switch {
		case ctx.Err() != nil:
			// Cancelled or timed out: transient, let the caller retry.
			return nil, ctx.Err()

		case errors.Is(err, gpdf.ErrPasswordRequired):
			return nil, ErrPasswordRequired

		default:
			return nil, fmt.Errorf("%w: %v", ErrUnreadable, err)
		}
	}

	return pages, nil
}
