---
title: Launcher
summary: "A small launcher that installs, updates and runs the game on Linux and Windows, from releases signed in CI. Any version can be pinned or rolled back, nothing is tracked, and signing in is shared with the game."
years: 2026–
role: Architect and director, solo
group: terraverse
order: 8.3
links:
  - label: Install
    href: https://terraverse.arclabs.it/docs/install
  - label: Source
    href: https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/launcher
  - label: Releases
    href: https://github.com/artificial-cognition-laboratories/terraverse/releases
media:
  - image: terraverse-launcher-hero
    caption: "The launcher: one button, always the latest build."
  - image: terraverse-launcher-versions
    caption: "Every release, with its notes. Any version can be pinned."
  - image: terraverse-launcher-settings
    caption: "Settings: beta builds, what happens when the game starts, storage."
---

## Why a separate launcher

A game that updates itself has a problem: the thing that lets a player roll back must not break with a bad build. One process also can't hold two builds of the engine. So the launcher is its own small program ([the plan](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/launcher.md)). Switching version is quit, pick, relaunch.

It shows versions, not worlds. Choosing, creating and upgrading worlds live in the game.

## What it does

- **One button.** Play launches the newest version, or one you've pinned. Install, progress, cancel, play, retry: the button follows the state.
- **Every version, with its notes.** Betas are listed too; a setting decides whether Play takes them.
- **Installs that can't half-finish.** Downloads stream with progress and resume, are checked against their SHA-256, unpack beside the old version, then swap in with a rename. A version is complete or absent.
- **Crashes told from quits** by the exit code. After a crash, a report dialog; nothing is sent unless the player sends it.
- **No usage data.** Crash reports only, sent by the player.

## Releases you can trust

Every release is [a GitHub release](https://github.com/artificial-cognition-laboratories/terraverse/releases) carrying a manifest that CI signs; the launcher checks the signature against the key the game trusts before it believes anything in it. A manifest names the least launcher that can run a version, so an old launcher says "update the launcher" instead of failing strangely.

On Linux, the site's download button copies one line, `curl -fsSL https://terraverse.arclabs.it/install.sh | sh`, which [fetches the launcher](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/apps/game/scripts/release/install.sh), checks it against its own signed manifest, adds a menu entry and a `terraverse` command, and opens it. The install script has its own test, run before a release goes out.

The game has shipped 39 releases since 24 October, each with its notes, and the launcher 15 of its own.

## How it's built

[Tauri](https://tauri.app): the system's own webview and [a small Rust backend](https://github.com/artificial-cognition-laboratories/terraverse/tree/master/apps/launcher/src-tauri/src), a module per concern (settings, installed versions, the manifest, installing, launching, the account), each with its tests. The page is Vue on the game's own kit, theme and fonts, so it looks like the game because it's built from the same parts.

Signing in uses the same ArcLabs device sign-in and the same key file as the game, so signing in either place signs in both. That's one protocol implemented twice, in Rust and in C++, so both are held to the same endpoints and tested against ArcLabs.

[One folder on disk](https://github.com/artificial-cognition-laboratories/terraverse/blob/master/.agents/planning/home.md) is laid out the same by every program that reads it: the engine, `terra` and the launcher. Installed builds and builds from source never share it, so working on the game can never damage a player's worlds.
