import * as React from "react";
import { useStyletron } from "baseui";

// Lily pad: each section floats on a round, opaque pad with a darker
// rim, a soft highlight, and a small flower, so text contrast holds
// over every frame of the animated pond. Pads tilt slightly, like the
// real thing, and the pond stays visible in the water around them.
export default function LilyPad({ lightTheme, tilt, children }) {
  const [css] = useStyletron();
  const pad = css({
    position: "relative",
    width: "min(94vw, 1150px)",
    marginLeft: "auto",
    marginRight: "auto",
    padding: "60px min(6vw, 64px) 56px",
    backgroundColor: lightTheme ? "#B3D2A1" : "#1B331A",
    borderRadius: "130px 210px 140px 200px / 200px 140px 210px 130px",
    transform: `rotate(${tilt || "0deg"})`,
    boxShadow: lightTheme
      ? "inset 0 0 0 6px #4A7F3E, 0 14px 34px rgba(27, 51, 26, 0.35)"
      : "inset 0 0 0 6px rgba(0, 0, 0, 0.45), 0 14px 34px rgba(0, 0, 0, 0.6)",
    "::before": {
      content: '""',
      position: "absolute",
      top: "34px",
      left: "10%",
      width: "32%",
      height: "80px",
      borderRadius: "50%",
      background: lightTheme
        ? "radial-gradient(ellipse at center, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 70%)"
        : "radial-gradient(ellipse at center, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)",
      pointerEvents: "none",
    },
  });
  const flower = css({
    position: "absolute",
    top: "-36px",
    right: "9%",
    width: "72px",
    height: "72px",
    pointerEvents: "none",
    filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3))",
  });
  const petal = css({
    position: "absolute",
    left: "50%",
    top: "50%",
    width: "18px",
    height: "38px",
    marginLeft: "-9px",
    marginTop: "-38px",
    transformOrigin: "50% 100%",
    borderRadius: "50%",
    backgroundColor: "#FAF6EE",
  });
  const heart = css({
    position: "absolute",
    left: "50%",
    top: "50%",
    width: "20px",
    height: "20px",
    marginLeft: "-10px",
    marginTop: "-10px",
    borderRadius: "50%",
    backgroundColor: "#F5D66B",
    boxShadow: "inset 0 0 0 3px #E0A93E",
  });
  return (
    <div className={pad}>
      <div className={flower} aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <div key={a} className={petal} style={{ transform: `rotate(${a}deg)` }} />
        ))}
        <div className={heart} />
      </div>
      {children}
    </div>
  );
}
