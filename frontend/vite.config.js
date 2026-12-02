import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Só variáveis com prefixo VITE_ vão para o bundle (e TUDO que vai pro bundle é público).
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173, strictPort: true },
});
