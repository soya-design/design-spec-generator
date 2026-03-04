'use client';

import { useMemo } from 'react';
import { convertMarkdownToHtml } from '@/lib/markdown-to-html';

export default function HtmlPreview({ markdown, title }: { markdown: string; title?: string }) {
  const html = useMemo(() => convertMarkdownToHtml(markdown, title), [markdown, title]);

  return (
    <iframe
      srcDoc={html}
      className="w-full h-full border-0 rounded-lg bg-white"
      title="HTML Preview"
      sandbox="allow-same-origin"
    />
  );
}
