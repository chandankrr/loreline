package service

import (
	"fmt"

	"github.com/chandankrr/loreline/internal/lib/aws"
	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/chandankrr/loreline/internal/lib/pdf"
	"github.com/chandankrr/loreline/internal/repository"
	"github.com/chandankrr/loreline/internal/server"
)

type Services struct {
	Job    *job.Client
	Auth   *AuthService
	Folder *FolderService
	Book   *BookService
}

func NewServices(s *server.Server, repos *repository.Repositories) (*Services, error) {
	awsClient, err := aws.NewAWS(s.Config.AWS)
	if err != nil {
		return nil, fmt.Errorf("failed to create AWS client: %w", err)
	}

	return &Services{
		Job:    s.Job,
		Auth:   NewAuthService(s, repos.User, repos.Session, repos.Account, repos.Verification),
		Folder: NewFolderService(s, repos.Folder, repos.Book, awsClient),
		Book:   NewBookService(s, repos.Folder, repos.Book, awsClient, pdf.NewExtractor()),
	}, nil
}
