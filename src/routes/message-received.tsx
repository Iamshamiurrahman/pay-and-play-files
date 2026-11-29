import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/message-received')({
  head: () => helpHead('Message received', 'Your 5xtools support or product request form has been completed.', true),
  component: () => <HelpPage kind="received" />,
});
