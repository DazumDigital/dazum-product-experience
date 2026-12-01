import type { CSSProperties } from "react";
import { CinematicExperience } from "@/components/cinematic/cinematic-experience";
import { ProductExplorer } from "@/components/cinematic/webgl/product-explorer";
import { PageMotion } from "@/components/motion/page-motion";
import { RevealText } from "@/components/motion/reveal-text";
import { ProductHero } from "@/components/product-hero/product-hero";
import { transit } from "@/lib/product";

export default async function Home() {
  const StudioPanel = process.env.NODE_ENV === "development"
    ? (await import("@/components/cinematic/webgl/studio-panel")).StudioPanel
    : undefined;
  const specifications = [
    ["Capacidade", transit.capacity],
    ["Material", transit.material],
    ["Altura × largura", transit.dimensions],
    ["Peso", transit.weight],
  ];

  return (
    <main>
      <PageMotion />
      {StudioPanel && <StudioPanel />}
      <ProductHero product={transit} />
      <CinematicExperience />
      <ProductExplorer />
      <section id="ficha-tecnica" aria-labelledby="spec-title" className="specifications px-gutter">
        <div className="specifications-inner mx-auto grid max-w-[88rem]">
          <div>
            <RevealText className="eyebrow" effect="focus" text="Ficha técnica" />
            <RevealText as="h2" id="spec-title" text={transit.name} delay={70} />
          </div>
          <div data-micro-surface>
            <div data-scroll-reveal="line">
              <dl className="spec-grid grid grid-cols-2 gap-y-7">
                {specifications.map(([label, value], index) => (
                  <div key={label} className="spec-detail" data-scroll-reveal="block" style={{ "--reveal-delay": `${index * 48}ms` } as CSSProperties}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ul className="spec-features mt-8 flex flex-wrap" aria-label="Características">
              {transit.features.map((feature, index) => (
                <li key={feature} data-scroll-reveal="scale" style={{ "--reveal-delay": `${index * 37}ms` } as CSSProperties}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>
        <footer className="spec-footer mx-auto flex max-w-[88rem] flex-wrap justify-between gap-x-8 gap-y-3" data-scroll-reveal="line">
          <span>Dazum Digital</span>
          <p>Estudo conceitual independente, sem vínculo comercial com a Stanley.</p>
          <a className="spec-return" href="#inicio">Voltar ao início</a>
        </footer>
      </section>
    </main>
  );
}
