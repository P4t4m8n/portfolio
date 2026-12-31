"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Shot = { src: string; label: string };

/**
 * Screenshot carousel for an app card: a main preview with previous / next
 * arrows, a clickable thumbnail strip, and a full-screen modal.
 */
export function AppGallery({ name, shots }: { name: string; shots: Shot[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const many = shots.length > 1;
  const shot = shots[index];
  const step = (by: number) => setIndex((i) => (i + by + shots.length) % shots.length);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!many) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  const arrows = many && (
    <>
      <button type="button" className="gallery-arrow is-prev" aria-label="Previous screenshot" onClick={() => step(-1)}>
        ‹
      </button>
      <button type="button" className="gallery-arrow is-next" aria-label="Next screenshot" onClick={() => step(1)}>
        ›
      </button>
    </>
  );

  return (
    <div className="gallery" onKeyDown={onKeyDown}>
      <div className="gallery-stage">
        <button
          type="button"
          className="gallery-main"
          aria-label={`Open ${shot.label} full screen`}
          onClick={() => setOpen(true)}
        >
          <Image
            key={shot.src}
            src={shot.src}
            alt={`${name}: ${shot.label}`}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain"
          />
        </button>
        {arrows}
        <button type="button" className="gallery-expand" onClick={() => setOpen(true)}>
          ⤢ Full screen
        </button>
        <p className="gallery-caption" aria-live="polite">
          {shot.label}
          {many && ` · ${index + 1}/${shots.length}`}
        </p>
      </div>

      {many && (
        <ul className="gallery-thumbs">
          {shots.map((item, i) => (
            <li key={item.src}>
              <button
                type="button"
                className={i === index ? "is-current" : undefined}
                aria-label={`Show ${item.label}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              >
                <Image src={item.src} alt="" fill sizes="120px" className="object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className="gallery-modal"
        aria-label={`${name} screenshots`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog element itself.
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        {open && (
          <div className="gallery-modal-body">
            {/* The optimizer caps width, so the modal shows the original file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot.src} alt={`${name}: ${shot.label}`} />
            {arrows}
            <button type="button" className="gallery-close" aria-label="Close" onClick={() => setOpen(false)}>
              ✕
            </button>
            <p className="gallery-caption">
              {shot.label}
              {many && ` · ${index + 1}/${shots.length}`}
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
}
