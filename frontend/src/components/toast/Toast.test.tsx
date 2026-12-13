import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './ToastProvider';

function ToastHarness({
  onShowToastRef,
}: {
  onShowToastRef?: (fn: (message: string) => void) => void;
}) {
  const { showToast } = useToast();
  const [count, setCount] = useState(0);

  useEffect(() => {
    onShowToastRef?.(showToast);
  }, [onShowToastRef, showToast]);

  return (
    <div>
      <button type="button" onClick={() => showToast('Booking #4821 cancelled')}>
        Trigger one
      </button>
      <button type="button" onClick={() => showToast('First')}>
        Trigger First
      </button>
      <button type="button" onClick={() => showToast('Second')}>
        Trigger Second
      </button>
      <button type="button" onClick={() => showToast('Third')}>
        Trigger Third
      </button>
      <button type="button" onClick={() => showToast('Fourth')}>
        Trigger Fourth
      </button>
      <button type="button" onClick={() => showToast('   ')}>
        Trigger Blank
      </button>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        Rerender {count}
      </button>
    </div>
  );
}

describe('ToastProvider and ToastViewport', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not render a Notifications region before any toast is shown', () => {
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('shows the message inside a region named Notifications when showToast is called', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).getByText('Booking #4821 cancelled')).toBeInTheDocument();
  });

  it('renders a decorative icon and a Dismiss notification button on each toast', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    const dismissBtn = within(region).getByRole('button', {
      name: 'Dismiss notification',
    });
    expect(dismissBtn).toBeInTheDocument();

    const svgs = region.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(0);
    svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  });

  it('removes the toast when dismissed and removes the region when the last toast goes', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger First' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Second' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    const dismissButtons = within(region).getAllByRole('button', {
      name: 'Dismiss notification',
    });
    await user.click(dismissButtons[0]);

    expect(within(region).queryByText('First')).not.toBeInTheDocument();
    expect(within(region).getByText('Second')).toBeInTheDocument();

    await user.click(
      within(region).getByRole('button', { name: 'Dismiss notification' })
    );
    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('auto-dismisses a toast after 5000 ms while remaining visible at 4999 ms', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.queryByText('Booking #4821 cancelled')
    ).not.toBeInTheDocument();
  });

  it('pauses auto-dismiss while hovered and restarts a full 5000 ms on mouse leave', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));
    const toastText = screen.getByText('Booking #4821 cancelled');

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    fireEvent.mouseEnter(toastText.closest('[data-toast]') ?? toastText);

    await act(async () => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    fireEvent.mouseLeave(toastText.closest('[data-toast]') ?? toastText);
    await act(async () => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.queryByText('Booking #4821 cancelled')
    ).not.toBeInTheDocument();
  });

  it('pauses auto-dismiss while focused inside a toast and restarts a full 5000 ms on blur', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));
    const dismissBtn = screen.getByRole('button', {
      name: 'Dismiss notification',
    });

    fireEvent.focusIn(dismissBtn);
    await act(async () => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    fireEvent.focusOut(dismissBtn);
    await act(async () => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByText('Booking #4821 cancelled')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.queryByText('Booking #4821 cancelled')
    ).not.toBeInTheDocument();
  });

  it('caps visible toasts at three and removes the oldest when a fourth is added', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger First' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Second' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Third' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Fourth' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).queryByText('First')).not.toBeInTheDocument();
    expect(within(region).getByText('Second')).toBeInTheDocument();
    expect(within(region).getByText('Third')).toBeInTheDocument();
    expect(within(region).getByText('Fourth')).toBeInTheDocument();
  });

  it('deduplicates an already visible message and restarts its timer', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger First' }));
    await act(async () => {
      vi.advanceTimersByTime(4000);
    });
    await user.click(screen.getByRole('button', { name: 'Trigger First' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).getAllByText('First')).toHaveLength(1);

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(within(region).getByText('First')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByText('First')).not.toBeInTheDocument();
  });

  it('ignores empty and whitespace-only messages', async () => {
    const user = userEvent.setup();
    let showFn!: (msg: string) => void;
    render(
      <ToastProvider>
        <ToastHarness onShowToastRef={(fn) => (showFn = fn)} />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger Blank' }));
    act(() => {
      showFn('');
    });

    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('contains no role status, role alert, or aria-live inside the Notifications region', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).queryByRole('status')).not.toBeInTheDocument();
    expect(within(region).queryByRole('alert')).not.toBeInTheDocument();
    expect(region).not.toHaveAttribute('aria-live');
    expect(region.querySelector('[aria-live]')).toBeNull();
  });

  it('displays toasts in the order they were shown', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger First' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Second' }));
    await user.click(screen.getByRole('button', { name: 'Trigger Third' }));

    const region = screen.getByRole('region', { name: 'Notifications' });
    const items = Array.from(region.querySelectorAll('[data-toast]')).map(
      (el) => el.textContent
    );
    expect(items[0]).toContain('First');
    expect(items[1]).toContain('Second');
    expect(items[2]).toContain('Third');
  });

  it('keeps showToast function identity stable across child rerenders', async () => {
    const user = userEvent.setup();
    const refs: Array<(msg: string) => void> = [];
    render(
      <ToastProvider>
        <ToastHarness onShowToastRef={(fn) => refs.push(fn)} />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Rerender 0' }));
    await user.click(screen.getByRole('button', { name: 'Rerender 1' }));

    expect(refs.length).toBeGreaterThanOrEqual(2);
    expect(refs[0]).toBe(refs[1]);
  });

  it('returns a no-op showToast when used outside ToastProvider', () => {
    function OutsideConsumer() {
      const { showToast } = useToast();
      return (
        <button type="button" onClick={() => showToast('Hello')}>
          Outside
        </button>
      );
    }

    render(<OutsideConsumer />);
    expect(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Outside' }));
    }).not.toThrow();
    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('clears pending timers on unmount without act warnings or state updates', async () => {
    vi.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { unmount } = render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger one' }));
    unmount();

    await act(async () => {
      vi.advanceTimersByTime(6000);
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
