# Shoreline Sandbox 🏖️

An interactive, playful shoreline-change simulator for the general public. Place groins, T-groins, spurs, jetties, headlands, islands, offshore breakwaters, dune grass, seawalls, rivers, and beach nourishment on a straight 1.5 km beach, or load one of eight Maine beaches. Choose the wave direction, height, period, and season, send a nor'easter or a tropical storm, time it with the tide, raise the sea level, and watch the shoreline and dunes evolve. A live panel shows the governing equation, and new terms appear as you add each structure or process.

The beach is drawn as a flat, muted gouache picture: soft sea, sand, sage-green land, tan rock headlands and islands, cream cottages with colored roofs, and one-shape piping plovers. The page colors come from the same palette, the dark theme is a warm charcoal, and the buttons use simple line icons that take on the text color.

## Try it

**Live site:** https://ekelting.github.io/shoreline-sandbox/

You can also download this repository and open `index.html` in any modern browser. An internet connection is needed for the fonts and the equation renderer.

## How to use it

The page is laid out from top to bottom: a header, the beach with its shoreline chart, one control bar, a tray with the tools of the group you open, a scoreboard, and tabs for everything else.

New visitors start in **Simple** mode, which shows the main tools only, with a three-step checklist (pick a beach, press Start, and send a storm) and a **Show me around** tour. **New here? Take a Tour** in the header brings both back. Switch to **Explorer** in the header for every tool, the wave and tide settings, the advanced settings, and the math.

1. **Pick a place.** The 📍 button in the header opens the list of beaches: the generic beach, Camp Ellis, Camp Ellis with the new spur jetty, Old Orchard Beach, Pine Point, Wells Beach, Kennebunk Beach, Ogunquit Beach, and Popham Beach, with a short note about the one you load and which way it faces. Each one loads that beach's main structures, its orientation, and its wave and sand settings.
2. **Build.** The control bar under the beach has four groups: **Look**, **Hard fixes**, **Soft fixes**, and **Nature** (Explorer only). Open a group and its tools appear in the tray below; pick one, then click the water or the beach.
   - *Look:* hover anywhere to see what is there (water depth and waves, beach width and sand drift, or details of a structure, river, or nesting area). **Click anything you built to change it**: a small card opens with sliders for how far a groin, jetty, or headland sticks out, a T-groin's head or a spur's arm (and which way it points), a breakwater's length and distance offshore, an island's length, width, turn, and distance offshore, a seawall's or dune grass's length, a river's width and sand supply, or a nesting area's length. The card also has Remove and Done. The Look group also holds **Remove**, **Rebuild house**, **Undo**, and **Remove all**.
   - *Hard fixes:* Groin, T-groin, Spur, Jetty, Breakwater, and Seawall. Drag to set a groin's length, a breakwater's or seawall's extent, or a spur's arm.
   - *Soft fixes:* **Dune grass** (drag out a rectangle; a click plants a 120 m strip; it thickens and spreads over the years) and **Add sand** (on the beach for a beach fill, or in the water to dump sand offshore and watch the waves push it toward shore), with the **Sand fill size** slider beside them.
   - *Nature:* **Nesting area** (click for a standard area, or drag sideways for its length and toward the sea for its depth; each plover pair needs about 32 m of beach), **Island** (press in the water and drag in any direction: the island stretches along your drag, so it can lie along the shore, point out to sea, or sit at an angle), **Headland** (a natural rocky point: click the water for its tip), and **River** (with its width and sand sliders beside it).
