package errs

import (
	"net/http"
)

func NewUnauthorizedError(message string, override bool, code *string) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusUnauthorized),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusUnauthorized,
		Override: override,
	}
}

func NewForbiddenError(message string, override bool) *HTTPError {
	return &HTTPError{
		Code: MakeUpperCaseWithUnderscores(
			http.StatusText(http.StatusForbidden),
		),

		Message:  message,
		Status:   http.StatusForbidden,
		Override: override,
	}
}

func NewBadRequestError(
	message string,
	override bool,
	code *string,
	errors []FieldError,
	action *Action,
) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusBadRequest),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusBadRequest,
		Override: override,
		Errors:   errors,
		Action:   action,
	}
}

func NewNotFoundError(message string, override bool, code *string) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusNotFound),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusNotFound,
		Override: override,
	}
}

func NewConflictError(message string, override bool, code *string) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusConflict),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusConflict,
		Override: override,
	}
}

func NewInternalServerError() *HTTPError {
	return &HTTPError{
		Code: MakeUpperCaseWithUnderscores(
			http.StatusText(http.StatusInternalServerError),
		),
		Message:  http.StatusText(http.StatusInternalServerError),
		Status:   http.StatusInternalServerError,
		Override: false,
	}
}

func NewTooManyRequestsError(message string, override bool) *HTTPError {
	return &HTTPError{
		Code: MakeUpperCaseWithUnderscores(
			http.StatusText(http.StatusTooManyRequests),
		),
		Message:  message,
		Status:   http.StatusTooManyRequests,
		Override: override,
	}
}

func NewUnprocessableContentError(
	message string,
	override bool,
	code *string,
) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusUnprocessableEntity),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusUnprocessableEntity,
		Override: override,
	}
}

func NewUnsupportedMediaTypeError(
	message string,
	override bool,
	code *string,
) *HTTPError {
	formattedCode := MakeUpperCaseWithUnderscores(
		http.StatusText(http.StatusUnsupportedMediaType),
	)

	if code != nil {
		formattedCode = *code
	}

	return &HTTPError{
		Code:     formattedCode,
		Message:  message,
		Status:   http.StatusUnsupportedMediaType,
		Override: override,
	}
}

func ValidationError(err error) *HTTPError {
	return NewBadRequestError("Validation failed: "+err.Error(), false, nil, nil, nil)
}
