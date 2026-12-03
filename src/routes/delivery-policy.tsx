import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/legal/LegalPage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/delivery-policy')({
  head: () => helpHead('Delivery Policy', '5xtools Delivery Policy — digital products sold in BDT, Bangladesh.'),
  component: () => <LegalPage kind="delivery" />,
});
