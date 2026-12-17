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
      <div className={css({ height: "100vh", width: "100%", zIndex: 5 })}>
        <div className={css({ paddingTop: "125px" })}>
          <Grid gridGaps={[0, 0, 0]} gridGutters={[8, 16, 32]}>
            <Cell span={[3, 6, 8]}>
              <Cell span={[3, 6, 8]}>
                <Paragraph1
                  className={headerStyles}
                  style={{
                    paddingBottom: "4vw",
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
                        paddingTop: "4vw",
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
                </HeadingLevel>
              </Typist>
              <Cell span={[3, 6, 8]}>
                {/* <Paragraph1>
                I'm a fast-learning, honors computer science senior at the University of Texas at Dallas 
                with an affinity for software development, writing, and painting. For a brief explanation 
                of recursion check out my personal website&nbsp;
                <StyledLink href="https://mustafa-sadriwala.github.io/personal_website/">here!</StyledLink>
              </Paragraph1> */}
                <Paragraph1
                  style={{
                    paddingLeft: "1vw",
                    display: "inline-block",
                    backgroundColor: props.lightTheme
                      ? "rgba(217, 194, 156, 0.9)"
                      : "rgba(92, 75, 52, 0.9)",
                    color: props.lightTheme ? "#1B331A" : "#FDFBF3",
                    padding: "6px 18px",
                    transform: "rotate(-1deg)",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                  }}
                >
                  I want to help create the future.
                </Paragraph1>
              </Cell>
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
