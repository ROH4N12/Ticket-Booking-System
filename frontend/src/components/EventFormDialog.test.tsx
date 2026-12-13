import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
} from '../test/authTestHelpers';
import { EventFormDialog } from './EventFormDialog';

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

function renderDialog(options?: {
  mode?: 'create' | 'edit';
  event?: EventDto;
  onClose?: () => void;
  onSaved?: (event: EventDto) => void;
  onStale?: () => void;
  apiOverrides?: Record<string, unknown>;
}) {
  const mode = options?.mode ?? 'create';
  const storage = createFakeStorage({ token: 'tok-admin', user: adminUser });
  const fakeApi = createFakeApi(options?.apiOverrides);
  const onClose = options?.onClose ?? vi.fn();
  const onSaved = options?.onSaved ?? vi.fn();
  const onStale = options?.onStale ?? vi.fn();

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      {mode === 'create' ? (
        <EventFormDialog
          mode="create"
          onClose={onClose}
          onSaved={onSaved}
          onStale={onStale}
        />
      ) : (
        <EventFormDialog
          mode="edit"
          event={options?.event ?? makeEvent()}
          onClose={onClose}
          onSaved={onSaved}
          onStale={onStale}
        />
      )}
    </AuthProvider>
  );

  return { ...view, fakeApi, onClose, onSaved, onStale };
}

async function fillValidCreateForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Event code'), 'evt102');
  await user.selectOptions(screen.getByLabelText('Category'), 'conference');
  await user.type(screen.getByLabelText('Name'), 'Design Systems Summit');
  await user.type(screen.getByLabelText('Venue'), 'Yerba Buena Center');
  fireEvent.change(screen.getByLabelText('Date and time'), {
    target: { value: '2026-12-22T14:30' },
  });
  await user.type(screen.getByLabelText('Ticket price ($)'), '145.5');
  await user.type(screen.getByLabelText('Seats available'), '24');
}

