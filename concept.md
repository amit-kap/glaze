---
name: Glaze
version: 1.2.1
repo: https://github.com/amit-kap/glaze
---

# Glaze

> A React component library for designers and developers, with Glaze Studio to restyle every component from one place.

## Vision

Glaze is a React component library built on shadcn/ui and Base UI, themed entirely through CSS custom properties. One set of shared settings applies across every component; a component only diverges through a named adjustment.

Glaze Studio edits a theme against the default Nova look, previews it on the real components and exports it.

## First version

Goal: A team restyles every component from one place and ships the result.

1. Library: React components on Base UI, following shadcn/ui conventions and themed entirely through CSS custom properties.
2. Nova: the one built-in theme, with light and dark modes and two densities.
3. Studio: edit a theme against Nova, see it on the real components and export it.
4. CLI: `npx @amit-kap/glaze init` installs the package, and `--config` applies an exported theme.
5. Showcase and Storybook: one tile and one story for every component.
