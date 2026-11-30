import { createFileRoute } from '@tanstack/react-router';
import { AdminAccess } from '@/admin-cms/AdminAccess';

export const Route = createFileRoute('/pv-panel-bc4b658d_/sign-in')({
  head: () => ({ meta: [
    { title: 'Admin sign in | 5xtools' },
    { name: 'description', content: 'Private sign-in for authorised 5xtools administrators.' },
    { property: 'og:title', content: 'Admin sign in | 5xtools' },
    { property: 'og:description', content: 'Private sign-in for authorised 5xtools administrators.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: () => <AdminAccess number={45} />,
});