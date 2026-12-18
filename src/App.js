import React from "react";
import "./App.scss";
import { BaseProvider, styled } from "baseui";
import { Layer } from "baseui/layer";
import { createTheme, createDarkTheme } from "baseui";

import "react-typist/dist/Typist.css";

import Header from "./components/header";
import NavBar from "./components/navBar";
import About from "./components/about";
import LilyPad from "./components/lilyPad";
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

const DISPLAY_FONT = '"Seatren", "Baloo 2", "Fredoka", sans-serif';
const BODY_FONT =
  '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", sans-serif';

// Type system: Seatren (licensed) owns the hero name and section titles,
// DM Sans Bold handles small card headers, DM Sans Regular/Medium takes
// body, labels, and UI. Baloo 2 ExtraBold stands in for Seatren until
// the licensed files land in public/fonts/. Small headers pick up a
// subtle emboss so the bold outlined feel carries past the hero.
function makeTypography(embossShadow) {
  const type = {};
  [
    "DisplayLarge",
    "DisplayMedium",
    "DisplaySmall",
    "DisplayXSmall",
    "HeadingLarge",
    "HeadingMedium",
  ].forEach((key) => {
    type[key] = { fontFamily: DISPLAY_FONT, fontWeight: 800 };
  });
  ["HeadingSmall", "HeadingXSmall"].forEach((key) => {
    type[key] = {
      fontFamily: BODY_FONT,
      fontWeight: 700,
      textShadow: embossShadow,
    };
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
    type[key] = { fontFamily: BODY_FONT };
  });
  type.ParagraphLarge = { fontFamily: BODY_FONT, lineHeight: 1.7 };
  type.ParagraphMedium = { fontFamily: BODY_FONT, lineHeight: 1.7 };
  return type;
}

const lightTheme = createTheme(primitives, {
  typography: makeTypography("0 1px 0 rgba(253, 251, 243, 0.7)"),
  colors: {
    buttonPrimaryFill: primitives.accent600,
    buttonPrimaryHover: primitives.accent500,
    buttonPrimaryActive: primitives.accent700,
    buttonPrimaryText: "#FDFBF3",
    buttonSecondaryFill: primitives.accent600,
    buttonSecondaryHover: primitives.accent500,
    buttonSecondaryActive: primitives.accent700,
    buttonSecondaryText: "#FDFBF3",

    buttonTertiaryHover: primitives.accent50,
    buttonTertiaryActive: primitives.accent100,
  },
});
const darkTheme = createDarkTheme(primitives, {
  typography: makeTypography("0 1px 0 rgba(0, 0, 0, 0.6)"),
  colors: {
    buttonPrimaryFill: primitives.accent100,
    buttonPrimaryHover: primitives.accent50,
    buttonPrimaryActive: primitives.accent200,
    buttonPrimaryText: primitives.accent700,
    buttonSecondaryFill: primitives.accent100,
    buttonSecondaryHover: primitives.accent50,
    buttonSecondaryActive: primitives.accent200,
    buttonSecondaryText: primitives.accent700,

    buttonTertiaryHover: primitives.accent600,
    buttonTertiaryActive: primitives.accent500,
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
          <LilyPad lightTheme={theme === THEME.light} tilt="-0.6deg">
            <About lightTheme={theme === THEME.light} />
          </LilyPad>
        </Centered>
        <Centered id="work">
          <LilyPad lightTheme={theme === THEME.light} tilt="0.5deg">
            <Work lightTheme={theme === THEME.light} />
          </LilyPad>
        </Centered>
        <Centered id="projects">
          <LilyPad lightTheme={theme === THEME.light} tilt="-0.4deg">
            <Projects lightTheme={theme === THEME.light} />
          </LilyPad>
        </Centered>
        <CenteredFooter>
          <Footer lightTheme={theme === THEME.light}/>
        </CenteredFooter>
      </BackgroundStyles>
    </BaseProvider>
  );
}

export default App;
