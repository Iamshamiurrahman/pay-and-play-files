import { useEffect } from 'react';
import { usePreview } from './store';

export function urlParts(path: string) {
  const url = new URL(path, 'https://5xtools.local');
  return { to: url.pathname, search: () => Object.fromEntries(url.searchParams), hash: url.hash.slice(1) };
}

export function HelpFeedback() {
  const preview = usePreview();
  useEffect(() => {
    if (!preview.notice) return;
    const timer = window.setTimeout(() => preview.setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [preview.notice, preview.setNotice]);
  return preview.notice ? <div role="status" className="ui-toast">{preview.notice}</div> : null;
}
