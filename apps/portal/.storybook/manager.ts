import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import { colors } from '../src/ui/tokens';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'LEMS Portal',
    brandImage: './assets/first-horizontal.svg',
    colorPrimary: colors.blue,
    colorSecondary: colors.blue
  })
});
