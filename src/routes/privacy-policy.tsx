import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/privacy-policy')({
  head: () => helpHead('Privacy policy', 'Read the 5xtools privacy policy and how account, order and support information is handled.'),
  component: () => <HelpPage kind="privacy" />,
});
