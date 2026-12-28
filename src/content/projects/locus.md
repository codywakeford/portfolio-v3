---
title: Locus
summary: "A memory you can read. Every record sits at a point in a space of named, graded properties, so it can be filtered like a database, ranked like an embedding, and merged into gist by arithmetic. A working idea, with the experiments that would prove it wrong written down first."
years: 2026–
role: Research, solo
group: arclabs
order: 2
links:
  - label: The working paper
    href: https://arclabs.it/research/locus
media:
  - image: arclabs-site-research-locus
    caption: "The working paper, on arclabs.it."
---

<Callout label="Status">Work in progress. The engine is built and tested; whether its central bet holds is not yet known. This page says which is which.</Callout>

## The problem

A mind that runs for a long time needs a memory. Ask one three questions about an agent's past week:

- *Show me every situation that was noisy, interactive and not dangerous.*
- *What does a typical Monday look like, and how unusual was this morning?*
- *Of the last ten thousand episodes, which are worth keeping?*

The two usual answers each manage part of it.

An **embedding store** turns each memory into a long list of numbers and finds memories whose numbers are close. It's good at "things like this". But its dimensions have no names, so it can't filter on a property, can't say *why* two things are close, and can't merge ten thousand episodes without a model deciding what each cluster means.

A **knowledge graph** can be queried exactly, but only along the edges someone thought to add. And merging two nodes means deciding which edges survive, which is a judgement, so again a model.

I wanted one representation that could answer all three questions cheaply, and say why.

## The move: name the dimensions

Take an embedding and change one thing: decide its dimensions in advance, and name them. `audio:emits`. `risk:threat`. `user:frustration`. Each is a graded property, a number from 0 to 1 saying how much the thing has it.

A memory's position in that space, its **coordinate**, is how much it has of every property. Formally, each axis is a fuzzy set and the coordinate is a point in the unit hypercube. The move is to use that point as the memory's *address*.

| | dimensions | example |
|---|---|---|
| **latent** space | emerge from training, unnamed | any embedding |
| **manifest** space | chosen and named in advance | Locus |

That is the whole trade. A named basis costs you a list of properties someone has to choose. It buys you queries, explanations and merging that is arithmetic, not judgement.

One rule protects it: **the space is never rotated.** Rotation mixes axes into combinations that have no names. That's what PCA and embedding training do, and it's exactly why their dimensions can't be read.

## What falls out

**Filters narrow; exactly one metric ranks.** A property query is a scan of one column ("`risk:threat` below 0.3"), close to free. Distance in the space is the single, expensive step, run last over whatever is left. That's how search has worked for decades: boolean retrieval, then scoring.

**Questions compose without features built for them.** A typical Monday is the average position of Monday's memories. How unusual this morning was is its distance from that average. And *why* is a difference, which comes back in words:

```ts
const typical = centroid(space, mondays.map(r => r.coord))
distance(space, thisMorning, typical)    // 0.69: unlike a normal Monday
difference(space, typical, thisMorning)  // [{ axis: "user:frustration", gap: -0.6 }, …]
```

<Figure caption="TODO: a query's plan beside its results. Which clause narrowed what, and why the top hit matched, in words." />

