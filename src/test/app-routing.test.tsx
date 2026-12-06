import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("keeps unknown deep URLs in the root not-found handler", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes('/missing/deep/page');
    expect(matches.at(-1)?.routeId).toBe(rootRouteId);
    expect(router.routesById[rootRouteId]?.options.notFoundComponent).toBeTypeOf('function');
  });

  it("matches the 404 source preview without replacing shopping or account routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes('/404').at(-1)?.routeId).toBe('/404');
    expect(router.matchRoutes('/shop').at(-1)?.routeId).toBe('/shop');
    expect(router.matchRoutes('/account/orders').at(-1)?.routeId).toBe('/account/orders');
  });

  it("matches every Help and information page and its source previews", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const paths = ['/faq', '/help', '/contact', '/request-product', '/about', '/privacy-policy', '/terms-of-service', '/refund-policy', '/delivery-policy', '/message-received'];
    for (const path of paths) expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
    expect(router.matchRoutes('/help-centre').at(-1)?.routeId).toBe('/help-centre');
    expect(router.matchRoutes('/preview/21-400').at(-1)?.routeId).toBe('/preview/$frame');
    expect(router.matchRoutes('/preview/22-898').at(-1)?.routeId).toBe('/preview/$frame');
  });
});
