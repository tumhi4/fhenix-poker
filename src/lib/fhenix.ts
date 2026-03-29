// Fhenix "Serverless Poker" Client-Side Simulator
// This module visually simulates the backend FHE calculations found on the Fhenix EVM rollup.

export type CardSuite = 'Hearts' | 'Diamonds' | 'Clubs' | 'Spades';
export type CardValue = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface DecryptedCard {
  suite: CardSuite;
  value: CardValue;
  numeric: number;
}

export interface EncryptedCard {
  ciphertext: string; // The 0x hash simulating the euint8 encrypted payload
}

export interface GameState {
  aliceHand: EncryptedCard[];
  bobHand: EncryptedCard[];
  winner: 'Alice' | 'Bob' | 'Tie' | null;
  status: 'Dealing' | 'Evaluating' | 'Decrypted';
}

const SUITES: CardSuite[] = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
const VALUES: CardValue[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

// Generates a mock FHE Ciphertext
function generateCiphertext(): string {
  return `0x${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
}

function getRandomCard(): DecryptedCard {
  const vIndex = Math.floor(Math.random() * VALUES.length);
  return {
    suite: SUITES[Math.floor(Math.random() * SUITES.length)],
    value: VALUES[vIndex],
    numeric: vIndex + 2 // A = 14
  };
}

// Secret database simulating the actual EVM state holding the true values
const _backendDeckState = new Map<string, DecryptedCard>();

export async function dealEncryptedCard(): Promise<EncryptedCard> {
  const card = getRandomCard();
  const ciphertext = generateCiphertext();
  _backendDeckState.set(ciphertext, card);
  
  return { ciphertext };
}

export async function evaluateWinner(aliceCards: EncryptedCard[], bobCards: EncryptedCard[]): Promise<{
  winner: 'Alice' | 'Bob' | 'Tie';
  aliceDecrypted: DecryptedCard[];
}> {
  // Simulate FHE computation time
  await new Promise(resolve => setTimeout(resolve, 3500)); 
  
  let aliceScore = 0;
  let bobScore = 0;
  
  const aDecryptions: DecryptedCard[] = [];

  for (const c of aliceCards) {
    const dec = _backendDeckState.get(c.ciphertext);
    if(dec) {
        aliceScore += dec.numeric;
        aDecryptions.push(dec);
    }
  }

  for (const c of bobCards) {
    const dec = _backendDeckState.get(c.ciphertext);
    if(dec) bobScore += dec.numeric;
  }

  let trueWinner: 'Alice' | 'Bob' | 'Tie' = 'Tie';
  if (aliceScore > bobScore) trueWinner = 'Alice';
  if (bobScore > aliceScore) trueWinner = 'Bob';

  return {
    winner: trueWinner,
    aliceDecrypted: aDecryptions,
  };
}
