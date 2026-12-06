import { createFileRoute, redirect } from '@tanstack/react-router';

// The help centre and the contact form were replaced by the FAQ page; support runs on WhatsApp.
export const Route = createFileRoute('/help-centre')({
  beforeLoad: () => {
    throw redirect({ to: '/faq', statusCode: 301 });
  },
});
