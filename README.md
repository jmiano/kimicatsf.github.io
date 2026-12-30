<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/kimi-primary-dark-1052.png">
    <img src="assets/kimi-primary-color-1052.png" width="360" alt="Kimi’s seafoam eyes, six freckles and hand-drawn name">
  </picture>
</p>

<p align="center">
  <a href="https://kimicatsf.com/"><strong>kimicatsf.com</strong></a> &nbsp; · &nbsp;
  <a href="https://www.instagram.com/kimicatsf/"><strong>@kimicatsf on Instagram</strong></a>
</p>

Kimi is a snow Bengal with six freckles, three on each side of his pink nose. Tap his [windowsill portrait](https://kimicatsf.com/) to make him purr.

## Explore

- [About Kimi](https://kimicatsf.com/about.html) tells the story behind his name and the number 77.
- [Pedigree](https://kimicatsf.com/pedigree.html) is the home of his family tree, coming soon.
- [Bengal Advice](https://kimicatsf.com/advice.html) shares a few ways to play indoors.
- [Favorite Products](https://kimicatsf.com/favorites.html) shows Kimi trying his toys on Instagram.
- [Race Game](https://kimicatsf.com/race.html) puts you behind the wheel of car 77. Steer with the arrow keys or tap a lane.

## Preview and edit

Open [index.html](index.html) locally, or serve the repository root with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the preview](http://127.0.0.1:8000/). The site uses static HTML, CSS and JavaScript. There is no build step.

The Seafoam palette lives in [style.css](style.css). Kimi’s name uses deep Sable brown on Milk. The website keeps this warm, light background in either system theme. On GitHub’s dark backgrounds, the README logo keeps his seafoam eyes and switches the lettering to Milk. Local font licenses cover [DM Sans](assets/DMSans-OFL.txt) and [Fraunces](assets/Fraunces-OFL.txt).

[site.js](site.js) handles the portrait and gallery. [race.js](race.js) draws the game and stores the best score in the visitor’s browser. Check the menu and game on a phone and a laptop before publishing.

## Publishing

GitHub Pages serves the root of `main`. Keep [CNAME](CNAME) in the root so updates retain the custom domain. Both [www.kimicatsf.com](https://www.kimicatsf.com/) and [kimicatsf.github.io](https://kimicatsf.github.io/) redirect to [kimicatsf.com](https://kimicatsf.com/).
