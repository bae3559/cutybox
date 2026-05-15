import { appsInToss } from '@apps-in-toss/framework/plugins';
import { defineConfig } from '@granite-js/react-native/config';
import { env as envPlugin } from '@granite-js/plugin-env';

export default defineConfig({
  scheme: 'intoss',
  appName: 'cutybox',
  plugins: [
    appsInToss({
      brand: {
        displayName: '큐티박스',
        primaryColor: '#FF6B9D',
        icon: ' ',
      },
      permissions: [
        { name: 'photos', access: 'read' },
      ],
    }),
    envPlugin({
      SUPABASE_URL: process.env.SUPABASE_URL ?? 'https://ybnlahldndruphsnpuma.supabase.co',
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlibmxhaGxkbmRydXBoc25wdW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3MTI5MDgsImV4cCI6MjA5NDI4ODkwOH0.99dSVp4bOrMktEEzi33vHLYN67Ujxl1Aqdst-ri55yg',
      ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ?? ''
    }),
  ],
});