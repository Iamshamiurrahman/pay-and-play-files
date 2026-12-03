import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/legal/LegalPage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/refund-policy')({
  head: () => helpHead('Return & Refund Policy', '5xtools Return & Refund Policy — digital products sold in BDT, Bangladesh.'),
  component: () => <LegalPage kind="refund" />,
});
