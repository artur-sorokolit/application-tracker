import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const generated = path.join(root, 'src/generated');

const { outputFiles, metafile } = await build({
  absWorkingDir: path.join(root, 'client'),
  entryPoints: ['tracker.css', 'applications.ts', 'claude.ts'],
  outdir: path.join(root, 'client/bundled'),
  entryNames: '[name]-[hash]',
  assetNames: '[name]-[hash]',
  loader: { '.woff2': 'file' },
  bundle: true,
  minify: true,
  write: false,
  metafile: true,
  format: 'esm',
  target: 'es2023',
});

const assets = outputFiles.map((file) => ({
  name: path.basename(file.path),
  kind: path.extname(file.path).slice(1),
  base64: Buffer.from(file.contents).toString('base64'),
}));

const bundles = Object.fromEntries(
  Object.entries(metafile.outputs).flatMap(([file, { entryPoint, cssBundle }]) =>
    entryPoint
      ? [
          [
            path.parse(entryPoint).name,
            [file, cssBundle].flatMap((output) => (output ? [path.basename(output)] : [])),
          ],
        ]
      : []
  )
);

mkdirSync(generated, { recursive: true });
writeFileSync(
  path.join(generated, 'clientAssets.ts'),
  `export interface ClientAsset {
  name: string;
  kind: 'js' | 'css' | 'woff2';
  base64: string;
}

export const CLIENT_ASSETS: readonly ClientAsset[] = ${JSON.stringify(assets, null, 2)};

export const CLIENT_BUNDLES = ${JSON.stringify(bundles, null, 2)};
`
);
