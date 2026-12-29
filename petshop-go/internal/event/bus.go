package event

import "sync"

type Event struct {
	Name string
	Data any
}

type Handler func(Event)

type Bus struct {
	mu       sync.RWMutex
	handlers map[string][]Handler
}

func NewBus() *Bus {
	return &Bus{handlers: map[string][]Handler{}}
}

func (b *Bus) Subscribe(name string, h Handler) {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.handlers[name] = append(b.handlers[name], h)
}

func (b *Bus) Publish(e Event) {
	b.mu.RLock()
	hs := append([]Handler{}, b.handlers[e.Name]...)
	b.mu.RUnlock()
	for _, h := range hs {
		go h(e)
	}
}
