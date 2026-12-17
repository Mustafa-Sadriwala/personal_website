import * as React from "react";
import { useStyletron } from "baseui";
import { Grid, Cell, ALIGNMENT } from "baseui/layout-grid";
import { StyledLink } from "baseui/link";
import { Paragraph1 } from "baseui/typography";

import profile from "./../assets/DSC04973.jpg";
import SectionTitle from "./sectionTitle";

function About(props) {
  const [css, theme] = useStyletron();
  const accentColor = props.lightTheme
    ? theme.colors.accent50
    : theme.colors.accent600;

  const overlayInner = css({
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    height: "99.5%",
    width: "100%",
    opacity: 0.5,
    borderRadius: "2px",
    transition: ".5s ease",
    backgroundColor: accentColor,
    ":hover": {
      opacity: 0,
    },
  });

  const overlayOuter = css({
    position: "relative",
  });

  const polaroid = css({
    backgroundColor: "#FDFDF6",
    padding: "12px 12px 14px",
    borderRadius: "4px",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
    transform: "rotate(-2deg)",
    transition: "transform ease .2s",
    ":hover": {
      transform: "rotate(0deg)",
    },
  });

  const caption = css({
    fontFamily: '"Seatren", "Baloo 2", sans-serif',
    fontWeight: 800,
    fontSize: "30px",
    lineHeight: 1.2,
    textAlign: "center",
    color: "#1B331A",
    paddingTop: "10px",
  });
  return (
    <React.Fragment>
      <div style={{ zIndex: 5, paddingRight: "5vw", marginBottom: '10vh' }}>
        <SectionTitle lightTheme={props.lightTheme}>About Me</SectionTitle>
        <Grid gridGutters={[8, 16, 32]} align={ALIGNMENT.start}>
          <Cell span={[4, 4, 6]} order={[1, 0, 0]}>
            <Paragraph1>
              I'm a fast-learning, honors computer science senior at the
              University of Texas at Dallas with an affinity for software
              development, writing, and painting. For a brief explanation of
              recursion check out my personal website&nbsp;
              <StyledLink href="https://mustafa-sadriwala.github.io/personal_website/">
                here!
              </StyledLink>
            </Paragraph1>
            <Paragraph1>
              Since being at UTD I've worked with an AI security start-up
              creating an Android application, interned at JP Morgan & Chase and
              Facebook, and helped to foster and grow the Computer Science
              community through the student chapter of the&nbsp;
              <StyledLink href="https://www.acmutd.co/" target="_blank">
                ACM at UTD.
              </StyledLink>
            </Paragraph1>
          </Cell>
          <Cell skip={[2, 1, 2]} span={[2, 3, 4]}>
            <div className={polaroid}>
              <div className={overlayOuter}>
                <img
                  alt="Mustafa Sadriwala"
                  src={profile}
                  style={{
                    width: "100%",
                    objectFit: "cover",
                    borderRadius: "2px",
                    display: "block",
                  }}
                />
                <div className={overlayInner} />
              </div>
              <div className={caption}>that's me!</div>
            </div>
          </Cell>
        </Grid>
      </div>
    </React.Fragment>
  );
}

export default About;
