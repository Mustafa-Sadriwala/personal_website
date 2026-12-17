import * as React from "react";
import { useStyletron } from "baseui";

// "Field note" paper card: each section floats on an opaque, slightly
// rotated paper panel taped at the top corners, so text contrast is
// guaranteed no matter what the animated pond is doing behind it.
// The pond stays visible in the margins around the paper.
export default function PaperCard({ lightTheme, tilt, children }) {
  const [css] = useStyletron();
  const paper = css({
    position: "relative",
    width: "min(94vw, 1150px)",
    marginLeft: "auto",
    marginRight: "auto",
    padding: "52px min(5vw, 56px) 48px",
    backgroundColor: lightTheme ? "#FDFBF3" : "#17291E",
    borderRadius: "6px 22px 8px 24px",
    transform: `rotate(${tilt || "0deg"})`,
    boxShadow: lightTheme
      ? "0 10px 30px rgba(27, 51, 26, 0.25)"
      : "0 10px 30px rgba(0, 0, 0, 0.55)",
    "::before": {
      content: '""',
      position: "absolute",
      top: "-14px",
      left: "8%",
      width: "110px",
      height: "32px",
      backgroundColor: "rgba(217, 194, 156, 0.8)",
      transform: "rotate(-6deg)",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.15)",
    },
    "::after": {
      content: '""',
      position: "absolute",
      top: "-12px",
      right: "10%",
      width: "90px",
      height: "28px",
      backgroundColor: "rgba(199, 168, 120, 0.75)",
      transform: "rotate(5deg)",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.15)",
    },
  });
  return <div className={paper}>{children}</div>;
}
