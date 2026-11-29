import { createFileRoute } from '@tanstack/react-router';
import { SourcePreview } from '@/help/ScenePage';
import { helpHead } from '@/help/metadata';

export const Route = createFileRoute('/preview/$frame')({
  head: () => helpHead('Help design preview', 'A source-design preview of the 5xtools Help and information screens.', true),
  component: PreviewPage,
});

function PreviewPage() {
  const { frame } = Route.useParams();
  return <SourcePreview frame={frame.replace('-', ':')} />;
}
