import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Snackbar, 
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider
} from '@mui/material';
import { styled } from '@mui/material/styles';
import BackspaceOutlinedIcon from '@mui/icons-material/BackspaceOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CloseIcon from '@mui/icons-material/Close';
import words from '../data/words.json'


const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
];

// Styled components matching NYT Wordle aesthetic
const GameContainer = styled(Box)({
  width: '100vw',
  minHeight: '100vh',
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '0',
  margin: '0',
});

const Header = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  maxWidth: '500px',
  borderBottom: '1px solid #d3d6da',
  paddingBottom: '15px',
  paddingTop: '10px',
  marginBottom: '10px',
});

const Title = styled(Typography)({
  fontSize: '36px',
  fontWeight: 700,
  letterSpacing: '0.05em',
  color: '#000000',
  fontFamily: '"Karnak", "Helvetica Neue", Arial, sans-serif',
  textAlign: 'center',
  flex: 1,
});

const GridContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '5px',
  marginTop: '20px',
  marginBottom: '20px',
  alignItems: 'center',
  justifyContent: 'center',
});

const GridRow = styled(Box)({
  display: 'flex',
  gap: '5px',
  justifyContent: 'center',
});

const Cell = styled(Box, {
  shouldForwardProp: (prop) => !['status', 'hasLetter', 'animate'].includes(prop)
})(({ status, hasLetter, animate }) => ({
  width: '62px',
  height: '62px',
  border: hasLetter ? '2px solid #878a8c' : '2px solid #d3d6da',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '32px',
  fontWeight: 700,
  color: status ? '#ffffff' : '#000000',
  backgroundColor: 
    status === 'correct' ? '#6aaa64' :
    status === 'present' ? '#c9b458' :
    status === 'absent' ? '#787c7e' : 
    '#ffffff',
  textTransform: 'uppercase',
  userSelect: 'none',
  transition: 'all 0.3s ease',
  animation: animate ? 'pop 0.1s ease-in-out' : 'none',
  '@keyframes pop': {
    '0%': { transform: 'scale(1)' },
    '50%': { transform: 'scale(1.1)' },
    '100%': { transform: 'scale(1)' }
  },
  ...(status && {
    borderColor: 
      status === 'correct' ? '#6aaa64' :
      status === 'present' ? '#c9b458' :
      '#787c7e',
  })
}));

const KeyboardContainer = styled(Box)({
  width: '100%',
  maxWidth: '500px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  marginTop: '20px',
});

const KeyboardRow = styled(Box)({
  display: 'flex',
  gap: '6px',
  justifyContent: 'center',
});

const Key = styled(Button, {
  shouldForwardProp: (prop) => !['status', 'isSpecial'].includes(prop)
})(({ status, isSpecial }) => ({
  minWidth: isSpecial ? '65px' : '43px',
  height: '58px',
  padding: '0',
  fontSize: isSpecial ? '12px' : '14px',
  fontWeight: 700,
  borderRadius: '4px',
  backgroundColor: 
    status === 'correct' ? '#6aaa64' :
    status === 'present' ? '#c9b458' :
    status === 'absent' ? '#787c7e' : 
    '#d3d6da',
  color: status ? '#ffffff' : '#000000',
  border: 'none',
  cursor: 'pointer',
  textTransform: 'uppercase',
  fontFamily: 'inherit',
  '&:hover': {
    backgroundColor: 
      status === 'correct' ? '#6aaa64' :
      status === 'present' ? '#c9b458' :
      status === 'absent' ? '#787c7e' : 
      '#b3b3b3',
    opacity: status ? 1 : 0.9,
  },
  '&:active': {
    transform: 'scale(0.95)',
  },
  transition: 'all 0.1s ease',
}));

const ExampleRow = styled(Box)({
  display: 'flex',
  gap: '5px',
  marginBottom: '10px',
});

const ExampleCell = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'status'
})(({ status }) => ({
  width: '40px',
  height: '40px',
  border: '2px solid #d3d6da',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '20px',
  fontWeight: 700,
  textTransform: 'uppercase',
  backgroundColor: 
    status === 'correct' ? '#6aaa64' :
    status === 'present' ? '#c9b458' :
    status === 'absent' ? '#787c7e' : 
    '#ffffff',
  color: status ? '#ffffff' : '#000000',
  borderColor: 
    status === 'correct' ? '#6aaa64' :
    status === 'present' ? '#c9b458' :
    status === 'absent' ? '#787c7e' : 
    '#d3d6da',
}));

