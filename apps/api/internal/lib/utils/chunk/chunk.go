package chunk

import (
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/rivo/uniseg"
)

const (
	MaxCharacters     = 2_600
	OverlapCharacters = 260
	minChunkLength    = 20
)

type Chunk struct {
	PageStart int
	PageEnd   int
	Content   string
}

func splitLongSentence(sentence string, maxCharacters int) []string {
	words := strings.Fields(sentence)
	var parts []string

	var current strings.Builder
	currentLength := 0

	for _, word := range words {
		wordLength := utf8.RuneCountInString(word)

		if currentLength > 0 &&
			currentLength+1+wordLength > maxCharacters {
			parts = append(parts, current.String())

			current.Reset()
			currentLength = 0
		}

		if currentLength > 0 {
			current.WriteByte(' ')
			currentLength++
		}

		current.WriteString(word)
		currentLength += wordLength
	}

	if currentLength > 0 {
		parts = append(parts, current.String())
	}

	return parts
}

func splitSentences(text string, maxCharacters int) []string {
	var out []string
	state := -1
	rest := text

	for len(rest) > 0 {
		var segment string

		segment, rest, state = uniseg.FirstSentenceInString(rest, state)
		sentence := strings.TrimSpace(segment)

		if utf8.RuneCountInString(sentence) > maxCharacters {
			out = append(out, splitLongSentence(sentence, maxCharacters)...)
		} else {
			out = append(out, sentence)
		}
	}

	return out
}

// ChunkPagesDefault splits pages using the default chunking configuration.
func ChunkPagesDefault(pages []string) []Chunk {
	return ChunkPages(pages, MaxCharacters, OverlapCharacters)
}

// ChunkPages splits pages into overlapping, sentence-aligned chunks.
func ChunkPages(pages []string, maxCharacters, overlapCharacters int) []Chunk {
	var chunks []Chunk

	for pageIndex, pageText := range pages {
		normalized := strings.Join(strings.Fields(pageText), " ")
		if normalized == "" {
			continue
		}

		pageNumber := pageIndex + 1
		prefix := fmt.Sprintf("[Page %d] ", pageNumber)
		prefixLen := utf8.RuneCountInString(prefix)

		sentences := splitSentences(normalized, maxCharacters-prefixLen)

		var current []string
		currentLength := prefixLen

		flush := func() {
			if len(current) == 0 {
				return
			}

			chunks = append(chunks, Chunk{
				PageStart: pageNumber,
				PageEnd:   pageNumber,
				Content:   prefix + strings.Join(current, " "),
			})

			overlapLength := 0
			start := len(current)

			for i, c := range slices.Backward(current) {
				l := utf8.RuneCountInString(c)

				if overlapLength+l+1 > overlapCharacters {
					break
				}

				overlapLength += l + 1
				start = i
			}

			current = append([]string(nil), current[start:]...)
			currentLength = prefixLen + overlapLength
		}

		for _, sentence := range sentences {
			sl := utf8.RuneCountInString(sentence)

			if len(current) > 0 && currentLength+sl+1 > maxCharacters {
				flush()
			}

			current = append(current, sentence)
			currentLength += sl + 1
		}

		flush()
	}

	filtered := chunks[:0]

	for _, c := range chunks {
		if utf8.RuneCountInString(c.Content) > minChunkLength {
			filtered = append(filtered, c)
		}
	}

	return filtered
}
