import React from "react";
import "./App.scss";
import { BaseProvider, styled } from "baseui";
import { Layer } from "baseui/layer";
import { createTheme, createDarkTheme } from "baseui";

import "react-typist/dist/Typist.css";

import Header from "./components/header";
import NavBar from "./components/navBar";
import About from "./components/about";
import PixelPond from "./components/pixelPond";
import Work from "./components/work";
import Projects from "./components/projects";
import Footer from "./components/footer";

const Centered = styled("div", () => {
  return {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    width: "100vw",
    paddingBottom: "200px",
    scrollMarginTop: "100px",
  };
});

const CenteredFooter = styled("div", () => {
  return {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100vw",
  };
})

const THEME = {
  light: "light",
  dark: "dark",
};

// Pond-vegetation ramp: lily-pad greens for surfaces, so the UI reads
// as an accent against the aqua water instead of blending into it.
// accent50/accent600 double as inverse text colors, so the ends must
// stay light/dark respectively. Buttons use reed browns.

const primitives = {
  accent: "#E3EDDA",
  accent50: "#D3E4C6",
  accent100: "#B3D2A1",
  accent200: "#8FBC7C",
  accent300: "#6AA058",
  accent400: "#4A7F3E",
  accent500: "#38632F",
  accent600: "#2A4D26",
  accent700: "#1B331A",
};

const HAND_FONT = '"Caveat", "Segoe Print", "Comic Sans MS", cursive';
const BODY_FONT =
  '"Nunito", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", sans-serif';

// Hand-drawn style: handwritten display font for headings, highly
// legible rounded sans for body copy (never handwriting in paragraphs).
const handTypography = {};
[
  "DisplayLarge",
  "DisplayMedium",
  "DisplaySmall",
  "DisplayXSmall",
  "HeadingLarge",
  "HeadingMedium",
  "HeadingSmall",
  "HeadingXSmall",
].forEach((key) => {
  handTypography[key] = { fontFamily: HAND_FONT, fontWeight: 700 };
});
[
  "LabelLarge",
  "LabelMedium",
  "LabelSmall",
  "LabelXSmall",
  "ParagraphLarge",
  "ParagraphMedium",
  "ParagraphSmall",
  "ParagraphXSmall",
].forEach((key) => {
  handTypography[key] = { fontFamily: BODY_FONT };
});
handTypography.ParagraphLarge = { fontFamily: BODY_FONT, lineHeight: 1.7 };
handTypography.ParagraphMedium = { fontFamily: BODY_FONT, lineHeight: 1.7 };

const lightTheme = createTheme(primitives, {
  typography: handTypography,
  colors: {
    // buttonPrimaryFill: primitives.accent,
    // buttonPrimaryHover: primitives.accent,
    buttonSecondaryFill: "#D9C29C",
    buttonSecondaryHover: "#C7A878",
    buttonSecondaryActive: "#A9885C",

    buttonTertiaryHover: "#E6D6B8",
    buttonTertiaryActive: "#D9C29C",
  },
});
const darkTheme = createDarkTheme(primitives, {
  typography: handTypography,
  colors: {
    buttonSecondaryFill: "#5C4B34",
    buttonSecondaryHover: "#4A3B29",
    buttonSecondaryActive: "#6E5C40",

    buttonTertiaryHover: "#5C4B34",
    buttonTertiaryActive: "#4A3B29",
  },
});

function App() {
  const [theme, setTheme] = React.useState(THEME.light);
  const [toggle, setToggle] = React.useState(false);
  const BackgroundStyles = styled("div", ({ $theme }) => {
    return {
      backgroundColor: $theme.colors.background,
      overflowX: "hidden",
      color: $theme.colors.button,
    };
  });
  return (
    <BaseProvider theme={theme === THEME.light ? lightTheme : darkTheme}>
      <PixelPond lightTheme={theme === THEME.light} />
      <BackgroundStyles>
        <Layer></Layer>
        <Layer>
          <NavBar
            toggleChecked={toggle}
            toggleOnChange={(e) => {
              let nextToggle = toggle;
              nextToggle = e.currentTarget.checked;
              setToggle(nextToggle);
              setTheme(theme === THEME.light ? THEME.dark : THEME.light);
            }}
            lightTheme={theme === THEME.light}
            themeName={theme === THEME.light ? "dark mode" : "light mode"}
          />
        </Layer>
        <Centered>
          <Header lightTheme={theme === THEME.light} />
        </Centered>
        <Centered id="about">
          <About lightTheme={theme === THEME.light} />
        </Centered>
        <Centered id="work">
          <Work lightTheme={theme === THEME.light} />
        </Centered>
        <Centered id="projects">
          <Projects lightTheme={theme === THEME.light} />
        </Centered>
        <CenteredFooter>
          <Footer lightTheme={theme === THEME.light}/>
        </CenteredFooter>
      </BackgroundStyles>
    </BaseProvider>
  );
}

export default App;
