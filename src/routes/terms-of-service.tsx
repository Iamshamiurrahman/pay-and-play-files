import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/legal/LegalPage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/terms-of-service')({
  head: () => helpHead('Terms & Conditions', '5xtools Terms & Conditions — digital products sold in BDT, Bangladesh.'),
  component: () => <LegalPage kind="terms" />,
});