3. **Run time.** **Start** and **Pause** share one button. Drag **Speed** to set how fast time runs, from 1 year every 30 seconds to 2 years per second; the text beside it reads, for example, "1 year every 3.7 s". **Fast-forward** runs the model forward one month at a time, and **Rewind** steps back one month (hold either to keep going). After rewinding, the text reads, for example, "⏪︎ yr 2 · Feb (⏸︎ yr 2 · Mar)": where you are, and where the model had got to. Fast-forward then steps forward through what already happened, and Start carries on from that moment (the old future is replaced). Rewind is off during challenges. **Reset** starts the beach and the clock over. **Full screen** fills the screen with the beach, with Start/Pause, −1 month, +1 month, Storm, and Exit on top (the month buttons work like rewind and fast-forward); on Android phones it also switches to landscape, and on iPhones it asks you to turn the phone sideways.
4. **Add weather.** **Nor'easter** sits at the end of the control bar. The **Weather and sea level** tab has two boxes of the same height. *Waves and seasons* has the wave seasons (Winter, Spring, Summer, Fall, or Year-round) and, in Explorer, Custom waves laid out in two columns: the wave direction dial above its reading, and a picture of a single wave above the wave height and period sliders. The wave is drawn to scale against a 0–3 m ruler; it grows taller with height and wider with period, and shows the deep-water wavelength $L = gT^2/2\pi$. A small centered line under the sliders gives the wave speed (a side note: the model itself uses the breaking angle and height, not the speed), which the period and the depth set: $gT/2\pi$ offshore and about $\sqrt{g h_b}$ where the wave breaks. *Storms and sea level* has a second nor'easter button, the rarer tropical storm, storm timing (high tide, low tide, or random) and tide height in Explorer, and the highlighted sea-level-rise slider. Storms slow the clock to 12 hours per second so you can watch waves run up the beach, cut the dune back, and, once the dune is gone, wash over onto the road and flood houses.
5. **Read the results.** The chart under the beach shows how far the shoreline has moved at each point, lined up with the beach. The scoreboard shows the average change, the dry beach left at high tide, houses at risk, floods, and safe shorebird nesting areas (with chicks fledged each season). Pop-up messages announce storms, overwash, houses at risk, flooded, or washed away, nests washed over or lost, and tombolos.
6. **More tabs.** **Challenges** offers goals: grow a tombolo, save Camp Ellis, help plovers fledge 160 chicks, and weather six storms on an eroded beach (Explorer adds four ready-made experiments: a groin field, a river-mouth jetty, a breakwater salient, and a seawall squeeze). **How the model works** explains the model, what it leaves out, and its sources. In Explorer, **The math** shows the equation being solved right now, then one card per part in a single column (the parts that are always on, then the parts you've added, with the ones you haven't unlocked shown faded). Each card has its equation, a two-line explanation with **more** for the rest, and live values, and **Hide** folds it to just its title and whether it's on. Hover over or tap any symbol in an equation to see what it means. Each card's equations rearrange to fit the screen: side by side when there's room, stacked or broken across lines when there isn't. The symbol legend on the right moves with the page without a scroll bar of its own; it sorts symbols by topic (where things are, depths and heights, sand moving, waves, water level, the dune, and grass and added sand) with a key to the shared subscripts, and lists only the symbols of the parts that are on (**Show all** lists the rest). **Advanced settings** holds the beach orientation, wave turning, exposure, sand mobility, grain size, and closure depth.

The light, dark, and automatic themes are at the bottom of the page. The page sizes the beach to your screen so the header, the beach, the chart, and the control bar fit together; on shorter screens the view is squeezed top-to-bottom (distances across the beach are drawn shorter than distances along it).

## Files

| File | What it does |
|---|---|
| `index.html` | Page layout, controls, and text |
| `css/style.css` | Styles (light and dark themes) |
| `js/sandbox.js` | Model, rendering, tools, and the equation panel |
| `js/mathjax-config.js` | Settings for MathJax 3.2.2, which draws the equations |

## The model

The beach is described by two lines (Bakker 1968; Hanson & Larson 2000): the shoreline $y_1$ and an offshore depth contour $y_2$ at depth $h_2 = \min(2.5\,\mathrm{m},\,0.4h_*)$. Both are solved with explicit finite differences on 150 cells of 10 m with an adaptive, stability-limited time step.

