import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import WorkoutsTab from './WorkoutsTab';

// Guards added in the senior-QA pass: workout edit must reject blank /
// whitespace-only names. The same path is the only one that mutates the
// canonical workouts list from the UI, so a regression here is high-
// impact (the bad name would propagate to sidebar, missed banner, and
// every tracking FK).
describe('WorkoutsTab edit guard', () => {
  beforeEach(() => {
    // window.alert isn't implemented in jsdom and would throw "not
    // implemented"; stub it so we can assert on the call.
    window.alert = vi.fn();
  });

  it('alerts and does not save when name is blanked out', async () => {
    render(
      <AppProvider>
        <WorkoutsTab />
      </AppProvider>,
    );

    // Open the first workout card. The card root is the title's nearest
    // clickable div; clicking the title itself bubbles up to the card's
    // onClick.
    const dayTitles = screen.getAllByRole('heading', { name: /day \d/i });
    expect(dayTitles.length).toBeGreaterThan(0);
    fireEvent.click(dayTitles[0]!);

    // Enter edit mode.
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));

    // Clear the workout name. The first text input in edit mode is the
    // workout name field.
    const nameInput = screen.getAllByRole('textbox')[0] as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: '   ' } });

    // Click Save.
    const saveBtn = screen.getAllByRole('button', { name: /save/i })[0]!;
    fireEvent.click(saveBtn);

    // The guard fires alert + bails.
    expect(window.alert).toHaveBeenCalledWith(
      expect.stringMatching(/workout name cannot be empty/i),
    );

    // Edit mode should still be open (Save was rejected, not committed).
    expect(screen.getAllByRole('button', { name: /save/i })[0]!).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
});

describe('WorkoutsTab editing', () => {
  const openFirstWorkout = () => {
    render(
      <AppProvider>
        <WorkoutsTab />
      </AppProvider>,
    );
    fireEvent.click(screen.getAllByRole('heading', { name: /day \d/i })[0]!);
  };

  beforeEach(() => localStorage.clear());

  it('adds an exercise and keeps it after save', () => {
    openFirstWorkout();
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    fireEvent.click(screen.getByRole('button', { name: /add exercise/i }));
    const inputs = screen.getAllByLabelText(/^exercise \d+$/i);
    fireEvent.change(inputs[inputs.length - 1]!, { target: { value: 'Hip Thrust' } });
    fireEvent.click(screen.getAllByRole('button', { name: /save/i })[0]!);
    expect(screen.getByText('Hip Thrust')).toBeInTheDocument();
  });

  it('removes an exercise', () => {
    openFirstWorkout();
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    fireEvent.click(screen.getByRole('button', { name: /remove exercise 1/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /save/i })[0]!);
    expect(screen.queryByText('Machine Chest Press')).not.toBeInTheDocument();
  });

  it('lets you type a comma in alternatives', () => {
    openFirstWorkout();
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    const alt = screen.getAllByLabelText(/alternatives/i)[0] as HTMLInputElement;
    fireEvent.change(alt, { target: { value: 'Push-ups, ' } });
    expect(alt.value).toBe('Push-ups, ');
  });

  it('a note alone does not mark the exercise done, and un-ticking keeps the note', () => {
    openFirstWorkout();
    fireEvent.click(screen.getAllByRole('button', { name: /toggle note/i })[0]!);
    fireEvent.change(screen.getByPlaceholderText(/note for this exercise/i), { target: { value: '40kg' } });
    const done = screen.getAllByRole('button', { name: /done/i })[0]!;
    expect(done).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(done);
    fireEvent.click(done);
    expect(screen.getByPlaceholderText(/note for this exercise/i)).toHaveValue('40kg');
  });
});
