import { expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import addon from '../src/index.js';
import { setupTest } from './setup/suite.js';

const browser = false;

const { test, testCases } = setupTest(
	{ addon },
	{
		kinds: [{
			type: 'default',
			options: {
				[addon.id]: {
					presets: ['wind4', 'attributify', 'icons'],
					transformers: ['directives', 'variant-group'],
					extractors: ['svelte'],
				},
			},
		}],
		browser,
	},
);

function getViteConfigName(variant) {
	return variant.endsWith('-ts') ? 'vite.config.ts' : 'vite.config.js';
}

test.concurrent.for(testCases)(
	'@sepagian/sv-unocss $kind.type $variant',
	async (testCase, ctx) => {
		const cwd = ctx.cwd(testCase);
		const variant = testCase.variant;
		const isKit = variant.includes('kit');

		// uno.config.ts
		const unoPath = path.resolve(cwd, 'uno.config.ts');
		expect(fs.existsSync(unoPath)).toBe(true);
		const unoContent = fs.readFileSync(unoPath, 'utf8');
		expect(unoContent).toContain('presetWind4');
		expect(unoContent).toContain('presetAttributify');
		expect(unoContent).toContain('presetIcons');
		expect(unoContent).toContain('transformerDirectives');
		expect(unoContent).toContain('transformerVariantGroup');
		expect(unoContent).toContain('extractorSvelte');
		expect(unoContent).toContain("from '@unocss/extractor-svelte'");

		// vite.config
		const vitePath = path.resolve(cwd, getViteConfigName(variant));
		expect(fs.existsSync(vitePath)).toBe(true);
		const viteContent = fs.readFileSync(vitePath, 'utf8');
		expect(viteContent).toContain("import UnoCSS from 'unocss/vite'");
		expect(viteContent).toContain('UnoCSS()');

		if (isKit) {
			// svelte.config.js
			const sveltePath = path.resolve(cwd, 'svelte.config.js');
			expect(fs.existsSync(sveltePath)).toBe(true);
			const svelteContent = fs.readFileSync(sveltePath, 'utf8');
			expect(svelteContent).toContain("import UnoCSS from '@unocss/svelte-scoped/preprocess'");
			expect(svelteContent).toContain('configOrPath');

			// +layout.svelte
			const layoutPath = path.resolve(cwd, 'src/routes/+layout.svelte');
			expect(fs.existsSync(layoutPath)).toBe(true);
			const layoutContent = fs.readFileSync(layoutPath, 'utf8');
			expect(layoutContent).toContain("import 'uno.css'");
		} else {
			// App.svelte
			const appPath = path.resolve(cwd, 'src/App.svelte');
			expect(fs.existsSync(appPath)).toBe(true);
			const appContent = fs.readFileSync(appPath, 'utf8');
			expect(appContent).toContain("import 'uno.css'");
		}
	},
);
