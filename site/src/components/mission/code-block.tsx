"use client";

const KEYWORDS = new Set([
  "typedef", "struct", "while", "if", "else", "void", "uint32", "uint8_t", "uint16_t",
  "return", "continue", "sizeof", "TRUE", "NULL", "union", "const", "static",
]);

interface Token { text: string; cls: string }

function keywordPass(line: string): Token[] {
  const out: Token[] = [];
  const re = /([A-Za-z_][A-Za-z0-9_]*)(\()?/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), cls: "" });
    const word = m[1];
    if (KEYWORDS.has(word)) out.push({ text: word, cls: "text-[#37DCF2]" });
    else if (m[2]) out.push({ text: word, cls: "text-[#E6EEF5]" });
    else out.push({ text: word, cls: "text-[#B9CBD9]" });
    if (m[2]) out.push({ text: "(", cls: "text-[#5B7085]" });
    last = re.lastIndex;
  }
  if (last < line.length) out.push({ text: line.slice(last), cls: "" });
  return out;
}

function tokenize(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#")) {
    return [{ text: line, cls: "text-[#E8A15C]" }];
  }
  const ci = line.indexOf("//");
  if (ci >= 0) {
    return [
      ...keywordPass(line.slice(0, ci)),
      { text: line.slice(ci), cls: "text-[#5B8AA6] italic" },
    ];
  }
  if (trimmed.startsWith("/*")) {
    return [{ text: line, cls: "text-[#5B8AA6] italic" }];
  }
  return keywordPass(line);
}

export function CodeBlock({ code, caption, lang = "C" }: { code: string; caption: string; lang?: string }) {
  const lines = code.split("\n");
  return (
    <figure className="overflow-hidden rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <figcaption className="flex items-center justify-between gap-3 border-b border-[#1C3244] px-4 py-2.5">
        <span className="font-mono text-xs text-[#37DCF2]">{caption}</span>
        <span className="shrink-0 font-mono text-[10px] text-[#5B7085]">{lang}</span>
      </figcaption>
      <div className="overflow-x-auto p-4">
        <pre className="min-w-max font-mono text-[12.5px] leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="mr-4 inline-block w-6 select-none text-right text-[#3C5265]">{i + 1}</span>
              <code className="text-[#B9CBD9]">
                {tokenize(line).map((t, j) => (
                  <span key={j} className={t.cls}>{t.text}</span>
                ))}
                {line.length === 0 ? " " : null}
              </code>
            </div>
          ))}
        </pre>
      </div>
    </figure>
  );
}
