# Makefile do ARA 484 Ditado — TypeScript, Node 22+ com type stripping nativo.

.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara484 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara484 demo

grafico:
	./bin/ara484 grafico > assets/grafico.svg

serve:
	./bin/ara484 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara484 grafico > /tmp/ara484-grafico-check.svg
	diff assets/grafico.svg /tmp/ara484-grafico-check.svg
	./bin/ara484 demo > /dev/null

clean:
	rm -rf node_modules dist
