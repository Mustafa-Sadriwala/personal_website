import * as React from "react";
import { useStyletron } from "baseui";
import { Grid, Cell } from "baseui/layout-grid";
import { Heading, HeadingLevel } from "baseui/heading";

export default function SectionTitle(props) {
  const [css, theme] = useStyletron();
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
            stroke={theme.colors.accent400}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </Cell>
    </Grid>
  );
}
