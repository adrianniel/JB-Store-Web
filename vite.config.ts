import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Fixed port: 5173 is the Dagohoy Pharmacy web app on this PC.
  server: { port: 5174, strictPort: true },
});