describe('EventFormDialog', () => {
  it('renders a modal dialog labelled by "Add Event" in create mode and "Edit Event" in edit mode', () => {
    const { unmount } = renderDialog({ mode: 'create' });
    const createDialog = screen.getByRole('dialog');
    expect(createDialog).toHaveAttribute('aria-modal', 'true');
    const createHeading = screen.getByRole('heading', {
      level: 2,
      name: 'Add Event',
    });
    expect(createDialog).toHaveAttribute('aria-labelledby', createHeading.id);
    unmount();

    renderDialog({ mode: 'edit' });
    const editDialog = screen.getByRole('dialog');
    const editHeading = screen.getByRole('heading', {
      level: 2,
      name: 'Edit Event',
    });
    expect(editDialog).toHaveAttribute('aria-labelledby', editHeading.id);
  });

  it('shows all create fields and Cancel / Save Event buttons', () => {
    renderDialog({ mode: 'create' });

    expect(screen.getByLabelText('Event code')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Venue')).toBeInTheDocument();
    expect(screen.getByLabelText('Date and time')).toBeInTheDocument();
    expect(screen.getByLabelText('Ticket price ($)')).toBeInTheDocument();
    expect(screen.getByLabelText('Seats available')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Save Event' })
    ).toBeInTheDocument();
  });

  it('lists "Select a category" first followed by Concert, Conference, Sports, and Theatre', () => {
    renderDialog({ mode: 'create' });

    const options = Array.from(
      (screen.getByLabelText('Category') as HTMLSelectElement).options
    ).map((opt) => opt.textContent);

    expect(options).toEqual([
      'Select a category',
      'Concert',
      'Conference',
      'Sports',
      'Theatre',
    ]);
  });

  it('pre-fills fields in edit mode with a read-only seats field linked to its note', () => {
    renderDialog({ mode: 'edit', event: makeEvent() });

    expect(screen.getByLabelText('Event code')).toHaveValue('EVT101');
    expect(screen.getByLabelText('Category')).toHaveValue('concert');
    expect(screen.getByLabelText('Name')).toHaveValue('Symphony Under Glass');
    expect(screen.getByLabelText('Venue')).toHaveValue(
      'Walt Disney Concert Hall, Los Angeles'
    );
    expect(screen.getByLabelText('Date and time')).toHaveValue(
      '2026-12-18T20:00'
    );
    expect(screen.getByLabelText('Ticket price ($)')).toHaveValue('85.00');

    const seatsInput = screen.getByLabelText('Seats available');
    expect(seatsInput).toHaveValue('18');
    expect(seatsInput).toHaveAttribute('readonly');
    expect(seatsInput).toHaveAccessibleDescription(
      'Seats change through bookings, cancellations and Add seats.'
    );
  });

  it('moves focus to Event code on open', () => {
    renderDialog({ mode: 'create' });
    expect(screen.getByLabelText('Event code')).toHaveFocus();
  });

  it('traps Tab and Shift+Tab within the dialog', async () => {
    const user = userEvent.setup();
    renderDialog({ mode: 'create' });

    const codeInput = screen.getByLabelText('Event code');
    const saveBtn = screen.getByRole('button', { name: 'Save Event' });

    expect(codeInput).toHaveFocus();
    await user.tab({ shift: true });
    expect(saveBtn).toHaveFocus();
    await user.tab();
    expect(codeInput).toHaveFocus();
  });

  it('closes on Escape, overlay click, and Cancel, ignores inner clicks, and locks body scroll', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = renderDialog({ onClose });

    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByLabelText('Name'));
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(3);

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('shows all field errors with aria-invalid and aria-describedby when submitting an empty create form', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderDialog({ mode: 'create' });

    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(fakeApi.createEvent).not.toHaveBeenCalled();

    const expected: Array<[string, string]> = [
      [
        'Event code',
        'Enter an event code of 3 to 20 letters, numbers, hyphens or underscores',
      ],
      ['Category', 'Choose a category'],
      ['Name', 'Enter a name'],
      ['Venue', 'Enter a venue'],
      ['Date and time', 'Enter a valid date and time'],
      ['Ticket price ($)', 'Enter a valid price of 0 or more'],
      ['Seats available', 'Enter a whole number of 0 or more'],
    ];

    for (const [label, message] of expected) {
      const field = screen.getByLabelText(label);
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(field).toHaveAccessibleDescription(message);
    }
  });

  it('focuses the first invalid field after a failed submit', async () => {
    const user = userEvent.setup();
    renderDialog({ mode: 'create' });

    await user.type(screen.getByLabelText('Event code'), 'EVT101');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByLabelText('Category')).toHaveFocus();
  });

  it('clears a field error on the next submit once corrected', async () => {
    const user = userEvent.setup();
    renderDialog({ mode: 'create' });

    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    expect(screen.getByLabelText('Event code')).toHaveAttribute(
      'aria-invalid',
      'true'
    );

    await user.type(screen.getByLabelText('Event code'), 'EVT101');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByLabelText('Event code')).not.toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  it('passes client validation with a past date and price of 0', async () => {
    const user = userEvent.setup();
    const createEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'create', apiOverrides: { createEvent } });

    await user.type(screen.getByLabelText('Event code'), 'EVT109');
    await user.selectOptions(screen.getByLabelText('Category'), 'concert');
    await user.type(screen.getByLabelText('Name'), 'Free Show');
    await user.type(screen.getByLabelText('Venue'), 'City Hall');
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2020-01-01T10:00' },
    });
    await user.type(screen.getByLabelText('Ticket price ($)'), '0');
    await user.type(screen.getByLabelText('Seats available'), '10');

    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    expect(createEvent).toHaveBeenCalledTimes(1);
  });

  it('calls createEvent once with normalized values on valid submit', async () => {
    const user = userEvent.setup();
    const createEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'create', apiOverrides: { createEvent } });

    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(createEvent).toHaveBeenCalledTimes(1);
    expect(createEvent).toHaveBeenCalledWith({
      code: 'EVT102',
      name: 'Design Systems Summit',
      venue: 'Yerba Buena Center',
      category: 'conference',
      startsAt: '2026-12-22T09:00:00.000Z',
      priceCents: 14550,
      seatsAvailable: 24,
    });
  });

  it('submits once when pressing Enter in a text field', async () => {
    const user = userEvent.setup();
    const createEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'create', apiOverrides: { createEvent } });

    await fillValidCreateForm(user);
    await user.click(screen.getByLabelText('Name'));
    await user.keyboard('{Enter}');

    expect(createEvent).toHaveBeenCalledTimes(1);
  });

  it('disables fields, Cancel, and Saving… while pending and ignores Escape, overlay click, and extra clicks', async () => {
    const user = userEvent.setup();
    let resolveCreate!: (val: EventDto) => void;
    const createEvent = vi.fn(
      () =>
        new Promise<EventDto>((resolve) => {
          resolveCreate = resolve;
        })
    );
    const onClose = vi.fn();
    renderDialog({ mode: 'create', onClose, apiOverrides: { createEvent } });

    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    const savingBtn = screen.getByRole('button', { name: 'Saving…' });
    expect(savingBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByLabelText('Event code')).toBeDisabled();
    expect(screen.getByLabelText('Name')).toBeDisabled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).not.toHaveBeenCalled();

    await user.click(savingBtn);
    expect(createEvent).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveCreate(makeEvent());
    });
  });

  it('calls onSaved once with the created event and does not call onStale', async () => {
    const user = userEvent.setup();
    const created = makeEvent({ id: 42, code: 'EVT102' });
    const createEvent = vi.fn().mockResolvedValue(created);
    const onSaved = vi.fn();
    const onStale = vi.fn();

    renderDialog({
      mode: 'create',
      onSaved,
      onStale,
      apiOverrides: { createEvent },
    });

    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledWith(created);
    expect(onStale).not.toHaveBeenCalled();
  });

  it('handles DUPLICATE_EVENT_CODE under the code field, focuses it, keeps typed values, and clears on typing', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    const createEvent = vi
      .fn()
      .mockRejectedValue(
        new ApiError(409, 'DUPLICATE_EVENT_CODE', 'Duplicate code')
      );

    renderDialog({
      mode: 'create',
      onSaved,
      apiOverrides: { createEvent },
    });

    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    const codeInput = screen.getByLabelText('Event code');
    expect(codeInput).toHaveAttribute('aria-invalid', 'true');
    expect(codeInput).toHaveAccessibleDescription(
      'Event code EVT102 already exists'
    );
    expect(codeInput).toHaveFocus();
    expect(screen.getByLabelText('Name')).toHaveValue('Design Systems Summit');
    expect(onSaved).not.toHaveBeenCalled();

    await user.type(codeInput, 'A');
    expect(
      screen.queryByText('Event code EVT102 already exists')
    ).not.toBeInTheDocument();
  });

  it('shows server message in role alert on VALIDATION_ERROR and keeps values', async () => {
    const user = userEvent.setup();
    const createEvent = vi
      .fn()
      .mockRejectedValue(
        new ApiError(400, 'VALIDATION_ERROR', 'venue is invalid')
      );

    renderDialog({ mode: 'create', apiOverrides: { createEvent } });
    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByRole('alert')).toHaveTextContent('venue is invalid');
    expect(screen.getByLabelText('Name')).toHaveValue('Design Systems Summit');
  });

  it('shows friendlyMessage in role alert on FORBIDDEN', async () => {
    const user = userEvent.setup();
    const createEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'Admin only'));

    renderDialog({ mode: 'create', apiOverrides: { createEvent } });
    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You do not have permission to perform this action.'
    );
  });

  it('shows NETWORK_ERROR and unknown error messages while preserving values and re-enabling Save Event', async () => {
    const user = userEvent.setup();
    const createEvent = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'))
      .mockRejectedValueOnce(new Error('boom'));

    renderDialog({ mode: 'create', apiOverrides: { createEvent } });
    await fillValidCreateForm(user);

    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );
    expect(screen.getByLabelText('Name')).toHaveValue('Design Systems Summit');
    expect(screen.getByRole('button', { name: 'Save Event' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );
  });

  it('sends only { name } when only name changes in edit mode', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Renamed Event');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(updateEvent).toHaveBeenCalledTimes(1);
    expect(updateEvent).toHaveBeenCalledWith(1, { name: 'Renamed Event' });
  });

  it('sends only priceCents when only price changes in edit mode', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    const priceInput = screen.getByLabelText('Ticket price ($)');
    await user.clear(priceInput);
    await user.type(priceInput, '99.5');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(updateEvent).toHaveBeenCalledWith(1, { priceCents: 9950 });
  });

  it('sends only startsAt ISO instant when only date-time changes in edit mode', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2026-12-19T20:00' },
    });
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(updateEvent).toHaveBeenCalledWith(1, {
      startsAt: '2026-12-19T14:30:00.000Z',
    });
  });

  it('does not include code when retyping the same code in different letter case', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    const codeInput = screen.getByLabelText('Event code');
    await user.clear(codeInput);
    await user.type(codeInput, 'evt101');
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated');

    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    expect(updateEvent).toHaveBeenCalledWith(1, { name: 'Updated' });
  });

  it('shows "No changes to save" in role status without calling the API when nothing changed', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn();
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(updateEvent).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('No changes to save');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('never sends seatsAvailable in updateEvent', async () => {
    const user = userEvent.setup();
    const updateEvent = vi.fn().mockResolvedValue(makeEvent());
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Another Name');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    const sentPatch = updateEvent.mock.calls[0][1];
    expect('seatsAvailable' in sentPatch).toBe(false);
  });

  it('shows duplicate code field error on edit and keeps typed values', async () => {
    const user = userEvent.setup();
    const updateEvent = vi
      .fn()
      .mockRejectedValue(
        new ApiError(409, 'DUPLICATE_EVENT_CODE', 'Duplicate code')
      );
    renderDialog({ mode: 'edit', apiOverrides: { updateEvent } });

    const codeInput = screen.getByLabelText('Event code');
    await user.clear(codeInput);
    await user.type(codeInput, 'EVT999');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(codeInput).toHaveAttribute('aria-invalid', 'true');
    expect(codeInput).toHaveAccessibleDescription(
      'Event code EVT999 already exists'
    );
    expect(codeInput).toHaveValue('EVT999');
  });

  it('shows stale message with single Close button and calls onStale on EVENT_NOT_FOUND in edit mode', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    const onStale = vi.fn();
    const updateEvent = vi
      .fn()
      .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));

    renderDialog({
      mode: 'edit',
      onSaved,
      onStale,
      apiOverrides: { updateEvent },
    });

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Name');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This event no longer exists.'
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('calls onSaved once with updated event on edit success', async () => {
    const user = userEvent.setup();
    const updated = makeEvent({ name: 'Updated Symphony' });
    const updateEvent = vi.fn().mockResolvedValue(updated);
    const onSaved = vi.fn();

    renderDialog({
      mode: 'edit',
      onSaved,
      apiOverrides: { updateEvent },
    });

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Symphony');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledWith(updated);
  });

  it('does not update state after unmount', async () => {
    const user = userEvent.setup();
    let resolveCreate!: (val: EventDto) => void;
    const createEvent = vi.fn(
      () =>
        new Promise<EventDto>((resolve) => {
          resolveCreate = resolve;
        })
    );
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { unmount } = renderDialog({
      mode: 'create',
      apiOverrides: { createEvent },
    });
    await fillValidCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    unmount();

    await act(async () => {
      resolveCreate(makeEvent());
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
