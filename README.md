# Himendra Perera — portfolio

**Machine learning, imaging, and scientific software for the physical world.**

[Visit the portfolio](https://khperera.github.io/Personal-Website/) · [GitHub](https://github.com/khperera) · [LinkedIn](https://www.linkedin.com/in/himendra-ml-engineer)

A buildless portfolio with selected public projects, engineering background, and interactive scientific explainers. HTML, CSS, and vanilla JavaScript; no runtime framework or package installation is required.

## Pages

- `index.html`: engineering portfolio and selected repositories
- `ImageProcessing.html`: confocal microscopy project and demonstration video link
- `RheologyBasics.html`: interactive phase-angle explainer
- `AdvancedRheology.html`: interactive first/third-harmonic explainer
- `resume.html` and `styled_resume.html`: links to the current experience section, replacing outdated/empty resume pages

The waveform examples are conceptual, not experimental results. The homepage uses plain project descriptions and direct code links. Existing research images remain in `images/`. Historical scripts and PDFs are retained, but the redesigned pages do not link the outdated CV.

## Flow background

The homepage has steady left-to-right flow that slows smoothly near the pointer. Traces pass through the center, becoming shorter as the speed decreases, without a solid disk or outline. It continues moving when the pointer is stationary. This is an illustrative velocity field, not a CFD simulation. The background pauses in hidden tabs, provides a pause control, and uses static streamlines when reduced motion is enabled.

## Local preview

From the repository root:

```sh
python -m http.server 8766 --bind 127.0.0.1
```

Open http://127.0.0.1:8766/. No build is needed.

## Validation

```sh
python tools/check_site.py
node --check scripts/portfolio.js
node --check scripts/lab.js
node --check scripts/flow-field.js
node --test tests/flow-field.test.cjs
```

The site check validates page titles, local links and assets, unique IDs, and local fragment targets. It does not test external services or replace browser visual testing.

## GitHub Pages

Keep the existing GitHub Pages source set to the repository's root on `main`. All internal paths are relative, including on project Pages URLs. There is no custom domain or server dependency.

## Make the site easier to find

Set the GitHub profile website field to https://khperera.github.io/Personal-Website/ and add a prominent portfolio link to the profile README. A ready-to-use profile introduction is in [docs/profile-introduction.md](docs/profile-introduction.md). These are profile changes, separate from this repository's website.

## Editing

Update the introduction and selected projects in `index.html`. Shared presentation lives in `styles/portfolio.css`, with the homepage layout in `styles/home.css`; scientific demonstrations use `scripts/lab.js`. The homepage works with JavaScript disabled. Demo controls use native range inputs, visible labels, keyboard support, and textual explanations.
