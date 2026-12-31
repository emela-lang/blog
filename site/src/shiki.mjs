// The colors of Shiki, as the classes of `Press.Highlight`.

import { bundledLanguages, createHighlighter } from "shiki";

// A later line wins over an earlier one for the same scope, and a longer scope over a shorter one.
const SCOPES = {
  comment: ["comment", "punctuation.definition.comment"],
  string: ["string", "punctuation.definition.string"],
  constant: ["constant", "support.constant"],
  keyword: [
    "keyword",
    "storage",
    "entity.name.tag",
    "entity.name.section",
    "support.type.property-name.table",
    "constant.character.escape",
    "punctuation.definition.template-expression",
    "markup.heading",
    "markup.inserted",
  ],
  type: ["entity.name.type", "entity.name.class", "entity.other.inherited-class", "support.type", "support.class"],
  function: ["entity.name.function", "support.function"],
  failure: ["keyword.control.trycatch", "keyword.control.exception", "markup.deleted"],
  "": ["keyword.operator", "support.type.property-name", "meta.template.expression", "meta.embedded"],
};

// Shiki gives colors and no scopes, so each class has a color of its own here.
const classes = Object.keys(SCOPES);
const color = (index) => `#${String(index + 1).padStart(6, "0")}`;
const classOf = new Map(classes.map((name, index) => [color(index), name]));
const theme = {
  name: "classes",
  type: "dark",
  fg: color(classes.indexOf("")),
  bg: "#ffffff",
  settings: classes.map((name, index) => ({ scope: SCOPES[name], settings: { foreground: color(index) } })),
};

let highlighter;

// Pairs of a class and a text, or nothing for a language that Shiki does not know.
export async function tokens(language, code) {
  if (!Object.hasOwn(bundledLanguages, language)) return [];
  highlighter ??= createHighlighter({ themes: [theme], langs: [] });
  const shiki = await highlighter;
  await shiki.loadLanguage(language);
  const { tokens: lines } = shiki.codeToTokens(code, { lang: language, theme: theme.name });
  return lines.flatMap((line, index) => [
    ...(index > 0 ? [["", "\n"]] : []),
    ...line.map((token) => [classOf.get(token.color?.toLowerCase()) ?? "", token.content]),
  ]);
}
