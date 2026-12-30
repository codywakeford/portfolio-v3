# Sprint 25: the game on a phone

_Planned and built 2026-12-30._

The aim: as good on a phone as on a keyboard, not a cut-down version. The flight's rules stay the same; what
changes is how you steer, how much you see, and how the pad is laid out.

## What's in the way today

- Under 900px the pad is hidden, and says it needs a keyboard.
- Steering is four on/off keys (`Input` in `flight/physics.ts`). Thumbs and tilt both want "a little left".
- **A phone can't see far enough sideways.** At 4.5 px a metre, 390px shows 43 m either side of the rocket; a 1440px
  window shows 160 m. A hard wall's way through can be 46 m off the line (`flight/patterns.ts`): off the screen.
- The tree is bought from by hovering, then clicking. A finger can't hover.
- The keys line, the panels and the gauges are laid out for a wide window.
- A phone's address bar sliding away resizes the window, which would rebuild the scene mid-flight.

## Decided

1. **Steering becomes one number, -1 to 1.** Keys give -1, 0 or 1, so the desktop doesn't change. Thumb and tilt
   give anything between.
2. **Thumb first, tilt as a choice.** Hold anywhere on the left and slide: the further, the harder it turns; let go
   and it's straight. A rocket is always toppling, so flying is small quick corrections, which a thumb does well. Tilt
   lags a little, moves the screen you're dodging on, needs a permission on iPhones, and fails lying down. Both are
   built, since they feed the same number, and compared on a real phone before one is made the default.
3. **Buttons only when they do something.** Dash left and right once there are jets; Drop, large, in the staging
   window; throttle once an engine has one. The first rocket needs none: hold and slide.
4. **The turret aims itself on a phone.** Both thumbs are busy.
5. **Pull the camera back:** about 3.5 px a metre on a 390px screen, so 56 m either side, and hold the rocket a little
   higher, clear of the thumbs. The rules place the sky by what's in sight, so check they stay fair.
6. **Portrait.** It's how a phone is held to read the page, and a rocket goes up.

## Steps

1. **Fly.** Steering as a number, the thumb, the camera, Launch, a way back. The first rocket only. Played on a real
   phone before going on: if this isn't fun, nothing after it matters.
2. **Tilt**, beside it, asked for by a tap; level is however the phone's held at launch.
3. **The other controls:** dash, drop, throttle, the turret's own aim.
4. **The HUD:** height and coins on top, slim gauges, no keys line, clear of the notch and the home bar.
5. **The pad:** what you have and Launch in one bar at the foot; the rocket's figures in a sheet that slides up.
6. **The tree:** full screen, dragged about; a tap shows a node's card, and a button on the card buys.
7. **Smooth:** the window's size held during a flight, a pause when the tab's left, 60 frames a second on a
   mid-range Android.

## Done when

- Someone new can launch, steer and catch a coin on a phone without being told how.
- Every way through a pattern is on the screen in time to reach it.
- The desktop flies exactly as it did.

## Built

All seven steps. What came out differently from the plan:

- **The thumb goes anywhere**, not only on the left, so either hand can fly.
- **A phone turned on its side** waits, and asks to be turned back: there's no sky over the rocket that way up.
- **Tall rockets are drawn smaller still** on a phone, or the Moonshot fills the sky it's flown through.
- **The canvas is as tall as the window ever gets**, so the address bar sliding away doesn't paint the land again.

Checked:

- The desktop's flights match the last version's exactly: 30 flights under random keys, no difference.
- The same autopilot, seeing only what's on its screen, is hit about as often a minute on a phone as on a desktop.
- Launching, steering, tilting, dropping a stage, buying a part and pausing, all by touch in an emulated phone.

Not checked: a real phone. How the thumb and the tilt feel, an iPhone's permission for tilt, and its frame rate.
