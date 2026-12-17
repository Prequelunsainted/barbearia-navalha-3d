# Barbershop website with a 3D razor

**English** · [Português](README.md)

Showcase website for **L&A Carvalho Studio**, a barbershop in downtown Porto Velho, Brazil. A 3D straight razor follows the scroll: it opens, crosses the screen and slices the words "PREÇO ALTO" ("high price") before the price list appears.

**[See the live site](https://lacarvalhostudio.netlify.app)** (in Portuguese)

![Opening screen with the barbershop name and the closed 3D razor](docs/abertura.jpg)

## What it is for

People arriving from Instagram want to know three things: what the haircuts look like, how much they cost and how to book. The page answers in that order and ends in a chat with the barbershop. There is no sign-up, and the time is arranged directly with the studio.

## How it works

| Part | What it does |
|---|---|
| Opening | Name, Google rating and booking button. The razor follows the mouse or finger |
| Razor | The blade swings out of the handle as the page scrolls |
| Prices | The razor slices "PREÇO ALTO" and the list appears, with a booking button for each service |
| Haircuts | Two rows of photos that enlarge on tap |
| Reviews | Rating and excerpts from Google reviews |
| Address | Button that opens the route in Google Maps |

| The open razor | Slicing the price |
|---|---|
| ![Open razor with the brand engraved on the blade](docs/navalha-aberta.jpg) | ![Razor crossing the words PREÇO ALTO](docs/cortando-o-preco.jpg) |

![Price list with a booking button for each service](docs/tabela-de-precos.jpg)

<p>
  <img src="docs/celular-abertura.jpg" width="260" alt="Opening screen on a phone">
  <img src="docs/celular-precos.jpg" width="260" alt="Price list on a phone">
</p>

## The razor is just code

There is no 3D model file and no texture image. Everything is generated in the browser with three.js:

- **Blade:** a mesh computed point by point, with the hollow profile of a real razor and an edge thinner than the spine.
- **Steel:** polishing marks and the engraving are drawn on a `canvas`, used as color and roughness maps.
- **Reflections:** light panels around the scene slide across the metal as the razor turns.
- **Motion:** the scroll position sets the blade angle, so the animation moves back and forth with your finger.

The [`demo/`](demo) folder has this piece on its own, with a generic engraving:

```bash
python -m http.server 8000 --directory demo
```

Then open `http://localhost:8000`.

![Demo razor, open, with a generic engraving](docs/demo.jpg)

## Decisions

- **One page, no database.** The site has no login, form or payment, and stores no visitor data.
- **No animation for those who opt out.** With "reduce motion" on, the razor does not open or sway on its own.
- **Light on phones.** The 3D resolution is capped, and the razor stops being drawn once it leaves the scene.
- **Works without 3D.** If the browser lacks WebGL, the content and buttons are still there.

## Tech

HTML, CSS, JavaScript, [three.js](https://threejs.org/), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and Netlify.

## What is in this repository

The documentation, screenshots and the razor demo. The full site code and the photos of the barbershop's customers are not published here.

## Author and use

Made by **Lucas Gabriel** ([Prequelunsainted](https://github.com/Prequelunsainted)), a Computer Science student.

The demo code is open for reading and study. For commercial use, please ask me first. The L&A Carvalho Studio name and brand belong to the barbershop.
