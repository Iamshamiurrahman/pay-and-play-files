import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/terms-of-service')({
  head: () => helpHead('Terms of service', 'Read the terms for browsing, purchasing and using digital products from 5xtools.'),
  component: () => <HelpPage kind="terms" />,
});
