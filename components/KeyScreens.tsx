"use client";

import { useRef, useState } from "react";
import { Placeholder } from "./ui";

type Screen = { label: string; name: string; className: string };

// Key screens grid + lightbox. Native modal <dialog>: the page behind is inert (focus stays
// inside), Esc closes, and focus returns to the screen that opened it.
export function KeyScreens({ screens }: { screens: Screen[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Screen | null>(null);
  const show = (s: Screen) => {
    setOpen(s);
    dialog.current?.showModal();
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-3">
        {screens.map((s, i) => (
          <figure key={i} data-card className={`flex flex-col gap-3 ${i === 0 ? "lg:col-span-2" : ""}`}>
            <button
              type="button"
              onClick={() => show(s)}
              aria-label={`View ${s.name} larger`}
              data-tilt
              className="press block w-full cursor-zoom-in hover:-translate-y-1 focus-visible:-translate-y-1 motion-reduce:!translate-none"
            >
              <Placeholder label={s.label} className={s.className} />
            </button>
            <figcaption className="t-meta">{s.name}</figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={open?.name}
        className="m-auto w-[min(1200px,92vw)] max-w-none bg-paper p-0 text-ink backdrop:bg-ink/80"
      >
        {open && (
          <div className="flex flex-col">
            <Placeholder label={open.label} className="aspect-[4/3] max-h-[75vh] w-full" />
            <div className="flex items-center justify-between gap-4 p-4">
              <p className="t-meta">{open.name}</p>
              <form method="dialog">
                <button autoFocus className="press t-label rounded-[2px] border border-ink px-4 py-2 hover:bg-beige">Close</button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
