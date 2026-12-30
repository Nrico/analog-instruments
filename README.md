![Four of the instruments: slide rule, abacus, E6B flight computer and Napier's bones](images/instruments.webp)

# Analog Instruments

Working copies of the tools people used to calculate and navigate before electronics. You slide the rule, push the beads, turn the brass rings and sight the stars, and the answer shows up where it would on the real thing.

### [Open the cabinet](https://nrico.github.io/analog-instruments/)

It runs in any modern browser, with nothing to install.

## The instruments

| Instrument | How it works | Worked example |
|---|---|---|
| [**Abacus**](https://nrico.github.io/analog-instruments/abacus.html) | A Japanese soroban with thirteen rods. A bead counts when it touches the beam. | Totaling a grocery receipt |
| [**Slide rule**](https://nrico.github.io/analog-instruments/slide-rule.html) | Adding lengths on logarithmic scales multiplies the numbers. | A road trip at 58 mph |
| [**Napier's bones**](https://nrico.github.io/analog-instruments/napiers-bones.html) | Numbered rods turn long multiplication into adding along diagonals. | Paying at the pump |
| [**Nomogram**](https://nrico.github.io/analog-instruments/nomogram.html) | Lay a straightedge across two scales and read the answer on the third. | Distance driven, and two water sources |
| [**Galileo's sector**](https://nrico.github.io/analog-instruments/sector.html) | A hinged compass that scales lengths and areas with similar triangles. | Marking a lunch stop on a road map |
| [**E6B flight computer**](https://nrico.github.io/analog-instruments/e6b.html) | The circular slide rule pilots use for speed, time and distance. | Taos to Albuquerque at 58 mph |
| [**Planimeter**](https://nrico.github.io/analog-instruments/planimeter.html) | Trace an outline, and a rolling wheel measures the area inside. | How much grass seed for the lawn |

### Sky and navigation

| Instrument | How it works | Worked example |
|---|---|---|
| [**Astrolabe**](https://nrico.github.io/analog-instruments/astrolabe.html) | A stereographic projection of the sky with a rotating star map (rete) and rule. | Summer solstice over Taos |
| [**Sextant**](https://nrico.github.io/analog-instruments/sextant.html) | Double-reflection mirrors bring the Sun or a star down to kiss the sea horizon. | Finding your latitude at sea at noon |
| [**Quadrant**](https://nrico.github.io/analog-instruments/quadrant.html) | A quarter circle with a swinging plumb line and inlaid shadow square. | Measuring a tower with the shadow square |
| [**Cross-staff**](https://nrico.github.io/analog-instruments/cross-staff.html) | Slide a crosspiece along a cotangent scale until it spans horizon to star. | Sighting Polaris off the Azores |
| [**Nocturnal**](https://nrico.github.io/analog-instruments/nocturnal.html) | Peer at Polaris and align the brass arm with the Big Dipper’s Pointers. | Telling time on an October night |
| [**Sundial**](https://nrico.github.io/analog-instruments/sundial.html) | A horizontal dial laid out for your latitude, with Equation of Time and gnomon profile. | A horizontal sundial for Taos (36.4°N) |
| [**Armillary sphere**](https://nrico.github.io/analog-instruments/armillary-sphere.html) | Orbitable 3D brass rings for the equator, tilted ecliptic, tropics and local horizon. | Why summer days are long and winter days are short |

Each worked example goes one step at a time and moves the instrument for you, so you can see why the answer lands where it does. They suit a classroom as well as a curious evening.

The cabinet also lists 23 more instruments that aren't built yet, from a carpenter's square to a storm glass.

These are for learning. Please don't plan a real flight with the E6B or navigate a ship by browser sextant.

## Run it yourself

Download this repository and open `docs/index.html`. Everything is plain HTML, CSS and JavaScript, one page per instrument, with no build step. The lettering (IM Fell English and Spectral) comes from Google Fonts, and the pages fall back to Georgia without it.

To add an instrument, copy one of the pages. `walkthrough.js` runs the worked examples: each step is some text and a function that sets the instrument.

## License

[MIT](LICENSE)
