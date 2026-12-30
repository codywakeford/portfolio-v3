---
title: Launcher
summary: "A small app that installs the game, keeps it up to date and gets you into it. Every version, its notes, your settings and your friends, before the game has even opened."
years: 2026–
role: Creator, solo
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
    caption: "One button."
  - image: terraverse-launcher-versions
    caption: "Every release, with its notes."
  - image: terraverse-launcher-settings
    caption: "Settings: beta builds, what happens when the game starts, storage."
---

## What it does

Press Play. If the game isn't installed, or there's a newer version, it sorts that out first.

- **Versions.** Install any release, read what changed in it, and switch between them. Turn on betas to get new builds early.
- **Downloads.** Stop one and [carry on later](https://github.com/artificial-cognition-laboratories/terraverse/blob/925326c18a83382859d96802b5cd2db3f6881b4a/apps/launcher/src-tauri/src/install.rs) from where it got to. Each is checked before it's installed.
- **Friends.** Sign in, add people, see who's playing, and join a friend's world straight from the launcher.
- **Settings.** Choose what the launcher does when the game starts, and whether old versions are kept.
- **Help.** If the game crashes, it offers to send a report, and nothing is sent unless you say so.

## How it's built

It's a small [Tauri](https://tauri.app) app for Windows and Linux: Rust underneath, Vue on top. It uses the same theme and components as the game's own menus, so the friends list in the launcher is the friends list in the game.
