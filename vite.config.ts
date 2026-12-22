import { defineConfig, runnerImport, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Adds the page for visitors without JavaScript, from the same components and content as the
 * real one. Loaded during the build, not imported above, because the dev server restarts
 * whenever a file that this config imports changes.
 */
const noScript: Plugin = {
  name: 'no-script',
  apply: 'build',
  async transformIndexHtml() {
    const { module } = await runnerImport<{ noScriptHtml: () => string }>('./src/NoScript.tsx');
    return [{ tag: 'noscript', children: module.noScriptHtml(), injectTo: 'body-prepend' }];
  },
};

export default defineConfig({
  plugins: [react(), noScript],
  base: '/brice-personal-website/',
});
