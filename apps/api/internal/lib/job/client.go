package job

import (
	"context"

	"github.com/chandankrr/loreline/internal/config"
	"github.com/hibiken/asynq"
)

var QueueWeights = map[string]int{
	"critical": 6, // Higher priority queue for important tasks
	"default":  3, // Default priority for most tasks
	"low":      1, // Lower priority for non-urgent tasks
}

func RedisOpt(cfg *config.Config) asynq.RedisClientOpt {
	return asynq.RedisClientOpt{
		Addr:     cfg.Redis.Address,
		Password: cfg.Redis.Password,
		DB:       0,
	}
}

type Client struct {
	client *asynq.Client
}

func NewClient(cfg *config.Config) *Client {
	return &Client{client: asynq.NewClient(RedisOpt(cfg))}
}

func (c *Client) Enqueue(
	ctx context.Context,
	task *asynq.Task,
	opts ...asynq.Option,
) (*asynq.TaskInfo, error) {
	return c.client.EnqueueContext(ctx, task, opts...)
}

func (c *Client) Close() error {
	return c.client.Close()
}
