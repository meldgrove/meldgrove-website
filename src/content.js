import { readFileSync } from "node:fs";
import MarkdownIt from "markdown-it";
import site from "../content/site.json" with { type: "json" };

// Keep raw HTML disabled. Let Markdown handle the whole body of each section.
const md = new MarkdownIt("zero").enable(["heading", "lheading", "list", "emphasis", "newline", "link", "escape", "entity"]);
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

export function sections(file, pattern, expected) {
  const path = `content/${file}.md`;
  const env = {};
  const tokens = md.parse(readFileSync(path, "utf8"), env);
  const headings = tokens.flatMap((token, i) => token.type === "heading_open" && token.level === 0 ? [i] : []);
  if (headings[0] !== 0) throw new Error(`${path}: start with a page title`);

  const result = headings.map((start, i) => {
    // Each heading consists of an opening tag, inline content and a closing tag.
    const { children, map } = tokens[start + 1];
    const plain = md.renderer.renderInlineAsText(children, md.options, env).replaceAll("\n", " ");
    if (!plain.trim()) throw new Error(`${path}: empty heading on line ${map[0] + 1}`);
    if (children.some((t) => t.type === "link_open")) {
      throw new Error(`${path}: move the link on line ${map[0] + 1} out of the heading and into the text`);
    }
    const html = md.renderer.renderInline(children, md.options, env).replaceAll("<br>\n", "\n");
    const body = tokens.slice(start + 3, headings[i + 1]);
    return {
      tag: tokens[start].tag,
      text: escapeHtml(plain),
      html: html.replaceAll("\n", " <br>"),
      body: md.renderer.render(body, md.options, env).trim(),
    };
  });

  const structure = result.map(({ tag, body }) => body ? `${tag} body` : tag).join(" ");
  if (!pattern.test(structure)) throw new Error(`${path}: expected ${expected}`);
  return result;
}
