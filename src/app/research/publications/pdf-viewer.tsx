"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowSquareOut,
  DownloadSimple,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import type { PDFDocumentProxy } from "pdfjs-dist";

const ZOOMS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];

/**
 * Kendi PDF okuyucumuz (pdf.js): tarayıcıya bağlı kalmadan Safari dahil her yerde aynı görünür.
 * Üstte ince araç çubuğu — dosya adı, sayfa n / N, yakınlaştırma, indir, yeni sekmede aç. Sayfalar
 * görünüme yaklaştıkça çizilir (uzun kitaplarda da akıcı).
 */
export default function PdfViewer({
  src,
  title,
  fileName,
}: {
  src: string;
  title: string;
  fileName: string;
}) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState(false);
  const [zoomIdx, setZoomIdx] = useState(3); // 100%
  const [fit, setFit] = useState(1); // sayfa genişliğini alana sığdıran temel ölçek
  const [page, setPage] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Belgeyi yükle (bileşen dosya başına yeniden kuruluyor; ilk durum zaten boş)
  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const t = pdfjs.getDocument({ url: src });
        task = t;
        const d = await t.promise;
        if (cancelled) return;
        // Sığdırma ölçeği: ilk sayfanın genişliği alana (kenarlarda 48px pay) sığsın
        const first = await d.getPage(1);
        const w = first.getViewport({ scale: 1 }).width;
        const avail = (scrollRef.current?.clientWidth ?? 800) - 96;
        if (cancelled) return;
        setFit(Math.min(avail / w, 1.6));
        setDoc(d);
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
      task?.destroy();
    };
  }, [src]);

  // Kaydırırken geçerli sayfa: alanın üst üçte birini geçen son sayfa
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const line = el.getBoundingClientRect().top + el.clientHeight / 3;
    const pages = el.querySelectorAll<HTMLElement>("[data-page]");
    let current = 1;
    pages.forEach((p) => {
      if (p.getBoundingClientRect().top <= line)
        current = Number(p.dataset.page);
    });
    setPage(current);
  }, []);

  const scale = fit * ZOOMS[zoomIdx];

  return (
    <div className="flex h-full flex-col">
      {/* Araç çubuğu */}
      <div className="flex h-[44px] shrink-0 items-center gap-4 border-b border-border-subtle px-4 text-[13px] text-text-secondary">
        <span
          className="min-w-0 flex-1 truncate font-medium text-text-strong"
          title={title}
        >
          {title}
        </span>
        {doc && (
          <span className="tabular-nums">
            {page} / {doc.numPages}
          </span>
        )}
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            disabled={zoomIdx === 0}
            aria-label="Zoom out"
            className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] hover:bg-[#f2f2f4] disabled:opacity-30 [[data-theme=dark]_&]:hover:bg-[#1d1d1f]"
          >
            <Minus size={13} weight="bold" />
          </button>
          <span className="w-[42px] text-center tabular-nums">
            {Math.round(ZOOMS[zoomIdx] * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.min(ZOOMS.length - 1, i + 1))}
            disabled={zoomIdx === ZOOMS.length - 1}
            aria-label="Zoom in"
            className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] hover:bg-[#f2f2f4] disabled:opacity-30 [[data-theme=dark]_&]:hover:bg-[#1d1d1f]"
          >
            <Plus size={13} weight="bold" />
          </button>
        </span>
        <span className="flex items-center gap-1">
          <a
            href={src}
            download={fileName}
            aria-label="Download"
            className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] text-text-strong hover:bg-[#f2f2f4] [[data-theme=dark]_&]:hover:bg-[#1d1d1f]"
          >
            <DownloadSimple size={16} weight="regular" />
          </a>
          <a
            href={src}
            target="_blank"
            rel="noopener"
            aria-label="Open in new tab"
            className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] text-text-strong hover:bg-[#f2f2f4] [[data-theme=dark]_&]:hover:bg-[#1d1d1f]"
          >
            <ArrowSquareOut size={16} weight="regular" />
          </a>
        </span>
      </div>

      {/* Sayfalar */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-1 overflow-auto bg-[#f5f5f7] [[data-theme=dark]_&]:bg-[#111113]"
      >
        {error && (
          <p className="p-10 text-center text-[14px] text-text-tertiary">
            This document couldn’t be opened.
          </p>
        )}
        {doc && (
          <div className="flex flex-col items-center gap-4 px-12 py-8">
            {Array.from({ length: doc.numPages }, (_, i) => (
              <Page
                key={i + 1}
                doc={doc}
                number={i + 1}
                scale={scale}
                root={scrollRef}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Tek sayfa: görünüme 1000px yaklaşınca çizilir; ölçek değişince yeniden çizilir
function Page({
  doc,
  number,
  scale,
  root,
}: {
  doc: PDFDocumentProxy;
  number: number;
  scale: number;
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(number <= 2);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  // Yer tutucu boyutu (çizilmeden önce de kaydırma çubuğu doğru olsun)
  useEffect(() => {
    let alive = true;
    doc.getPage(number).then((p) => {
      if (!alive) return;
      const v = p.getViewport({ scale });
      setSize({ w: v.width, h: v.height });
    });
    return () => {
      alive = false;
    };
  }, [doc, number, scale]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { root: root.current, rootMargin: "1000px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, root]);

  useEffect(() => {
    if (!near || !canvas.current) return;
    let task: { cancel: () => void } | null = null;
    let alive = true;
    doc.getPage(number).then((p) => {
      if (!alive || !canvas.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const v = p.getViewport({ scale: scale * dpr });
      const c = canvas.current;
      c.width = v.width;
      c.height = v.height;
      const t = p.render({ canvas: c, viewport: v });
      task = t;
      t.promise.catch(() => {});
    });
    return () => {
      alive = false;
      task?.cancel();
    };
  }, [doc, number, scale, near]);

  return (
    <div
      ref={wrap}
      data-page={number}
      className="bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08),0_8px_24px_rgba(0,0,0,0.06)]"
      style={
        size
          ? { width: size.w, height: size.h }
          : { width: 600 * scale, height: 780 * scale }
      }
    >
      {near && <canvas ref={canvas} className="block h-full w-full" />}
    </div>
  );
}
