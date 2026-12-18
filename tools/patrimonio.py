"""Local constraints from design levels and estimated slopes at modelled sites.

The regional terrain is a support surface. Thin architectural elements, steps and
walkable terraces belong to the scene geometry and keep their own elevations.
"""
import numpy as np
from scipy.interpolate import RBFInterpolator
from geo import ZERO


def boca_do_rancho(y, x, z):
    # A level change between the avenue and Comandante Victor is distributed
    # over the exits rather than running straight through the display windows.
    def apron(e, n, dx, dz, s0, s1, t0, t1, feather, level, along, out):
        s = (x-e)*dx+(z-n)*dz
        t = (x-e)*dz-(z-n)*dx
        mask = (s>s0)&(s<s1)&(t>t0)&(t<t1)
        s, t = s[mask], t[mask]
        h = np.rint(100*y[mask])*.01
        blend = np.clip(np.minimum.reduce([s-s0,s1-s,t-t0,t1-t])/feather,0,1)
        target = level+along*s+out*t
        y[mask] = h+blend*blend*(3-2*blend)*(target-h)

    apron(-1631.33,460.53,.425653682017,-.904886149184,
          -16,17,-16,14,10,17.431,.011,.021)
    apron(-1616.95,440.75,-.2465813611,-.96912209363,
          -23,17,-13,13,8.5,17.648,.024,.018)


def posto_rubao(y, x, z):
    # The regional grid carries the crossfall between the service road and
    # Aquiles de Lisboa through the pump lanes. A short flatter pad keeps both
    # access roads on the hillside, with the steeper slope at their edges.
    az, bz = .79473253287, -.60695980196
    s = (x+1126.45)*az+(z+1447.16)*bz
    t = (x+1126.45)*bz-(z+1447.16)*az
    active = (s>24.5)&(s<55.9)&(t>27.8)&(t<67.3)
    s, t, h = s[active], t[active], y[active]
    k = np.clip(np.minimum.reduce([(s-24.5)/8,(55.9-s)/8,(t-27.8)/8,(67.3-t)/8]),0,1)
    target = 44.756-.028*(s-40)-.014*(t-46)
    y[active] = h+k*k*(3-2*k)*(target-h)


def posto_preferido(y, x, z):
    # Long island between the two carriageways. Fit the pump apron in their
    # median and keep their elevation difference on the retaining wall side.
    east, south = .98891243192, -.14849983838
    s = (x+1623.60)*east+(z+482.17)*south
    t = (x+1623.60)*south-(z+482.17)*east
    active = (s>-39)&(s<36)&(t>-58)&(t<45)
    s, t, h = s[active], t[active], y[active]
    # Use the centimetre grid the apron was fitted to, including its rim.
    h = np.rint(h*100)/100
    k = np.clip(np.minimum.reduce([(s+39)/17,(36-s)/19,(t+58)/27,(45-t)/19]),0,1)
    slope = 27.49+.026*t-.022*s
    lift = np.interp(s,[-39,-22,-13.5,-8.2,-5,8,17,36],[1.55,.98,.86,0,0,0,-.13,-.54])
    target = slope+lift
    y[active] = h+k*k*(3-2*k)*(target-h)


def orla_gastronomica(y, x, z):
    # Diagonal along Getúlio Vargas. The longitudinal carriageway is between
    # two fit constraints (cycle lane + shore). Dampen the secondary ridge
    # every other row of the 8 m triangles. Only lower shore-side vertices.
    q = np.sqrt(.5)
    u, v = ((x+66)-(z+1464))*q, -((x+66)+(z+1464))*q
    active = (u>-97)&(u<99)&(v>-25)&(v<1)
    u, v, h = u[active], v[active], y[active]
    k = np.clip(np.minimum((u+97)/40,(99-u)/27),0,1)
    target = np.interp(v, np.arange(-34,0,8)*q, [.16,.48,.765,1.,1.18])
    target += np.clip(-.00098*u,-.037,.061)
    y[active] = h + k*k*(3-2*k)*(np.where(v<-17,np.minimum(target,h),target)-h)


