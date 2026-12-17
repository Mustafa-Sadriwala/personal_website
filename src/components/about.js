import * as React from "react";
import { Grid, Cell, ALIGNMENT } from "baseui/layout-grid";
import { StyledLink } from "baseui/link";
import { Paragraph1 } from "baseui/typography";

import SectionTitle from "./sectionTitle";
import Flipbook from "./flipbook";

function About(props) {
  return (
    <React.Fragment>
      <div style={{ zIndex: 5, paddingRight: "5vw", marginBottom: '10vh' }}>
        <SectionTitle lightTheme={props.lightTheme}>About Me</SectionTitle>
        <Grid gridGutters={[8, 16, 32]} align={ALIGNMENT.start}>
          <Cell span={[4, 4, 6]} order={[1, 0, 0]}>
            <Paragraph1>
              I'm a Staff Software Engineer at Meta in Brooklyn, New York,
              where I build Your Algorithm for Instagram. I graduated from
              UT Dallas in 2021 with a B.S. in Computer Science (4.0,
              Collegium V and CS&#178; honors). For a brief explanation of
              recursion check out my personal website&nbsp;
              <StyledLink href="https://mustafa-sadriwala.github.io/personal_website/">
                here!
              </StyledLink>
            </Paragraph1>
            <Paragraph1>
              Day to day I work across Python, Hack, React, and JavaScript,
              leading projects from early ideation through global launch.
              Outside of Meta, I'm a founding engineer at Lumen Solar,
              building software to speed up residential solar adoption —
              and I still make time for writing and painting.
            </Paragraph1>
          </Cell>
          <Cell skip={[2, 1, 2]} span={[2, 3, 4]}>
            <Flipbook />
          </Cell>
        </Grid>
      </div>
    </React.Fragment>
  );
}

export default About;
