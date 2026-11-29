import { createFileRoute } from '@tanstack/react-router';
import { NotFoundView } from '@/not-found/ScenePage';

export const Route = createFileRoute('/404')({
  validateSearch: (search: Record<string, unknown>): { layout?: 'desktop' | 'mobile' } =>
    search['layout'] === 'desktop' || search['layout'] === 'mobile' ? { layout: search['layout'] } : {},
  head: () => ({ meta: [
    { title: 'Page not found | 5xtools' },
    { name: 'description', content: 'A small detour. Return home or explore the 5xtools store.' },
    { property: 'og:title', content: 'Page not found | 5xtools' },
    { property: 'og:description', content: 'Return home or explore digital essentials at 5xtools.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Preview,
});

function Preview() {
  const search = Route.useSearch();
  return <NotFoundView {...search} />;
}