FROM golang:1.24-alpine AS builder

WORKDIR /app
COPY go.mod main.go ./
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o product-service .

FROM alpine:3.21
WORKDIR /app
COPY --from=builder /app/product-service .
EXPOSE 8080
CMD ["./product-service"]
