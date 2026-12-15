// Authoritative auction state machine. All money/ability rules live HERE, never on the client.
import { ABILITIES } from './abilities.js';
export const START_BUDGET = 20, ROUNDS = 11, MAX_ABILITIES = 5, BID_SECONDS = 15;

export class Auction {
  constructor(players, rng = Math.random) {
    this.rng = rng; this.round = 0; this.current = null; this.history = [];
    this.players = new Map(players.map(id => [id, { budget: START_BUDGET, abilities: [] }]));
    this.deck = [...ABILITIES].sort(() => rng() - .5); // shuffled, no repeats
    this.deck = this.deck.concat([...ABILITIES].sort(() => rng() - .5));
  }
  nextRound() {
    if (this.round >= ROUNDS) return null;
    const ability = this.deck[this.round++];
    this.current = { ability, bid: ability.price - 1, bidder: null, passed: new Set(), skipped: new Set() };
    // Players who cannot afford the start price or hold 5 abilities auto-pass (no free abilities).
    for (const [id, p] of this.players)
      if (p.budget < ability.price || p.abilities.length >= MAX_ABILITIES) this.current.passed.add(id);
    return this.current;
  }
  bid(id, amount, recipient = id) {
    const c = this.current, p = this.players.get(id);
    if (!c || !p) return 'no_auction';
    if (c.passed.has(id)) return 'already_passed';
    if (!Number.isInteger(amount) || amount <= c.bid) return 'bid_too_low';
    if (amount > p.budget) return 'insufficient_funds';
    const r = this.players.get(recipient);
    if (!r || r.abilities.length >= MAX_ABILITIES) return 'bad_recipient';
    c.bid = amount; c.bidder = id; c.recipient = recipient; return 'ok';
  }
  pass(id) {
    const c = this.current; if (!c || !this.players.has(id)) return 'no_auction';
    if (id === c.bidder) return 'leader_cannot_pass'; // leader stays in until outbid
    c.passed.add(id); return 'ok';
  }
  // Ends when every player except the leader has passed (or everyone passed with no bids).
  isOver() {
    const c = this.current; if (!c) return false;
    const active = [...this.players.keys()].filter(id => !c.passed.has(id) && id !== c.bidder);
    return active.length === 0;
  }
  resolve() {
    const c = this.current; let result = { ability: c.ability, winner: null, price: 0 };
    if (c.bidder) {
      this.players.get(c.bidder).budget -= c.bid;
      this.players.get(c.recipient).abilities.push(c.ability.id);
      result = { ability: c.ability, winner: c.bidder, recipient: c.recipient, price: c.bid };
    } // else discarded
    this.history.push(result); this.current = null; return result;
  }
  snapshot() {
    return { round: this.round, rounds: ROUNDS, history: this.history,
      players: Object.fromEntries([...this.players].map(([k, v]) => [k, v])),
      current: this.current && { ability: this.current.ability, bid: this.current.bid,
        bidder: this.current.bidder, passed: [...this.current.passed] } };
  }
}
