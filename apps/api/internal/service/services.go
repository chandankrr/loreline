package service

import (
	"github.com/chandankrr/loreline/internal/lib/job"
	"github.com/chandankrr/loreline/internal/repository"
	"github.com/chandankrr/loreline/internal/server"
)

type Services struct {
	Job    *job.JobService
	Auth   *AuthService
	Folder *FolderService
	Book   *BookService
}

func NewServices(s *server.Server, repos *repository.Repositories) (*Services, error) {
	return &Services{
		Job:    s.Job,
		Auth:   NewAuthService(s, repos.User, repos.Session, repos.Account, repos.Verification),
		Folder: NewFolderService(s, repos.Folder),
		Book:   NewBookService(s, repos.Folder, repos.Book),
	}, nil
}
