import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from './App';
import { adjustDays, formatDateFull, formatRelativeDate, getDaysUntil } from './utils/dates';

// ==============================================================
// React Router v5 Tests
// These tests validate v5 API usage (Switch, Route component prop).
// They WILL break when react-router-dom is bumped to v6.
// ==============================================================

describe('App Router (react-router-dom v5)', () => {
  it('renders the navigation links', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Home')).toBeDefined();
    expect(screen.getByText('Dashboard')).toBeDefined();
    expect(screen.getByText('Settings')).toBeDefined();
  });

  it('renders home page by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/AI-Powered Dependency Upgrades/)).toBeDefined();
  });

  it('renders dashboard page on /dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Upgrade Dashboard/)).toBeDefined();
  });

  it('renders settings page on /settings', () => {
    render(
      <MemoryRouter initialEntries={['/settings']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/AI Agent Settings/)).toBeDefined();
  });
});

// ==============================================================
// date-fns v2 Tests
// These validate date-fns v2 imports and function signatures.
// May break when bumped to v3 (ESM-only, possible API changes).
// ==============================================================

describe('Date Utils (date-fns v2)', () => {
  it('formatRelativeDate returns relative time', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = formatRelativeDate(yesterday);
    expect(result).toContain('ago');
  });

  it('formatRelativeDate handles null', () => {
    expect(formatRelativeDate(null)).toBe('Unknown');
  });

  it('formatRelativeDate handles ISO string', () => {
    const result = formatRelativeDate('2024-01-15T10:00:00Z');
    expect(result).toContain('ago');
  });

  it('formatDateFull returns formatted date', () => {
    const date = new Date('2025-02-27T13:30:00');
    const result = formatDateFull(date);
    expect(result).toContain('February');
    expect(result).toContain('2025');
  });

  it('getDaysUntil returns positive number for future dates', () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const days = getDaysUntil(futureDate);
    expect(days).toBeGreaterThanOrEqual(4);
    expect(days).toBeLessThanOrEqual(6);
  });

  it('getDaysUntil returns 0 for past dates', () => {
    const pastDate = new Date('2020-01-01');
    expect(getDaysUntil(pastDate)).toBe(0);
  });

  it('adjustDays adds days correctly', () => {
    const date = new Date('2025-01-01');
    const result = adjustDays(date, 5);
    expect(result.getDate()).toBe(6);
  });

  it('adjustDays subtracts days correctly', () => {
    const date = new Date('2025-01-10');
    const result = adjustDays(date, -3);
    expect(result.getDate()).toBe(7);
  });
});
