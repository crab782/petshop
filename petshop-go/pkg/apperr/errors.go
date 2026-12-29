package apperr

// Error carries the HTTP status and business code used by the API envelope.
type Error struct {
	HTTPStatus int
	Code       int
	Message    string
}

func (e *Error) Error() string { return e.Message }

func BadRequest(message string) *Error {
	return &Error{HTTPStatus: 400, Code: 400, Message: message}
}

func Unauthorized(message string) *Error {
	return &Error{HTTPStatus: 401, Code: 401, Message: message}
}

func Forbidden(message string) *Error {
	return &Error{HTTPStatus: 403, Code: 403, Message: message}
}

func NotFound(message string) *Error {
	return &Error{HTTPStatus: 404, Code: 404, Message: message}
}

func Internal(message string) *Error {
	return &Error{HTTPStatus: 500, Code: 500, Message: message}
}
