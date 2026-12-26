import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { renderCardImage } from "@/lib/renderCardImage";
import { useLang } from "@/i18n";
import { cn } from "@/lib/utils";

const FlexCarousel = lazy(() => import("@/components/ui/FlexCarousel"));

/**
 * Branded React Bits <FlexCarousel /> wrapper that:
 * 1. Renders Valence Chem card configs into crisp 2x-DPR PNG data URLs after Inter loads
 * 2. Code-splits ogl/WebGL2 cleanly via React.lazy
 * 3. Uses touch-friendly pan-y scrolling (captureWheel={false}) so page scrolling is never trapped
 * 4. Navigates smoothly on centered-card tap when items have `to` (or expands via focusOnClick for info cards)
 */
export function FlexCardDeck({
  cards,
  preset = "liquid",
  intro = "rise",
  height = 360,
  cardHeight = 0.64,
  gap = 12,
  radius = 20,
  squeeze = 0.2,
  autoplay = true,
  interval = 3.8,
  focusOnClick = false,
  captions = true,
  ariaLabel,
  fallback = null,
  className,
}) {
  const navigate = useNavigate();
  const lang = useLang();
  const [fontsReady, setFontsReady] = useState(
    () => typeof document === "undefined" || !document.fonts?.ready,
  );

  useEffect(() => {
    if (fontsReady) return undefined;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, [fontsReady]);

  const cardSignature = useMemo(
    () =>
      cards
        .map(
          (c) =>
            `${c.key ?? c.title}|${c.title ?? ""}|${c.meta ?? ""}|${c.body ?? ""}|${c.badge ?? ""}|${(c.chips ?? []).join(",")}`,
        )
        .join("||"),
    [cards],
  );

  const items = useMemo(() => {
    if (!fontsReady || !cards.length) return [];
    return cards.map((card, idx) => ({
      src: renderCardImage({
        ...card,
        indexLabel: card.indexLabel ?? String(idx + 1).padStart(2, "0"),
      }),
      alt: card.alt ?? card.title,
      title: card.captionTitle ?? card.title,
      subtitle: card.captionSubtitle ?? card.meta ?? card.badge ?? undefined,
      to: card.to,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontsReady, cardSignature]);

  if (!fontsReady || !items.length) {
    return (
      <div
        style={{ height }}
        className={cn("flex items-center justify-center", className)}
      >
        {fallback}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <div style={{ width: "100%", height, position: "relative" }}>
        <Suspense
          fallback={
            <div style={{ height }} className="flex items-center justify-center">
              {fallback}
            </div>
          }
        >
          <FlexCarousel
            items={items}
            preset={preset}
            intro={intro}
            cardHeight={cardHeight}
            gap={gap}
            radius={radius}
            squeeze={squeeze}
            dispersion={0.42}
            focusOnClick={focusOnClick}
            autoplay={autoplay}
            interval={interval}
            captions={captions}
            captureWheel={false}
            ariaLabel={ariaLabel}
            fallback={fallback}
            onSelect={(_index, item) => {
              if (!focusOnClick && item?.to) {
                navigate(item.to);
              }
            }}
          />
        </Suspense>
      </div>
      <p className="mt-1 text-center text-[0.6875rem] font-medium text-brand-muted/85">
        {focusOnClick
          ? lang === "pl"
            ? "Przesuń lub dotknij, aby powiększyć"
            : "Swipe to browse · tap to expand"
          : lang === "pl"
            ? "Przesuń lub dotknij karty na środku, aby otworzyć"
            : "Swipe to browse · tap centered card to open"}
      </p>
    </div>
  );
}
