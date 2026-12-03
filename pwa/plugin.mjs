import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// After a build, writes dist/sw.js listing every built file. Any changed file gives a new version.
export default function offline() {
  let out;
  return {
    name: 'offline-service-worker',
    apply: 'build',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => relative(out, join(e.parentPath, e.name)).replaceAll('\\', '/'))
        .filter((f) => f !== 'sw.js')
        .sort();
      const template = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(template);
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)));
      writeFileSync(
        join(out, 'sw.js'),
        template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('= __FILES__;', `= ${JSON.stringify(files.map((f) => `./${f}`))};`),
      );
    },
  };
}
