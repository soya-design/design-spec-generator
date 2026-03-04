import { marked } from 'marked';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Noto Sans KR', -apple-system, sans-serif;
  font-size: 15px;
  line-height: 1.7;
  color: #1a1a1a;
  background: #f5f5f5;
  padding: 20px;
}

.cover {
  background: linear-gradient(135deg, #4A90D9 0%, #7B68EE 100%);
  color: white;
  padding: 80px 40px;
  border-radius: 16px;
  text-align: center;
  margin-bottom: 32px;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
}
.cover-title { font-size: 42px; font-weight: 700; margin-bottom: 16px; }
.cover-meta { font-size: 14px; opacity: 0.7; }

.screen-section {
  background: white;
  max-width: 900px;
  margin: 0 auto 32px;
  padding: 48px 56px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}

h1 {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px;
  padding-bottom: 12px;
  border-bottom: 3px solid #4A90D9;
}
h2 {
  font-size: 20px;
  font-weight: 700;
  color: #2c3e50;
  margin: 36px 0 12px;
  padding: 8px 0 8px 14px;
  border-left: 4px solid #4A90D9;
}
h3 {
  font-size: 16px;
  font-weight: 600;
  color: #34495e;
  margin: 24px 0 8px;
}
h4 {
  font-size: 15px;
  font-weight: 600;
  color: #555;
  margin: 16px 0 8px;
}

p { margin: 8px 0; }

blockquote {
  color: #666;
  font-size: 14px;
  padding: 8px 16px;
  border-left: 3px solid #ddd;
  margin: 8px 0;
  background: #fafafa;
  border-radius: 0 6px 6px 0;
}

hr {
  border: none;
  border-top: 1px solid #e0e0e0;
  margin: 16px 0;
}

ul, ol {
  margin: 8px 0;
  padding-left: 24px;
}
li {
  margin: 4px 0;
  line-height: 1.7;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
  font-size: 14px;
}
th {
  background: #f0f4f8;
  font-weight: 600;
  text-align: left;
  padding: 10px 12px;
  border: 1px solid #ddd;
  white-space: nowrap;
}
td {
  padding: 10px 12px;
  border: 1px solid #ddd;
  vertical-align: top;
}
tr:nth-child(even) td {
  background: #fafbfc;
}

pre {
  background: #f6f8fa;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 12px 0;
  font-size: 13px;
  line-height: 1.5;
  border: 1px solid #e8e8e8;
}
code {
  font-family: 'SF Mono', 'Fira Code', monospace;
  background: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}
pre code {
  background: none;
  padding: 0;
}

strong { font-weight: 600; }
a { color: #4A90D9; text-decoration: none; }
a:hover { text-decoration: underline; }

@media print {
  body { background: white; padding: 0; }
  .cover { page-break-after: always; }
  .screen-section {
    box-shadow: none;
    page-break-before: always;
    padding: 24px;
    border: 1px solid #eee;
  }
}
`;

export function convertMarkdownToHtml(markdown: string, title: string = '디자인 스펙'): string {
  const today = new Date().toISOString().split('T')[0];
  const bodyHtml = marked.parse(markdown, { gfm: true }) as string;

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>${CSS}</style>
</head>
<body>
<div class="cover">
  <h1 class="cover-title">${title}</h1>
  <p class="cover-meta">생성일: ${today}</p>
</div>
<div class="screen-section">
${bodyHtml}
</div>
</body>
</html>`;
}
