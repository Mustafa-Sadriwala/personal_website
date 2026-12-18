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

// Inline flipbook: the About polaroid. Click to slide to the next
// photo. Two fully opaque boxes translate side by side — nothing
// ever fades, appears, or disappears. Starts on the statue shot.
const SLIDE_MS = 450;

export default function Flipbook() {
  const [css] = useStyletron();
  const [index, setIndex] = React.useState(0);
  const [sliding, setSliding] = React.useState(false);
  const timer = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const nextIndex = (index + 1) % PHOTOS.length;

  const flip = () => {
    if (sliding) return;
    setSliding(true);
    timer.current = setTimeout(() => {
      setIndex(nextIndex);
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

  const viewport = css({
    width: "100%",
    aspectRatio: "1 / 1",
    overflow: "hidden",
    borderRadius: "2px",
    backgroundColor: "#1B331A",
  });

  const track = css({
    display: "flex",
    width: "200%",
    height: "100%",
  });

  const frame = css({
    width: "50%",
    height: "100%",
    flexShrink: 0,
    objectFit: "cover",
    display: "block",
  });

  return (
    <div className={polaroid} onClick={flip} title="click for the next photo">
      <div className={viewport}>
        <div
          className={track}
          style={{
            transform: sliding ? "translateX(-50%)" : "translateX(0)",
            transition: sliding
              ? "transform 0.45s cubic-bezier(0.22, 0.61, 0.36, 1)"
              : "none",
          }}
        >
          <img
            className={frame}
            src={PHOTOS[index].src}
            alt={PHOTOS[index].alt}
            style={{ objectPosition: PHOTOS[index].pos }}
          />
          <img
            className={frame}
            src={PHOTOS[nextIndex].src}
            alt=""
            aria-hidden="true"
            style={{ objectPosition: PHOTOS[nextIndex].pos }}
          />
        </div>
      </div>
      {/* The riding-in photo is always mounted, so slides never flash. */}
      <link rel="preload" as="image" href={PHOTOS[nextIndex].src} />
    </div>
  );
}
