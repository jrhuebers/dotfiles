"use strict";
// Local, offline helper. Source blank lines control each display's two margins.
// No note writes, filesystem reads, network, timers, or renderer replacement.
const { Plugin } = require("obsidian");

function blankLine(line) {
  return line !== undefined && line.replace(/^\s*(?:>\s*)+/, "").trim() === "";
}
function displaysIn(text) {
  const lines = text.split("\n");
  let fence = null, frontmatter = lines[0]?.trim() === "---";
  const masked = lines.map((line, index) => {
    if (frontmatter) {
      if (index && /^(---|\.\.\.)\s*$/.test(line)) frontmatter = false;
      return " ".repeat(line.length);
    }
    const match = line.replace(/^\s*(?:>\s*)+/, "").match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (match && match[1][0] === fence[0] && match[1].length >= fence.length) fence = null;
      return " ".repeat(line.length);
    }
    if (match) { fence = match[1]; return " ".repeat(line.length); }
    return line.replace(/(`+).*?\1/g, code => " ".repeat(code.length));
  }).join("\n");
  const output = [], pattern = /(?<!\\)\$\$([\s\S]*?)(?<!\\)\$\$/g;
  let line = 0, offset = 0;
  for (const match of masked.matchAll(pattern)) {
    while (offset + lines[line].length < match.index) offset += lines[line++].length + 1;
    const start = line, column = match.index - offset;
    const endOffset = match.index + match[0].length;
    while (offset + lines[line].length < endOffset) offset += lines[line++].length + 1;
    const end = line, endColumn = endOffset - offset;
    const prefix = lines[start].slice(0, column).replace(/^\s*(?:>\s*)+/, "");
    const suffix = lines[end].slice(endColumn);
    output.push({
      start, end, text: match[1],
      before: !prefix.trim() && blankLine(lines[start - 1]) ? "paragraph" : "tight",
      after: !suffix.trim() && blankLine(lines[end + 1]) &&
        !(end + 1 === lines.length - 1 && lines[end + 1] === "") ? "paragraph" : "tight",
    });
  }
  return output;
}
function normalized(text) { return text.replace(/\s+/g, ""); }
function hasContent(node) {
  if (node.nodeType === 3) return !!node.textContent.trim();
  if (node.nodeType !== 1) return false;
  return !!node.textContent.trim() || node.matches(".math, mjx-container, img, video, audio, iframe, input") ||
    !!node.querySelector(".math, mjx-container, img, video, audio, iframe, input");
}
function atEdge(node, boundary, side) {
  for (let current = node; current && current !== boundary; current = current.parentElement) {
    if (!boundary.contains(current)) return false;
    for (let sibling = current[side]; sibling; sibling = sibling[side]) {
      if (hasContent(sibling)) return false;
    }
  }
  return true;
}
const edgeSelector = "[data-math-edge-start], [data-math-edge-end], [data-math-section-edge-start], [data-math-section-edge-end]";
function clearEdges(node) {
  delete node.dataset.mathEdgeStart;
  delete node.dataset.mathEdgeEnd;
  delete node.dataset.mathSectionEdgeStart;
  delete node.dataset.mathSectionEdgeEnd;
}
function markEdges(element, nodes) {
  if (element.matches(edgeSelector)) clearEdges(element);
  element.querySelectorAll(edgeSelector).forEach(clearEdges);
  const paragraphs = new Set(), sections = new Set();
  for (const node of nodes) {
    const paragraph = node.closest?.("p");
    const section = node.closest?.(".el-p, .el-div") || (element.nodeType === 1 ? element : null);
    if (paragraph) paragraphs.add(paragraph);
    if (section) sections.add(section);
  }
  paragraphs.forEach(clearEdges);
  sections.forEach(clearEdges);
  for (const node of nodes) {
    for (const paragraph of paragraphs) {
      if (!paragraph.contains(node)) continue;
      if (atEdge(node, paragraph, "previousSibling")) paragraph.dataset.mathEdgeStart = "true";
      if (atEdge(node, paragraph, "nextSibling")) paragraph.dataset.mathEdgeEnd = "true";
    }
    for (const section of sections) {
      if (!section.contains(node)) continue;
      if (atEdge(node, section, "previousSibling")) section.dataset.mathSectionEdgeStart = "true";
      if (atEdge(node, section, "nextSibling")) section.dataset.mathSectionEdgeEnd = "true";
    }
  }
}

class MathParagraphSpacing extends Plugin {
  onload() {
    this.sources = new Map();
    this.registerMarkdownPostProcessor((element, context) => this.decorate(element, context), -100);
    this.register(() => {
      this.sources.clear();
      const document = this.app.workspace.containerEl.ownerDocument;
      document.querySelectorAll(`[data-source-math-spacing], ${edgeSelector}`).forEach(node => {
        clearEdges(node);
        delete node.dataset.sourceMathSpacing;
        delete node.dataset.mathGapBefore;
        delete node.dataset.mathGapAfter;
      });
    });
  }
  decorate(element, context) {
    const nodes = [...element.querySelectorAll(".math-block")];
    if (element.matches(".math-block")) nodes.unshift(element);
    markEdges(element, nodes);
    const groups = new Map();
    for (const node of nodes) {
      delete node.dataset.sourceMathSpacing;
      delete node.dataset.mathGapBefore;
      delete node.dataset.mathGapAfter;
      const info = context.getSectionInfo(node);
      // Live Preview widgets/hover renders without source coordinates are left
      // unchanged. The native editor already displays the real blank lines.
      if (!info || typeof info.text !== "string") continue;
      const key = `${info.lineStart}:${info.lineEnd}`;
      if (!groups.has(key)) groups.set(key, { info, nodes: [] });
      groups.get(key).nodes.push(node);
    }
    for (const { info, nodes: group } of groups.values()) {
      let cached = this.sources.get(context.sourcePath);
      if (!cached || cached.text !== info.text) {
        cached = { text: info.text, displays: displaysIn(info.text) };
        if (this.sources.size >= 20) this.sources.delete(this.sources.keys().next().value);
        this.sources.set(context.sourcePath, cached);
      }
      const candidates = cached.displays.filter(item => item.start >= info.lineStart && item.end <= info.lineEnd);
      for (let i = 0; i < group.length; i++) {
        const node = group[i];
        let display = candidates.length === group.length ? candidates[i] : null;
        if (!display && !node.classList.contains("is-loaded")) {
          const matching = candidates.filter(item => normalized(item.text) === normalized(node.textContent));
          if (matching.length === 1) display = matching[0];
        }
        if (!display) {
          delete node.dataset.sourceMathSpacing;
          delete node.dataset.mathGapBefore;
          delete node.dataset.mathGapAfter;
          continue; // Never guess a source location.
        }
        node.dataset.sourceMathSpacing = "true";
        node.dataset.mathGapBefore = display.before;
        node.dataset.mathGapAfter = display.after;
      }
    }
  }
}
module.exports = MathParagraphSpacing;
// Pure parser exported for regression tests; not used as an Obsidian API.
module.exports.displaysIn = displaysIn;
