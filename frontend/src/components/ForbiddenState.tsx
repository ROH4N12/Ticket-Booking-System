import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ForbiddenState() {
  useDocumentTitle('No access');
  return (
    <section className="mx-auto max-w-md py-12">
      <div className="glass rounded-2xl p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ivory">
          Access Restricted
        </h1>
        <p className="mt-3 text-sm text-mist">
          You don&apos;t have access to this page
        </p>
        <Link
          to="/events"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          Back to Events
        </Link>
      </div>
    </section>
  );
}