**Sand budget (two-line model)**

$$\frac{\partial y_1}{\partial t} = -\frac{1}{D_1}\frac{\partial Q_1}{\partial x} + \frac{q_y}{D_1} + \frac{q(x,t)}{D_1} - \frac{W_*}{D}\frac{d\eta}{dt}, \qquad \frac{\partial y_2}{\partial t} = -\frac{1}{D_2}\frac{\partial Q_2}{\partial x} - \frac{q_y}{D_2} - \frac{W_*}{D}\frac{d\eta}{dt}$$

with $D_1 = B + h_2$, $D_2 = h_* - h_2$, and $D = h_* + B$. Rivers, nourishment, and eroded dune sand ($q$) go to line 1.

**Longshore transport (GENESIS form; Hanson 1989, Ozasa & Brampton 1980), shared between the lines**

$$Q_i = f_iH_b^2\,C_{g,b}\left[a_1 \sin 2(\theta_b-\phi_i) - a_2\cos(\theta_b-\phi_i)\frac{\partial H_b}{\partial x}\right], \qquad f_1 = \min\!\left(1, \frac{y_2 - y_1}{y_B}\right),\ f_2 = 1 - f_1$$

where $\phi_i = \arctan(\partial y_i/\partial x)$, $a_1 = K_1/[16(s-1)(1-p)1.416^{5/2}]$ and $a_2 = K_2/[8(s-1)(1-p)\tan\beta\,1.416^{7/2}]$, $K_2 = 0.8K_1$, and $\tan\beta = 0.03$. The $\partial H_b/\partial x$ term is limited to $\pm a_1$ for numerical robustness.

**Cross-shore exchange between the lines (storms and seasons)**

$$q_y = K\,(\Delta y - \Delta y_{eq}), \qquad \Delta y = y_2 - y_1, \qquad \Delta y_{eq} = \Delta y_c + \Delta y'\,\frac{0.068H_b + S + \eta_{\text{tide}}}{B + 1.28H_b}$$

$\Delta y_c = (h_2/A)^{3/2}$ is the calm Dean-profile distance, and $\Delta y' = 250\,(D_1 + D_2)/D_2$ m, so the shoreline's storm response matches Miller & Dean (2004). The distance relaxes at $150\ \mathrm{yr^{-1}}$ when storms pull sand offshore and $8\ \mathrm{yr^{-1}}$ when it returns; sand volume is conserved.

**Waves: breaking, refraction, and diffraction**

$$H_b = 0.39\,g^{1/5}\left(T H_0^2\right)^{2/5} \ \text{(Komar \& Gaughan 1972)}, \qquad \left|\nabla\psi\right| = k(x,y),\quad \omega^2 = gk\tanh kh$$

The wave phase $\psi$ is solved on a 5 m grid by fast sweeping (Zhao 2005), with $k$ from the Fenton & McKee (1990) approximation of the dispersion relation. The depth comes from the two lines: a Dean profile scaled to reach $h_2$ at line 2, then $h = A\,(d - w + \Delta y_c)^{2/3}$ beyond it, using lines smoothed over about 20 m. Waves enter at the offshore edge and the upwave side with the straight-contour (Snell) solution; land and structures are solid, so crests bend toward the shore (refraction) and wrap around structure ends (diffraction, in the ray/eikonal sense). Crests are drawn as the contours $\psi = 2\pi n + \omega t$. The breaking angle $\theta_b$ used in the transport is the direction of $\nabla\psi$ at the breaker line of each cell (smoothed, and kept within ±46° of the Snell value). Wave heights in shadows use the sheltering factor $K_d$ below.

**Groins and jetties (bypassing, per line)**

$$Q_i(x_g) = \mathrm{BYP}_i\,Q_i, \qquad \mathrm{BYP}_1 = 1 - \frac{\min(\ell_g, w)}{w}, \qquad \mathrm{BYP}_2 = 1 - \frac{(\ell_g - w)_+}{y_B - w}, \qquad y_B = \left(\frac{h_b}{A}\right)^{3/2}$$

