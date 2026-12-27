// Entry point. Run `bun search.ts --help` for the options.
import { main } from './src/cli';

await main(process.argv.slice(2));
