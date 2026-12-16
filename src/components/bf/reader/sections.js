import { JSDOM } from 'jsdom';

const label = node => node.textContent.replace(/\s+/g, ' ').trim();

function prepareTables(root, doc) {
  for (const table of root.querySelectorAll('table')) {
    if (!table.tHead && table.rows.length > 1) {
      const first = table.rows[0];
      table.createTHead().append(first);
    }
    for (const cell of table.querySelectorAll('thead td')) {
      const th = doc.createElement('th');
      for (const attr of cell.attributes) th.setAttribute(attr.name, attr.value);
      th.append(...cell.childNodes);
      cell.replaceWith(th);
    }
    for (const th of table.querySelectorAll('thead th')) {
      if (!th.hasAttribute('scope')) th.scope = 'col';
    }
    for (const p of table.querySelectorAll('td > p:only-child, th > p:only-child')) {
      if (!p.attributes.length) p.replaceWith(...p.childNodes);
    }
    if (table.parentElement?.classList.contains('data-table')) continue;
    const frame = doc.createElement('div');
    frame.className = 'data-table';
    frame.tabIndex = 0;
    table.replaceWith(frame);
    frame.append(table);
  }
}

// Contentful sometimes splits a single fenced example over consecutive paragraphs.
// Only join complete fences. Preserve the caption, links and surrounding content.
function prepareExamples(root, doc) {
  for (const start of root.querySelectorAll('p')) {
    if (!root.contains(start) || !start.textContent.includes('```')) continue;
    const marker = [...start.childNodes].find(n => n.nodeType === 3 && n.data.includes('```'));
    if (!marker) continue;
    const offset = marker.data.indexOf('```');
    const paragraphs = [start];
    let source = start.textContent.slice(start.textContent.indexOf('```') + 3);
    let next = start.nextElementSibling;
    while (!source.includes('```') && next?.matches('p:not([id])')) {
      paragraphs.push(next);
      source += '\n' + next.textContent;
      next = next.nextElementSibling;
    }
    if (!/^[^`]*```\s*$/.test(source) || paragraphs.some(p => p.querySelector('img, video, iframe, pre, code'))) continue;
    const pre = doc.createElement('pre');
    const code = doc.createElement('code');
    let snippet = source.replace(/```\s*$/, '').replace(/^(?:javascript|js)\s+/, '').trim();
    if (snippet.includes('\u00a0')) snippet = snippet.replace(/[ \u00a0]{2,}/g, '\n  ');
    // Repair two broken delimiters in the legacy Apps Script example.
    if (snippet.startsWith('function trackQueries()')) {
      snippet = snippet.replace("var siteUrl = 'https://developers.google.com/apps-script\n", "var siteUrl = 'https://example.com/';\n")
        .replace('row.position)', 'row.position])').replace('rows; sheet', 'rows;\n  sheet');
    }
    code.textContent = snippet;
    pre.append(code);
    const range = doc.createRange();
    range.setStart(marker, offset);
    range.setEndAfter(start.lastChild);
    const tail = range.extractContents();
    const links = [tail, ...paragraphs.slice(1)].flatMap(p => [...p.querySelectorAll('a')]);
    for (const p of paragraphs.slice(1)) p.remove();
    start.after(pre);
    if (links.length) {
      const references = doc.createElement('p');
      for (const link of links) references.append(link, ' ');
      pre.after(references);
    }
  }
  const walker = doc.createTreeWalker(root, 4 /* SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) {
    const text = walker.currentNode;
    if (text.data.includes('`') && !text.parentElement?.closest('code,pre,script,style,textarea')) nodes.push(text);
  }
  for (const text of nodes) {
    const parts = text.data.split(/`([^`\n]+)`/g);
    if (parts.length === 1) continue;
    text.replaceWith(...parts.map((part, index) => {
      if (index % 2 === 0) return part;
      const code = doc.createElement('code');
      code.textContent = part;
      return code;
    }));
  }
}

export function storySections(content = '') {
  const root = JSDOM.fragment(String(content || ''));
  const doc = root.ownerDocument;
  prepareTables(root, doc);
  prepareExamples(root, doc);
  for (const p of root.querySelectorAll('p')) {
    if (!p.children.length && !label(p) && !p.id) p.remove();
    const source = !p.children.length && label(p).match(/^-\s+(https?:\/\/\S+)$/);
    if (source) {
      const link = doc.createElement('a');
      link.href = source[1];
      link.textContent = source[1];
      p.replaceChildren(link);
    }
  }

  // The blog route normally supplies these IDs. Keep existing links usable
  // and make repeated or untitled headings safe for the chapter navigation.
  const ids = new Set();
  for (const el of root.querySelectorAll('[id],h2,h3,h4')) {
    const base = el.id || label(el).toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, '-') || 'section';
    let id = base;
    for (let i = 2; ids.has(id); i++) id = base + '-' + i;
    ids.add(id);
    el.id = id;
  }

  const groups = [];
  let group = { nodes: [] };
  const opening = group;
  let seenH2 = false;
  for (const node of root.childNodes) {
    if (node.nodeName === 'H2') seenH2 = true;
    // Several older posts begin with H4 chapters before switching to H2.
    const top = node.nodeName === 'H2' || (!seenH2 && node.matches?.('h3,h4'));
    if (top && label(node) && !node.querySelector('a,img,video,[id]')) {
      group = { heading: node, nodes: [] };
      groups.push(group);
    } else {
      group.nodes.push(node);
    }
  }

  function render(nodes) {
    const holder = doc.createElement('div');
    holder.append(...nodes);
    return holder.innerHTML.trim();
  }
  const sections = [];
  const faq = [];
  const result = { introHtml: render(opening.nodes), sections, faq };
  for (const { heading, nodes } of groups) {
    const blocks = nodes.filter(n => n.nodeType === 1 || (n.nodeType === 3 && n.data.trim()));
    const questions = blocks.filter(n => n.nodeName === 'H3');
    if (!faq.length && questions.length && blocks[0] === questions[0] &&
        questions.every(q => label(q).endsWith('?') && !q.querySelector('a,img,video,[id]'))) {
      result.faqId = heading.id;
      result.faqTitle = label(heading);
      questions.forEach((q, i) => {
        const end = questions[i + 1] ? nodes.indexOf(questions[i + 1]) : nodes.length;
        faq.push({ id: q.id, question: label(q), html: render(nodes.slice(nodes.indexOf(q) + 1, end)) });
      });
    } else {
      sections.push({ id: heading.id, title: label(heading), html: render(nodes) });
    }
  }
  return result;
}
