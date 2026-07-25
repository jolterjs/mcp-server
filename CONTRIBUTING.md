# Contributing

Thanks for helping improve `@jolter/mcp-server`.

## Development

```sh
bun install
bun run build
bun run start
```

The MCP server source lives in `src/index.ts`. It is compiled with `tsc` and
outputs to `dist/`.

## Pull Requests

- Keep changes focused.
- Run `bun run build` to verify the project compiles before opening a PR.
- Add or update documentation content in the `JOLTER_DOCS` map when new
  documentation pages are added to the Jolter website.
- Do not commit secrets, personal tokens, or local machine paths.

## Releases

Version bumps and npm publishes are handled by the `release.yml` GitHub Actions
workflow. Tag a release on `main` to trigger a publish to the npm registry.
