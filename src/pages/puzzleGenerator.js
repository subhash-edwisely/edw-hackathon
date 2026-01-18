// puzzleGenerator.js
// Improved version: Uses a random pangram per day and finds all valid words

import allWordsData from '../data/allWords.json';
import pangramsData from '../data/pangrams.json';

/**
 * Seeded random number generator for consistent daily puzzles
 */
class SeededRandom {
  constructor(seed) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  next() {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  nextInt(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

/**
 * Get today's date as a seed number (YYYYMMDD format)
 */
function getTodaySeed() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return parseInt(`${year}${month}${day}`);
}

/**
 * Get seed for a specific date
 */
function getDateSeed(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return parseInt(`${year}${month}${day}`);
}

/**
 * Check if a word can be formed from the given letters
 */
function canFormWord(word, centerLetter, allLetters) {
  const wordUpper = word.toUpperCase();
  
  // Must contain center letter
  if (!wordUpper.includes(centerLetter)) {
    return false;
  }
  
  // All letters in word must be in available letters
  for (const letter of wordUpper) {
    if (!allLetters.includes(letter)) {
      return false;
    }
  }
  
  return true;
}

/**
 * Check if a word is a pangram (uses all 7 letters)
 */
function isPangram(word, allLetters) {
  const uniqueLetters = new Set(word.toUpperCase().split(''));
  return uniqueLetters.size === allLetters.length;
}

/**
 * Calculate score for a word
 */
function calculateWordScore(word, allLetters) {
  if (word.length === 4) return 1;
  
  const isWordPangram = isPangram(word, allLetters);
  return isWordPangram ? word.length + 7 : word.length;
}

/**
 * Get unique letters from a word
 */
function getUniqueLetters(word) {
  return [...new Set(word.toUpperCase().split(''))];
}

/**
 * Generate puzzle from a specific pangram
 */
function generatePuzzleFromPangram(pangram, allWords) {
  // Get the 7 unique letters from the pangram
  const uniqueLetters = getUniqueLetters(pangram);
  
  if (uniqueLetters.length !== 7) {
    throw new Error(`Invalid pangram: ${pangram} has ${uniqueLetters.length} unique letters`);
  }
  
  // Choose a random letter as the center letter
  // We'll use a simple hash of the pangram to determine which letter is center
  const centerIndex = pangram.charCodeAt(0) % 7;
  const centerLetter = uniqueLetters[centerIndex];
  const outerLetters = uniqueLetters.filter((_, i) => i !== centerIndex);
  
  // Find all valid words (at least 4 letters, use only these letters, include center)
  const validWords = [];
  const pangramsFound = [];
  
  for (const word of allWords) {
    // Must be at least 4 letters
    if (word.length < 4) continue;
    
    // Check if word can be formed from these letters
    if (canFormWord(word, centerLetter, uniqueLetters)) {
      validWords.push(word);
      
      // Check if it's a pangram
      if (isPangram(word, uniqueLetters)) {
        pangramsFound.push(word);
      }
    }
  }
  
  // Calculate total possible score
  let maxScore = 0;
  validWords.forEach(word => {
    maxScore += calculateWordScore(word, uniqueLetters);
  });
  
  return {
    centerLetter,
    outerLetters,
    validWords,
    pangrams: pangramsFound,
    maxScore,
    wordCount: validWords.length,
    sourcePangram: pangram
  };
}

/**
 * Evaluate puzzle quality
 */
function evaluatePuzzleQuality(puzzle) {
  const { validWords, pangrams, maxScore } = puzzle;
  
  // Good puzzle criteria:
  // - At least 20 valid words
  // - At least 1 pangram
  // - Max score at least 100
  // - Not too many words (under 200 for good gameplay)
  
  if (validWords.length < 20) {
    return { score: 0, reason: `Too few words (${validWords.length})` };
  }
  if (validWords.length > 200) {
    return { score: 0, reason: `Too many words (${validWords.length})` };
  }
  if (pangrams.length === 0) {
    return { score: 0, reason: 'No pangrams' };
  }
  if (maxScore < 100) {
    return { score: 0, reason: `Score too low (${maxScore})` };
  }
  
  // Quality score based on balance
  let qualityScore = 0;
  
  // Word count: sweet spot is 40-120 words
  if (validWords.length >= 40 && validWords.length <= 120) {
    qualityScore += 40;
  } else if (validWords.length >= 30 && validWords.length <= 150) {
    qualityScore += 25;
  } else {
    qualityScore += 10;
  }
  
  // Pangram count: 1-5 is ideal
  if (pangrams.length >= 1 && pangrams.length <= 5) {
    qualityScore += 30;
  } else if (pangrams.length <= 10) {
    qualityScore += 15;
  }
  
  // Score range: 150-350 is ideal
  if (maxScore >= 150 && maxScore <= 350) {
    qualityScore += 30;
  } else if (maxScore >= 120 && maxScore <= 450) {
    qualityScore += 20;
  } else {
    qualityScore += 10;
  }
  
  return { score: qualityScore, reason: 'Valid puzzle' };
}

/**
 * Generate the daily puzzle
 */
export function generateDailyPuzzle(seed = getTodaySeed()) {
  const random = new SeededRandom(seed);
  
  // Use imported JSON data directly (already arrays of strings)
  const allWords = allWordsData.map(w => w.toUpperCase());
  const pangrams = pangramsData.map(p => p.toUpperCase());
  
  console.log(`Using ${allWords.length} words and ${pangrams.length} pangrams`);
  
  let bestPuzzle = null;
  let bestQuality = { score: 0 };
  let attempts = 0;
  const maxAttempts = 50; // Try up to 50 random pangrams
  
  // Try multiple pangrams to find a good puzzle
  const shuffledPangrams = random.shuffle(pangrams);
  
  for (let i = 0; i < Math.min(maxAttempts, shuffledPangrams.length); i++) {
    const pangram = shuffledPangrams[i];
    attempts++;
    
    try {
      const puzzle = generatePuzzleFromPangram(pangram, allWords);
      const quality = evaluatePuzzleQuality(puzzle);
      
      if (quality.score > bestQuality.score) {
        bestQuality = quality;
        bestPuzzle = puzzle;
      }
      
      // If we found a great puzzle (score >= 80), use it
      if (quality.score >= 80) {
        console.log(`Found great puzzle from "${pangram}" after ${attempts} attempts`);
        console.log(`Quality: ${quality.score}, Words: ${puzzle.wordCount}, Pangrams: ${puzzle.pangrams.length}, Max Score: ${puzzle.maxScore}`);
        return bestPuzzle;
      }
    } catch (error) {
      console.error(`Error processing pangram "${pangram}":`, error);
    }
  }
  
  // Return the best puzzle we found
  if (bestPuzzle) {
    console.log(`Found puzzle from "${bestPuzzle.sourcePangram}" after ${attempts} attempts`);
    console.log(`Quality: ${bestQuality.score}, Words: ${bestPuzzle.wordCount}, Pangrams: ${bestPuzzle.pangrams.length}, Max Score: ${bestPuzzle.maxScore}`);
    return bestPuzzle;
  }
  
  // Fallback: just use the first pangram if nothing worked
  console.warn('Using fallback puzzle');
  return generatePuzzleFromPangram(shuffledPangrams[0], allWords);
}

/**
 * Generate puzzle for a specific date
 */
export function generatePuzzleForDate(date) {
  const seed = getDateSeed(date);
  return generateDailyPuzzle(seed);
}

/**
 * Get today's puzzle
 */
export function getTodaysPuzzle() {
  return generateDailyPuzzle(getTodaySeed());
}

/**
 * Preview upcoming puzzles (for testing)
 */
export function previewUpcomingPuzzles(days = 7) {
  const puzzles = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const puzzle = generatePuzzleForDate(date);
    puzzles.push({
      date: date.toISOString().split('T')[0],
      ...puzzle
    });
  }
  
  return puzzles;
}