def praca_lund(y, x, z):
    # Municipal works package CP 004/2020, sheets 1 (platô) and 4 (sections).
    # UTM alignment from numbered reference points. Local metres along the
    # north edge of the square, then south. Grades between controls are inferred.
    dx, dz = x + 269.28, z + 1598.90
    s, t = .997477*dx-.07099*dz, .07099*dx+.997477*dz
    dist = np.hypot(s/47, t/39)
    sel = dist < 2.57
    uv = np.column_stack([s[sel], t[sel]])
    u, v = uv.T
    # Subgrade accounts for the thickness of road, plaza and frontage paving.
    pts = np.array([
        [-36,-9,762.04], [-34,-19,762.03], [-24,-21,761.71],
        [-12,-21,760.98], [-2,-21,760.49], [5,-21,760.03],
        [15,-21,759.26], [25,-21,758.34], [36,-21,757.46],
        [38,-10,757.08], [39,-4,756.99], [32,3,756.98],
        [23,9,757.02], [12,15,757.33], [2,21,757.47],
        [-11,31,757.13], [-17,27,757.28], [-23,20,758.28],
        [-27,12,759.95], [-32,1,761.39],
        [-23.81,-9.44,761.94], [-19,1,759.85], [-13,-8,759.86],
        [0,0,759.69], [0,-12,759.97], [9,-9,759.64],
        [24,-10,758.44], [12,1,758.37], [2,11,757.96],
        [-10,9,759.46], [-11.68,22.64,757.06], [-5,21,757.14], [-18,21,757.24],
        # Surrounding street constraints transition to GEDTM outside the centre.
        [-30,-28,762.25], [0,-28,760.58], [34,-28,758.12],
        [-37,0,761.76], [-24,26,758.32], [-12,34,757.27],
        [17,18,756.69], [45,-4,756.73], [46,-18,757.22],
    ])
    interp = RBFInterpolator(pts[:, :2], pts[:, 2]-ZERO, smoothing=2.1, kernel='thin_plate_spline')
    proposed = interp(uv)
    # Keep the 8 m support triangles below the exposed faces of the stage.
    r = np.hypot(u+11.68, v-22.64)
    proposed = np.minimum(proposed, 757.14-ZERO + np.maximum(0, r-7.7)*.297)
    # Match GEDTM gradually. Avoid extrapolating the local grade into other blocks.
    mix = np.clip((dist[sel]-.94)/1.63, 0, 1)
    mix = mix*mix*(3-2*mix)
    adjusted = proposed*(1-mix) + y[sel]*mix
    print('Praça Dr. Lund · ajuste em m', np.round(np.percentile(adjusted-y[sel], [0, 50, 100]), 2))
    y[sel] = adjusted


def mercadao(y, x, z):
    # The 30 m DTM averages the slope across an industrial hall. Two estimated
    # level beds support the building and the aircraft in the lower courtyard.
    # Preserve the overall fall to the east and feather into the street levels.
    dx, dz = x+2575.25, z-1389.90
    s, t = .986682*dx+.16266*dz, .16266*dx-.986682*dz
    edge = np.maximum.reduce([(-s-39)/35, (s-105)/40, (-t-68)/31, (t-6)/29])
    region = edge < 1
    u, v = s[region], t[region]
    taper = np.clip(edge[region], 0, 1)
    fraction = 1-taper*taper*(3-2*taper)
    # Ramp on the eastern side of the hall. Keep the aircraft supported on
    # its landing gear without tilting the cabin or creating an abrupt ridge.
    east = np.clip((u-39)/30, 0, 1)
    court = np.clip((v+68)/27, 0, 1)
    low = 46.37+1.84*(1-court*court*(3-2*court))
    target = 50.42+(low-50.42)*east
    predicted = y[region]+(target-y[region])*fraction
    print('Mercadão · ajuste estimado em m',
          np.round(np.percentile(predicted-y[region], [0, 50, 100]), 2))
    y[region] = predicted


def estadio(y, x, z):
    # The 30 m model runs a rounded ridge across the playing field. Cut only
    # samples that would protrude through the estimated grades of the two
    # pitches. Retaining faces and game surfaces are in render/sites/estadio.
    dx, dz = x+767.16, z+1664.38
    s, t = .7889*dx-.6145215944*dz, -.6145215944*dx-.7889*dz
    main = np.maximum((np.abs(s+1)-34)/8, (np.abs(t)-52)/9)
    side = np.maximum((np.abs(s-52.04)-11)/7, (np.abs(t+31.815)-22)/9)
    region = np.minimum(main, side) < 1
    ground = y[region].copy()
    u, v = s[region], t[region]
    for edge, target in [(main, 36.50-.009*u+.003*v), (side, 35.42-.002*(u-52.04))]:
        taper = np.clip(edge[region], 0, 1)
        influence = 1-taper*taper*(3-2*taper)
        ground -= influence*np.maximum(0, ground-target)
    print('Estádio · ajuste estimado em m',
          np.round(np.percentile(ground-y[region], [0, 50, 100]), 2))
    y[region] = ground


