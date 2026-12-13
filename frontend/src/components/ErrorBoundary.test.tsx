import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Bomb({
  shouldThrow,
  onRender,
}: {
  shouldThrow: boolean;
  onRender?: () => void;
}) {
  onRender?.();
  if (shouldThrow) {
    throw new Error('SECRET_INTERNAL_STACK_TRACE_MESSAGE');
  }
  return <div>Healthy child</div>;
}

describe('ErrorBoundary', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('renders its children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Healthy child')).toBeInTheDocument();
  });

  it('shows a level-1 heading "Something went wrong" and reload message in role alert when a child throws', () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong' })
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'An unexpected error stopped this page. Reload to try again.'
    );
  });

  it('does not expose the thrown error message or stack in the fallback UI', () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(
      screen.queryByText(/SECRET_INTERNAL_STACK_TRACE_MESSAGE/)
    ).not.toBeInTheDocument();
  });

  it('calls onReload once when "Reload page" is clicked', async () => {
    const user = userEvent.setup();
    const onReload = vi.fn();

    render(
      <ErrorBoundary onReload={onReload}>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>
    );

    await user.click(screen.getByRole('button', { name: 'Reload page' }));
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('does not render children again after the fallback appears', () => {
    const onRender = vi.fn();
    const { rerender } = render(
      <ErrorBoundary>
        <Bomb shouldThrow={true} onRender={onRender} />
      </ErrorBoundary>
    );

    const callsDuringError = onRender.mock.calls.length;
    rerender(
      <ErrorBoundary>
        <Bomb shouldThrow={false} onRender={onRender} />
      </ErrorBoundary>
    );

    expect(onRender).toHaveBeenCalledTimes(callsDuringError);
    expect(screen.queryByText('Healthy child')).not.toBeInTheDocument();
  });
});
