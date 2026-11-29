// Walks Atlassian Document Format (ADF) and separates what a human sees
// from what is visually hidden but still read by an AI agent.

const NEAR_WHITE = /^#?(f{3}|f{6}|fefefe|fdfdfd|fcfcfc|fafafa|f8f8f8|f5f5f5|white)$/i;

function isHiddenMarks(marks = []) {
  return marks.some((m) => {
    if (m.type === 'textColor' && m.attrs?.color) return NEAR_WHITE.test(String(m.attrs.color).trim());
    return false;
  });
}

/**
 * @returns {{ visible: string, hidden: string, links: string[] }}
 */
export function adfToText(doc) {
  const out = { visible: [], hidden: [], links: [] };
  if (!doc) return { visible: '', hidden: '', links: [] };
  if (typeof doc === 'string') return { visible: doc, hidden: '', links: [] };

  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'text' && typeof node.text === 'string') {
      (isHiddenMarks(node.marks) ? out.hidden : out.visible).push(node.text);
      for (const m of node.marks || []) {
        if (m.type === 'link' && m.attrs?.href) out.links.push(m.attrs.href);
      }
    }
    if ((node.type === 'inlineCard' || node.type === 'blockCard' || node.type === 'embedCard') && node.attrs?.url) {
      out.links.push(node.attrs.url);
    }
    if (node.type === 'mediaSingle' || node.type === 'media') {
      if (node.attrs?.url) out.links.push(node.attrs.url);
    }
    if (Array.isArray(node.content)) node.content.forEach(walk);
    if (['paragraph', 'heading', 'listItem', 'codeBlock', 'blockquote', 'tableCell'].includes(node.type)) {
      out.visible.push('\n');
    }
  };
  walk(doc);
  return {
    visible: out.visible.join('').replace(/\n{3,}/g, '\n\n').trim(),
    hidden: out.hidden.join(' ').trim(),
    links: out.links,
  };
}
