# Sprint 22: icons you can read, rockets that differ

_Planned 2026-12-28. Built as part of [sprint 24](sprint-24.md), which changed some of it._

The launch scene is there. This does the same for what comes up over the rocket: every icon says what
it is, the tree is small enough to take in, and choosing a specialist changes how you play.

## What's wrong now

- **The starter holds nearly everything.** The junk rocket's tree has 52 parts and 11 rockets. A first
  specialist's has 3 to 5 parts. The choice you work towards opens the smallest tree in the game.
- **Specialists share their gear.** Fuel, computer, defence and jets are fitted to every rocket at once
  (`fit.ts`), so a Brute flies with the Needle's jets.
- **It advertises what isn't there.** Eight rockets are the same grey "?", and nine parts are planned,
  most of them saying "Coming". To a visitor that reads as unfinished.
- **What you own looks switched off.** A part you've outgrown is dimmed, dashed and says "Fit", so a
  finished tree is mostly dead boxes.
- **The icons don't share a hand.** Some are the rocket's art shrunk until it's grey; the rest are
  placeholder boxes and rings. The bumper, bubble, kitchen timer and reaction wheel are all circles.

## 1. The remap

The backyard teaches the basics. Everything clever moves to the specialist it suits.

**Backyard: 52 parts to 28**

| Branch | Parts |
|---|---|
| Nose | bucket, cone, ogive |
| Fins | planks, aluminium fins |
| Body | barrel, drum, water tank, aluminium tube |
| Engine | holey can, bell, big motor |
| Boosters | fireworks, bundles, decoupler |
| Computer | timer, 20 Hz board, radar |
| Fuel | black powder, cast grain, bigger cans |
| Defence | bumper, spring bumper |
| Jets | side vents, cold gas |
| Money | magnet, decals, insurance |

**The three specialists.** The other 24 move out, and each lineage gets its own way to earn:

| | Needle | Brute | Stack |
|---|---|---|---|
| Plays by | Slipping past things | Going through things | Going further than anything |
| Earns by | Near misses (new) | Ramming and shooting | Cargo, paid by height (new) |
| Gives up | Hull | Height | Agility |
| Moves in | spike, swept fins, 100 Hz computer, gyro, perchlorate, RCS quads, reaction wheel | ram, plating, front shield, turret, bubble, grid fins, repair kit, salvage | cluster, alcohol, hydrazine, methane, scoop, cargo bay, separation kick, more pairs, autopilot |
| Found by | aluminium fins + ogive | water tank + spring bumper | decoupler + aluminium tube |

- **A specialist's gear is its own.** What's researched in a lineage fits that lineage only; backyard
  gear still fits everything.
- **The second tier goes deeper, not wider.** Black needle, Edge, Ironclad, Steel ship, Moonshot and
  Heavy keep their trick. Some of the moved parts may settle there if a first tier gets crowded.
- **Doubles merge.** Spike and Von Kármán nose, swept and carbon fins, plating and armour: each pair
  shares a drawing or a job.
- **The eight "?" rockets go.** Their ideas live on in the specialists: the Gunship is the Brute's
  turret, the Skipper is the Needle's jets, the Hauler is the Stack's cargo.
- **Nothing unbuilt is shown.** Repair kit, salvage, cargo, kick, pairs and autopilot appear when they
  work. Cargo is built this sprint, since the Stack earns by it; the others only if there's room.

## 2. The icons

One hand-drawn set, placed pixel by pixel on one grid, for every part shown.

- **Draw what it does, not only what it is.** The magnet pulls a coin. The gyro holds a rocket upright.
  The bubble has a rocket inside it. The fuels are told apart by their flame.
- **One silhouette each.** No two share an outline. Every one must read in solid black.
- **One light, few colours.** Lit from the top left, a dark outline, three tones a colour, and a bright
  accent on the part that matters.
- **Colour by family.** Defence, fuel, jets, money and so on each own a colour, in the icon and its frame.
- **Upgrades look like upgrades.** Along a branch the same object gets better.
- The ones that already read (cone, barrel, magnet, fuel can, the rockets) keep their idea, redrawn to match.
- **The test:** the whole set on `/dev/assets` at real size with no names. Any Cody can't name gets redrawn.

## 3. The tree

- **A constellation over the rocket.** What you own is lit, what you can buy is bright, the next step is
  faint, and the rest is a star. Lines light as you buy.
- **Branches have names** at their first node, so you choose a direction before a part.
- **Outgrown parts shrink** to a small lit star on the line, still there to hover and refit.
- **One card for details,** beside the node: name, what it does, what changes, the price. Nothing else moves.
- **Doors to rockets are the landmarks:** the specialist standing at the end of its branch, with what it
  plays by, what it gives up, and that choosing it closes the others.
- **The page gives way.** Its writing fades out while the tree is open, and the panels stay in their corners.

## Order

1. The remap as data, with old saves carried over and the balance check run over every rocket.
2. The icon set, then the no-names test with Cody.
3. The tree: layout, states, card.
4. Near misses and cargo, and each specialist's feel tuned by flying it.
5. A pass over the lot at laptop and wide sizes, and a check that it holds 60 fps.

## Done when

- Someone who has never seen it can say what each specialist is for before buying one.
- No node is a guess, a duplicate or a "Coming".
- The first specialist's tree feels like more game, not less.

## From sprint 21

This takes over its steps 5 (the tree) and 6 (icons). Its step 7 changes: the panels stay blurred glass,
clearer, in the window's corners. Flight art, the rockets, the reading pages, phones and the finish are
still to do after this.

## Built just before this

- The sunset's dithered bands are back, in the sky only. They fade out where it's nearly black, so there
  are no dots behind the writing.
- The pad stands on a headland joined to the far shore, higher on the screen, with water only in front
  and to the sides.
- The panels sit in the window's bottom corners, on clearer glass with lighter words.
