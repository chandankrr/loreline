package aws

import (
	"context"
	"io"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/aws/aws-sdk-go-v2/service/s3/types"
)

type S3Client struct {
	client    *s3.Client
	presigner *s3.PresignClient
	bucket    string
}

func NewS3Client(cfg aws.Config, bucket string, endpointURL string) *S3Client {
	s3Client := s3.NewFromConfig(cfg, func(o *s3.Options) {
		// Add custom endpoint if provided (for S3-compatible services like Cloudfare R2)
		if endpointURL != "" {
			o.BaseEndpoint = aws.String(endpointURL)
			o.UsePathStyle = true
		}
	})

	return &S3Client{
		client:    s3Client,
		presigner: s3.NewPresignClient(s3Client),
		bucket:    bucket,
	}
}

func (s *S3Client) CreateUploadURL(
	ctx context.Context,
	objectKey string,
	contentType string,
	fileSize int64,
) (string, error) {
	result, err := s.presigner.PresignPutObject(
		ctx,
		&s3.PutObjectInput{
			Bucket:        aws.String(s.bucket),
			Key:           aws.String(objectKey),
			ContentType:   aws.String(contentType),
			ContentLength: aws.Int64(fileSize),
		},
		func(o *s3.PresignOptions) {
			o.Expires = 15 * time.Minute
		},
	)
	if err != nil {
		return "", err
	}

	return result.URL, nil
}

func (s *S3Client) CreateDownloadURL(
	ctx context.Context,
	objectKey string,
) (string, error) {
	result, err := s.presigner.PresignGetObject(
		ctx,
		&s3.GetObjectInput{
			Bucket: aws.String(s.bucket),
			Key:    aws.String(objectKey),
		},
		func(options *s3.PresignOptions) {
			options.Expires = 10 * time.Minute
		},
	)
	if err != nil {
		return "", err
	}

	return result.URL, nil
}

func (s *S3Client) GetObject(
	ctx context.Context,
	objectKey string,
) (io.ReadCloser, error) {
	result, err := s.client.GetObject(
		ctx,
		&s3.GetObjectInput{
			Bucket: aws.String(s.bucket),
			Key:    aws.String(objectKey),
		},
	)
	if err != nil {
		return nil, err
	}

	return result.Body, nil
}

func (s *S3Client) HeadObject(
	ctx context.Context,
	objectKey string,
) (*s3.HeadObjectOutput, error) {
	result, err := s.client.HeadObject(
		ctx,
		&s3.HeadObjectInput{
			Bucket: aws.String(s.bucket),
			Key:    aws.String(objectKey),
		},
	)
	if err != nil {
		return nil, err
	}

	return result, nil
}

func (s *S3Client) ReadObjectPrefix(
	ctx context.Context,
	objectKey string,
) ([]byte, error) {
	result, err := s.client.GetObject(
		ctx,
		&s3.GetObjectInput{
			Bucket: aws.String(s.bucket),
			Key:    aws.String(objectKey),
			Range:  aws.String("bytes=0-4"),
		},
	)
	if err != nil {
		return nil, err
	}
	defer result.Body.Close()

	return io.ReadAll(io.LimitReader(result.Body, 5))
}

func (s *S3Client) DeleteObject(ctx context.Context, objectKey string) error {
	_, err := s.client.DeleteObject(
		ctx,
		&s3.DeleteObjectInput{
			Bucket: aws.String(s.bucket),
			Key:    aws.String(objectKey),
		},
	)

	return err
}

func (s *S3Client) DeleteObjects(ctx context.Context, objectKeys []string) error {
	objects := make([]types.ObjectIdentifier, len(objectKeys))
	for i, key := range objectKeys {
		objects[i] = types.ObjectIdentifier{
			Key: aws.String(key),
		}
	}

	_, err := s.client.DeleteObjects(
		ctx,
		&s3.DeleteObjectsInput{
			Bucket: aws.String(s.bucket),
			Delete: &types.Delete{
				Objects: objects,
			},
		},
	)

	return err
}
