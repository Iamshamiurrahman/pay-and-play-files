import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/help-centre')({
  beforeLoad: () => {
    throw redirect({ to: '/help', statusCode: 301 });
  },
});
