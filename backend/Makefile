.PHONY: proto-gen migrate-up migrate-down run build lint promote-admin

GOROOT := $(HOME)/go
GOPATH := $(HOME)/go-packages
export PATH := $(GOROOT)/bin:$(GOPATH)/bin:$(HOME)/.local/bin:$(PATH)
MIGRATE := migrate
DB_URL := mysql://bms:bms_password@tcp(localhost:3306)/bookmyshow

proto-gen:
	buf generate

migrate-up:
	$(MIGRATE) -path ./migrations -database "$(DB_URL)" up

migrate-down:
	$(MIGRATE) -path ./migrations -database "$(DB_URL)" down $(N)

run:
	go run ./cmd/server/main.go

build:
	go build -o bin/server ./cmd/server/main.go

lint:
	go vet ./...
	buf lint

promote-admin:
	@read -p "Email to promote: " email; \
	mysql -u bms -pbms_password bookmyshow -e "UPDATE users SET role='ADMIN' WHERE email='$$email';" 2>/dev/null; \
	mysql -u bms -pbms_password bookmyshow -e "SELECT id, name, email, role FROM users WHERE email='$$email';" 2>/dev/null | grep -v Warning
