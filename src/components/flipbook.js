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

// Inline flipbook: the About polaroid. Click it to flip through
// recent photos in 3D. Starts on the statue shot. The outgoing
// photo stays mounted while it turns away, so you watch it leave
// instead of popping out of existence.
const FLIP_MS = 450;

export default function Flipbook() {
  const [css] = useStyletron();
  const [index, setIndex] = React.useState(0);
  const [leaving, setLeaving] = React.useState(null);
  const timer = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const flip = () => {
    if (timer.current) return;
    setLeaving(index);
    setIndex((index + 1) % PHOTOS.length);
    timer.current = setTimeout(() => {
      setLeaving(null);
      timer.current = null;
    }, FLIP_MS);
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

  const photo = css({
    width: "100%",
    aspectRatio: "1 / 1",
    objectFit: "cover",
    display: "block",
    borderRadius: "2px",
    backgroundColor: "#1B331A",
  });

  const next = PHOTOS[(index + 1) % PHOTOS.length];

  const leavingPhoto = css({
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
    borderRadius: "2px",
  });

  return (
    <div className={polaroid} onClick={flip} title="click to flip">
      <div className="flipbook-stage" style={{ position: "relative" }}>
        <img
          className={photo}
          src={PHOTOS[index].src}
          alt={PHOTOS[index].alt}
          style={{ objectPosition: PHOTOS[index].pos }}
        />
        {leaving !== null && (
          <img
            key={leaving}
            className={`${leavingPhoto} flip-out`}
            src={PHOTOS[leaving].src}
            alt=""
            aria-hidden="true"
            style={{ objectPosition: PHOTOS[leaving].pos }}
          />
        )}
      </div>
      {/* Preload the next photo so flips never flash. */}
      <link rel="preload" as="image" href={next.src} />
    </div>
  );
}
