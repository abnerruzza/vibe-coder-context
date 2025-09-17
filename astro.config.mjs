import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  output: 'server', // Changed to 'server' to enable API routes
  integrations: [react()],
  adapter: node({
    mode: 'standalone',
    experimentalDisableStreaming: true,
  }),
  server: {
    port: 5000
  }
});
