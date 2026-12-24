"""Shared dimensions of the freighter (metres): the model and its painted textures are built from the same numbers."""
import numpy as np
from scipy.interpolate import PchipInterpolator as P
LEN = 64.0
# distance from the nose, half width, top, bottom
_h = np.array([(0, .02, -.74, -.78), (.12, .40, -.36, -1.14), (.45, .80, .02, -1.47), (1.0, 1.20, .38, -1.80), (1.8, 1.65, .76, -2.14), (2.5, 1.95, 1.08, -2.36), (3.0, 2.12, 1.42, -2.48), (3.7, 2.32, 1.95, -2.62),
               (4.5, 2.50, 2.32, -2.73), (5.6, 2.68, 2.57, -2.82), (7.2, 2.82, 2.76, -2.88), (9.5, 2.90, 2.88, -2.90), (12, 2.9, 2.9, -2.9), (28, 2.9, 2.9, -2.9), (42, 2.9, 2.9, -2.9), (45.5, 2.87, 2.9, -2.76), (49, 2.68, 2.87, -2.28), (52.5, 2.34, 2.78, -1.60),
               (56, 1.85, 2.62, -.82), (59, 1.33, 2.40, -.10), (61.5, .85, 2.16, .55), (63, .52, 1.97, .98), (63.7, .32, 1.84, 1.22), (64, .05, 1.56, 1.50)])
half_width, top, bottom = (P(_h[:, 0], _h[:, i]) for i in (1, 2, 3))
centre = lambda y: (top(y) + bottom(y)) / 2
half_height = lambda y: (top(y) - bottom(y)) / 2
# wing by span x: leading edge, chord, height, thickness
_w = np.array([(0, 18.9, 13.4, -1.95, .135), (2.9, 20.6, 11.6, -1.80, .130), (6.3, 22.65, 9.55, -1.56, .122), (9.7, 24.7, 7.75, -1.26, .112), (14, 27.25, 6.4, -.78, .105), (19, 30.2, 4.95, -.08, .100), (24, 33.2, 3.55, .82, .096), (27.6, 35.35, 2.72, 1.58, .092)])
wing_le, wing_chord, wing_z, wing_t = (P(_w[:, 0], _w[:, i]) for i in (1, 2, 3, 4))
TIP = 27.6
ENGINE_X = 9.5
