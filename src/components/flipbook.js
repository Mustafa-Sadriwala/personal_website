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

// Inline flipbook: the About polaroid flips through recent photos in
// 3D when you page with the arrows. Starts on the statue shot.
export default function Flipbook() {
  const [css] = useStyletron();
  const [index, setIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(1);

  const go = (dir) => {
    setDirection(dir);
    setIndex((i) => (i + dir + PHOTOS.length) % PHOTOS.length);
  };

  const polaroid = css({
    backgroundColor: "#FDFBF3",
    padding: "12px 12px 10px",
    borderRadius: "4px",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
    transform: "rotate(-2deg)",
    transition: "transform ease .2s",
    ":hover": {
      transform: "rotate(0deg)",
    },
  });

  const photo = css({
    width: "100%",
    aspectRatio: "1 / 1",
    objectFit: "contain",
    display: "block",
    borderRadius: "2px",
    backgroundColor: "#1B331A",
  });

  const caption = css({
    fontFamily: '"Seatren", "Baloo 2", sans-serif',
    fontWeight: 800,
    fontSize: "24px",
    lineHeight: 1.2,
    textAlign: "center",
    color: "#1B331A",
    paddingTop: "8px",
    minHeight: "2.4em",
  });

  const controls = css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "6px",
  });

  const counter = css({
    fontFamily: '"DM Sans", sans-serif',
    fontWeight: 700,
    fontSize: "14px",
    color: "#1B331A",
  });

  const next = PHOTOS[(index + 1) % PHOTOS.length];

  return (
    <div className={polaroid}>
      <div className="flipbook-stage">
        <div key={index} className={direction === 1 ? "flip-next" : "flip-prev"}>
          <img
            className={photo}
            src={PHOTOS[index].src}
            alt={PHOTOS[index].caption}
          />
          <div className={caption}>{PHOTOS[index].caption}</div>
        </div>
      </div>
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
      {/* Preload the next photo so flips never flash. */}
      <link rel="preload" as="image" href={next.src} />
    </div>
  );
}
