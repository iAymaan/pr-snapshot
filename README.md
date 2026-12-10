# PR Snapshot

Capture before and after screenshots of a static site at desktop and mobile sizes. Open the HTML report to compare both revisions side by side.

[Open the live demo](https://iaymaan.github.io/pr-snapshot/) · [Example comparison](samples/index.html)

## Run locally

Node.js 22 or later is required.

```sh
npm ci
npx playwright install chromium
node capture.mjs examples/before examples/after / artifacts
```

Open `artifacts/index.html`. Pass two build directories and one route shared by both. The scanner resolves assets inside each build and blocks external HTTP requests. Bundle remote fonts, API fixtures and other dependencies locally for stable screenshots. Capture targets static builds. Server rendering, live API calls, pixel-diff metrics and PR comments are outside this version.

## GitHub Actions

Run the action after checking out and building the base and head versions in separate paths. Use a regular `pull_request` workflow with read-only permissions. Existing project build commands should produce self-contained directories.

```yaml
- uses: iAymaan/pr-snapshot@main
  with:
    before: before/dist
    after: after/dist
    route: /
    artifact: pr-snapshot
```

Download the artifact from the workflow summary, extract it, and open `index.html`. The action installs Chromium on a Linux GitHub-hosted runner. To validate the action against the included sample, see [.github/workflows/test.yml](.github/workflows/test.yml).

## بالعربي

الأداة بتلتقط صور للواجهة قبل التعديل وبعده بعرض 1440 و390 بكسل، وتجمعها في تقرير HTML. لو استخدمتها في GitHub Actions، هتلاقي التقرير في ملفات التشغيل المرفقة.

Run `npm test` for the automated tests. Licensed under [MIT](LICENSE).
