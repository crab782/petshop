.PHONY: build run test swag clean install deps

BINARY_NAME=petshop-go
BUILD_DIR=./bin
MAIN_PATH=./cmd/server

install:
	go mod download

deps:
	go mod tidy

build:
	@mkdir -p $(BUILD_DIR)
	go build -o $(BUILD_DIR)/$(BINARY_NAME) $(MAIN_PATH)

run:
	go run $(MAIN_PATH)/main.go

test:
	go test -v -cover ./...

swag:
	swag init -g $(MAIN_PATH)/main.go -o ./docs

clean:
	rm -rf $(BUILD_DIR)
	rm -rf ./docs/docs.go

fmt:
	go fmt ./...

lint:
	golangci-lint run

docker-build:
	docker build -t $(BINARY_NAME):latest .

docker-run:
	docker run -p 8080:8080 $(BINARY_NAME):latest