where $\ell_g$ is how far the groin extends past the shoreline on its updrift side, $w = \min(y_2 - y_1, y_B)$ there, and $A = 0.21\,d_{50}^{0.48}$ is the Dean profile parameter. A short groin blocks only line 1; a long one blocks both. Bypassing is measured on the updrift side, as in GENESIS: once the sand piled against a groin reaches its tip, sand flows round it to the downdrift beach. Groins also shelter their lee side from oblique waves (Bakker 1968; Bakker et al. 1970).

**T-groins and spurs:** the shore-parallel head (both sides for a T-groin, one side for a spur) shelters the beach like a short breakwater, blocks the wave field, and, like a breakwater, holds the shoreline behind it.

**Breakwaters and islands:** $H_b \to K_d H_b$ in the geometric shadow, with smooth diffraction edges, and both are solid obstacles in the wave field; a shoreline that reaches one forms a tombolo. Islands are ellipses that can be turned to any angle; the Popham Beach preset uses one for Fox Island.

**Offshore (nearshore) nourishment:** sand dumped in the water forms a Gaussian mound (130 m × 55 m spread, thickness capped at 75% of the depth) that makes the water shallower, so waves refract over it. Waves push it shoreward at $u \approx 150\,H_b\,(1 - h/h_*)$ m/yr (storms push it back out a little) and drift carries it alongshore; once it reaches line 2 it merges into the nearshore profile at 3 per year, and the cross-shore exchange then carries it up onto the beach. A mound below the closure depth ($h \ge h_*$) never moves. Sand dumped inside line 2 joins it immediately.

**Rivers:** a river delivers its sand supply $Q_r$ (set with the slider) to the beach on both sides of its mouth, and keeps its mouth open (the shoreline across the channel can build out at most 20 m). A river mouth held between jetties sends its sand out past the jetties instead, so it never reaches the beach.

**Dune grass:** the effect scales with plant cover $c = 0.3 + 0.7(1 - e^{-t_g/2\,\mathrm{yr}})$, where $t_g$ is the planting's age, so new plantings (30% cover) are weak and mature ones (cover near 1 after three to five years) give the full effect. On planted stretches the cross-shore rates become $K_v = (1-0.4c)K$ during storm erosion and $(1+0.3c)K$ during recovery (illustrative values); dune erosion is multiplied by $1 - 0.4c$ and dune regrowth by $1 + 0.5c$. So a new planting slows storm erosion about 12% and a mature one 40%. Grass is planted as a rectangle you drag out. The patch spreads 2 m/yr along the beach (until it meets a structure, river, or seawall) and up the dune, and 1.5 m/yr toward the water while it stays about 30 m back from the shoreline (up to 25 m past the dune toe); storms kill its front if the sea comes closer. Under the grass, trapped sand builds a new foredune at 1.5 m/yr where the dry beach is wider than 35 m. Plovers nest in sparse young grass and along its edge, so only dense, established grass (cover above 60%) pushes nesting areas seaward, to 8 m inside its front edge. Grass has no effect on longshore drift and stops working where the shoreline reaches the dune.

**Headlands and wave focusing:** a rocky headland reaches far past the surf zone, so it blocks all drift until the beach piled against it gets within about 20 m of its tip; then sand spills round the point ($\mathrm{BYP} = 1 - \min(\ell_g, 20\,\mathrm{m})/20\,\mathrm{m}$, measured on the updrift side). It leaves a strong wave shadow in its lee. Waves reflected off headlands and long jetties raise the waves on the beach just updrift: $H_b \to K_c H_b$ with $K_c = (1 - 0.8 f_s)(1 + 0.25e^{-d_h/70\,\mathrm{m}})$ within 220 m, where $f_s$ is the share of the waves the headland blocks and $d_h$ the distance to it.

