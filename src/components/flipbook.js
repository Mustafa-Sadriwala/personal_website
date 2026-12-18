import * as React from "react";
import { useStyletron } from "baseui";

import statue from "./../assets/flipbook/01-statue.jpg";
import windmills from "./../assets/flipbook/02-windmills.jpg";
import sandwich from "./../assets/flipbook/03-sandwich.jpg";
import cake from "./../assets/flipbook/04-cake.jpg";
import skyline from "./../assets/flipbook/05-skyline.jpg";

const PHOTOS = [
  { src: statue, alt: "Mustafa in front of a fountain statue in Rome", pos: "50% 50%" },
  { src: windmills, alt: "Mustafa in front of windmills", pos: "50% 100%" },
  { src: sandwich, alt: "Mustafa holding a sandwich outdoors", pos: "50% 45%" },
  { src: cake, alt: "Mustafa with a slice of cake", pos: "50% 25%" },
  { src: skyline, alt: "New York skyline from a window", pos: "50% 50%" },
];

// Inline flipbook: a stack of polaroids. Click to slide the top
// photo off — it cycles to the bottom and the next one is revealed.
// Starts on the statue shot.
const SLIDE_MS = 420;

export default function Flipbook() {
  const [css] = useStyletron();
  const [order, setOrder] = React.useState(PHOTOS.map((_, i) => i));
  const [sliding, setSliding] = React.useState(false);
  const timer = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const flip = () => {
    if (sliding) return;
    setSliding(true);
    timer.current = setTimeout(() => {
      setOrder(([first, ...rest]) => [...rest, first]);
      setSliding(false);
      timer.current = null;
    }, SLIDE_MS);
  };

  const polaroid = css({
    backgroundColor: "#FDFBF3",
    padding: "12px 12px 14px",
    borderRadius: "4px",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
    transform: "rotate(-2deg)",
    transition: "transform ease .2s",
    cursor: "pointer",
    ":hover": {
      transform: "rotate(0deg)",
    },
  });

  const stack = css({
    position: "relative",
    width: "100%",
    aspectRatio: "1 / 1",
  });

  const card = css({
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
    borderRadius: "2px",
    backgroundColor: "#1B331A",
  });

  const next = PHOTOS[order[1]];

  return (
    <div className={polaroid} onClick={flip} title="click for the next photo">
      <div className={stack}>
        {order.map((photoIdx, depth) => {
          const isTop = depth === 0;
          return (
            <img
              key={photoIdx}
              className={`${card}${isTop && sliding ? " slide-out" : ""}`}
              src={PHOTOS[photoIdx].src}
              alt={isTop ? PHOTOS[photoIdx].alt : ""}
              aria-hidden={!isTop}
              style={{
                objectPosition: PHOTOS[photoIdx].pos,
                zIndex: PHOTOS.length - depth,
                transform: `translate(${depth * 7}px, ${depth * -5}px) rotate(${
                  depth * 1.8
                }deg)`,
                filter: `brightness(${1 - depth * 0.07})`,
              }}
            />
          );
        })}
      </div>
      {/* Preload the next photo so slides never flash. */}
      <link rel="preload" as="image" href={next.src} />
    </div>
  );
}
