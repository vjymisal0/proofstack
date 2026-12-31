# ProofStack

[Open the live app](https://proofstack-vjm.amplify.app/) · [Watch the 90-second demo](https://youtu.be/wt8vGGrgot0) · [See the build record](docs/amplify.md)

A portfolio builder for contributors who want to show what changed, why it mattered and where the work was merged. Built for **AWS Amplify Your Ideas** in **Personal Expression** (`#personal-expression`).

![ProofStack showing a keyboard accessibility fix and its source](docs/portfolio.png)

### Try it in a minute

1. Open the featured profile. Choose the dashboard keyboard fix, then **Evidence** to compare the story with its source. **Check on GitHub** checks authorship and the merge date against the public API.
2. Use **Build yours** with a GitHub username. Pick one to six of the 30 most recently updated public merged pull requests.
3. Use the pencil to edit a draft. Review the problem, change and outcome before sharing. The first draft uses rules, file paths and public PR metadata. It can miss context.
4. **Share** opens the selected story in a portfolio. **Export** downloads a résumé section as text or opens the print dialog for PDF. Export respects search and file filters.

### Run locally

Use Node 24 and npm. No environment variables or tokens are needed.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` followed by `npm run preview` to inspect the production bundle. Unit tests use the built-in Node test runner. GitHub Actions runs the audit, tests and build on every pull request and on `main`. The browser needs a network connection for imports and fresh checks.

### How the evidence works

The featured example is a curated snapshot of 12 public merges by [Vijay Misal](https://github.com/vjymisal0) captured on 13 December 2026, with original summaries. It loads without API calls. The green columns represent distinct merge dates in that selection, with height influenced by files changed. Select a column to open a contribution. The timeline gives the same navigation by month.

For other work the browser calls the public GitHub API directly. It checks the returned author, canonical PR URL and merge timestamp. Skills count PRs by changed file extension, including tests and documentation, using up to 100 filenames per PR. This measures exposure to file types. It cannot establish proficiency, sole authorship or a business result. The original pull request remains the source of record. No account ownership verification is implied.

### Privacy and limits

Edits are local to this browser. A share URL contains public identifiers and any edits to the selected story in its fragment. A reader can change the text. Never include confidential data. No profile is uploaded to a ProofStack database. Anyone can build a portfolio for a public username. GitHub receives API requests and may rate-limit unauthenticated traffic. Shared imports can stop working if a repo becomes private, moves or hits a rate limit. The bundled example remains available.

### Deployment

The [AWS Agent Toolkit build record](docs/amplify.md) covers skill installation, settings and verification. The published site uses a prebuilt Vite bundle on Amplify Gen 3. Merging to `main` does not publish it: a new release is a manual upload, made after the checks pass. The repository also includes `amplify.jsonc` for source builds on Node 24. The design targets the free Basic plan without paid APIs, a server or a database. Check current [Amplify allowances](https://aws.amazon.com/amplify/pricing/) before deployment.

### Licence

[MIT](LICENSE) for the application code. Bundled [third-party notices](public/notices.txt) cover fonts, icons and React. Source links identify the respective repositories. No affiliation or endorsement is implied.
