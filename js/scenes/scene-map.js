// js/scenes/scene-map.js
// The only slide that may show a 3D scene is the cover (slide 1). Slides 2-18 use static images only.
// Each scene has a 2D image fallback that stays visible whenever WebGL is unavailable or fails.

export const SCENE_BY_SLIDE_NUMBER = Object.freeze({
  1: 'coverEarth',
});

export const SCENE_NAMES = Object.freeze(Object.values(SCENE_BY_SLIDE_NUMBER));
