// Gesichtsposition je Pose (Anteile der Bildbreite/-höhe), von Hand vermessen am 19.12.2026.
// c = Gesichtsmitte x, w = Breite (Bagger: Führerhaus, Bulle: Brille), ey = Augenhöhe y
export const POSE_META: Record<string, {c: number; w: number; ey: number; W: number; H: number}> = {
  bagger_explain: {c: 0.345, w: 0.45, ey: 0.33, W: 1400, H: 1151},
  bagger_hint: {c: 0.42, w: 0.4, ey: 0.39, W: 1400, H: 1096},
  bagger_point: {c: 0.415, w: 0.43, ey: 0.34, W: 1400, H: 1250},
  bagger_shock: {c: 0.58, w: 0.24, ey: 0.39, W: 1000, H: 720},
  bagger_talk: {c: 0.385, w: 0.39, ey: 0.35, W: 1000, H: 907},
  bagger_think: {c: 0.53, w: 0.58, ey: 0.29, W: 1319, H: 1400},
  bagger_up: {c: 0.45, w: 0.4, ey: 0.35, W: 1400, H: 1260},
  bagger_worried: {c: 0.44, w: 0.5, ey: 0.38, W: 1400, H: 1170},
  bulle_crossed: {c: 0.51, w: 0.274, ey: 0.44, W: 1337, H: 1400},
  bulle_down: {c: 0.54, w: 0.218, ey: 0.17, W: 975, H: 1200},
  bulle_explain: {c: 0.39, w: 0.208, ey: 0.25, W: 1400, H: 1232},
  bulle_point: {c: 0.53, w: 0.26, ey: 0.22, W: 755, H: 1200},
  bulle_serious: {c: 0.52, w: 0.29, ey: 0.26, W: 810, H: 1038},
  bulle_shock: {c: 0.41, w: 0.28, ey: 0.22, W: 733, H: 1199},
  bulle_talk: {c: 0.41, w: 0.232, ey: 0.22, W: 887, H: 1200},
  bulle_think: {c: 0.54, w: 0.22, ey: 0.23, W: 868, H: 1200},
  bulle_up: {c: 0.49, w: 0.223, ey: 0.24, W: 559, H: 815},
  bulle_worried: {c: 0.44, w: 0.259, ey: 0.24, W: 1365, H: 1361},
  bulle_you: {c: 0.57, w: 0.197, ey: 0.29, W: 1400, H: 1065},
};
