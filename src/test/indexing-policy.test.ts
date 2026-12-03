import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { helpHead } from '@/help/metadata';

describe('Prototype indexing policy', () => {
  it('blocks all crawlers from indexing the prototype', () => {
    const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8');
    expect(robots).toMatch(/^User-agent: \*\s+Disallow: \/\s*$/);
  });
  it('keeps public policy pages noindex and nofollow', () => {
    expect(helpHead('Delivery Policy', 'Digital delivery').meta).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
  });
});