import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/about')({
  head: () => helpHead('About 5xtools', 'Learn how 5xtools makes digital tools and subscriptions easier to discover, buy and use.'),
  component: () => <HelpPage kind="about" />,
});
