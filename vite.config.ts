import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 설정 — 루트의 kuka.html / VDA5050_TUSK_COMMAND_INTERFACE.html은 원문 매뉴얼이며
// 빌드 엔트리는 index.html 하나뿐이다.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: 'index.html',
    },
  },
});
