import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App integration', () => {
  it('shows empty state initially and validates empty submission with an accessible error', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Validate Indian Company IDs in Seconds.')).toBeInTheDocument();
    expect(screen.getByText('Your results will appear here.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /validate identifiers/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter at least one cin or llpin/i);
  });

  it('loads sample data, validates bulk entries, filters results, and opens/closes detail drawer with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /load sample data/i }));
    await user.click(screen.getByRole('button', { name: /validate identifiers/i }));

    expect(await screen.findByText('Validation Results')).toBeInTheDocument();
    expect(screen.getByText('Total checked')).toBeInTheDocument();

    // Filter to invalid only
    await user.selectOptions(screen.getByLabelText(/filter by validation status/i), 'invalid');
    expect(screen.getByText(/\(filtered\)/i)).toBeInTheDocument();

    // Reset filters and open details drawer
    await user.click(screen.getByRole('button', { name: /reset/i }));
    const detailButtons = screen.getAllByRole('button', { name: /view details for/i });
    await user.click(detailButtons[0]!);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('CIN Segment Breakdown')).toBeInTheDocument();

    // Escape closes modal
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens and closes Documentation modal with Escape and toggles theme', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /documentation/i }));
    expect(
      screen.getByRole('dialog', { name: /identifier reference/i }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /switch to dark theme/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
