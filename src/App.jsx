import React from 'react'
import Wordle from './pages/Wordle'
import SpellingBeeGame from './pages/SpellingBeeGame'
import ThemeProvider from "./theme";

const App = () => {
  return (
    <ThemeProvider>
      {/* <Wordle /> */}
      <SpellingBeeGame />
    </ThemeProvider>
  )
}

export default App