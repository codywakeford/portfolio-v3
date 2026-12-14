# Sprint 13: the advancement tree

Building a rocket from parts in sockets needed a complex menu and nailing it, and most choices in it
were obvious. Instead each step is a whole rocket, bought from a tree, and its parts are upgraded on
the pad. The decision is which lineage to follow, not which socket takes what.

## Decided

- **Rockets are the tree's nodes** (`game/rockets.ts`). Each is a ship made of the parts that
  already exist, in a lineage, with a parent and a price of about 4–5 flights of its parent. A
  rocket whose art isn't drawn yet is in the tree as `ship: null`, shown as "Coming".
- **The trunk, then choice points.** Trash → Traffic cone → Aluminium are climbed in order by
  everyone. Aluminium is the first choice point: Needle, Brute or Stack. Each lineage climbs a couple
  of rockets and reaches its own choice point:
  - **Needle** (slim and quick, fragile): Dart, Sounder, then Edge (height, hydrogen) or Black
    needle (speed and handling).
  - **Brute** (steel, takes a beating): Steel can, Hopper, then Steel ship (size) or Ironclad
    (armour that ploughs through traffic).
  - **Stack** (stages, goes furthest): Two-step, Booster, then Heavy (side boosters) or Moonshot
    (a third stage).
  Real rockets inspire the shapes only: the names are generic, with no logos or branding.
- **One rule for choices** (`closer` in `game/rockets.ts`): a rocket with two or more path rockets
  over it is a choice point, and owning anything up one choice closes the others' branches. The
  hangar shows it ("Closed" comes before "Coming" or "Locked"), and a save that breaks it is refused.
  Refunds later would reopen a choice.
- **Side branches** hang off the path between choice points: more rockets of the same way (Sprint,
  Science sounder, Riveted can, Lander, Cluster, Fly-back), all planned for now. They never close
  anything.
- **Parts are upgraded on the pad** (`components/pad/Upgrades.vue`): one glass button for each
  part of the rocket on the pad, beside it, with its level pips and the next price. Hovering one marks
  the part on the rocket and shows the upgrade in the stats panel.
- **The tree opens from the rocket.** Click the rocket on the pad and the tree stands in the sky
  over it, above the tower's beacon so it never covers the pad (`components/pad/Tree.vue`, laid out
  by `crown.ts`). The trunk is a row of small rockets leading to Aluminium, over the nose. Each
  lineage stands over it in its own colour, as wide as the tips it ends in, its name over its top:
  its path stacks straight up to a choice point, where the line climbs to a diamond and runs along a
  bar into each choice, which lean apart as they go up. Side branches are smaller nodes level with
  the rocket they hang off, to the outside. Lineage rockets are drawn at twice the art's size; on a
  short screen the tree shrinks to three quarters, and the page pans up to it if it still won't fit.
  Every node draws the whole rocket and says under it what it costs, "Yours", "Flying", "Locked",
  "Closed" or "Coming". Hovering one puts it on the pad and compares its figures with what you fly;
  clicking buys it and flies it, or flies one you own. Esc or a click on the sky closes the tree.
- **Save version 4**: coins, best, owned part levels, the rockets owned and the one flown. The ship
  is derived from the rocket. A version 3 save becomes the rockets whose parts it owned, flying the
  one that matches its old ship, or the dearest.
- **Gone**: the parts drawer, the sockets, dragging, and the socket functions of `game/ship.ts`.
- **Dev**: "fill path" in the grant panel owns every built rocket the choices made so far allow,
  taking the first of any choice still open.

## Later

- Art for the planned rockets.
- Balance: a sheet of each rocket's prediction and pay, a `bun balance` report, and a dev panel of
  dials that saves to JSON.
