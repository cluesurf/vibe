# Build with pdflatex, the engine arXiv uses by default.
pdf:
	@pdflatex -interaction=nonstopmode paper.tex
	@bibtex paper || true
	@pdflatex -interaction=nonstopmode paper.tex
	@pdflatex -interaction=nonstopmode paper.tex
.PHONY: pdf

arxiv: pdf
	@mkdir -p arxiv-submission/text
	@cp paper.tex paper.bib paper.bbl arxiv-submission/
	@cp text/package.tex text/abstract.tex text/01-introduction.tex text/02-fixed-points.tex text/03-modular-rigidity.tex text/04-flux-landscapes.tex text/05-warp-sensitivity.tex text/06-open-problems.tex arxiv-submission/text/
	@cd arxiv-submission && zip -r -X ../arxiv-submission.zip . > /dev/null
	@echo "arXiv bundle ready: arxiv-submission.zip"
.PHONY: arxiv
