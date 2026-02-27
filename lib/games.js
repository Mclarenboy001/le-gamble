// ===== CARD UTILITIES =====
const SUITS = ['♠', '♥', '♦', '♣'];
const VALUES = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

export function createDeck(numDecks = 1) {
  const deck = [];
  for (let d = 0; d < numDecks; d++) {
    for (const suit of SUITS) {
      for (const value of VALUES) {
        deck.push({ suit, value, color: (suit === '♥' || suit === '♦') ? 'red' : 'black' });
      }
    }
  }
  return shuffle(deck);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cardValue(card, aceHigh = true) {
  if (['J','Q','K'].includes(card.value)) return 10;
  if (card.value === 'A') return aceHigh ? 11 : 1;
  return parseInt(card.value);
}

export function handValue(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    if (c.value === 'A') { aces++; total += 11; }
    else total += cardValue(c);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

// ===== BLACKJACK AI =====
export function blackjackAI(dealerHand, playerHand, deck) {
  // AI plays standard dealer rules: hit until 17+
  let hand = [...dealerHand];
  let d = [...deck];
  while (handValue(hand) < 17) {
    hand.push(d.pop());
  }
  return { hand, deck: d };
}

// ===== POKER HAND EVALUATION =====
export function evaluatePokerHand(cards) {
  const values = cards.map(c => VALUES.indexOf(c.value));
  const suits = cards.map(c => c.suit);
  const valueCounts = {};
  values.forEach(v => valueCounts[v] = (valueCounts[v] || 0) + 1);
  const counts = Object.values(valueCounts).sort((a,b) => b-a);
  const isFlush = suits.every(s => s === suits[0]);
  const sortedVals = [...values].sort((a,b) => a-b);
  const isStraight = sortedVals.every((v,i) => i === 0 || v === sortedVals[i-1]+1) ||
    JSON.stringify(sortedVals) === JSON.stringify([0,1,2,3,12]); // A-2-3-4-5

  if (isFlush && isStraight && sortedVals[4] === 12) return { rank: 9, name: 'Royal Flush' };
  if (isFlush && isStraight) return { rank: 8, name: 'Straight Flush' };
  if (counts[0] === 4) return { rank: 7, name: 'Four of a Kind' };
  if (counts[0] === 3 && counts[1] === 2) return { rank: 6, name: 'Full House' };
  if (isFlush) return { rank: 5, name: 'Flush' };
  if (isStraight) return { rank: 4, name: 'Straight' };
  if (counts[0] === 3) return { rank: 3, name: 'Three of a Kind' };
  if (counts[0] === 2 && counts[1] === 2) return { rank: 2, name: 'Two Pair' };
  if (counts[0] === 2) return { rank: 1, name: 'Pair' };
  return { rank: 0, name: 'High Card' };
}

// ===== ROULETTE =====
export function spinRoulette() {
  return Math.floor(Math.random() * 37); // 0-36
}

export function rouletteResult(number, bet) {
  const red = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  const isRed = red.includes(number);
  const isBlack = number !== 0 && !isRed;

  let multiplier = 0;
  switch (bet.type) {
    case 'number': if (bet.value === number) multiplier = 36; break;
    case 'red': if (isRed) multiplier = 2; break;
    case 'black': if (isBlack) multiplier = 2; break;
    case 'odd': if (number !== 0 && number % 2 !== 0) multiplier = 2; break;
    case 'even': if (number !== 0 && number % 2 === 0) multiplier = 2; break;
    case 'low': if (number >= 1 && number <= 18) multiplier = 2; break;
    case 'high': if (number >= 19 && number <= 36) multiplier = 2; break;
    case 'dozen1': if (number >= 1 && number <= 12) multiplier = 3; break;
    case 'dozen2': if (number >= 13 && number <= 24) multiplier = 3; break;
    case 'dozen3': if (number >= 25 && number <= 36) multiplier = 3; break;
  }
  return multiplier;
}

// ===== BACCARAT =====
export function baccaratCardValue(card) {
  if (['J','Q','K','10'].includes(card.value)) return 0;
  if (card.value === 'A') return 1;
  return parseInt(card.value);
}

export function baccaratHandValue(cards) {
  return cards.reduce((sum, c) => sum + baccaratCardValue(c), 0) % 10;
}

export function playBaccarat(deck) {
  const d = [...deck];
  const player = [d.pop(), d.pop()];
  const banker = [d.pop(), d.pop()];

  let playerVal = baccaratHandValue(player);
  let bankerVal = baccaratHandValue(banker);

  // Natural
  if (playerVal >= 8 || bankerVal >= 8) {
    const winner = playerVal > bankerVal ? 'player' : bankerVal > playerVal ? 'banker' : 'tie';
    return { player, banker, playerVal, bankerVal, winner, deck: d };
  }

  // Player draws
  if (playerVal <= 5) player.push(d.pop());

  // Banker draws
  playerVal = baccaratHandValue(player);
  bankerVal = baccaratHandValue(banker);
  const playerThird = player[2];

  if (banker.length === 2) {
    if (bankerVal <= 5) {
      if (!playerThird || (bankerVal <= 2) ||
        (bankerVal === 3 && baccaratCardValue(playerThird) !== 8) ||
        (bankerVal === 4 && [2,3,4,5,6,7].includes(baccaratCardValue(playerThird))) ||
        (bankerVal === 5 && [4,5,6,7].includes(baccaratCardValue(playerThird))) ||
        (bankerVal === 6 && [6,7].includes(baccaratCardValue(playerThird)))) {
        banker.push(d.pop());
      }
    }
  }

  playerVal = baccaratHandValue(player);
  bankerVal = baccaratHandValue(banker);
  const winner = playerVal > bankerVal ? 'player' : bankerVal > playerVal ? 'banker' : 'tie';
  return { player, banker, playerVal, bankerVal, winner, deck: d };
}

// ===== SPIN WHEEL =====
export function spinWheel() {
  const prizes = [
    { label: '1 Chip', chips: 1, weight: 30 },
    { label: '2 Chips', chips: 2, weight: 25 },
    { label: '5 Chips', chips: 5, weight: 20 },
    { label: '10 Chips', chips: 10, weight: 12 },
    { label: '25 Chips', chips: 25, weight: 7 },
    { label: '50 Chips', chips: 50, weight: 4 },
    { label: '100 Chips', chips: 100, weight: 1 },
    { label: 'Ad Skip', chips: 0, adSkip: true, weight: 1 },
  ];
  const totalWeight = prizes.reduce((s, p) => s + p.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const prize of prizes) {
    rand -= prize.weight;
    if (rand <= 0) return prize;
  }
  return prizes[0];
}
