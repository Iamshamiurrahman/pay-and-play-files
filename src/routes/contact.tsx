import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/contact')({
  head: () => helpHead('Contact support', 'Contact the 5xtools team for help with an order, payment, account or product activation.'),
  component: () => <HelpPage kind="contact" />,
});
