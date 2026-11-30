"use client";

import Image from "next/image";
import { useState } from "react";
import { transit } from "@/lib/product";

const [front, profile, detail] = transit.photos;

export function ProductAssembly() {
  const [failed, setFailed] = useState(0);
  const [detailFailed, setDetailFailed] = useState(false);
  const photo = failed === 0 ? front : profile;
  const photoProps = { src: photo.src, width: 1200, height: 1200, unoptimized: true } as const;
  const onFailure = () => setFailed((current) => Math.max(current, failed + 1));

  return (
    <div className="cinematic-assembly" data-film-assembly aria-hidden="true">
      <div className="cinematic-product-motion">
        {failed === 0 && (
          <div className="cinematic-photo cinematic-cap">
            <Image {...photoProps} alt="" onError={onFailure} />
          </div>
        )}
        {failed < 2 ? (
          <div
            className={failed ? "cinematic-photo cinematic-alternate" : "cinematic-photo cinematic-body"}
            data-view={failed ? "perfil" : undefined}
          >
            <Image key={photo.src} {...photoProps} alt="" onError={onFailure} />
          </div>
        ) : <p className="cinematic-image-missing">Fotografia indisponível</p>}
      </div>
      {!detailFailed && (
        <div className="cinematic-detail" data-view="tampa">
          <Image
            src={detail.src}
            alt=""
            width={1200}
            height={1200}
            unoptimized
            onLoad={(event) => {
              const image = event.currentTarget;
              void image.decode().then(() => {
                if (image.parentElement) image.parentElement.dataset.detailReady = "";
              }).catch(() => setDetailFailed(true));
            }}
            onError={() => setDetailFailed(true)}
          />
        </div>
      )}
      {failed === 0 && <div className="cinematic-seam" aria-hidden="true"><i /><i /></div>}
    </div>
  );
}