**Tides and storm timing:** during storms the tide is resolved, $\eta_{\text{tide}} = \alpha\cos[2\pi(t - t_{HW})/12.42\,\mathrm{h}]$, with amplitude $\alpha$ = 1.3 m by default (Maine's range is about 2.6 m). The storm surge peaks sharply (about half a day), so whether it arrives at high or low tide matters. The storm can be set to peak at high tide, low tide, or a random time.

**Dunes and overwash:** the total water level is $TWL = \eta + \eta_{\text{tide}} + S + R_{2\%}$, with the 2% run-up of Stockdon et al. (2006), $R_{2\%} \approx 1.1\sqrt{H_0L_0}\,(0.35\beta_f + \tfrac12\sqrt{0.563\beta_f^2 + 0.004})$, $\beta_f = 0.08$. When $TWL$ exceeds the dune toe, the dune face retreats (Larson et al. 2004):

$$\frac{dy_d}{dt} = \frac{4C_s\,(TWL - z_t)_+^2}{T\,(z_c - z_t)}$$

with $C_s = 9.3\times10^{-4}$, $z_c - z_t = 4.8$ m (fit to Camp Ellis). The toe height rises with dry-beach width, $z_t = \beta_f\,w$ (1.5–6 m), so wide beaches shield their dunes. Eroded dune sand feeds the beach; between storms, wind rebuilds the dune at 0.41 m/yr where the beach is wider than 20 m. When the 28 m dune is gone and $TWL$ is more than 0.8 m above the toe, waves wash over onto the road; a house within 30 m is counted as flooded (once per storm). Dune grass slows dune erosion by up to 40% and speeds regrowth by up to 50%, depending on its cover (see above).

**Numerical safeguards:** line models are only valid for gently curving shorelines. When the angle between the breaking waves and the shoreline exceeds 45° the transport equation becomes anti-diffusive, which cut narrow canyons and spikes into tombolos. The relative angle in $Q_i$ is therefore capped at ±45°, the shoreline is held 3–4 m behind a breakwater, island, or T-groin or spur head, with the sand that would pass it moved to just beyond each end of the structure (volume conserved, and the slope limiter can't slide it back across those ends), and a plan-shape limiter lets any stretch steeper than 35° from the trend slump sideways (volume conserved; not across groins, jetties, headlands, or river mouths).

**Seawalls:** $y_1 \ge y_w$, enforced by limiting outgoing transport on line 1 (so the beach in front can disappear).

**Sea-level rise (Bruun 1962):** both lines retreat at $= \dfrac{W_*}{h_*+B}\dfrac{d\eta}{dt}$, $W_* = (h_*/A)^{3/2}$.

**Wave climate:** illustrative monthly offshore values for the Gulf of Maine (winter swell from the E–ENE, calmer summer swell from the SSE), informed by the UNE Camp Ellis wave buoy and NOAA NDBC buoy 44007. Storms: nor'easter $H_0$ = 4.5 m, $T$ = 11 s, from ENE, surge 0.9 m, and 3 days; tropical storm $H_0$ = 4 m, $T$ = 13 s, from SSE, surge 0.6 m, and 2 days.

**Maine beach presets:** each place is a simplified 1.5 km stretch with its main structures at approximate sizes and positions. The monthly climate is rotated to the direction the beach faces, turned clockwise by a site-specific angle to stand in for bending by headlands and bays, and scaled by an exposure factor (e.g. 0.55 for sheltered Camp Ellis). Beach orientations come from the shoreline trend on the map; the wave turning is set so the net drift goes the documented way (north in Saco Bay, about 15,000 m³/yr at Camp Ellis to match the UNE two-line model; north along Wells Beach toward the harbor jetties, inferred from the MGS widths below; south at Ogunquit; and west at Popham), with the mean wave direction at Camp Ellis matching the UNE buoy (81°). Jetty lengths and spacings follow USACE and MGS figures where available (Camp Ellis north jetty 6,600 ft, cut off at the map edge; Scarborough River jetty 800 ft; Wells jetties 425 ft apart; and Kennebunk west jetty 590 ft), and river sand supplies use published estimates where they exist (Saco River 13,000–22,000 yd³/yr). Each preset starts from the mean high-tide dry beach width measured along that beach by the Maine Geological Survey's beach mapping (2017–2025; MGS_Beach_Mapping feature service, layer 3): for example 0–3 m along the Camp Ellis jetty end rising to about 22 m toward Ferry Beach, 28–35 m at Old Orchard, 19–27 m at Pine Point, 45–55 m beside the Wells jetties, 4–27 m at Gooch's, 33–40 m at Ogunquit, and 26–85 m at Popham. The starting shoreline is that width plus the beach uncovered between high and mid tide ($a_{tide}/\beta_f$ = 16 m), and the shoreline-change chart and tiles measure change from it. River mouths held between jetties fill the gap between them, and none of the preset river mouths has a bridge (only Ogunquit's, where Beach Street crosses the river): the road simply ends at the water, with no salt-marsh bank where the mouth is built up. These are still teaching estimates, not calibrated values. River sand supplies other than the Saco's (Kennebec 60,000, Scarborough 5,000, Kennebunk 5,000, Ogunquit 8,000, and Webhannet 2,000 m³/yr) are rough guesses; the sim does not model river water discharge at all, only the sand a river delivers.

**Shorebird nesting:** piping plovers and least terns (endangered in Maine) nest on dry sand in front of the dunes from May 1 to August 31. A nesting area is safe with at least 20 m of dry beach in front of the dune, at risk below 20 m, and lost below 8 m. A storm during the season washes out nests where the beach is narrower than 25 m + 30 × surge. Each season, safe areas fledge $p$ chicks per pair, and at-risk areas half that: $p$ = 1.44 (Maine statewide, 2025) except Camp Ellis and Pine Point ($p$ = 3/13 ≈ 0.23, the Camp Ellis–Pine Point stretch in 2025) and Wells ($p$ = 45/23 ≈ 1.96). About 1.25 chicks per pair just replaces adult deaths (Atlantic Coast estimates; the recovery goal is 1.5). Each spring a successful area gains a pair with probability $0.1 + 0.4(p - 1.25)$ (0–35%, up to 4 pairs) or, when $p < 1.25$, loses one with probability $0.4(1.25 - p)$; a failed area may lose a pair; and if any chicks fledged, a new pair may settle on a wide, open stretch with probability $(0.15 + 0.05\,n_{good})\,p/1.44$ (up to 8 areas). For comparison, Maine grew from 98 pairs in 2020 to 174 in 2025. The birds are drawn as adults on eggs in May, with chicks in June and July (more hatch than fledge), and adults alone in August.

## Limitations

This is a teaching tool, not a forecast. The wave field is geometric (ray) optics over an idealized sea bed, with a simpler sheltering factor for wave heights in shadows; forcing uses monthly averages (so drift rates are high), dunes and overwash are simplified to one value per 10 m, and inlets, rip currents, and seawall reflection are not modeled. Groins have no height, so sand never washes over the top of one, only round its tip.

## References

- Bakker, W.T. (1968). The dynamics of a coast with a groyne system. *Proc. 11th Coastal Engineering Conf.*, ASCE.
- Bakker, W.T., Klein Breteler, E.H.J. & Roos, A. (1970). The dynamics of a coast with a groyne system. *Proc. 12th Coastal Engineering Conf.*, ch. 64.
- Bruun, P. (1962). Sea-level rise as a cause of shore erosion. *J. Waterways and Harbors Div.*, ASCE 88.
- Dean, R.G. (1991). Equilibrium beach profiles: characteristics and applications. *J. Coastal Research* 7(1).
- Hanson, H. (1989). GENESIS: a generalized shoreline change numerical model. *J. Coastal Research* 5(1).
- Komar, P.D. & Gaughan, M.K. (1972). Airy wave theory and breaker height prediction. *Proc. 13th Coastal Engineering Conf.*
- Le Méhauté, B. & Soldate, M. (1977). *Mathematical Modeling of Shoreline Evolution*. CERC Misc. Report 77-10.
- Miller, J.K. & Dean, R.G. (2004). A simple new shoreline change model. *Coastal Engineering* 51.
- Larson, M., Erikson, L. & Hanson, H. (2004). An analytical model to predict dune erosion due to wave impact. *Coastal Engineering* 51.
- Fenton, J.D. & McKee, W.D. (1990). On calculating the lengths of water waves. *Coastal Engineering* 14.
- Hanson, H. & Larson, M. (2000). Simulating coastal evolution using a new type of N-line model. *Proc. 27th Coastal Engineering Conf.*
- Ozasa, H. & Brampton, A.H. (1980). Mathematical modelling of beaches backed by seawalls. *Coastal Engineering* 4.
- Pelnard-Considère, R. (1956). Essai de théorie de l'évolution des formes de rivage en plages de sable et de galets. *4èmes Journées de l'Hydraulique*.
- Stockdon, H.F., Holman, R.A., Howd, P.A. & Sallenger, A.H. (2006). Empirical parameterization of setup, swash, and runup. *Coastal Engineering* 53.
- U.S. Army Corps of Engineers (1984). *Shore Protection Manual*; (2002) *Coastal Engineering Manual*, EM 1110-2-1100.
- Zhao, H. (2005). A fast sweeping method for eikonal equations. *Mathematics of Computation* 74.
- NOAA NDBC station 44007: https://www.ndbc.noaa.gov/station_page.php?station=44007
- NOAA sea level trends, Portland ME 8418150: https://tidesandcurrents.noaa.gov/sltrends/sltrends_station.shtml?id=8418150
- UNE Camp Ellis wave buoy: https://ekelting.github.io/UNE-Camp-Ellis-SPOT-32787C/
- Maine Audubon (2025). Plovers all over: 2025 season recap: https://maineaudubon.org/news/plovers-all-over-2025-season-recap/
- Maine IF&W. Piping plover and least tern nesting sites, essential habitat: https://www.maine.gov/ifw/fish-wildlife/wildlife/endangered-threatened-species/essential-wildlife-habitat/pplt-nests.html
- Maine Geological Survey, Saco Bay coastal processes and beach erosion: https://www.maine.gov/dacf/mgs/explore/marine/virtual/saco/virtual_saco_bay.pdf
- USACE New England District, Camp Ellis Beach Shore Damage Mitigation Project: https://www.nae.usace.army.mil/Missions/Projects-Topics/Camp-Ellis/
- Portland Press Herald (2026). Saco's Camp Ellis jetty project is underway: https://www.pressherald.com/2026/07/09/sacos-camp-ellis-jetty-project-is-underway-heres-what-you-need-to-know/
- Webhannet River and Wells Harbor jetties: https://en.wikipedia.org/wiki/Webhannet_River
- Maine Geological Survey. Maine Beach Mapping (dry beach width and beach change rates, 2017–2025): https://experience.arcgis.com/experience/f93ea27787ea4944944eaa9d0c825597 (data: https://services1.arcgis.com/RbMX0mRVOFNTdLzd/ArcGIS/rest/services/MGS_Beach_Mapping/FeatureServer)
- U.S. Fish and Wildlife Service (2022). Abundance and productivity estimates, 2021 update: Atlantic Coast piping plover population: https://www.fws.gov/sites/default/files/documents/piping-plover-abundance-and-productivity-update-2021.pdf
- Maine Geological Survey (2024). Shoreline dynamics at Popham Beach State Park: https://digitalmaine.com/cgi/viewcontent.cgi?article=1636&context=mgs_publications

## License

MIT, see `LICENSE`.
