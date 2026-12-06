.PHONY: help install start android format format-check lint lint-fix typecheck test check db-generate

help: ## List targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-14s %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

start: ## Start the Expo dev server
	npm start

android: ## Start Expo and open Android
	npm run android

format: ## Format every file with Prettier
	npm run format

format-check: ## Fail if any file is not formatted
	npm run format:check

lint: ## Run ESLint on all source folders
	npm run lint

lint-fix: ## Run ESLint and apply fixes
	npm run lint -- --fix

typecheck: ## Run the TypeScript compiler
	npm run typecheck

test: ## Run the Jest tests
	npm test

check: format-check lint typecheck test ## Everything CI would run

db-generate: ## Generate a migration after editing db/schema.ts
	npm run db:generate
