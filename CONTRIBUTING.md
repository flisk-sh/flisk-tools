# Contributing to Flisk Tools

## Run and check the store

Install [Bun](https://bun.sh/). From the repository root, run:

```sh
cd services/app/web
bun install
bun run dev
```

Open `http://localhost:4000`. Run the same checks as the Web CI job from
`services/app/web`:

```sh
bun test
bun run typecheck
bun run lint
```

For a catalog change, run `bun run catalog` from the same directory. See the
[README](README.md#change-the-catalog) for catalog inputs and refresh commands.

## Open a pull request

Open one pull request per change. Explain what changed, link the relevant
issue, and list the checks you ran. Sign off commits with
`git commit -s -m "Describe the change"`.

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
