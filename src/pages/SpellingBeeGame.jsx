import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  LinearProgress,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Alert,
  Snackbar,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Delete,
  Shuffle,
  HelpOutline,
  EmojiEvents,
  Close,
  Refresh
} from '@mui/icons-material';
import { getTodaysPuzzle } from './puzzleGenerator';

const SpellingBeeGame = () => {
  const [gameData, setGameData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentWord, setCurrentWord] = useState('');
  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [outerLetters, setOuterLetters] = useState([]);
  const [showWordList, setShowWordList] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [showAnswersDialog, setShowAnswersDialog] = useState(false);

  // Load today's puzzle
  useEffect(() => {
    const loadPuzzle = async () => {
      try {
        setLoading(true);
        const puzzle = getTodaysPuzzle();
        setGameData(puzzle);
        setOuterLetters(puzzle.outerLetters);
        setLoading(false);
      } catch (error) {
        console.error('Error loading puzzle:', error);
        setLoading(false);
      }
    };

    loadPuzzle();
  }, []);

  // Calculate rank based on score
  const getRank = () => {
    if (!gameData) return 'Beginner';
    const percentage = (score / gameData.maxScore) * 100;
    if (percentage === 0) return 'Beginner';
    if (percentage < 10) return 'Good Start';
    if (percentage < 25) return 'Moving Up';
    if (percentage < 40) return 'Good';
    if (percentage < 50) return 'Solid';
    if (percentage < 60) return 'Nice';
    if (percentage < 70) return 'Great';
    if (percentage < 80) return 'Amazing';
    if (percentage < 90) return 'Genius';
    return 'Queen Bee';
  };

  const calculateWordScore = (word) => {
    if (!gameData) return 0;
    if (word.length === 4) return 1;
    
    const uniqueLetters = new Set(word.split(''));
    const allLetters = new Set([gameData.centerLetter, ...gameData.outerLetters]);
    const isPangram = uniqueLetters.size === allLetters.size;
    
    return isPangram ? word.length + 7 : word.length;
  };

  const handleLetterClick = (letter) => {
    setCurrentWord(prev => prev + letter);
  };

  const handleDelete = () => {
    setCurrentWord(prev => prev.slice(0, -1));
  };

  const handleShuffle = () => {
    setOuterLetters(prev => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  };

  const handleSubmit = () => {
    if (!gameData) return;
    
    const word = currentWord.toUpperCase();
    
    if (word.length < 4) {
      showFeedback('Too short', 'error');
      return;
    }

    if (!word.includes(gameData.centerLetter)) {
      showFeedback('Missing center letter', 'error');
      return;
    }

    const wordLetters = word.split('');
    const allowedLetters = [gameData.centerLetter, ...gameData.outerLetters];
    const hasInvalidLetter = wordLetters.some(letter => !allowedLetters.includes(letter));
    
    if (hasInvalidLetter) {
      showFeedback('Bad letters', 'error');
      return;
    }

    if (foundWords.includes(word)) {
      showFeedback('Already found', 'warning');
      return;
    }

    if (!gameData.validWords.includes(word)) {
      showFeedback('Not in word list', 'error');
      return;
    }

    const wordScore = calculateWordScore(word);
    const isPangram = gameData.pangrams.includes(word);
    
    setFoundWords(prev => [...prev, word]);
    setScore(prev => prev + wordScore);
    setCurrentWord('');
    
    if (isPangram) {
      showFeedback(`Pangram! +${wordScore}`, 'pangram');
    } else {
      showFeedback(`+${wordScore}`, 'success');
    }
  };

  const showFeedback = (msg, type) => {
    setMessage({ text: msg, type });
    setShowMessage(true);
  };

  const handleShowAnswers = () => {
    setShowAnswersDialog(true);
  };

  const confirmShowAnswers = () => {
    setShowAnswers(true);
    setShowAnswersDialog(false);
    showFeedback('All answers revealed', 'info');
  };

  const handleKeyPress = (e) => {
    if (!gameData) return;
    
    const key = e.key.toUpperCase();
    const allLetters = [gameData.centerLetter, ...gameData.outerLetters];
    
    if (allLetters.includes(key)) {
      handleLetterClick(key);
    } else if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Backspace') {
      handleDelete();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentWord, gameData]);

  if (loading || !gameData) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: '#f7f7f7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress sx={{ color: '#000' }} size={60} />
        <Typography sx={{ color: '#666', fontSize: '1rem' }}>
          Loading puzzle...
        </Typography>
      </Box>
    );
  }

  const progressPercentage = (score / gameData.maxScore) * 100;
  const todayDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#f7f7f7',
        py: { xs: 2, md: 4 },
        px: 2
      }}
    >
      {/* Header */}
      <Box sx={{ maxWidth: 1200, margin: '0 auto', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#000',
              fontFamily: '"Helvetica Neue", Arial, sans-serif',
              fontSize: { xs: '1.5rem', md: '2rem' }
            }}
          >
            Spelling Bee
          </Typography>
          <IconButton onClick={() => setShowHelp(true)} size="small">
            <HelpOutline />
          </IconButton>
        </Box>
        <Typography variant="body2" sx={{ color: '#666', fontSize: '0.85rem' }}>
          {todayDate}
        </Typography>
      </Box>

      {/* Main Content - Two Column Layout */}
      <Box
        sx={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 4
        }}
      >
        {/* LEFT COLUMN - Game Play */}
        <Box>
          {/* Current Word Input */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              textAlign: 'center',
              minHeight: 70,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 0,
              bgcolor: '#fff',
              border: '1px solid #ddd'
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 500,
                color: currentWord ? '#000' : '#999',
                letterSpacing: 6,
                fontFamily: '"Courier New", monospace',
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }}
            >
              {currentWord || 'Type or click'}
            </Typography>
          </Paper>

          {/* Honeycomb Letter Grid */}
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
            <Box
              sx={{
                position: 'relative',
                width: '280px',
                height: '280px'
              }}
            >
              {/* Top Row */}
              <Box sx={{ position: 'absolute', top: '0px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                <HexButton letter={outerLetters[0]} onClick={handleLetterClick} />
                <HexButton letter={outerLetters[1]} onClick={handleLetterClick} />
              </Box>

              {/* Middle Row */}
              <Box sx={{ position: 'absolute', top: '75px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                <HexButton letter={outerLetters[2]} onClick={handleLetterClick} />
                <HexButton
                  letter={gameData.centerLetter}
                  isCenter
                  onClick={handleLetterClick}
                />
                <HexButton letter={outerLetters[3]} onClick={handleLetterClick} />
              </Box>

              {/* Bottom Row */}
              <Box sx={{ position: 'absolute', top: '150px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                <HexButton letter={outerLetters[4]} onClick={handleLetterClick} />
                <HexButton letter={outerLetters[5]} onClick={handleLetterClick} />
              </Box>
            </Box>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              onClick={handleDelete}
              variant="outlined"
              sx={{
                borderColor: '#ddd',
                color: '#000',
                '&:hover': { 
                  bgcolor: '#f5f5f5',
                  borderColor: '#bbb'
                },
                textTransform: 'none',
                fontWeight: 600,
                minWidth: 100
              }}
            >
              Delete
            </Button>
            
            <Button
              onClick={handleShuffle}
              variant="outlined"
              startIcon={<Shuffle />}
              sx={{
                borderColor: '#ddd',
                color: '#000',
                '&:hover': { 
                  bgcolor: '#f5f5f5',
                  borderColor: '#bbb'
                },
                textTransform: 'none',
                fontWeight: 600,
                minWidth: 100
              }}
            >
              Shuffle
            </Button>

            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={currentWord.length === 0}
              sx={{
                bgcolor: '#000',
                '&:hover': { bgcolor: '#333' },
                '&:disabled': { bgcolor: '#ddd', color: '#999' },
                textTransform: 'none',
                fontWeight: 600,
                minWidth: 100,
                boxShadow: 'none'
              }}
            >
              Enter
            </Button>
          </Box>
        </Box>

        {/* RIGHT COLUMN - Stats & Words */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "10px"
          }}
        >
          {/* Score & Progress */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 0,
              bgcolor: '#fff',
              border: '1px solid #ddd'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#999', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                  Your Score
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#000' }}>
                  {score}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="caption" sx={{ color: '#999', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                  Rank
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#000' }}>
                  {getRank()}
                </Typography>
              </Box>
            </Box>
            
            <LinearProgress
              variant="determinate"
              value={Math.min(progressPercentage, 100)}
              sx={{
                height: 8,
                borderRadius: 0,
                bgcolor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  bgcolor: '#f7da21',
                  borderRadius: 0
                }
              }}
            />
            <Typography variant="caption" sx={{ color: '#999', mt: 1, display: 'block' }}>
              {Math.round(progressPercentage)}% to Genius
            </Typography>
          </Paper>

          {/* Words Found */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 0,
              bgcolor: '#fff',
              border: '1px solid #ddd',
              maxHeight: 180,
              overflow: 'auto'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle2" sx={{ color: '#666', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                {showAnswers 
                  ? `Answers you missed (${gameData.wordCount - foundWords.length} word${gameData.wordCount - foundWords.length !== 1 ? 's' : ''})`
                  : `You have found ${foundWords.length} word${foundWords.length !== 1 ? 's' : ''}`
                }
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {showAnswers ? (
                  <Button
                    size="small"
                    onClick={() => setShowAnswers(false)}
                    sx={{ 
                      textTransform: 'none',
                      color: '#666',
                      fontSize: '0.75rem',
                      minWidth: 'auto',
                      '&:hover': { color: '#000' }
                    }}
                  >
                    ← Back to your words
                  </Button>
                ) : (
                  <>
                    <Button
                      size="small"
                      
                      onClick={handleShowAnswers}
                      sx={{ 
                        textTransform: 'none',
                        color: '#666',
                        fontSize: '0.75rem',
                        minWidth: 'auto',
                        outline: "none",
                        '&:hover': { color: '#000' }
                      }}
                    >
                      Show answers
                    </Button>
                    {foundWords.length > 0 && (
                      <Button
                        size="small"
                        onClick={() => setShowWordList(true)}
                        sx={{ 
                          textTransform: 'none',
                          color: '#666',
                          fontSize: '0.75rem',
                          minWidth: 'auto',
                          '&:hover': { color: '#000' }
                        }}
                      >
                        View all
                      </Button>
                    )}
                  </>
                )}
              </Box>
            </Box>
            
            {!showAnswers ? (
              // Normal mode: show only found words or empty state
              foundWords.length === 0 ? (
                <Typography sx={{ color: '#999', fontSize: '0.9rem', fontStyle: 'italic', py: 4, textAlign: 'center' }}>
                  No words yet. Start playing!
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {foundWords.slice().reverse().map((word, idx) => (
                    <Box
                      key={`found-${idx}`}
                      sx={{
                        py: 1,
                        px: 1.5,
                        bgcolor: gameData.pangrams.includes(word) ? '#fffbea' : 'transparent',
                        borderLeft: gameData.pangrams.includes(word) ? '3px solid #f7da21' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        '&:hover': { bgcolor: '#f9f9f9' }
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: gameData.pangrams.includes(word) ? 600 : 500,
                          color: '#000',
                          fontSize: '0.95rem'
                        }}
                      >
                        {word}
                        {gameData.pangrams.includes(word) && (
                          <Chip
                            label="PANGRAM"
                            size="small"
                            sx={{
                              ml: 1,
                              height: 20,
                              fontSize: '0.65rem',
                              bgcolor: '#f7da21',
                              color: '#000',
                              fontWeight: 700
                            }}
                          />
                        )}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999' }}>
                        +{calculateWordScore(word)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )
            ) : (
              // Answers revealed mode: show only MISSING words
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {gameData.validWords
                  .filter(word => !foundWords.includes(word))
                  .sort()
                  .map((word, idx) => (
                    <Box
                      key={`answer-${idx}`}
                      sx={{
                        py: 1,
                        px: 1.5,
                        bgcolor: gameData.pangrams.includes(word) ? '#fffbea' : 'transparent',
                        borderLeft: gameData.pangrams.includes(word) ? '3px solid #f7da21' : 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        '&:hover': { bgcolor: '#f9f9f9' }
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: gameData.pangrams.includes(word) ? 600 : 400,
                          color: '#666',
                          fontSize: '0.95rem'
                        }}
                      >
                        {word}
                        {gameData.pangrams.includes(word) && (
                          <Chip
                            label="PANGRAM"
                            size="small"
                            sx={{
                              ml: 1,
                              height: 20,
                              fontSize: '0.65rem',
                              bgcolor: '#f7da21',
                              color: '#000',
                              fontWeight: 700
                            }}
                          />
                        )}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999' }}>
                        {calculateWordScore(word)} pts
                      </Typography>
                    </Box>
                  ))}
              </Box>
            )}
          </Paper>

          {/* Remaining Words Count */}
          {foundWords.length > 0 && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mt: 2,
                borderRadius: 0,
                bgcolor: '#f9f9f9',
                border: '1px solid #e0e0e0',
                textAlign: 'center'
              }}
            >
              <Typography variant="body2" sx={{ color: '#666' }}>
                {gameData.wordCount - foundWords.length} word{gameData.wordCount - foundWords.length !== 1 ? 's' : ''} remaining
              </Typography>
            </Paper>
          )}

          {/* Puzzle Info */}
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 0,
              bgcolor: '#fff',
              border: '1px solid #ddd'
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1.5, color: '#666', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
              Puzzle Info
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ color: '#999', fontSize: '0.75rem' }}>
                  Words
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                  {gameData.wordCount}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: '#999', fontSize: '0.75rem' }}>
                  Points
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                  {gameData.maxScore}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ color: '#999', fontSize: '0.75rem' }}>
                  Pangrams
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                  {gameData.pangrams.length}
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" sx={{ color: '#999', fontStyle: 'italic' }}>
              💡 Letters can be used more than once
            </Typography>
          </Paper>

        </Box>
      </Box>

      {/* Snackbar for messages */}
      <Snackbar
        open={showMessage}
        autoHideDuration={1500}
        onClose={() => setShowMessage(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowMessage(false)}
          severity={
            message.type === 'success' || message.type === 'pangram'
              ? 'success'
              : message.type === 'warning'
              ? 'warning'
              : 'error'
          }
          sx={{
            width: '100%',
            bgcolor: message.type === 'pangram' ? '#f7da21' : undefined,
            color: message.type === 'pangram' ? '#000' : undefined,
            '& .MuiAlert-icon': {
              color: message.type === 'pangram' ? '#000' : undefined
            }
          }}
        >
          {message.text}
        </Alert>
      </Snackbar>

      {/* Word List Dialog */}
      <Dialog
        open={showWordList}
        onClose={() => setShowWordList(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 0 }
        }}
      >
        <DialogTitle sx={{ bgcolor: '#f9f9f9', color: '#000', fontWeight: 600, borderBottom: '1px solid #ddd' }}>
          All Words Found ({foundWords.length}/{gameData.wordCount})
          <IconButton
            onClick={() => setShowWordList(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <List>
            {foundWords.map((word, idx) => (
              <ListItem key={idx} sx={{ borderBottom: '1px solid #f0f0f0' }}>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <span>{word}</span>
                      {gameData.pangrams.includes(word) && (
                        <Chip
                          label="PANGRAM"
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.65rem',
                            bgcolor: '#f7da21',
                            color: '#000',
                            fontWeight: 700
                          }}
                        />
                      )}
                    </Box>
                  }
                  secondary={`+${calculateWordScore(word)} points`}
                  primaryTypographyProps={{
                    fontWeight: gameData.pangrams.includes(word) ? 600 : 400,
                    color: '#000'
                  }}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>

      {/* Help Dialog */}
      <Dialog 
        open={showHelp} 
        onClose={() => setShowHelp(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 0 }
        }}
      >
        <DialogTitle sx={{ bgcolor: '#f9f9f9', color: '#000', fontWeight: 600, borderBottom: '1px solid #ddd' }}>
          How to Play
          <IconButton
            onClick={() => setShowHelp(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" paragraph sx={{ fontWeight: 600 }}>
            Create words using letters from the hive.
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>Rules:</strong>
          </Typography>
          <Box component="ul" sx={{ pl: 3, '& li': { mb: 1 } }}>
            <li>Words must contain at least 4 letters</li>
            <li>Words must include the center letter</li>
            <li>Letters can be used more than once</li>
          </Box>
          <Typography variant="body2" paragraph sx={{ mt: 2 }}>
            <strong>Scoring:</strong>
          </Typography>
          <Box component="ul" sx={{ pl: 3, '& li': { mb: 1 } }}>
            <li>4-letter words are worth 1 point each</li>
            <li>Longer words earn 1 point per letter</li>
            <li>Each puzzle includes at least one "pangram" which uses every letter. These are worth 7 extra points!</li>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" sx={{ color: '#666', fontStyle: 'italic' }}>
            💡 Tip: Use your keyboard! Press Enter to submit, Backspace to delete.
          </Typography>
        </DialogContent>
      </Dialog>

      {/* Show Answers Warning Dialog */}
      <Dialog 
        open={showAnswersDialog} 
        onClose={() => setShowAnswersDialog(false)}
        maxWidth="xs"
        PaperProps={{
          sx: { borderRadius: 0 }
        }}
      >
        <DialogTitle sx={{ bgcolor: '#fff3cd', color: '#856404', fontWeight: 600, borderBottom: '1px solid #ffeaa7' }}>
          ⚠️ Reveal Missing Answers?
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          <Typography variant="body1" paragraph>
            This will show you all the words you haven't found yet.
          </Typography>
          <Typography variant="body2" sx={{ color: '#666' }}>
            You've found <strong>{foundWords.length}</strong> out of <strong>{gameData.wordCount}</strong> words 
            ({Math.round((foundWords.length / gameData.wordCount) * 100)}%).
          </Typography>
          <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
            <strong>{gameData.wordCount - foundWords.length}</strong> word{gameData.wordCount - foundWords.length !== 1 ? 's' : ''} remaining.
          </Typography>
          <Typography variant="body2" sx={{ color: '#666', mt: 2 }}>
            Are you sure you want to see the answers?
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 3, justifyContent: 'flex-end' }}>
            <Button
              onClick={() => setShowAnswersDialog(false)}
              sx={{
                textTransform: 'none',
                color: '#666',
                '&:hover': { bgcolor: '#f5f5f5' }
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={confirmShowAnswers}
              sx={{
                bgcolor: '#000',
                textTransform: 'none',
                '&:hover': { bgcolor: '#333' }
              }}
            >
              Yes, Show Answers
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

// Hexagonal Button Component
const HexButton = ({ letter, isCenter, onClick }) => {
  return (
    <Box
      onClick={() => onClick(letter)}
      sx={{
        width: '80px',
        height: '80px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        '&:hover': {
          transform: 'scale(1.05)'
        },
        '&:active': {
          transform: 'scale(0.98)'
        }
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          clipPath: 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)',
          bgcolor: isCenter ? '#f7da21' : '#e6e6e6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2px solid #ddd',
          transition: 'all 0.15s ease',
          '&:hover': {
            bgcolor: isCenter ? '#f5d000' : '#d6d6d6',
            borderColor: '#bbb'
          }
        }}
      >
        <Typography
          sx={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: '#000',
            userSelect: 'none',
            fontFamily: '"Helvetica Neue", Arial, sans-serif'
          }}
        >
          {letter}
        </Typography>
      </Box>
    </Box>
  );
};

export default SpellingBeeGame;