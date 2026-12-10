import React, { Fragment, createElement } from 'react';

function inlineNodes(source, keyPrefix) {
  const pattern = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|\x60[^\x60]+\x60)/g;
  const nodes = [];
  let cursor = 0;
  let match;
  let index = 0;
  while ((match = pattern.exec(source))) {
    if (match.index > cursor) nodes.push(source.slice(cursor, match.index));
    const token = match[0];
    let node;
    const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) node = createElement('a', { href: link[2], target: '_blank', rel: 'noopener noreferrer', key: keyPrefix + index }, link[1]);
    else if (token.startsWith('**') || token.startsWith('__')) node = createElement('strong', { key: keyPrefix + index }, token.slice(2, -2));
    else if (token.startsWith('*') || token.startsWith('_')) node = createElement('em', { key: keyPrefix + index }, token.slice(1, -1));
    else node = createElement('code', { key: keyPrefix + index }, token.slice(1, -1));
    nodes.push(node);
    cursor = match.index + token.length;
    index += 1;
  }
  if (cursor < source.length) nodes.push(source.slice(cursor));
  return nodes.map((node, index) => typeof node === 'string' ? node : React.cloneElement(node, { key: keyPrefix + 'n' + index }));
}

export default function MarkdownContent({ content = '' }) {
  const lines = String(content).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  let list = [];
  let listType = '';
  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(createElement('p', { key: 'p' + blocks.length }, inlineNodes(paragraph.join(' '), 'p' + blocks.length + '-')));
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const tag = listType === 'ol' ? 'ol' : 'ul';
      blocks.push(createElement(tag, { key: 'l' + blocks.length }, list.map((item, index) => createElement('li', { key: index }, inlineNodes(item, 'l' + blocks.length + '-' + index + '-')))));
      list = [];
      listType = '';
    }
  };
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) { flushParagraph(); flushList(); return; }
    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const tag = 'h' + Math.min(4, heading[1].length + 1);
      blocks.push(createElement(tag, { key: 'h' + blocks.length }, inlineNodes(heading[2], 'h' + blocks.length + '-')));
      return;
    }
    const bullet = trimmed.match(/^[-*+]\s+(.+)$/);
    const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const nextType = numbered ? 'ol' : 'ul';
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      list.push((bullet || numbered)[1]);
      return;
    }
    const quote = trimmed.match(/^>\s?(.+)$/);
    if (quote) {
      flushParagraph(); flushList();
      blocks.push(createElement('blockquote', { key: 'q' + blocks.length }, inlineNodes(quote[1], 'q' + blocks.length + '-')));
      return;
    }
    flushList();
    paragraph.push(trimmed);
  });
  flushParagraph(); flushList();
  return <div className="archive-article-content">{blocks.length ? blocks : <p>No content has been published yet.</p>}</div>;
}
