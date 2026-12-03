import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/legal/LegalPage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/privacy-policy')({
  head: () => helpHead('Privacy Policy', '5xtools Privacy Policy — digital products sold in BDT, Bangladesh.'),
  component: () => <LegalPage kind="privacy" />,
});
