"use client";

import { Eye, X, ChevronLeft, ChevronRight } from "lucide-react";
import { PROJECTS } from "@/app/constants/gallery";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function Gallery() {
  const [activeProjectIndex, setActiveProjectIndex] = useState<number | null>(
    null,
  );

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const activeProject =
    activeProjectIndex === null ? null : PROJECTS[activeProjectIndex];

  const openLightbox = (projectId: string | number) => {
    const index = PROJECTS.findIndex((project) => project.id === projectId);

    if (index === -1) return;

    setActiveProjectIndex(index);
    setActivePhotoIndex(0);
  };

  const closeLightbox = useCallback(() => {
    setActiveProjectIndex(null);
    setActivePhotoIndex(0);
  }, []);

  const navigateLightbox = useCallback(
    (direction: "prev" | "next") => {
      if (!activeProject || activeProject.images.length < 2) return;

      setActivePhotoIndex((currentIndex) =>
        direction === "prev"
          ? (currentIndex - 1 + activeProject.images.length) %
            activeProject.images.length
          : (currentIndex + 1) % activeProject.images.length,
      );
    },
    [activeProject],
  );

  useEffect(() => {
    if (!activeProject) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      }

      if (event.key === "ArrowLeft") {
        navigateLightbox("prev");
      }

      if (event.key === "ArrowRight") {
        navigateLightbox("next");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeProject, closeLightbox, navigateLightbox]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
    };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;

    if (!start || !activeProject || activeProject.images.length < 2) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    navigateLightbox(deltaX > 0 ? "prev" : "next");
  };

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-dark-900 py-12 sm:py-16">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-gold-600/10 blur-[120px]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4 animate-fade-in-up">
          <p className="text-gold-500 font-bold uppercase tracking-widest text-xs">
            Our Masterpieces
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-black text-white">
            Finished Work Showcase
          </h2>

          <div className="mx-auto h-1 w-16 bg-linear-to-r from-transparent via-gold-500 to-transparent" />

          <p className="text-sm leading-6 text-gray-400 sm:text-base">
            Explore our automotive body repairs, professional paintwork, and
            restoration projects completed at E.H. Auto Repair.
          </p>
        </div>

        {/* Projects grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => openLightbox(project.id)}
              aria-label={`View ${project.id} ${project.images.length} photos`}
              className="group overflow-hidden rounded-xl border border-white/10 bg-dark-950 text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:shadow-xl hover:shadow-black/20">
              {/* Cover image */}
              <div className="relative aspect-4/3 overflow-hidden bg-dark-800">
                <Image
                  src={project.images[0]}
                  alt={`${project.id} — automotive repair project`}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Image gradient */}
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/10 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Photo count */}
                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-md">
                  <Eye className="h-3.5 w-3.5 text-gold-400" />
                  <span>
                    {project.images.length}{" "}
                    {project.images.length === 1 ? "photo" : "photos"}
                  </span>
                </div>

                {/* Center view icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-gold-500 text-black opacity-0 shadow-lg transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                    <Eye className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Project information */}
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                    View project gallery
                  </p>
                </div>

                <ChevronRight className="h-5 w-5 shrink-0 text-gold-500 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.id}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 backdrop-blur-md sm:p-6">
          {/* Close button */}
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close gallery"
            className="absolute right-3 top-3 z-30 rounded-full bg-transparent p-2.5 text-gray-300 transition-colors hover:bg-white/10 hover:text-white sm:right-6 sm:top-5">
            <X className="h-6 w-6" />
          </button>

          {activeProject.images.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigateLightbox("prev");
              }}
              aria-label="Previous image"
              className="absolute left-1 top-[38%] z-30 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white transition-colors hover:bg-gold-500 hover:text-black sm:left-4 sm:p-2">
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )}
          {/* Gallery content */}
          <div
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="flex max-h-[92dvh] w-full max-w-6xl flex-col gap-3 sm:gap-4">
            {/* Counter and title */}
            <div className="flex items-center justify-between gap-4 pr-12">
              <div className="min-w-0">
                <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                  Photo {activePhotoIndex + 1} of {activeProject.images.length}
                </p>
              </div>
            </div>

            {/* Main image: contain prevents cropping */}
            <div className="relative h-[48dvh] min-h-0 w-full overflow-hidden rounded-lg bg-dark-950 sm:h-[62dvh] lg:h-[65dvh]">
              <Image
                key={activeProject.images[activePhotoIndex]}
                src={activeProject.images[activePhotoIndex]}
                alt={`${activeProject.id}, photo ${activePhotoIndex + 1}`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 1200px"
                className="object-contain"
              />
            </div>

            {/* Clickable thumbnail strip */}
            {activeProject.images.length > 1 && (
              <div
                className="flex gap-2 overflow-x-auto px-0.5 min-h-max"
                aria-label="Choose a photo">
                {activeProject.images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-pressed={activePhotoIndex === index}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-all sm:h-16 sm:w-24 ${
                      activePhotoIndex === index
                        ? "border-gold-500 opacity-100"
                        : "border-white/10 opacity-50 hover:border-white/40 hover:opacity-100"
                    }`}>
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {activeProject.images.length > 1 && (
              <p className="text-center text-[10px] text-gray-500 sm:text-xs">
                Use the arrows or keyboard ← → to browse · Swipe on mobile
              </p>
            )}
          </div>
          {activeProject.images.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigateLightbox("next");
              }}
              aria-label="Next image"
              className="absolute right-1 top-[38%] z-30 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white transition-colors hover:bg-gold-500 hover:text-black sm:right-4 sm:p-2">
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
