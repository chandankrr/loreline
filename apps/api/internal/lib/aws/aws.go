package aws

import (
	"context"

	awsConfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/chandankrr/loreline/internal/config"
)

type AWS struct {
	S3 *S3Client
}

func NewAWS(cfg config.AWSConfig) (*AWS, error) {
	// Base configuration with region and credentials
	awsCfg, err := awsConfig.LoadDefaultConfig(context.TODO(),
		awsConfig.WithRegion(cfg.Region),
		awsConfig.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(
			cfg.AccessKeyID,
			cfg.SecretAccessKey,
			"",
		)),
	)
	if err != nil {
		return nil, err
	}

	return &AWS{
		S3: NewS3Client(awsCfg, cfg.UploadBucket, cfg.EndpointURL),
	}, nil
}
