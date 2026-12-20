import { readFileSync } from "node:fs";
import MarkdownIt from "markdown-it";
import site from "../content/site.json" with { type: "json" };

// Only headings and paragraphs. Keep raw HTML disabled, including in headings.
const md = new MarkdownIt("zero").enable(["heading", "lheading", "emphasis", "newline", "link", "escape", "entity"]);
const { escapeHtml } = md.utils;

export function text(group, key) {
  const value = site[group]?.[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`content/site.json: enter text for ${group}.${key}`);
  }
  return escapeHtml(value);
}

export function address() {
  const lines = site.contact?.address;
  if (!Array.isArray(lines) || !lines.length || lines.some((line) => typeof line !== "string" || !line.trim())) {
    throw new Error("content/site.json: contact.address needs a list of non-empty lines");
  }
  return lines.map(escapeHtml).join("<br>\n  ");
}

export function blocks(file, pattern, expected) {
  const path = `content/${file}.md`;
  const tokens = md.parse(readFileSync(path, "utf8"), {});
  const result = [];
  for (const [i, token] of tokens.entries()) {
    if (token.type !== "inline") continue;
    const tag = tokens[i - 1].tag;
    const plain = md.renderer.renderInlineAsText(token.children, md.options, {}).replaceAll("\n", " ");
    if (!plain.trim()) throw new Error(`${path}: empty ${tag} on line ${token.map[0] + 1}`);
    // App entries are themselves links in the index.
    if ((tag !== "p" || file.startsWith("apps/")) && token.children.some((t) => t.type === "link_open")) {
      throw new Error(`${path}: links are not supported here (line ${token.map[0] + 1})`);
    }
    const html = md.renderer.renderInline(token.children, md.options, {}).replaceAll("<br>\n", "\n");
    result.push({
      tag,
      text: escapeHtml(plain),
      html: html.replaceAll("\n", tag === "p" ? " " : " <br>"),
    });
  }
  if (!pattern.test(result.map((block) => block.tag).join(" "))) {
    throw new Error(`${path}: expected ${expected}`);
  }
  return result;
}
