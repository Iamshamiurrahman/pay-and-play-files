import { createFileRoute } from '@tanstack/react-router';
import { FaqPage } from '@/components/legal/FaqPage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/faq')({
  head: () => helpHead('FAQ', 'Answers about buying, payment, delivery and your 5xtools account. Need more help? Message us on WhatsApp.'),
  component: FaqPage,
});
