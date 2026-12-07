.PHONY: all pdf md clean

all: pdf

pdf:
	pdflatex -interaction=nonstopmode book.tex
	bibtex book || true
	pdflatex -interaction=nonstopmode book.tex
	pdflatex -interaction=nonstopmode book.tex
	pdfinfo book.pdf | grep -E "^(Pages|Page size):"

clean:
	@echo "Cleanup disabled by workspace safety rules (never delete files automatically)."
