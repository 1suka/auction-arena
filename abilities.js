// Ability database (Stage 3 subset: 20 of the 40 required; add the rest in the same shape).
const A = (id,name,rarity,price,cd,dmg,desc)=>({id,name,rarity,price,cd,dmg,desc});
export const ABILITIES = [
  A('punch','Basic Punch','common',1,1,8,'Fast melee strike.'),
  A('qdash','Quick Dash','common',1,4,0,'Short burst forward.'),
  A('fireball','Small Fireball','common',2,3,12,'Flame bolt.'),
  A('sshield','Short Shield','common',2,8,0,'Blocks damage for 2s.'),
  A('kick','Power Kick','common',2,4,14,'Knocks target back.'),
  A('shield','Shield','rare',3,10,0,'Absorbs 30 damage.'),
  A('heal','Healing','rare',4,14,-30,'Restore 30 HP.'),
  A('djump','Double Jump','rare',3,0,0,'Jump again in midair.'),
  A('blast','Energy Blast','rare',4,6,22,'Piercing beam.'),
  A('speed','Speed Boost','rare',3,12,0,'+40% speed for 5s.'),
  A('tp','Teleportation','epic',6,10,0,'Blink to aim point.'),
  A('invis','Invisibility','epic',6,16,0,'Hidden for 4s.'),
  A('ice','Ice Prison','epic',7,14,10,'Freezes target 2s.'),
  A('fstorm','Fire Storm','epic',7,15,30,'Burning zone.'),
  A('tdash','Thunder Dash','epic',6,8,20,'Dash that shocks.'),
  A('mjolnir','Mjolnir','legendary',10,12,45,'Lightning hammer.'),
  A('meteor','Meteor Strike','legendary',10,18,55,'Delayed area blast.'),
  A('time','Time Control','legendary',9,25,0,'Slows all enemies 3s.'),
  A('hole','Black Hole','legendary',9,20,25,'Pulls players inward.'),
  A('dragon','Dragon Transformation','legendary',10,30,40,'Become a dragon 8s.'),
];
