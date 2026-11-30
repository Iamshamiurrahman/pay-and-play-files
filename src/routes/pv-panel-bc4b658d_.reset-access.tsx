import { createFileRoute } from '@tanstack/react-router';
import { AdminAccess } from '@/admin-cms/AdminAccess';

export const Route = createFileRoute('/pv-panel-bc4b658d_/reset-access')({
  head: () => ({ meta: [
    { title: 'Admin password recovery | 5xtools' },
    { name: 'description', content: 'Request a password recovery email for your 5xtools admin account.' },
    { property: 'og:title', content: 'Admin password recovery | 5xtools' },
    { property: 'og:description', content: 'Recover access to your 5xtools admin account.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: () => <AdminAccess number={47} />,
});