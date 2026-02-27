# ── Etapa 1: compilar ──────────────────────────────────────────────────────────
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Dependencias primero (aprovecha cache de Docker)
COPY go.mod go.sum ./
RUN go mod download

# Código fuente
COPY . .

# Compilar binario estático
RUN CGO_ENABLED=0 GOOS=linux go build -o server .

# ── Etapa 2: imagen final mínima ───────────────────────────────────────────────
FROM alpine:3.19

WORKDIR /app

# Certificados TLS (necesarios para MongoDB Atlas si se usa en producción)
RUN apk --no-cache add ca-certificates

COPY --from=builder /app/server .

EXPOSE 8080

CMD ["./server"]
