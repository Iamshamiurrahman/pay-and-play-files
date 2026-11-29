import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/refund-policy')({
  head: () => helpHead('Refund policy', 'Review the 5xtools refund policy and the steps for getting help with a digital purchase.'),
  component: () => <HelpPage kind="refund" />,
});
