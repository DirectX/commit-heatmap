import { defineConfig } from 'vite';

// base: './' — чтобы демо работало на GitLab Pages по подпутю
// https://<group>.gitlab.io/<project>/ без правок импортов.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
  },
});
