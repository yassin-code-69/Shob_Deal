# Multi-stage Dockerfile for ShobDeal Go API (Railway / Render / Fly.io)
FROM golang:1.25-alpine AS builder

WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /app/shobdeal-server ./cmd/server

FROM alpine:3.20
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app

COPY --from=builder /app/shobdeal-server /app/shobdeal-server
RUN mkdir -p /app/data /app/uploads

EXPOSE 8080
CMD ["/app/shobdeal-server"]
