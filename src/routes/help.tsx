import { createFileRoute } from '@tanstack/react-router';
import { HelpPage } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/help')({
  head: () => helpHead('Help centre', 'Find clear answers about orders, payments, account access and activation at 5xtools.'),
  component: () => <HelpPage kind="help" />,
});