const Wordle = () => {
  
  const [guesses, setGuesses] = useState(Array(5).fill(''));
  const [currentGuess, setCurrentGuess] = useState('');
  const [currentRow, setCurrentRow] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [keyStates, setKeyStates] = useState({});
  const [animatingCell, setAnimatingCell] = useState(null);
  const [targetWord, setTargetWord] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);

  const getNewWord = () => {
    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex];
  };

  useEffect(() => {
    const word = getNewWord();
    setTargetWord(word);
    
    // Show instructions on first visit
    const hasSeenInstructions = localStorage.getItem('wordleInstructionsSeen');
    if (!hasSeenInstructions) {
      setShowInstructions(true);
      localStorage.setItem('wordleInstructionsSeen', 'true');
    }
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameOver) return;

      if (e.key === 'Enter') {
        handleEnter();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleLetter(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, currentRow, gameOver]);



  console.log('answer  ::: ', targetWord);

  const handleLetter = (letter) => {
    if (currentGuess.length < 5) {
      setCurrentGuess(currentGuess + letter);
      setAnimatingCell(currentGuess.length);
      setTimeout(() => setAnimatingCell(null), 100);
    }
  };

  const handleBackspace = () => {
    setCurrentGuess(currentGuess.slice(0, -1));
  };

  const getCellStatus = (rowIndex, colIndex) => {
    const guess = guesses[rowIndex];
    if (!guess || rowIndex >= currentRow) return null;

    const letter = guess[colIndex].toLowerCase();
    const targetLetter = targetWord[colIndex];

    if (letter === targetLetter) return 'correct';
    if (targetWord.includes(letter)) return 'present';
    return 'absent';
  };

  const updateKeyStates = (guess) => {
    const newKeyStates = { ...keyStates };
    
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i];
      const status = 
        targetWord[i] === letter.toLowerCase() ? 'correct' :
        targetWord.includes(letter.toLowerCase()) ? 'present' :
        'absent';

      // Only update if new status is "better" than existing
      if (!newKeyStates[letter] || 
          (status === 'correct') ||
          (status === 'present' && newKeyStates[letter] !== 'correct')) {
        newKeyStates[letter] = status;
      }
    }
    
    setKeyStates(newKeyStates);
  };

  const handleEnter = () => {
    if (currentGuess.length !== 5) {
      setMessage('Not enough letters');
      return;
    }

    // Validate word exists in word list
    if (!words.includes(currentGuess.toLowerCase())) {
      setMessage('Not in word list');
      return;
    }

    const newGuesses = [...guesses];
    newGuesses[currentRow] = currentGuess;
    setGuesses(newGuesses);
    
    updateKeyStates(currentGuess);
    
    if (currentGuess.toLowerCase() === targetWord) {
      setMessage('Congratulations! You won! 🎉');
      setGameOver(true);
    } else if (currentRow === 4) {
      setMessage(`Game Over! The word was ${targetWord.toUpperCase()}`);
      setGameOver(true);
    } else {
      setCurrentRow(currentRow + 1);
    }
    
    setCurrentGuess('');
  };

  const handleKeyClick = (key) => {
    if (gameOver) return;

    if (key === 'ENTER') {
      handleEnter();
    } else if (key === 'BACK') {
      handleBackspace();
    } else {
      handleLetter(key);
    }
  };

  const resetGame = () => {
    const newWord = getNewWord();
    setTargetWord(newWord);
    setGuesses(Array(5).fill(''));
    setCurrentGuess('');
    setCurrentRow(0);
    setGameOver(false);
    setMessage('');
    setKeyStates({});
  };

  return (
    <GameContainer>
      <Box sx={{ 
        width: '100%', 
        maxWidth: '500px', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        padding: '0 20px'
      }}>
        <Header>
          <Box sx={{ width: '40px' }} /> {/* Spacer for alignment */}
          <Title>WORDLE</Title>
          <IconButton 
            onClick={() => setShowInstructions(true)}
            sx={{ color: '#000000' }}
          >
            <HelpOutlineIcon />
          </IconButton>
        </Header>
        
        <GridContainer>
          {[0, 1, 2, 3, 4].map((rowIndex) => (
            <GridRow key={rowIndex}>
              {[0, 1, 2, 3, 4].map((colIndex) => {
                const isCurrentRow = rowIndex === currentRow;
                const letter = isCurrentRow 
                  ? currentGuess[colIndex] || ''
                  : guesses[rowIndex][colIndex] || '';
                const status = getCellStatus(rowIndex, colIndex);
                
                return (
                  <Cell
                    key={colIndex}
                    status={status}
                    hasLetter={!!letter}
                    animate={isCurrentRow && colIndex === animatingCell}
                  >
                    {letter}
                  </Cell>
                );
              })}
            </GridRow>
          ))}
        </GridContainer>

        <KeyboardContainer>
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <KeyboardRow key={rowIndex}>
              {row.map((key) => (
                <Key
                  key={key}
                  onClick={() => handleKeyClick(key)}
                  status={keyStates[key]}
                  isSpecial={key === 'ENTER' || key === 'BACK'}
                >
                  {key === 'BACK' ? <BackspaceOutlinedIcon /> : key}
                </Key>
              ))}
            </KeyboardRow>
          ))}
        </KeyboardContainer>

        {gameOver && (
          <Button
            variant="contained"
            onClick={resetGame}
            sx={{
              marginTop: '20px',
              backgroundColor: '#6aaa64',
              color: '#ffffff',
              fontWeight: 700,
              padding: '12px 24px',
              '&:hover': {
                backgroundColor: '#5a9a54',
              }
            }}
          >
            Play Again
          </Button>
        )}
      </Box>

      <Snackbar
        open={!!message}
        autoHideDuration={2000}
        onClose={() => setMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setMessage('')} 
          severity={message.includes('won') ? 'success' : 'info'}
          sx={{ fontWeight: 600 }}
        >
          {message}
        </Alert>
      </Snackbar>

      {/* Instructions Dialog */}
      <Dialog
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ 
          fontWeight: 700, 
          fontSize: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          How To Play
          <IconButton 
            onClick={() => setShowInstructions(false)}
            sx={{ color: '#787c7e' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2, fontWeight: 500 }}>
            Guess the Wordle in 5 tries.
          </Typography>
          
          <Typography variant="body2" sx={{ mb: 2 }}>
            • Each guess must be a valid 5-letter word.
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            • The color of the tiles will change to show how close your guess was to the word.
          </Typography>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
            Examples
          </Typography>
          
          <Box sx={{ mb: 2 }}>
            <ExampleRow>
              <ExampleCell status="correct">W</ExampleCell>
              <ExampleCell>E</ExampleCell>
              <ExampleCell>A</ExampleCell>
              <ExampleCell>R</ExampleCell>
              <ExampleCell>Y</ExampleCell>
            </ExampleRow>
            <Typography variant="body2" sx={{ color: '#787c7e' }}>
              <strong>W</strong> is in the word and in the correct spot.
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <ExampleRow>
              <ExampleCell>P</ExampleCell>
              <ExampleCell status="present">I</ExampleCell>
              <ExampleCell>L</ExampleCell>
              <ExampleCell>L</ExampleCell>
              <ExampleCell>S</ExampleCell>
            </ExampleRow>
            <Typography variant="body2" sx={{ color: '#787c7e' }}>
              <strong>I</strong> is in the word but in the wrong spot.
            </Typography>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <ExampleRow>
              <ExampleCell>V</ExampleCell>
              <ExampleCell>A</ExampleCell>
              <ExampleCell>G</ExampleCell>
              <ExampleCell status="absent">U</ExampleCell>
              <ExampleCell>E</ExampleCell>
            </ExampleRow>
            <Typography variant="body2" sx={{ color: '#787c7e' }}>
              <strong>U</strong> is not in the word in any spot.
            </Typography>
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="body2" sx={{ color: '#787c7e', fontWeight: 500 }}>
            A new word is available each time you play!
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => setShowInstructions(false)}
            variant="contained"
            sx={{
              backgroundColor: '#6aaa64',
              color: '#ffffff',
              fontWeight: 700,
              '&:hover': {
                backgroundColor: '#5a9a54',
              }
            }}
          >
            Play
          </Button>
        </DialogActions>
      </Dialog>
    </GameContainer>
  );
};

export default Wordle;