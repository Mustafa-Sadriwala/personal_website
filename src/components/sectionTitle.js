import * as React from "react";
import { useStyletron } from "baseui";
import { Grid, Cell } from "baseui/layout-grid";
import { Heading, HeadingLevel } from "baseui/heading";

// Section titles echo the hero name's bold outlined nature at section
// scale: display face, solid ink, thin contrasting halo, hard offset
// shadow, and a ripple underline.
export default function SectionTitle(props) {
  const [css, theme] = useStyletron();
  const light = props.lightTheme !== false;
  const ink = light ? "#1B331A" : "#E3EDDA";
  const halo = light ? "#FDFBF3" : "#0A1A12";
  const offset = light ? "rgba(27, 51, 26, 0.35)" : "rgba(0, 0, 0, 0.7)";
  return (
    <Grid gridGaps={props.gridGaps}>
      <Cell span={[4, 6, 12]}>
        <HeadingLevel>
          <Heading
            style={{
              display: "inline-block",
              marginTop: 0,
              marginBottom: 0,
              paddingTop: 0,
              paddingBottom: 0,
              color: ink,
              textShadow:
                `0.04em 0.04em 0 ${offset}, ` +
                `-1px 0 0 ${halo}, 1px 0 0 ${halo}, 0 -1px 0 ${halo}, 0 1px 0 ${halo}`,
            }}
          >
            {props.children}
          </Heading>
        </HeadingLevel>
        <svg
          className={css({ display: "block", width: "170px", height: "14px" })}
          viewBox="0 0 170 14"
          aria-hidden="true"
        >
          <path
            d="M3 9 Q 25 3, 50 8 T 100 8 T 150 7 T 167 8"
            fill="none"
            stroke={light ? theme.colors.accent600 : theme.colors.accent100}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </Cell>
    </Grid>
  );
}
