import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  server: {
    allowedHosts: ['sb-2a7mbrfz7jy4.vercel.run'],
  },
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    {
      name: 'recenterhub-connected-supabase',
      enforce: 'pre',
      resolveId(source, importer) {
        if (!importer || !source.startsWith('.')) return;
        const target = path.resolve(path.dirname(importer), source);
        const legacy = path.resolve(__dirname, 'src/app/utils/supabase/info');
        if (target === legacy || target === `${legacy}.tsx`) {
          return path.resolve(__dirname, 'utils/supabase/info.tsx');
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
