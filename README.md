# Syed Abdullah Faisal — Engineering Portfolio

A Vite, React, and TypeScript portfolio with procedural Three.js artwork and interactive experiments. The project cards are case studies based on the supplied résumé; their 3D illustrations are stylized, not CAD reproductions. The simulation lab contains educational models rather than measurements from the hardware projects.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 5173
npm test
npm run build
```

Vite builds a static site to `dist/`. On narrow screens, with reduced motion, or without WebGL, the 3D artwork uses lightweight alternatives and the experiments remain interactive in 2D.