**One type does five jobs.** A *region* (a prototype and a radius) is a kind when it claims a point, novelty when no region claims it, a target when memories are merged into it, a goal when you measure distance to it (and the difference lists what's missing), and a precondition when containment decides whether a behaviour applies. Five uses of one thing is the argument that it's a primitive, not just a data structure.

**Merging degrades the right way.** Consolidation is arithmetic with one knob: an old episode collapses towards its region's centre. Precision is lost, but position is kept, so the detail fades while *something like this happened, here* survives. Episodes decaying into gist is what human memory does. Here it falls out of an average, not a design.

## Getting the maths right

The first version was mine, written before I knew the field existed, and it got one thing subtly wrong. It matched patterns with an averaging "intersect":

```
pattern = { a: 1.0, b: 1.0 }     now = { a: 1.0, b: 0 }

average  →  0.75   "75% there, getting close"
minimum  →  0.50   correct: half the pattern isn't met
```

Half the pattern unmet, and it reported three quarters. Anything triggered on that score would fire early, every time. The fix came from sixty years of fuzzy logic: a valid AND must give 0 when either side is 0, and an average doesn't (`avg(0.8, 0) = 0.4`, half-presence conjured from absence). The average was right for something else, "what's typical of both", so it was renamed for that, and a real `match` was added.

A few rules came the same way, each from a bug or a near miss:

- **Unmeasured is not zero.** "Not noisy" and "nobody asked whether it was noisy" are different facts. Distance is computed only over the axes both memories actually measured, so adding a new axis never silently shifts every existing distance.
- **No overlap throws.** "Maximally different" and "never compared" must not look the same to anything ranking results.
- **A coordinate carries its basis.** Comparing across versions of the axis list throws instead of returning a plausible number.
- **One axis, one producer.** Two sources disagreeing about one property is a drift no query could ever surface.

The tests found four real defects the design hadn't, including one I like: thresholds arrived as 64-bit floats and columns were stored as 32-bit, so `0.8` as written was slightly less than `0.8` as stored, and "at most 0.8" excluded a row holding exactly 0.8.

## What it can't do

Stating the limits is part of the design. A coordinate is a set of degrees, and some things aren't degrees.

```
"the fox jumped over the wall"   →  { fox: 1, wall: 1, jump: 0.9 }
"the wall jumped over the fox"   →  { fox: 1, wall: 1, jump: 0.9 }
```

Identical. A bag of properties loses who did what to whom, and no number of axes fixes it. Relations ("wood crafts into planks") belong in an edge table beside the space, never as axes. Counts and quantities belong in the record's payload. And it's an index, not a compression: you can't rebuild a memory from its position.

## Where it comes from

I reached this from an engineering problem: an agent's memory that couldn't explain itself. Only afterwards did I find how old the geometry is. Osgood rated words on named scales in 1957. Peter Gärdenfors gave the full theory in *Conceptual Spaces* (2000): quality dimensions, concepts as regions, prototypes at their centres. He took it far further than I had. Locus is a direct descendant.

What held conceptual spaces back for twenty-five years was never the geometry. It was measurement: placing a thousand things on sixty dimensions meant sixty thousand human judgements. A small language model now makes those judgements for a fraction of a cent each. Measuring happens once per memory; everything after it (comparing, recalling, merging, checking a goal) is ordinary arithmetic, fast, repeatable and inspectable.

## The risk, stated first

Rich Sutton's *Bitter Lesson* has seventy years of evidence behind it: methods that use computation beat methods that encode human insight. A hand-written table of axes *is* encoded human insight, and the far end of that road is Cyc: decades of authored knowledge, and no general reasoning.

The lesson is about hand-authoring the *content* of knowledge, not about having structure: AlphaZero's search was hand-designed and essential. So the fork is sharp. Hand-written axes are the first road. Axes that are *discovered* and only then named would be a learned representation you can read. Locus survives only on the second.

The proposed way to discover them comes from reinforcement learning. Two situations should share a point if and only if they unfold the same way under every action (bisimulation). So the world itself can check the axes: two situations at one coordinate that unfold differently mean an axis is missing, visible as a prediction error; an axis that never reduces prediction error is dead weight. A model proposes axes cheaply, and the world prunes them.

That's also why [Terraverse](/projects/terraverse) matters to this: an embodied agent ticking through a world writes memories whether anything asked or not, against physics it can't argue with.

## What the measurements say

Every experiment in the notebook has its prediction written down before it runs, and that includes the ones that came back badly.

**On synthetic data, testing the store and the metric:**

- **More axes help.** With 50,000 records, top-1 recall rose from 0.75 to 0.80 to 0.89 at 24, 72 and 144 axes, each carrying 20% irrelevant axes. Many named axes act like an error-correcting code: any one can be mis-measured, and the rest outvote it.
- **Patchy measurement broke it, and a filter fixed it.** With every record measured on a quarter of its axes, recall fell from 0.83 to 0.18. Refusing to rank a memory measured on less than 80% of what the query measured held recall at 0.83 on the mixed case real producers create.

**On real data, asking whether a model can do the measuring:**

- **Measuring is cheap and steady.** 200 messages from my own agent sessions, on 21 axes: 1,200 calls for $0.025. Every axis used most of its range. Measured three more times, a message kept on average 4.87 of its 5 nearest neighbours.
- **Memory to memory works; idea to memory doesn't, yet.** Given a memory's own values, the space finds it first 91% of the time among 3,052. Given only which properties a memory has, not their exact values, the right one lands around rank 90. Picking one memory out of 3,052 takes about 11.6 bits, and the commonest axes fire on nearly everything, so carry almost none.
- **On lookup, the space added nothing.** On 11 questions over 1,800 sections of Axon's docs, I removed each part of the pipeline in turn. Taking out the space changed nothing; the keyword search and a model re-ranking did all the work. Eighty-five coarse properties can't tell apart 1,800 sections about the same product, and that was never what they were for.
- **On a public benchmark, keywords won at the top.** On one LoCoMo conversation (419 turns, 150 questions), plain keyword search found an evidence turn first 23% of the time against 7% for topics. But fused, the two found it in the top 25 for 72% against 65%, and topics won exactly where the question's wording differed from the answer's ("what does Melanie do to destress").

So far the space's claimed strengths are situational ("times I was frustrated", "unlike a normal Monday", novelty), and the benchmarks run so far mostly test lookup by name. Saying that plainly is the point of keeping the notebook.

## What's next

Three experiments, each written with what would count as failure:

1. **Against embeddings, on a real task.** Fifty composed queries over real agent sessions, answers labelled by hand before anything runs, against embedding search, embeddings with a model re-ranking, and keyword search. It fails if embeddings match its precision at equal cost.
2. **The consolidation curve.** Merge 100,000 episodes into 10,000 and measure how many queries still land in the right region.
3. **Axes that earn their place.** In Terraverse, keep an axis only if it reduces prediction error. It fails if the surviving axes predict no better than a random projection of the same size. The whole bet rests on this one.

Meanwhile it runs as a memory for my own work: a hook into my coding agent that recalls relevant past sessions with every prompt, and shows me exactly what it injected.

<!-- EDIT: your part vs agents' part in the code and the paper, in one or two lines. And the start year: the earliest version ("the archive") is older than 2026, isn't it? -->
