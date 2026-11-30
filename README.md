# Syed Abdullah Faisal — Engineering Portfolio

A personal portfolio for **Syed Abdullah Faisal**, a University of Waterloo electrical engineering student working across robotics, embedded systems, and control. The site brings together four engineering case studies and a browser-based simulation lab where visitors can adjust the models and see how they respond.

[Selected work](#selected-work) · [Simulation lab](#simulation-lab) · [Screenshots](#screenshots) · [Local development](#local-development) · [Deploy to Vercel](#deploy-to-vercel)

![Desktop portfolio hero with a violet orbital model alongside the introduction](docs/screenshots/portfolio-hero.png)

## What the site includes

- **Procedural 3D artwork.** The orbital hero reacts to the pointer and uses bloom to highlight its geometry. Each project has its own stylized model, and the skills section has an animated orbital display. The scenes are created in code rather than loaded as model files.
- **A filterable project index.** Browse by robotics, computer vision, or embedded systems. Cards tilt on pointer hover and open a keyboard-dismissible dialog with technical details and outcomes.
- **Three interactive simulations.** Tune two parameters per experiment, pause or resume the animation, reset to defaults, and drag to orbit the desktop 3D view.
- **Professional background.** Explore the experience and leadership timeline, Waterloo education, technical skills and certifications, and download the original résumé from the site.
- **Responsive and accessible interfaces.** Narrow screens, reduced-motion preferences, and browsers without WebGL use lightweight visuals while keeping the lab interactive in 2D. Off-screen 3D scenes stop drawing frames.

## Selected work

| Project | Focus |
| --- | --- |
| **VEX Autonomous Robotics** | Competition robot programming in C++ and PROS, including autonomous routines, PID control, and odometry. |
| **Smart Attendance System** | Real-time facial recognition and emotion analysis on Raspberry Pi using Python, OpenCV, and TensorFlow. |
| **Smart Irrigation System** | An Arduino teaching project that connects sensors, relays, and real-time monitoring. |
| **Python–Arduino Finger Tracking** | A hands-on project that connects Python finger tracking with Arduino hardware using PyFirmata. |

The case studies are based on the résumé. Their 3D illustrations are interpretive, not CAD models of the original hardware.

## Simulation lab

| Experiment | Controls | What to look for |
| --- | --- | --- |
| **PID controller** | Proportional gain and damping | How the step response approaches a target, and how damping changes overshoot. |
| **Wave interference** | Spatial frequency and amplitude | Where waves from two sources cancel or reinforce one another. |
| **Boid swarm** | Cohesion and speed limit | How neighbor-based steering changes the motion of the group. |

These are educational models, not measurements or validation results from the hardware projects.

## Screenshots

### Selected work

![Desktop project index with four filterable case studies and their procedural 3D illustrations](docs/screenshots/portfolio-projects.png)

### Simulation lab

![Wave interference experiment showing a violet 3D wireframe surface and adjustable controls](docs/screenshots/portfolio-simulations.png)

### Mobile

<img src="docs/screenshots/portfolio-mobile.png" alt="Mobile portfolio hero with stacked text, actions, and lightweight orbital illustration" width="390">

## Tech stack

| Layer | Tools |
| --- | --- |
| Application | React 19, TypeScript, Vite |
| 3D rendering | Three.js, React Three Fiber, Drei |
| Postprocessing | React Three Postprocessing, including bloom in the hero |
| Motion and styling | Framer Motion, CSS, Lucide icons |
| Typography | Locally bundled Space Grotesk, Instrument Serif, and IBM Plex Mono via Fontsource |
| Tests | Node.js built-in test runner |
| Hosting | Static Vite output; no backend or environment variables required |

## Project structure

```text
portfolio-new/
├── docs/screenshots/   # Images used in this README
├── public/            # Downloadable résumé and favicon
├── src/
│   ├── App.tsx         # Portfolio sections, filters, dialogs, and navigation
│   ├── Lab.tsx         # Experiment controls and 2D simulation views
│   ├── content.ts      # Case studies, experience, skills, and contact links
│   ├── main.tsx        # React entry point and locally bundled font imports
│   ├── physics.ts      # Simulation calculations
│   ├── scenes.tsx      # WebGL scenes, artwork, and rendering fallbacks
│   └── styles.css      # Layout, visual design, and responsive styles
├── portfolio.test.mjs # Simulation and project filter tests
└── vite.config.ts     # Vite configuration and relative asset paths
```

## Local development

Use **Node.js 22** and npm.

```sh
git clone https://github.com/Abdulcool/portfolio-new.git
cd portfolio-new
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). No API keys or environment variables are needed. Add `-- --host 0.0.0.0` to the dev command if you need to open the site from another device on your network.

### Test and build

```sh
npm test         # Run four tests covering the simulations and project filters
npm run build    # Type-check the application and build dist/
npm run preview  # Serve the production build locally
```

## Deploy to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository **Abdulcool/portfolio-new**.
2. Keep the root directory at the repository root and select the **Vite** framework preset.
3. Confirm the following settings:

   | Setting | Value |
   | --- | --- |
   | Production branch | `main` |
   | Node.js version | 22.x |
   | Install command | `npm ci` |
   | Build command | `npm run build` |
   | Output directory | `dist` |
   | Environment variables | None |

4. Select **Deploy**. Once Vercel assigns the production URL, verify the hero, simulator controls, project details, and résumé download there.

## Credits and license

- **Portfolio, résumé, and featured work:** [Syed Abdullah Faisal](https://www.linkedin.com/in/syed-abdullah-faisal/) · [GitHub](https://github.com/Abdulcool).
- **Design inspiration:** [Jerry Li’s portfolio](https://yuzeli.ca/) for the atmospheric hero and content structure, and [Bruno Simon’s portfolio](https://bruno-simon.com/) for interactive 3D on the web. The models and scenes in this repository are procedural.
- **License:** No license is specified for this repository. Third-party packages and fonts retain their respective licenses.
