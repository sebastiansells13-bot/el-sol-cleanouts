# El Sol Cleanouts

Website for **El Sol Cleanouts**: house, business, industrial and storage unit cleanouts
in Las Cruces, New Mexico, in English and Spanish (`/es/`). The design is built around the
sun rising over the Organ Mountains.

Built from [client-site-starter](https://github.com/sebastiansells13-bot/client-site-starter):
Eleventy 3 + Nunjucks, [Pages CMS](https://app.pagescms.org/edit/sebastiansells13-bot/el-sol-cleanouts)
for content editing, and GitHub Actions that test, build and deploy to GitHub Pages.

- [Live site](https://sebastiansells13-bot.github.io/el-sol-cleanouts/)
- [Builds and deployments](https://github.com/sebastiansells13-bot/el-sol-cleanouts/actions)

## Start here

| Task | Guide |
|---|---|
| Set the look: palette, type, Organ Mountains art | [Design direction](documentation/DESIGN.md) |
| Turn a client request into a site | [Methodology](documentation/METHODOLOGY.md) and the [intake worksheet](documentation/INTAKE-WORKSHEET.md) |
| Create a new client repo from this one | [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-new-client-site-from-this-template) |
| Understand the build, media pipeline, or deploy | [Development](documentation/DEVELOPMENT.md) |
| Run or extend the checks | [Testing](documentation/TESTING.md) |
| Hand content editing to the client | [CMS guide](documentation/CMS-GUIDE.md) |
| Handle forms, booking, commerce, or shared code | [Reference repos](documentation/REFERENCES.md) |
| Work as a coding agent | [AGENTS.md](AGENTS.md) |

## Quick start

Use Node.js 24 (`.nvmrc` selects it for nvm/fnm users).

```bash
npm ci
npm start
```

Visit http://localhost:8080/.

Before pushing, run everything CI runs except media optimization
(first time only: `npx playwright install chromium`):

```bash
npm run check
```

## License

No license is granted. The repository is public so GitHub Pages can serve the site.
