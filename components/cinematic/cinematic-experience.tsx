import type { ReactNode } from "react";
import type { FrameSequence } from "@/components/product-hero/frame-sequence";
import { RevealText } from "@/components/motion/reveal-text";
import { insideLegend, transitChapters } from "@/lib/transit-chapters";
import { CinematicScroller } from "./cinematic-scroller";
import { InsideVisual } from "./inside-visual";
import { ProductAssembly } from "./product-assembly";

export function CinematicExperience({ insideSequence, insideAsset }: { insideSequence?: FrameSequence; insideAsset?: ReactNode }) {
  return (
    <section className="cinematic" aria-labelledby="cinematic-title">
      <h2 id="cinematic-title" className="sr-only">A experiência Transit</h2>
      <CinematicScroller insideSequence={insideSequence}>
        <div className="cinematic-mast px-gutter">
          <p className="eyebrow">Stanley <span aria-hidden="true">/</span> Transit Flip Top</p>
          <a className="eyebrow film-link" href="#ficha-tecnica" aria-label="Ir para a ficha técnica">Ficha técnica</a>
        </div>
        <div className="cinematic-art" data-micro-surface>
          <div className="cinematic-grid" aria-hidden="true" />
          <div className="cinematic-reticle" aria-hidden="true"><i /><i /></div>
          <div className="cinematic-representations">
            <ProductAssembly />
            <InsideVisual asset={insideAsset} />
            {!insideSequence && !insideAsset && <canvas className="cinematic-webgl" data-transit-studio aria-hidden="true" />}
          </div>
          <div className="cinematic-reflection" aria-hidden="true" />
        </div>
        <ol className="cinematic-copy px-gutter" aria-label="Capítulos 02 a 06">
          {transitChapters.map((chapter) => (
            <li key={chapter.id} data-film-panel={chapter.id}>
              <p className="chapter-label eyebrow" data-film-detail><span>{chapter.number}</span>{chapter.label}</p>
              <RevealText as="h3" className="chapter-title" split={chapter.split} text={chapter.title} trigger="film" />
              <RevealText className="chapter-description" split="none" effect="fade" text={chapter.body} trigger="film" />
              {chapter.id === "interior" && (
                <ul className="inside-legend" aria-label="Elementos do corte">
                  {insideLegend.map((item) => (
                    <li key={item} data-film-detail>{item}</li>
                  ))}
                </ul>
              )}
              {chapter.id === "termica" && (
                <div className="thermal-cue" aria-hidden="true" data-film-detail>
                  <span>Quente</span><i /><span>Fria</span>
                </div>
              )}
              {"note" in chapter && <p className="chapter-note" data-film-detail>{chapter.note}</p>}
              {chapter.id === "reconstrucao" && <a className="cinematic-explore-link" href="#exploracao-360">Explorar em 3D <span aria-hidden="true">↓</span></a>}
            </li>
          ))}
        </ol>
        <div className="cinematic-progress px-gutter" aria-hidden="true">
          <span className="eyebrow">Capítulo <b data-film-number>02</b> / 06</span>
          <div className="cinematic-track"><span data-film-track /></div>
          <span className="eyebrow cinematic-progress-hint">Role para explorar</span>
        </div>
      </CinematicScroller>
    </section>
  );
}
