"""The exhibits' pictures (Dec 22, 2026): one photo each, cut out, greyscale with a warm paper tone, red kept where the
object is red, and a pale paper rim so it reads on the dark table. 160 px on the long side.
Photos: Adobe Stock, free tier (the numbers are in art/game/exhibits/SOURCES.md); some come from cut-outs the game already has,
and the other four heroes' own are free museum and Flickr photos, named by their file id instead of a number.
Usage, from darkroom/game: python3 -I tools/art/exhibits/make_exhibits.py <folder of <stock number or file id>.jpg> [only these ids]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SRC, ART, OUT = sys.argv[1], '../art/game', '../art/game/exhibits'
SIZE = 160

# id: (stock number, options). tol = how far from the background still counts as background; crop in fractions; dark = gamma
STOCK = {
    'bent-nail': (303365958, dict(crop=(0.17, 0.08, 0.44, 0.88), least=0.6)),
    'dice': (290856183, dict(tol=26, crop=(0.12, 0.25, 0.445, 0.83), shadow=1, cut=[(.3, .87), (.5, .915), (.63, .925), (.76, .83), (.93, .67), (1.01, .55), (1.01, 1.01), (.3, 1.01)])),
    'phone-cord': (622143590, dict(red=1)),
    'broken-glasses': (562384899, dict(tol=70, holes=1, dark=1.0)),
    'cigar-tin': (328464172, dict(dark=1.0)),
    'umbrella': (193681816, dict(dark=0.8)),
    'bus-ticket': (77455500, dict(red=1)),
    'cold-coffee': (340809335, dict(tol=9)),
    'key-ring': (563139764, dict(holes=1, dark=0.8)),
    'dog-tag': (515432687, dict(holes=1)),
    'black-glove': (405316463, dict(dark=0.75)),
    'wallet-photo': (484162257, dict()),
    'pawn-ticket': (769869971, dict(tol=12)),
    'wedding-ring': (107453684, dict(holes=1, dark=1.3)),
    'blackthorn': (251581650, dict(turn=48, crop=(0.0, 0.0, 0.5, 1.0), dark=1.4)),
    'dead-bulb': (115921896, dict(tol=9, dark=2.2, crop=(0.2, 0.05, 0.8, 0.735), cut=[(0, .6), (.17, .62), (.275, .735), (.275, .78), (0, .78)])),
    'dead-mans-shoes': (195975584, dict(dark=1.2)),
    'straight-razor': (120190228, dict()),
    'spent-bullet': (178738408, dict(crop=(0.0, 0.05, 1.0, 0.75), shadow=1)),
    'pipe-wrench': (279401426, dict(turn=40)),
    'marked-ace': (404192937, dict(red=1)),
    'sewing-kit': (977182586, dict(holes=1, least=0.2)),
    'alarm-clock': (1154495169, dict(holes=1)),
    'rolled-newspaper': (208736695, dict(tol=10, red=1)),
    'eight-ball': (1828020633, dict(dark=0.9)),
    'love-letter': (112735425, dict(red=1)),
    'compass': (190228226, dict(holes=1, red=1)),
    'hotel-key': (315824158, dict(tol=30, red=1)),
    'film-spool': (107580885, dict(circle=(0.2154, 0.317, 0.0515))),
    'leather-belt': (304507321, dict(shadow=1)),
    'chess-knight': (469310483, dict(crop=(0.55, 0.38, 0.72, 0.82), green=1, dark=0.7)),
    'firecracker': (386093563, dict(red=1)),
    # the third batch (Dec 22, up to 100)
    'binoculars': (552059172, dict(dark=0.7)),
    'dagger': (234420638, dict(turn=40, dark=0.8)),
    'hourglass': (391691330, dict(tol=9, shadow=0)),
    'horseshoe': (1148917887, dict(holes=1, dark=0.75)),
    'gramophone': (536552280, dict(holes=1)),
    'domino': (368683536, dict(tol=26)),
    'teddy-bear': (276631441, dict(tol=8, dark=1.3)),
    'pearl-necklace': (130138331, dict(holes=1, tol=14, dark=1.6)),
    'mousetrap': (78280723, dict(tol=22, shadow=1, red=1)),
    'street-lamp': (328828684, dict(holes=1, dark=0.8)),
    'perfume': (956690138, dict(tol=9)),
    'hand-mirror': (276911033, dict(tol=10, dark=1.5)),
    'corkscrew': (1695783160, dict(tol=12)),
    'evil-eye': (359093282, dict(tol=20)),
    'gas-mask': (357246506, dict(dark=0.6)),
    'skull': (502500516, dict(tol=14, shadow=1)),
    'voodoo-doll': (1746223678, dict(crop=(0.13, 0.16, 0.56, 0.9), red=1, dark=1.3, by_hand=[(0.498, 0.130), (0.524, 0.087), (0.594, 0.043), (0.699, 0.025), (0.804, 0.032), (0.883, 0.072), (0.927, 0.130), (0.927, 0.203), (0.883, 0.268), (0.787, 0.307), (0.699, 0.322), (0.650, 0.312), (0.699, 0.355), (0.769, 0.449), (0.848, 0.551), (0.855, 0.587), (0.822, 0.623), (0.769, 0.635), (0.717, 0.616), (0.673, 0.536), (0.603, 0.452), (0.577, 0.493), (0.507, 0.638), (0.469, 0.754), (0.437, 0.855), (0.393, 0.949), (0.358, 0.993), (0.297, 1.000), (0.245, 0.986), (0.240, 0.942), (0.271, 0.841), (0.301, 0.696), (0.288, 0.674), (0.262, 0.783), (0.219, 0.884), (0.175, 0.928), (0.114, 0.939), (0.061, 0.920), (0.052, 0.877), (0.105, 0.768), (0.166, 0.623), (0.227, 0.536), (0.288, 0.370), (0.219, 0.420), (0.105, 0.474), (0.061, 0.464), (0.044, 0.420), (0.070, 0.384), (0.157, 0.312), (0.271, 0.258), (0.428, 0.239), (0.476, 0.203), (0.481, 0.167)])),
    'desk-bell': (582302798, dict(crop=(0.05, 0.36, 0.95, 0.94), by_hand=[(0.448, 0.101), (0.560, 0.101), (0.557, 0.145), (0.521, 0.162), (0.521, 0.196), (0.543, 0.210), (0.557, 0.341), (0.658, 0.370), (0.756, 0.449), (0.812, 0.551), (0.824, 0.616), (0.896, 0.710), (0.903, 0.768), (0.840, 0.841), (0.700, 0.881), (0.504, 0.896), (0.308, 0.877), (0.154, 0.826), (0.087, 0.746), (0.091, 0.688), (0.154, 0.609), (0.203, 0.572), (0.238, 0.486), (0.322, 0.384), (0.451, 0.341), (0.462, 0.210), (0.483, 0.188), (0.483, 0.162), (0.451, 0.145)])),
    'suitcase': (528926452, dict(red=1)),
    'scales': (78191512, dict(holes=1)),
    'padlock': (126271921, dict(holes=1, dark=0.75)),
    'briar-pipe': (418759597, dict(red=1, dark=0.8)),
    'gavel': (291852394, dict(dark=0.75)),
    'dynamite': (1516941547, dict(red=1, dark=0.8)),
    # Dec 23, the other four heroes' own. Named files are from the Smithsonian (CC0) and Google's Open Images (CC BY 2.0): see SOURCES.md
    'police-cap': (192802151, dict(dark=0.6)),
    'ring-bell': ('NMAAHC-2014_63_63_19_001', dict(tol=14)),
    'jump-rope': ('03c38ab45e569005', dict(crop=(0.2148, 0.3221, 0.4688, 0.9370), by_hand=[(0.039, 0.911), (0.049, 0.857), (0.147, 0.669), (0.195, 0.649), (0.244, 0.641), (0.215, 0.605), (0.215, 0.581), (0.277, 0.573), (0.365, 0.581), (0.407, 0.484), (0.472, 0.383), (0.505, 0.333), (0.537, 0.302), (0.619, 0.302), (0.668, 0.333), (0.661, 0.373), (0.619, 0.433), (0.603, 0.504), (0.570, 0.554), (0.489, 0.615), (0.456, 0.645), (0.466, 0.675), (0.450, 0.736), (0.326, 0.927), (0.277, 0.952), (0.212, 0.944), (0.179, 0.917), (0.137, 0.938), (0.081, 0.948)])),
    'gym-whistle': ('0b7e13161d11dd31', dict(crop=(0.1758, 0.1693, 0.7422, 0.7292), dark=0.7, by_hand=[(0.048, 0.842), (0.050, 0.774), (0.077, 0.660), (0.121, 0.584), (0.242, 0.394), (0.373, 0.250), (0.433, 0.231), (0.454, 0.149), (0.494, 0.095), (0.565, 0.060), (0.645, 0.054), (0.736, 0.087), (0.806, 0.149), (0.847, 0.245), (0.863, 0.353), (0.857, 0.448), (0.827, 0.516), (0.786, 0.543), (0.762, 0.639), (0.716, 0.707), (0.645, 0.745), (0.575, 0.745), (0.494, 0.712), (0.433, 0.652), (0.373, 0.584), (0.333, 0.584), (0.302, 0.598), (0.202, 0.734), (0.125, 0.883), (0.101, 0.910)])),
    'two-headed-coin': ('bcda70b3ea88fe42', dict(circle=(0.4970, 0.4840, 0.3520), dark=0.7)),
    'inkwell': ('CHSDM-1997-11-7abEllenMcDermott', dict(dark=0.8, by_hand=[(0.312, 0.226), (0.353, 0.202), (0.433, 0.192), (0.504, 0.190), (0.605, 0.198), (0.685, 0.218), (0.712, 0.252), (0.710, 0.302), (0.746, 0.315), (0.806, 0.339), (0.877, 0.403), (0.917, 0.474), (0.933, 0.554), (0.917, 0.645), (0.887, 0.716), (0.857, 0.756), (0.746, 0.790), (0.605, 0.806), (0.464, 0.806), (0.302, 0.790), (0.171, 0.756), (0.121, 0.716), (0.085, 0.645), (0.069, 0.565), (0.081, 0.474), (0.131, 0.393), (0.202, 0.343), (0.302, 0.312), (0.319, 0.302)])),
    'abacus': ('80cc8207a45b3a39', dict(dark=0.6, by_hand=[(0.000, 0.000), (0.667, 0.008), (0.671, 0.079), (0.632, 0.177), (0.642, 0.394), (0.697, 0.622), (0.697, 0.709), (0.202, 0.886), (0.024, 0.984), (0.028, 0.886), (0.071, 0.709), (0.081, 0.551), (0.010, 0.087), (0.000, 0.059)])),
    'life-ring': ('fd72fa86dd34786a', dict(by_hand=[(0.996, 0.499), (0.992, 0.564), (0.980, 0.628), (0.958, 0.689), (0.929, 0.747), (0.893, 0.802), (0.851, 0.851), (0.802, 0.893), (0.747, 0.929), (0.689, 0.958), (0.628, 0.980), (0.564, 0.992), (0.499, 0.996), (0.434, 0.992), (0.370, 0.980), (0.309, 0.958), (0.251, 0.929), (0.196, 0.893), (0.147, 0.851), (0.105, 0.802), (0.069, 0.747), (0.040, 0.689), (0.018, 0.628), (0.006, 0.564), (0.002, 0.499), (0.006, 0.434), (0.018, 0.370), (0.040, 0.309), (0.069, 0.251), (0.105, 0.196), (0.147, 0.147), (0.196, 0.105), (0.251, 0.069), (0.309, 0.040), (0.370, 0.018), (0.434, 0.006), (0.499, 0.002), (0.564, 0.006), (0.628, 0.018), (0.689, 0.040), (0.747, 0.069), (0.802, 0.105), (0.851, 0.147), (0.893, 0.196), (0.929, 0.251), (0.958, 0.309), (0.980, 0.370), (0.992, 0.434)], gap=[[(0.820, 0.493), (0.818, 0.533), (0.810, 0.572), (0.796, 0.610), (0.778, 0.646), (0.756, 0.679), (0.727, 0.709), (0.697, 0.735), (0.663, 0.758), (0.624, 0.776), (0.586, 0.788), (0.543, 0.796), (0.503, 0.798), (0.463, 0.796), (0.420, 0.788), (0.382, 0.776), (0.345, 0.758), (0.309, 0.735), (0.279, 0.709), (0.251, 0.679), (0.228, 0.646), (0.210, 0.610), (0.196, 0.572), (0.188, 0.533), (0.186, 0.493), (0.188, 0.453), (0.196, 0.414), (0.210, 0.376), (0.228, 0.341), (0.251, 0.307), (0.279, 0.277), (0.309, 0.251), (0.343, 0.228), (0.382, 0.210), (0.420, 0.198), (0.463, 0.190), (0.503, 0.188), (0.543, 0.190), (0.586, 0.198), (0.624, 0.210), (0.663, 0.228), (0.697, 0.251), (0.727, 0.277), (0.756, 0.307), (0.778, 0.339), (0.796, 0.376), (0.810, 0.414), (0.818, 0.453)]])),
    'ships-bell': ('d7760d06b1872f1e', dict(crop=(0.1562, 0.0000, 1.0000, 0.6250), dark=0.8, by_hand=[(0.456, 0.091), (0.597, 0.091), (0.589, 0.202), (0.703, 0.226), (0.782, 0.272), (0.828, 0.333), (0.809, 0.367), (0.790, 0.393), (0.809, 0.474), (0.862, 0.554), (0.942, 0.625), (0.987, 0.661), (0.955, 0.685), (0.796, 0.706), (0.610, 0.718), (0.562, 0.726), (0.578, 0.776), (0.562, 0.831), (0.531, 0.857), (0.525, 0.897), (0.491, 0.897), (0.477, 0.847), (0.440, 0.806), (0.446, 0.776), (0.464, 0.756), (0.424, 0.730), (0.371, 0.716), (0.212, 0.706), (0.106, 0.690), (0.061, 0.669), (0.106, 0.629), (0.186, 0.565), (0.239, 0.484), (0.260, 0.393), (0.218, 0.347), (0.239, 0.302), (0.292, 0.246), (0.358, 0.218), (0.451, 0.202)])),
    'poor-box': ('CHSDM-D06258F6B2AB2-000001', dict(dark=0.8, by_hand=[(0.440, 0.314), (0.448, 0.321), (0.722, 0.394), (0.720, 0.562), (0.710, 0.591), (0.621, 0.683), (0.609, 0.688), (0.585, 0.667), (0.343, 0.612), (0.327, 0.604), (0.319, 0.577), (0.310, 0.566), (0.308, 0.493), (0.302, 0.419), (0.302, 0.392)])),
    'ice-bucket': ('21ec51382c29af01', dict(crop=(0.0880, 0.1465, 0.9384, 0.9180), by_hand=[(0.181, 0.121), (0.192, 0.060), (0.234, 0.036), (0.283, 0.050), (0.294, 0.121), (0.291, 0.212), (0.330, 0.272), (0.385, 0.333), (0.412, 0.323), (0.549, 0.292), (0.687, 0.292), (0.797, 0.333), (0.805, 0.403), (0.783, 0.448), (0.736, 0.474), (0.720, 0.504), (0.725, 0.544), (0.720, 0.605), (0.681, 0.625), (0.659, 0.625), (0.626, 0.806), (0.648, 0.837), (0.646, 0.887), (0.577, 0.931), (0.440, 0.952), (0.275, 0.948), (0.165, 0.911), (0.126, 0.877), (0.129, 0.827), (0.159, 0.802), (0.137, 0.665), (0.126, 0.605), (0.077, 0.595), (0.066, 0.534), (0.071, 0.484), (0.049, 0.433), (0.055, 0.383), (0.110, 0.343), (0.206, 0.319), (0.225, 0.242), (0.209, 0.181)])),
    'cocktail-shaker': ('27c1d0868af0b6a6', dict(dark=2.0, by_hand=[(0.439, 0.061), (0.482, 0.053), (0.567, 0.057), (0.578, 0.152), (0.621, 0.202), (0.638, 0.273), (0.638, 0.319), (0.625, 0.333), (0.610, 0.465), (0.600, 0.606), (0.589, 0.737), (0.561, 0.752), (0.503, 0.758), (0.439, 0.752), (0.422, 0.743), (0.424, 0.677), (0.396, 0.657), (0.385, 0.485), (0.375, 0.333), (0.360, 0.323), (0.360, 0.273), (0.392, 0.202), (0.428, 0.158)])),
    'pledge': ('2099c632d11f0756', dict(tol=42)),
    'wine-cork': ('51b9af66a29f7baa', dict(crop=(0.2130, 0.6641, 0.5325, 1.0000), by_hand=[(0.346, 0.095), (0.427, 0.085), (0.543, 0.091), (0.635, 0.125), (0.688, 0.202), (0.707, 0.323), (0.707, 0.383), (0.762, 0.464), (0.813, 0.585), (0.831, 0.696), (0.813, 0.806), (0.762, 0.907), (0.670, 0.968), (0.531, 0.996), (0.370, 0.978), (0.254, 0.907), (0.208, 0.786), (0.185, 0.685), (0.185, 0.585), (0.203, 0.484), (0.196, 0.403), (0.162, 0.302), (0.173, 0.202), (0.242, 0.131)])),
    'moonshine': ('NMAH-AHB2016q056188', dict(dark=0.8, by_hand=[(0.430, 0.250), (0.532, 0.254), (0.527, 0.359), (0.548, 0.367), (0.570, 0.347), (0.624, 0.343), (0.688, 0.363), (0.726, 0.411), (0.728, 0.476), (0.704, 0.520), (0.688, 0.589), (0.640, 0.657), (0.634, 0.677), (0.659, 0.706), (0.653, 0.734), (0.578, 0.754), (0.484, 0.760), (0.390, 0.754), (0.312, 0.734), (0.304, 0.698), (0.328, 0.673), (0.274, 0.621), (0.245, 0.554), (0.253, 0.492), (0.301, 0.433), (0.376, 0.399), (0.411, 0.387), (0.411, 0.367), (0.425, 0.359), (0.411, 0.347)], gap=[[(0.575, 0.379), (0.624, 0.371), (0.672, 0.395), (0.694, 0.433), (0.688, 0.476), (0.659, 0.448), (0.613, 0.413), (0.570, 0.399)]])),
    'law-book': ('391e87d800882686', dict(by_hand=[(0.475, 0.102), (0.869, 0.102), (0.873, 0.135), (0.919, 0.337), (0.899, 0.431), (0.879, 0.512), (0.899, 0.553), (0.889, 0.620), (0.818, 0.639), (0.758, 0.660), (0.576, 0.625), (0.253, 0.561), (0.242, 0.499), (0.246, 0.431)])),
    'rubber-stamp': ('NPM-1992_2002_874a', dict(dark=0.75, by_hand=[(0.151, 0.287), (0.171, 0.247), (0.212, 0.236), (0.272, 0.222), (0.302, 0.236), (0.343, 0.275), (0.494, 0.427), (0.528, 0.393), (0.645, 0.174), (0.696, 0.132), (0.746, 0.126), (0.796, 0.154), (0.831, 0.211), (0.843, 0.295), (0.823, 0.393), (0.776, 0.449), (0.685, 0.483), (0.524, 0.506), (0.500, 0.522), (0.490, 0.787), (0.474, 0.843), (0.383, 0.899), (0.343, 0.882), (0.262, 0.787), (0.171, 0.669), (0.151, 0.652), (0.137, 0.548), (0.133, 0.478), (0.151, 0.407)])),
    'water-pitcher': ('3bd3c8b72bbf15ca', dict(dark=0.75, by_hand=[(0.128, 0.152), (0.152, 0.111), (0.186, 0.081), (0.364, 0.121), (0.694, 0.137), (0.694, 0.253), (0.759, 0.246), (0.830, 0.283), (0.881, 0.354), (0.895, 0.434), (0.881, 0.525), (0.840, 0.616), (0.779, 0.677), (0.709, 0.711), (0.678, 0.723), (0.648, 0.778), (0.607, 0.798), (0.632, 0.859), (0.623, 0.899), (0.547, 0.925), (0.425, 0.933), (0.314, 0.919), (0.273, 0.889), (0.269, 0.859), (0.287, 0.818), (0.253, 0.778), (0.223, 0.727), (0.196, 0.606), (0.196, 0.364), (0.192, 0.263), (0.172, 0.192)], gap=[[(0.692, 0.323), (0.749, 0.313), (0.800, 0.354), (0.820, 0.434), (0.800, 0.525), (0.759, 0.586), (0.692, 0.606)]])),
    'wall-clock': ('1b77a8c8a3a93788', dict(dark=0.9, by_hand=[(0.470, 0.024), (0.500, 0.016), (0.530, 0.036), (0.545, 0.061), (0.697, 0.077), (0.739, 0.091), (0.733, 0.131), (0.721, 0.162), (0.721, 0.707), (0.748, 0.723), (0.721, 0.747), (0.721, 0.879), (0.733, 0.899), (0.712, 0.980), (0.691, 0.980), (0.673, 0.929), (0.348, 0.929), (0.339, 0.980), (0.312, 0.980), (0.318, 0.929), (0.288, 0.899), (0.288, 0.172), (0.248, 0.152), (0.248, 0.091), (0.424, 0.061), (0.448, 0.036)])),
    'briefcase': ('96a32304b7bd8e89', dict(tol=30, shadow=1, dark=0.8)),
}
# id: a cut-out the game already has
OWN = {
    'matchbox': 'props/matchbox', 'candle-end': 'props/candle', 'empty-bottle': 'props/bottle', 'ashtray': 'props/ashtray',
    'magnifying-glass': 'kit/magnifier', 'handcuffs': 'items/handcuffs', 'pill-bottle': 'items/aspirin-bottle',
    'wanted-poster': 'keeps/wanted-poster', 'red-handkerchief': 'keeps/handkerchief',
    'gauze': 'items/iodine', 'boxing-gloves': 'props/gloves', 'brick': 'john/room/brick', 'toy-car': 'items/patrol-lift', 'radio': 'ray/room/radio',
    'typewriter': 'ray/room/typewriter', 'adding-machine': 'nora/room/adder', 'beer-mug': 'props/mug', 'coffee-pot': 'props/pot', 'shot-glass': 'john/shot-empty',
    'mint-tin': 'pruitt/tin', 'toe-tag': 'paper/cash-tag', 'buffalo-nickel': 'items/taxi-fare', 'roll-of-bills': 'items/hush-money', 'raffle-ticket': 'items/lost-found',
    'black-ledger': 'nora/room/ledger-red', 'bucket': 'john/room/bucket', 'lockbox': 'ray/room/locker', 'class-photo': 'ray/room/classphoto', 'case-envelope': 'kit/envelope',
    'safelight': 'kit/safelight', 'developing-tray': 'props/tray', 'film-can': 'props/can', 'paper-spike': 'kit/spike', 'binder-clip': 'kit/clip',
    'revolver-cylinder': 'ray/cylinder', 'chapel-cross': 'props/cross', 'guitar': 'props/guitar', 'little-safe': 'props/safe', 'fedora': 'items/borrowed-hat',
    'smokes': 'kit/smokes', 'ether': 'items/smelling-salts', 'guest-book': 'pruitt/room/signin', 'sealed-letter': 'items/sealed-envelope', 'doctors-bag': 'props/bag',
}
ALLRED = {'red-handkerchief', 'safelight'}


def mask(im, o):
    a = np.asarray(im).astype(np.int16)
    h, w = a.shape[:2]
    if 'by_hand' in o:  # traced by eye, in fractions of the crop: the shadow is too close to the object
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([(x * w, y * h) for x, y in o['by_hand']], fill=255)
        for gap in o.get('gap', []):  # see-through parts, traced the same way
            ImageDraw.Draw(m).polygon([(x * w, y * h) for x, y in gap], fill=0)
        return m
    if 'circle' in o:
        cx, cy, r = o['circle'][0] * w, o['circle'][1] * h, o['circle'][2] * w
        yy, xx = np.mgrid[0:h, 0:w]
        return Image.fromarray((((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) * 255).astype(np.uint8))
    if o.get('green'):
        return Image.fromarray(((a[..., 1] - np.maximum(a[..., 0], a[..., 2]) < 26) * 255).astype(np.uint8))
    corners = np.array([a[2, 2], a[2, w - 3], a[h - 3, 2], a[h - 3, w - 3]])
    bg = corners[corners.sum(axis=1).argmax()]
    near = np.abs(a - bg).max(axis=2) <= o.get('tol', 18)
    if o.get('shadow'):  # a soft grey or warm shadow on the white counts as background
        near |= (a.min(axis=2) > 168) & (a.max(axis=2) - a.min(axis=2) < 40)
    m = ImageOps.expand(Image.fromarray((near * 255).astype(np.uint8)), 2, 255)
    ImageDraw.floodfill(m, (0, 0), 128, thresh=0)
    b = np.asarray(m)[2:-2, 2:-2]
    clear = b == 128
    if o.get('holes'):
        clear |= near
    return Image.fromarray((~clear * 255).astype(np.uint8))


def biggest(m, least=0.02):
    """Drop specks: keep parts at least this share of the biggest one."""
    a = np.asarray(m.resize((m.width // 2, m.height // 2), Image.NEAREST)) > 127
    lab = Image.fromarray((a * 255).astype(np.uint8)).copy(); parts = []
    while True:
        arr = np.asarray(lab); ys, xs = np.where(arr == 255)
        if not len(ys) or len(parts) > 60:
            break
        ImageDraw.floodfill(lab, (int(xs[0]), int(ys[0])), 100, thresh=0)
        now = np.asarray(lab) == 100
        parts.append(now.copy()); arr = np.asarray(lab).copy(); arr[now] = 0; lab = Image.fromarray(arr).copy()
    top = max(p.sum() for p in parts)
    keep = sum((p for p in parts if p.sum() >= top * least), np.zeros_like(a)) > 0
    big = Image.fromarray((keep * 255).astype(np.uint8)).resize(m.size, Image.NEAREST).filter(ImageFilter.MaxFilter(3))
    return Image.fromarray(np.minimum(np.asarray(m), np.asarray(big)))


def tone(im, o):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    g = np.asarray(ImageOps.autocontrast(ImageOps.grayscale(im.convert('RGB')), cutoff=1)).astype(np.float32) / 255
    g = g ** o.get('dark', 1.1)
    out = np.stack([g * 232 + 14, g * 222 + 12, g * 198 + 10], axis=2)
    if o.get('red'):
        mx, mn = a.max(axis=2), a.min(axis=2)
        k = np.clip(((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) / np.maximum(mx, 1) - 0.42) * 5, 0, 1) * (mx > 60)
        v = (mx / 255)[..., None]
        out = out * (1 - k[..., None]) + (np.array([196, 30, 30]) * v + (mn / 255)[..., None] * 60) * k[..., None]
    if o.get('allred'):
        out = np.stack([g * 190 + 18, g * 34 + 4, g * 32 + 4], axis=2)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def finish(pic, alpha, name, turn=0, cut=None):
    pic = pic.convert('RGBA'); pic.putalpha(alpha)
    if turn:
        pic = pic.rotate(turn, Image.BICUBIC, expand=True)
    pic = pic.crop(pic.getchannel('A').getbbox())
    if cut:  # leftovers cut away by hand: a polygon in fractions of the cut-out
        a = pic.getchannel('A').copy(); ImageDraw.Draw(a).polygon([(x * pic.width, y * pic.height) for x, y in cut], fill=0)
        pic.putalpha(a); pic = pic.crop(a.getbbox())
    pic.thumbnail((SIZE * 2 - 16, SIZE * 2 - 16), Image.LANCZOS)
    if max(pic.size) < SIZE * 2 - 16:
        s = (SIZE * 2 - 16) / max(pic.size); pic = pic.resize((round(pic.width * s), round(pic.height * s)), Image.LANCZOS)
    sheet = Image.new('RGBA', (pic.width + 16, pic.height + 16))
    rim = Image.new('L', sheet.size, 0); rim.paste(pic.getchannel('A'), (8, 8))
    rim = rim.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 110 else 0)
    paper = Image.new('RGBA', sheet.size, (226, 216, 190, 255)); paper.putalpha(rim)
    sheet.alpha_composite(paper); sheet.alpha_composite(pic, (8, 8))
    sheet = sheet.resize((round(sheet.width / 2), round(sheet.height / 2)), Image.LANCZOS)
    sheet.save(f'{OUT}/{name}.webp', quality=84, method=6)


ONLY = sys.argv[2:]
for name, (num, o) in STOCK.items():
    if ONLY and name not in ONLY:
        continue
    im = Image.open(f'{SRC}/{num}.jpg').convert('RGB')
    if 'crop' in o:
        x0, y0, x1, y1 = o['crop']; im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    if max(im.size) > 1000 and 'circle' not in o:
        im.thumbnail((1000, 1000), Image.LANCZOS)
    m = mask(im, o)
    if 'circle' not in o:
        m = biggest(m, o.get('least', 0.02)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    finish(tone(im, o), m, name, o.get('turn', 0), o.get('cut'))
for name, path in OWN.items():
    if ONLY and name not in ONLY:
        continue
    im = Image.open(f'{ART}/{path}.webp').convert('RGBA')
    o = dict(allred=1) if name in ALLRED else None
    finish(tone(im, o) if o else im.convert('RGB'), im.getchannel('A'), name)

# The bad cards' pictures (352 x 248, art/cards): an exhibit's cut-out lying on one of the game's own dark photos.
for card, (cut, back, size, at) in {
    'dead-weight': ('brick', 'pier', 250, (50, 78)), 'bad-blood': ('voodoo-doll', 'alley', 225, (90, 12)), 'cold-sweat': ('skull', 'rain-wall', 205, (85, 24)),
}.items():
    if ONLY and card not in ONLY:
        continue
    wall = ImageOps.fit(Image.open(f'{ART}/cards/photo-{back}.webp').convert('L'), (352, 248)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v * 0.42 + 8))
    top = Image.open(f'{OUT}/{cut}.webp').convert('RGBA'); k = size / max(top.size); top = top.resize((round(top.width * k), round(top.height * k)), Image.LANCZOS)
    a = top.getchannel('A').filter(ImageFilter.MinFilter(7)); shade = Image.new('L', wall.size, 0); shade.paste(a, (at[0] + 10, at[1] + 10))
    wall = Image.composite(Image.new('L', wall.size, 6), wall, shade.filter(ImageFilter.GaussianBlur(9))); wall.paste(top.convert('L'), at, a)
    wall.convert('RGB').save(f'{ART}/../cards/card-{card}.webp', quality=82, method=6)
print(len(STOCK) + len(OWN), 'pictures')
