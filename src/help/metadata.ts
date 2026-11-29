export function helpHead(title: string, description: string, noIndex = false) {
  return {
    meta: [
      { title: `${title} | 5xtools` },
      { name: 'description', content: description },
      { property: 'og:title', content: `${title} | 5xtools` },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      ...(noIndex ? [{ name: 'robots', content: 'noindex' }] : []),
    ],
  };
}
