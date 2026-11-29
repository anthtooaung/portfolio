import { defineConfig, mergeConfig } from 'vite';
import { resolve } from 'node:path';
import baseConfig from '../vite.config';

export default mergeConfig(baseConfig, defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'dist-prototype',
    rolldownOptions: {
      input: resolve(import.meta.dirname, 'cartoon-prototype.html'),
    },
  },
}));
