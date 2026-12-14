# Sprint 14: the research tree

Sprint 13's tree had a whole rocket at every node and the parts upgraded beside the pad, so most of
the buying happened off the tree. Now the upgrades are the tree. Rockets are its roots and tips, and
the research between them is where the time goes. You go deep down a branch to find a rocket, and
the kind of research that finds it decides the kind of rocket.

## Decided

- **One tree, parts and rockets** (`game/tree.ts`). Every part and rocket is in it once, parents
  first, checked as the game loads. The junk rocket is the root. Over it the backyard: one branch
  for each thing it is (nose, fins, body, engine, pad, boosters), from junk up to aluminium.
- **Rockets are found at branch tips.** The nose branch finds the Needle (Dart), the body branch
  the Brute (Steel can), the boosters the Stack (Two-step). Each rocket stands at the foot of its
  own research, and its tips are the next rockets: Edge and Black needle, Ironclad and Steel ship,
  Heavy and Moonshot. Planned rockets show as "Coming".
- **Levels open the way.** A part has three levels as pips. The node over it opens once it's at the
  top of them, and a rocket opens what's over it once it's yours. Side nodes (bumper, magnet,
  radar) hang off a branch the same way and never lead on.
- **The choice is between rockets** (`rivals`, `closer`). The rockets found in one rocket's research
  are a choice: owning one closes the others and everything over them. Research below them stays
  open, so nothing you could already use is taken away. A save breaking it is refused. Refunds,
  later, would reopen a choice.
- **The ship is derived** (`game/fit.ts`). A rocket's frame, each slot swapped for the furthest part
  of it owned in that rocket's own research, so buying a nose puts it on. A researched tank or engine
  goes in every stage; rigging adds stages. The pad and the gadgets are the player's, whatever they
  fly. A rocket brings the parts of its frame that are in its own research; the rest of its frame it
  flies without owning, so nothing elsewhere in the tree is given away.
- **The upgrades panel is gone.** Everything is bought in the tree. Hovering a part previews it in
  the stats panel and traces the piece on the pad rocket.
- **Layout** (`components/pad/crown.ts`): the tree grows up from the root, each branch as wide as
  what grows over it, side nodes to the right, rockets bigger than parts. It moves off the rocket
  only as far as it must to clear the panels, and scales to fit (never under 0.75). When it still
  doesn't fit, the page pans and the words behind are veiled.
- **Save version 5**: no stored ship. Version 3 and 4 saves keep their parts and levels and the
  rockets still in the tree. A part under one owned is filled in at the top of its levels.
- **Dev "fill path"** owns everything the choices made so far allow, each part at max.

## Direction (not built)

- The late lineages are specialists: one moves well, one is strong but sluggish, one is protected.
- In space, enemies. The players fight back with auto turrets, guns, shields and "magic",
  maybe fired by keybinds, or pointed and clicked, space-invaders style. Those become research in
  the lineages that suit them.
- Each planned rocket needs art and its own research.

## Not done

- Balance: costs and the three-levels-to-open rule are first guesses (`bun balance` is still to come).
- Refunds.
