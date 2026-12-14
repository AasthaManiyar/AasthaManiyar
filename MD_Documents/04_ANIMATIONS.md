# Animations

## The name

Letters near the pointer stretch, tilt and turn pink, then settle back. A wave also runs through the name when the page loads, and when it is clicked or tapped.

## Brand logos: the camera

Controlled by scrolling, so it also plays backwards.

1. The name lifts away and the cut-outs slide off the screen.
2. The camera moves to the centre and flashes once.
3. It shoots out the brand logos one by one. Each can be clicked to open the work.

## Experience timeline

A thin line draws downwards as you scroll. Each job brightens when the line reaches it.

## My Work

- Cards lean as they come in from the right, then straighten.
- On hover, a card lifts and its photos spread out.
- A clicked card grows into the full project.
- The row moves by trackpad, swipe, mouse drag, arrow buttons or arrow keys.

## Background

A grid of dots sways slowly behind the whole page and moves away from the pointer.

## Rules

- A button pauses the dots, the floating cut-outs and the record.
- Visitors who ask for reduced motion get a still page with all the same content.

## Where to change things

| What | File |
|---|---|
| Positions of cut-outs and photos | `js/site.js`, the `CUTS` and `SPOTS` lists |
| Length of the introduction | `css/site.css`, `.live .stage` height |
| Dots | `js/background.js`, `SETTINGS` |
