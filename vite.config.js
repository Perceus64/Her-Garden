import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base './' makes every URL relative, so the build works at
// https://<user>.github.io/<any-repo-name>/ without editing anything.
// `npm run build:single` -> one self-contained HTML file (fonts inlined)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: {
    target: 'es2020',
    assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096,
    chunkSizeWarningLimit: 1200,
    rollupOptions: mode === 'single' ? {} : {
      output: {
        // vendor code in its own long-cached files; app edits only re-download the small app chunk
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('/three/')) return 'three'
          if (id.includes('postprocessing')) return 'fx'
          if (id.includes('@react-three') || id.includes('three-stdlib') || id.includes('troika') || id.includes('camera-controls') || id.includes('maath')) return 'r3f'
          if (id.includes('react') || id.includes('scheduler') || id.includes('zustand')) return 'react'
          return 'vendor'
        },
      },
    },
  },
}))
