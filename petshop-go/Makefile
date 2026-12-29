.PHONY: build run test fmt clean

BINARY_NAME=petshop-go
BUILD_DIR=./bin
MAIN_PATH=./cmd/server

build:
	@mkdir -p $(BUILD_DIR)
	go build -o $(BUILD_DIR)/$(BINARY_NAME) $(MAIN_PATH)

run:
	go run $(MAIN_PATH)

test:
	go test ./...

fmt:
	go fmt ./...

clean:
	rm -rf $(BUILD_DIR)