def fluminense(y, x, z):
    # Municipal orthophoto, Campo_fluminense. The source DTM undulates by
    # almost 3 m under the turf. Blend into the jumbled hillside on the west
    # and north, preserving the higher kerb beyond the southern terraces.
    roi = (np.abs(x-740) < 88) & (np.abs(z+186) < 82)
    u, v = x[roi]-740.146, z[roi]+186.495
    s, t = .9344059287*u-.3562099949*v, -.3562099949*u-.9344059287*v
    edge = np.maximum.reduce([(-s-49)/9, (s-49)/8, (-t-32)/2.8, (t-42)/10,
                              (s+.4*t-46)/12])
    taper = np.clip(edge, 0, 1)
    # The 8 m NW-SE diagonals also interpolate the higher street onto the
    # lower south sideline. Allow extra space under this edge of the deck.
    target = 19.52+.003*s-.014*t-.17-.49*np.clip((-t-19)/8, 0, 1)
    ground = y[roi].copy()
    ground += (1-taper*taper*(3-2*taper))*(target-ground)
    print('Arena da Várzea · ajuste estimado em m',
          np.round(np.percentile(ground-y[roi], [0, 50, 100]), 2))
    y[roi] = ground


def ninho(y, x, z):
    # Clear the space under the two bowls without moving the roundabout.
    # The game and glTF use the curved concrete for the actual surface.
    dx, dz = x-534.065, z+2097.006
    s = .7815759772*dx-.6238100607*dz
    t = -.6238100607*dx-.7815759772*dz
    base = (s*s+t*t < 30.5**2) & (s > -4) & (t < 7)
    # Datum of the rim is estimated (32.38 m above the reference).
    edge = np.hypot(s[base]-7, t[base]+21)
    limit = np.minimum(30.54, 29.12 + .145*np.maximum(0, edge-6))
    grade = np.minimum(y[base], np.where(t[base] > 1, 32.02, limit))
    print('Ninho · cotas sob a pista', np.count_nonzero(grade < y[base]))
    y[base] = grade


def rodoviaria(y, x, z):
    # Municipal CP 003/2010. The station plan puts the platform on one
    # datum, 20 cm above its bus lanes. The drawing uses a local benchmark.
    # Fit that flat bay to the regional MDT, tapering out to the three streets.
    dx, dz = x+1047.43, z+1480.57
    s, t = .98928459*dx-.146*dz, -.146*dx-.98928459*dz
    length = (s-10)*.866 + (t-20)*.5
    width = -(s-10)*.5 + (t-20)*.866
    main = np.maximum.reduce([(-s-12)/9, (s-20)/11, (-t-32)/10, (t-22)/9])
    hall = np.maximum.reduce([(-length-17)/9, (length-25)/10, (-width-16)/8, (width-13)/8])
    # Limit the fit at the junctions. Keep the main avenue at its original
    # elevation even where the 8 m grid cell extends beyond the station.
    edge = np.maximum.reduce([np.minimum(main, hall), (t-.568*s-32)/8,
                             (-s-.635*t-24)/6, (s-36)/7])
    near = edge < 1.
    fade = np.clip(edge[near], 0, 1)
    delta = (42.04-y[near])*(1-fade*fade*(3-2*fade))
    print('Rodoviária · cotas de apoio', len(delta), np.round([delta.min(), delta.max()], 2))
    y[near] += delta


def praca_felipe(y, x, z):
    # Narrow park at a junction on the lakeshore. GEDTM smooths a local trough
    # through the paving. Keep its regional gradient but damp the crossfall on
    # the public paths, especially along the flattish circular forecourt.
    dx, dz = x-125.12, z+1523.22
    s = -.65312204369*dx-.75725266328*dz
    t = -.75725266328*dx+.65312204369*dz
    edge = np.maximum.reduce([(np.abs(s)-24)/46, (-t-122)/51, (t-9)/25])
    region = edge < 1
    u, v = s[region], t[region]
    taper = np.clip(edge[region], 0, 1)
    fraction = 1-taper*taper*(3-2*taper)
    # Visual estimate, metres relative to the water. No measured spot heights.
    target = .994 - .0044*v - .012*u*np.clip((12-v)/62, 0, 1)
    predicted = y[region] + (target-y[region])*fraction*.92
    print('Praça Felipe Rodrigues · ajuste estimado em m',
          np.round(np.percentile(predicted-y[region], [0, 50, 100]), 2))
    y[region] = predicted
