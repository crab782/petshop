# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS build
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/petshop-go ./cmd/server

FROM alpine:3.20
WORKDIR /app
RUN apk add --no-cache ca-certificates
COPY --from=build /out/petshop-go /app/petshop-go
COPY config.yaml /app/config.yaml
EXPOSE 8080
ENTRYPOINT ["/app/petshop-go"]
