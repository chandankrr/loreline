package pagination

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
)

func Encode[T any](value T) (string, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return "", fmt.Errorf("failed to encode cursor: %w", err)
	}

	return base64.RawURLEncoding.EncodeToString(data), nil
}

func Decode[T any](value string) (*T, error) {
	data, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return nil, fmt.Errorf("invalid cursor")
	}

	var result T

	if err := json.Unmarshal(data, &result); err != nil {
		return nil, fmt.Errorf("invalid cursor")
	}

	return &result, nil
}
