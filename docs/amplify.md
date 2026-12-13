# AWS Agent Toolkit build record

On 13 December 2026 I used Codex with the Amplify skill from the AWS Agent Toolkit to build ProofStack. This is the installation output for the coding agent used, with the local home directory removed.

```text
$ aws --version
aws-cli/2.43.7 Python/3.14.10 Windows/11 exe/AMD64
$ aws agent-toolkit add-skill --skill-name aws-amplify --no-cli-pager
Installed aws-amplify (v3) to Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)
```

The installed SKILL.md had SHA-256 `14FF3D0279A0B3CD783EF6F13881CD97FBFE05A9FF7FE2BF0679A6974CFFF551`. I loaded that file directly in the coding session before writing application code.

### Decisions made with the skill

- Applied the Gen 3 guidance for a new project. Its getting-started framework table specifies plain Vite with a static dist folder. No server adapter is needed.
- Used the core-app guide for the install, build and output settings in [amplify.jsonc](../amplify.jsonc). Fragment links allow readers to open a specific portfolio using only the root page.
- Followed the deployment guide to isolate the site from other workspace files, exclude generated and private files, and run the production build locally. The browser only needs the public GitHub API. There is no deployment credential in the app.

### Published build

The [public site](https://proofstack-vjm.amplify.app/) uses Amplify Gen 3 Basic. For this release I zipped the contents of dist with index.html at the root and used the [prebuilt upload option](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html) in the Amplify console. The build and backend checkboxes were off. There are no paid integrations. Hosting costs US$0 on Basic, with hard limits on usage.

The public index and both application bundles returned HTTP 200 without authentication. I compared the JavaScript and CSS hashes against the local build, opened an edited link in a fresh mobile browser context and rechecked the author and merge date against GitHub.

### Reproduce a preview

After installing the [AWS CLI and skill](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html), sign in to your own account. Choose an unused name in amplify.jsonc and check it in your target region. Avoid overwriting another application.

```sh
aws amplifygen3 app list --region eu-north-1
npm ci
npm test
npm run build
aws amplifygen3 deploy --region eu-north-1
```

Verify the returned URL from a signed-out browser, check a shared story, and confirm the account plan and usage. AWS fees for other services are separate.
