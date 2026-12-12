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

// Pond-matched aqua ramp: pale seafoam surfaces in light mode, deep
// teal surfaces in dark mode. accent50/accent600 double as inverse
// text colors, so the ends must stay light/dark respectively.

const primitives = {
  accent: "#DFF3EE",
  accent50: "#C9E9E2",
  accent100: "#A5D9CE",
  accent200: "#7CC6B8",
  accent300: "#52B2A2",
  accent400: "#38958A",
  accent500: "#2A736B",
  accent600: "#1F5650",
  accent700: "#133936",
};

const lightTheme = createTheme(primitives, {
  colors: {
    // buttonPrimaryFill: primitives.accent,
    // buttonPrimaryHover: primitives.accent,
    buttonSecondaryFill: primitives.accent50,
    buttonSecondaryHover: primitives.accent100,
    buttonSecondaryActive: primitives.accent300,

    buttonTertiaryHover: primitives.accent50,
    buttonTertiaryActive: primitives.accent100,
  },
});
const darkTheme = createDarkTheme(primitives, {
  colors: {
    buttonSecondaryFill: primitives.accent700,
    buttonSecondaryHover: primitives.accent600,
    buttonSecondaryActive: primitives.accent400,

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
