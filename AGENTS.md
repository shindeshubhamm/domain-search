# Guidelines

- Use `bun` for packages and scripts.
- Use arrow functions. Generators are the exception, since arrows cannot be generators.
- No barrel files or barrel imports: import from the file that defines the symbol.
- No parent-relative imports (`../`). Use the `@/` alias for `src/`.
- Tests must not use the network or real registries. Fake `fetch` and `sleep`.
- Before committing, all of these must pass:

```bash
bun run check
bun run typecheck
bun test
```
