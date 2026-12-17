import * as React from "react";
import { useStyletron } from "baseui";
import { Button, SHAPE, KIND } from "baseui/button";

import statue from "./../assets/flipbook/01-statue.jpg";
import windmills from "./../assets/flipbook/02-windmills.jpg";
import sandwich from "./../assets/flipbook/03-sandwich.jpg";
import cake from "./../assets/flipbook/04-cake.jpg";
import skyline from "./../assets/flipbook/05-skyline.jpg";

const PHOTOS = [
  { src: statue, caption: "Rome, with backup" },
  { src: windmills, caption: "windmill country" },
  { src: sandwich, caption: "fleece + sandwich szn" },
  { src: cake, caption: "cake o'clock" },
  { src: skyline, caption: "room with a view" },
];

// Easter-egg flipbook: a stack of polaroids that flips in 3D as you
// page through. Opened by clicking the About polaroid.
export default function Flipbook({ isShowing, hide, lightTheme }) {
  const [css] = useStyletron();
  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(1);

  const go = React.useCallback(
    (dir) => {
      setDirection(dir);
      setIndex((i) => (i + dir + PHOTOS.length) % PHOTOS.length);
    },
    []
  );

  React.useEffect(() => {
    if (!isShowing) return;
    const onKey = (e) => {
      if (e.key === "Escape") hide();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isShowing, hide, go]);

  // Reset to the first photo each time the book opens.
  React.useEffect(() => {
    if (isShowing) {
      setIndex(0);
      setDirection(1);
    }
  }, [isShowing]);

  if (!isShowing) return null;

  const overlay = css({
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(10, 20, 14, 0.85)",
  });

  const card = css({
    backgroundColor: "#FDFBF3",
    padding: "14px 14px 12px",
    borderRadius: "4px",
    boxShadow: "0 18px 60px rgba(0, 0, 0, 0.5)",
    width: "min(92vw, 500px)",
  });

  const behind = css({
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FDFBF3",
    borderRadius: "4px",
    transform: "rotate(4deg) scale(0.96)",
    filter: "brightness(0.75)",
    zIndex: -1,
  });

  const photo = css({
    width: "100%",
    maxHeight: "62vh",
    objectFit: "contain",
    display: "block",
    backgroundColor: "#1B331A",
    borderRadius: "2px",
  });

  const caption = css({
    fontFamily: '"Seatren", "Baloo 2", sans-serif',
    fontWeight: 800,
    fontSize: "26px",
    lineHeight: 1.2,
    textAlign: "center",
    color: "#1B331A",
    paddingTop: "10px",
  });

  const controls = css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "10px",
  });

  const counter = css({
    fontFamily: '"DM Sans", sans-serif',
    fontWeight: 700,
    color: lightTheme ? "#1B331A" : "#E3EDDA",
  });

  const close = css({
    position: "absolute",
    top: "16px",
    right: "16px",
  });

  const next = PHOTOS[(index + 1) % PHOTOS.length];

  return (
    <div className={overlay} onClick={hide}>
      <div className={close}>
        <Button kind={KIND.secondary} shape={SHAPE.round} onClick={hide}>
          {"\u2715"}
        </Button>
      </div>
      <div
        className="flipbook-stage"
        style={{ position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={behind} aria-hidden="true" />
        <div
          key={index}
          className={`${card} ${direction === 1 ? "flip-next" : "flip-prev"}`}
        >
          <img className={photo} src={PHOTOS[index].src} alt={PHOTOS[index].caption} />
          <div className={caption}>{PHOTOS[index].caption}</div>
          <div className={controls}>
            <Button
              kind={KIND.secondary}
              shape={SHAPE.round}
              onClick={() => go(-1)}
              aria-label="Previous photo"
            >
              {"\u2039"}
            </Button>
            <span className={counter}>
              {index + 1} / {PHOTOS.length}
            </span>
            <Button
              kind={KIND.secondary}
              shape={SHAPE.round}
              onClick={() => go(1)}
              aria-label="Next photo"
            >
              {"\u203A"}
            </Button>
          </div>
        </div>
        {/* Preload the next photo so flips never flash. */}
        <link rel="preload" as="image" href={next.src} />
      </div>
    </div>
  );
}
