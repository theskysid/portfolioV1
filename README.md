# Siddhant Rastogi — Software Developer

A React + Vite portfolio with a editorial design with five daily color palettes, an interactive 3D sculpture, spatial project previews, scroll animation, and a persistent music player.

## Local development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`. Preview the build with `npm run preview`.

## Daily palettes

The header color control offers Ember (charcoal/copper), Tide (ink/sea glass), Moss (forest/soft gold), Cobalt (graphite/blue), and Clay (oxblood/rose). **Change daily** is the default and rotates once per visitor-local calendar day; it also updates at midnight while open and rechecks when a sleeping tab returns. Refreshing does not randomize the palette. A fixed selection stays saved locally until daily rotation is re-enabled; blocked storage falls back to an in-memory choice for the visit.

Edit `src/lib/palettes.js` to adjust colors. CSS surfaces, typography, illustrations, dialogs, the player, and the canvas sculpture share the selected palette. Palette changes preserve playback and sculpture orientation. Calendar-boundary, DST, persistence resolution, and text-contrast checks are included in the test suite.

## Motion and 3D

- The hero renders real 3D surface coordinates through a perspective projection onto Canvas 2D; it needs no WebGL or additional 3D library.
- Choose Knot, Orbit, or Core to morph the sculpture. Drag with a mouse, swipe horizontally on touch screens, or focus the canvas and use arrow keys to rotate it. Vertical touch scrolling stays native.
- Use the sculpture pause button to stop its rotation, or the page’s Motion toggle to pause ambient animation. System reduced-motion preferences are respected.
- The renderer uses fewer polygons on touch devices, caps canvas pixel density, and stops rendering while off-screen, hidden, or settled with rotation paused.
- Project previews use pointer-driven 3D tilt and layers at different depths. The page adds scroll reveals, hero parallax and animated skill transitions.

## Explore the builds

Each project now has an **Inside the build** view, also opened through the expand control on its artwork. The native dialog supports Escape, backdrop dismissal, focus restoration, and switching to the next project. Project copy and links are maintained in `src/data/projects.js`.

## Backend playground

The toolkit includes an interactive 3D system board. Select a client, service, identity, or database block to inspect it. Choose an API request or live message, then send a simulated request to follow its path and trace. The demonstration never sends network requests. Changing flows cancels the previous run, and reduced motion shows the complete result immediately.

Run the regression checks with:

```sh
node --test tests/*.test.mjs
```

## Music player

The player stays mounted outside the page sections, so playback and position survive scrolling, anchor navigation, and minimizing the card. The card starts compact and expands on demand. Drag its header to move it; focus the handle and use arrow keys for keyboard movement, Shift + arrow for larger steps, and Home or the reset button to return it to its dock. A moved card is kept within the viewport when it expands or the window resizes. Playback always starts with a visitor click. The spectrum is a visual animation, not frequency analysis of the audio.

Until audio is supplied, the three entries are explicitly labelled **Silent preview · music coming soon**. Play/pause, the animated record, seeking, track switching, and compact mode work in preview mode. Preview time loops without making sound.

To add real music:

1. Put audio files you have permission to use in `public/music/`.
2. Edit `src/data/playlist.js`: set each `src` to `/music/your-file.mp3` and update the title, artist, side, and fallback duration in seconds.
3. The player uses native audio playback when a source exists. It reads the actual duration, supports volume/mute and seeking, advances at track end, and reports loading/playback errors.

The playlist must contain at least one entry. No music is bundled or autoplayed.

## Content

Page sections live in `src/components/`. Base typography and layouts are in `src/index.css`; shared palette tokens and animation rules are in `src/cinematic.css`; the final typography, layout refinements, and palette picker are in `src/editorial.css`. Sculpture geometry and projection live in `src/lib/sculptureGeometry.js` and `src/components/KineticSculpture.jsx`. Existing project, contact, social, and résumé URLs are retained. Project source links currently point to the existing GitHub profile; replace them with repository-specific URLs when available.
