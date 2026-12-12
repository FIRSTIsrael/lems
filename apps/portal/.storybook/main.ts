import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/ui/**/*.stories.tsx'],
  staticDirs: ['../public'],
  addons: ['@storybook/addon-a11y'],
  async viteFinal(config) {
    return {
      ...config,
      // Storybook only bundles for the browser. Next.js client boundaries have no role here.
      build: {
        ...config.build,
        rolldownOptions: {
          ...config.build?.rolldownOptions,
          onwarn(warning, warn) {
            if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client'))
              return;
            warn(warning);
          }
        }
      },
      tsconfig: '.storybook/tsconfig.json',
      resolve: { ...config.resolve, tsconfigPaths: true, dedupe: ['stylis'] },
      optimizeDeps: {
        ...config.optimizeDeps,
        include: [...(config.optimizeDeps?.include ?? []), '@mui/material', 'next-intl']
      }
    };
  }
};

export default config;
