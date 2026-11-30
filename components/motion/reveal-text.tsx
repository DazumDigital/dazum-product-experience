import type { CSSProperties } from "react";

export type TextSplit = "words" | "characters" | "lines" | "none";

type RevealTextProps = {
  as?: "h2" | "h3" | "p";
  text: string | readonly string[];
  split?: TextSplit;
  effect?: "mask" | "fade" | "focus";
  trigger?: "scroll" | "film";
  delay?: number;
  className?: string;
  id?: string;
};

const graphemes = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });

export function RevealText({
  as: Tag = "p", text, split = "words", effect = "mask", trigger = "scroll", delay = 0, className, id,
}: RevealTextProps) {
  const lines = typeof text === "string" ? [text] : text;
  const readingText = lines.join(" ");
  const words = Array.from(readingText.matchAll(/\s+|\S+/gu));
  let wordIndex = 0;
  const unit = (part: string, index: number) => (
    <span className="reveal-mask" key={index}>
      <span data-text-unit style={{ "--text-index": index } as CSSProperties}>{part}</span>
    </span>
  );

  return (
    <Tag
      className={className}
      id={id}
      data-text-effect={effect}
      data-text-split={split}
      data-scroll-reveal={trigger === "scroll" ? "text" : undefined}
      data-film-text={trigger === "film" ? "" : undefined}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      <span className="sr-only">{readingText}</span>
      <span aria-hidden="true" className="reveal-visual">
        {split === "lines" ? lines.map(unit) : split === "none" ? unit(readingText, 0) :
          words.map(({ 0: word, index }) => {
            if (!word.trim()) return word;
            if (split === "words") return unit(word, wordIndex++);
            return (
              <span className="reveal-word" key={index}>
                {Array.from(graphemes.segment(word), ({ segment, index: characterIndex }) => (
                  unit(segment, characterIndex + index)
                ))}
              </span>
            );
          })}
      </span>
    </Tag>
  );
}
