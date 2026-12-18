import { render, screen } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import App from './App.svelte';

test('renders the Tribetron shell', () => {
  render(App);
  expect(screen.getByRole('heading', { name: 'Tribetron' })).toBeTruthy();
  expect(screen.getByRole('img', { name: 'Tribetron' })).toBeTruthy();
});
