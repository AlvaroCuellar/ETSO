import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const modules = new Map();

// Execute the real TypeScript modules with SvelteKit's $lib alias, without a build.
export function loadSourceModule(filename) {
	const file = extname(filename) ? filename : `${filename}.ts`;
	if (modules.has(file)) return modules.get(file).exports;
	const module = { exports: {} };
	modules.set(file, module);
	const nodeRequire = createRequire(file);
	const requireSource = (specifier) => {
		if (specifier.startsWith('$lib/')) {
			return loadSourceModule(resolve(projectRoot, 'src/lib', specifier.slice(5)));
		}
		if (specifier.startsWith('.')) return loadSourceModule(resolve(dirname(file), specifier));
		return nodeRequire(specifier);
	};
	const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
		compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
	});
	new Function('exports', 'require', 'module', '__filename', '__dirname', outputText)(
		module.exports, requireSource, module, file, dirname(file)
	);
	return module.exports;
}
