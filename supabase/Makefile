.PHONY: all
.DEFAULT_GOAL:= help
login: ## Login to supabase
	cat token.txt
	@echo 
	supabase login
	supabase link --project-ref oqisouipeosjrtcixtmf
help:
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST)  | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'