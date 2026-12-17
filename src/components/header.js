import * as React from "react";
import { useStyletron } from "baseui";
import { Grid, Cell } from "baseui/layout-grid";
import { Heading, HeadingLevel } from "baseui/heading";
import Typist from "react-typist";

import SocialButtons from "./socialButtons";

import "react-typist/dist/Typist.css";

import { Paragraph1 } from "baseui/typography";

function Header(props) {
  const [css] = useStyletron();
  const headerStyles = css({
    display: "inline-block",
    marginTop: 0,
    marginBottom: 0,
    paddingTop: 0,
    paddingBottom: 0,
  });
  // Sticker treatment: a light halo plus a hard offset shadow keeps the
  // display name legible over any frame of the animated pond.
  const halo = props.lightTheme ? "#FDFBF3" : "#0A1A12";
  const stickerShadow = props.lightTheme
    ? `0.05em 0.05em 0 #4A7F3E, ` +
      `-0.018em 0 0 ${halo}, 0.018em 0 0 ${halo}, 0 -0.018em 0 ${halo}, 0 0.018em 0 ${halo}, ` +
      `-0.013em -0.013em 0 ${halo}, 0.013em -0.013em 0 ${halo}, -0.013em 0.013em 0 ${halo}, 0.013em 0.013em 0 ${halo}`
    : `0.05em 0.05em 0 #000, ` +
      `-0.018em 0 0 ${halo}, 0.018em 0 0 ${halo}, 0 -0.018em 0 ${halo}, 0 0.018em 0 ${halo}, ` +
      `-0.013em -0.013em 0 ${halo}, 0.013em -0.013em 0 ${halo}, -0.013em 0.013em 0 ${halo}, 0.013em 0.013em 0 ${halo}`;
  const stickerColor = props.lightTheme ? "#1B331A" : "#FDFBF3";
  const glowShadow = props.lightTheme
    ? `0 0 14px ${halo}, 0 0 4px ${halo}`
    : `0 0 14px rgba(0, 0, 0, 0.9)`;
  return (
    <React.Fragment>
      <div
        className={css({
          minHeight: "100vh",
          width: "100%",
          zIndex: 5,
          position: "relative",
          paddingBottom: "140px",
          boxSizing: "border-box",
        })}
      >
        <div className={css({ paddingTop: "110px" })}>
          <Grid gridGaps={[0, 0, 0]} gridGutters={[8, 16, 32]}>
            <Cell span={[3, 6, 8]}>
              <Cell span={[3, 6, 8]}>
                <Paragraph1
                  className={headerStyles}
                  style={{
                    paddingBottom: "3vw",
                    paddingLeft: "1vw",
                    fontSize: "min(4.5vw, 38px)",
                    fontWeight: 700,
                    color: stickerColor,
                    textShadow: props.lightTheme
                      ? `-1px 0 0 ${halo}, 1px 0 0 ${halo}, 0 -1px 0 ${halo}, 0 1px 0 ${halo}, 0 0 18px ${halo}`
                      : `-1px 0 0 ${halo}, 1px 0 0 ${halo}, 0 -1px 0 ${halo}, 0 1px 0 ${halo}, 0 0 18px rgba(0, 0, 0, 0.9)`,
                  }}
                >
                  Hi, my name is..
                </Paragraph1>
              </Cell>
              <Typist cursor={{ show: false }}>
                <HeadingLevel>
                  <Cell span={[3, 6, 8]}>
                    <Heading
                      className={headerStyles}
                      style={{
                        fontSize: "15vw",
                        minHeight: "1.1em",
                        paddingBotom: "5vw",
                        color: stickerColor,
                        textShadow: stickerShadow,
                      }}
                    >
                      Mustafa
                    </Heading>
                  </Cell>
                  <Typist.Delay ms={200} />
                  <Cell span={[3, 6, 8]}>
                    <Heading
                      style={{
                        fontSize: "15vw",
                        minHeight: "1.1em",
                        paddingTop: "3vw",
                        color: stickerColor,
                        textShadow: stickerShadow,
                      }}
                      className={headerStyles}
                    >
                      Sadriwala
                    </Heading>
                  </Cell>
                  <Typist.Delay ms={100} />
                  <Cell span={[3, 6, 8]}>
                    <Paragraph1
                      style={{
                        fontSize: "min(5vw, 67px)",
                        paddingTop: "20px",
                        paddingLeft: 0,
                        textShadow: glowShadow,
                      }}
                      className={headerStyles}
                    >
                      "Moose"
                    </Paragraph1>
                  </Cell>
                  <Typist.Delay ms={400} />
                  <Cell span={[3, 6, 8]}>
                    <Paragraph1
                      style={{
                        fontFamily:
                          '"Seatren", "Baloo 2", sans-serif',
                        fontWeight: 800,
                        fontSize: "min(4.2vw, 40px)",
                        paddingTop: "24px",
                        paddingLeft: 0,
                        display: "inline-block",
                        color: stickerColor,
                        transform: "rotate(-1deg)",
                        textShadow: props.lightTheme
                          ? `-1px 0 0 ${halo}, 1px 0 0 ${halo}, 0 -1px 0 ${halo}, 0 1px 0 ${halo}, 0.04em 0.04em 0 #4A7F3E`
                          : `-1px 0 0 ${halo}, 1px 0 0 ${halo}, 0 -1px 0 ${halo}, 0 1px 0 ${halo}, 0.04em 0.04em 0 #000`,
                      }}
                      className={headerStyles}
                    >
                      I want to help create the future.
                    </Paragraph1>
                  </Cell>
                </HeadingLevel>
              </Typist>
            </Cell>
          </Grid>
        </div>
        <div>
          <SocialButtons lightTheme={props.lightTheme} />
        </div>
      </div>
    </React.Fragment>
  );
}

export default Header;
