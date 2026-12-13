import { useEffect } from 'react';

/** Set the browser document title with the Encore suffix. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Encore`;
  }, [title]);
}
