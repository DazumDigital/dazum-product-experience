"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { HeroProduct } from "@/lib/product";
import type { FrameSequence } from "./frame-sequence";
import { useHeroMotion } from "./use-hero-motion";

type ProductHeroProps = {
  product: HeroProduct;
  sequence?: FrameSequence;
};

export function ProductHero({ product, sequence }: ProductHeroProps) {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Partial<Record<HeroProduct["photos"][number]["id"], "ready" | "failed">>>({});
  const [detailRequested, setDetailRequested] = useState(false);
  const [detailStatus, setDetailStatus] = useState<"ready" | "failed">();
  const requestDetail = useCallback(() => setDetailRequested(true), []);
  const availablePhotos = product.photos.filter((photo) => status[photo.id] !== "failed");
  useHeroMotion(scene, canvas, sequence, requestDetail);

  return (
    <section id="inicio" aria-labelledby="product-title" className="hero">
      <div ref={scene} className="hero-scene" data-hero-scene>
        <header className="masthead px-gutter">
          <a className="wordmark" href="#inicio" aria-label="Dazum Digital, início">
            <span>dazum<span className="wordmark-period">.</span></span>
            <span className="wordmark-digital">digital</span>
          </a>
          <a className="spec-link eyebrow" href="#ficha-tecnica">
            <span className="spec-icon" aria-hidden="true"><i /><i /><i /></span>
            Ficha técnica
          </a>
        </header>

        <div className="hero-stage" data-stage>
          <div className="stage-grid" aria-hidden="true" />
          <div className="stage-halo" aria-hidden="true"><i /><i /></div>
          <div className="stage-shadow" aria-hidden="true" />
          <div className="stage-photos" data-stage-photos>
            {product.photos.map((photo, index) => (
              <div className="stage-frame" key={photo.id} data-frame={photo.id}>
                <div className="stage-shot" data-view={photo.id} data-status={status[photo.id]}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={1200}
                    height={1200}
                    unoptimized
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "low"}
                    onLoad={() => setStatus((previous) => ({ ...previous, [photo.id]: "ready" }))}
                    onError={() => setStatus((previous) => ({ ...previous, [photo.id]: "failed" }))}
                  />
                </div>
              </div>
            ))}
            {availablePhotos.length === 0 && (
              <p className="photo-unavailable" role="status">Fotografias indisponíveis</p>
            )}
            {detailRequested && (
              <div className="hero-material-detail" data-hero-detail data-status={detailStatus} aria-hidden="true">
                <Image src="/produto/acabamento-07a.webp" alt="" width={560} height={944}
                  unoptimized loading="eager" fetchPriority="low"
                  onLoad={() => setDetailStatus("ready")} onError={() => setDetailStatus("failed")} />
              </div>
            )}
          </div>
          <canvas ref={canvas} className="hero-sequence" aria-hidden="true" />
        </div>

        <div className="stage-outline" aria-hidden="true" data-intro>
          <div className="stage-index eyebrow"><span />{product.color}</div>
          <i /><i /><i /><i />
        </div>

        <div className="hero-copy">
          <p className="hero-brand eyebrow" data-copy-left><span />{product.brand}</p>
          <h1 id="product-title" aria-label={`${product.brand} ${product.name}`}>
            <span className="hero-title hero-title-left" data-copy-left>{product.title[0]}</span>
            <span className="hero-title hero-title-right" data-copy-right>{product.title[1]}</span>
          </h1>
          <p className="hero-capacity" data-copy-right>Mug térmica <span>·</span> {product.capacity}</p>
        </div>

        <div className="immersion-caption" data-immersion aria-hidden="true">
          <p className="eyebrow">{product.name}</p>
          {product.photos.map((photo) => {
            const fallback = photo.id === "tampa" ? availablePhotos.at(-1) : availablePhotos[0];
            const caption = status[photo.id] === "failed" ? fallback?.caption : photo.caption;
            return <span key={photo.id} data-caption={photo.id}>{caption}</span>;
          })}
          <span data-caption="acabamento">Logotipo e acabamento</span>
          <span data-caption="sequence">{product.color}</span>
        </div>

        <div className="hero-rail px-gutter" data-hero-rail>
          <div className="scroll-guide eyebrow" data-scroll-guide aria-hidden="true">
            <span className="scroll-icon"><i /></span>
            Role para explorar
          </div>
          <div className="scroll-track" aria-hidden="true"><i data-scroll-progress /></div>
          <a className="hero-model hero-section-link eyebrow" href="#experiencia-transit">
            Ver desmontagem <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
