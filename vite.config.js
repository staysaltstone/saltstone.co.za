import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({ build: { rollupOptions: { input: { home: resolve('index.html'), explore: resolve('explore.html'), guests: resolve('guests.html'), activities: resolve('things-to-do.html'), restaurants: resolve('restaurants.html') } } } });
