import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/request-product')({
  head: () => helpHead('Request a product', 'Tell 5xtools which digital tool, subscription or plan you would like to see in the store.'),
  component: () => <HelpPage kind="request" />,
});
