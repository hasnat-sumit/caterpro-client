"use client";

import { useState } from "react";

export function PackageGallery({
  images,
  name,
  categoryName,
}: {
  images: string[];
  name: string;
  categoryName?: string | null;
}) {
  const validImages = images.filter((image) => image.trim().length > 0);
  const [selected, setSelected] = useState(0);
  const activeImage = validImages[Math.min(selected, validImages.length - 1)];

  return (
    <div>
      <div className="relative aspect-[1.2] overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_70%_25%,rgba(241,199,112,0.4),transparent_32%),linear-gradient(145deg,#dce5d4,#f1e8d6_55%,#e0c9a7)]">
        {activeImage ? (
          // Package images are supplied by the catalog API and may come from manager-hosted sources.
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`${name} — photo ${selected + 1}`} className="size-full object-cover" src={activeImage} />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
            <div className="grid size-[min(60%,22rem)] place-items-center rounded-full border border-white/70 bg-[#f6eddd]/85 shadow-[0_18px_45px_rgba(77,66,43,0.15)]">
              <div className="grid size-[78%] place-items-center rounded-full border border-[#718c70]/35 bg-[#e8d4ae]">
                <div className="size-[58%] rounded-full border border-white/60 bg-[#f6eddd] shadow-inner" />
              </div>
            </div>
          </div>
        )}
        {categoryName && (
          <span className="absolute left-5 top-5 rounded-full bg-background/90 px-4 py-2 text-sm font-semibold text-primary shadow-sm backdrop-blur">
            {categoryName}
          </span>
        )}
        {validImages.length > 1 && (
          <span className="absolute bottom-5 right-5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            {Math.min(selected, validImages.length - 1) + 1} / {validImages.length}
          </span>
        )}
      </div>

      {validImages.length > 1 && (
        <div aria-label={`${name} photo gallery`} className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5" role="group">
          {validImages.map((image, index) => (
            <button
              aria-label={`Show photo ${index + 1} of ${validImages.length}`}
              aria-pressed={selected === index}
              className={`overflow-hidden rounded-xl border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                selected === index ? "border-primary" : "border-transparent opacity-75 hover:opacity-100"
              }`}
              key={`${image}-${index}`}
              onClick={() => setSelected(index)}
              type="button"
            >
              {/* Thumbnails use the same manager-hosted catalog images. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="aspect-square w-full object-cover" src={image} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
