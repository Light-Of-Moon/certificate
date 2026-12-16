# Certificate collection

Open `index.html` in a browser, or publish this directory with GitHub Pages.

The homepage opens with the certificate collection. The “Want to know more?” link opens `story.html`. The story contains seven individually navigable chapters. Text and evidence links live in `story.html`; `story.js` updates the constellation as you select chapters. Individual moments are linkable, for example `story.html#story-5` for CORELiA.

All documents and previews are stored in `assets/`. Collection entries are defined in `data.js`.

The interactive moon uses a 192-frame time-lapse from [Moon Phase and Libration, 2025](https://svs.gsfc.nasa.gov/5415/) by NASA’s Scientific Visualization Studio. Ernie Wright created the visualization using Lunar Reconnaissance Orbiter data. The fallback JPEG filenames in `assets/moon/` retain the original frame numbers.

The silent video follows one lunar cycle from new moon to new moon at 30 fps. On the homepage, each click advances 24 frames (0.8 seconds). The homepage starts at frame 96, which uses the same full moon as the poster and reduced-motion image, NASA frame 1023.

The story uses symbolic phases starting with a waxing crescent. Moving to the next chapter advances the animation. Jumping ahead, moving backward, and reduced motion use matching stills.
