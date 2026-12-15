import assert from 'node:assert';
import { Auction } from './auction.js';
const a = new Auction(['M','K']); a.nextRound();
const price = a.current.ability.price;
assert.equal(a.bid('M', 25), 'insufficient_funds');
a.bid('M', Math.max(price,5)); assert.equal(a.bid('K', Math.max(price,5)), 'bid_too_low');
a.bid('K', Math.max(price,5)+1); a.pass('M'); assert(a.isOver());
const r = a.resolve(); assert.equal(r.winner,'K');
assert.equal(a.players.get('M').budget, 20); // loser keeps full $20
assert.equal(a.players.get('K').budget, 20 - r.price);
let n=1; for(;a.nextRound();n++){ a.pass('M'); a.pass('K'); a.resolve(); } assert.equal(n,11);
console.log('auction tests passed');
