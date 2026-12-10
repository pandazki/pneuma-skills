# Paper spec: Lantern Harbour

An original world for the Pneuma papercraft mode: a twelve-second, hero-less film. Every line below is this harbour's
own; none of it is the countryside example recoloured.

```text
BRIEF    A northern fishing harbour at the turn from golden hour to dusk, filmed once (12 s, no hero). The page lies
         flat for 0.9 s, then the harbour folds up in rows, nearest first (the water and its boats, the quay, the
         houses, the back row, the hills); the camera glides along the quay toward the lighthouse; the light falls
         from gold to violet and a string of paper lanterns lights up, post by post, left to right.
SUBJECT  The quay front and its lantern string, with the lighthouse as the landmark the glide arrives at.
         Subject sizes: houses 6.5-9.5 units (1.8-2.6 H, H = 3.6), lantern posts 3.5 + 0.7, lighthouse 8.2 + 2.2,
         figures 2.6-2.8, trawlers 4 tall x 5.2 long, skiffs 2 x 3.2.
STOCK    Cream stock #f5eedf; card 0.08 thick; cut edge 0.08 (harness default); fibre on every print.
PALETTE  ground #d3cbb7 (washes #c5bda7 / #ddd4c0 / #a3a27a), sea #38789a, deep #265a7a, foam #efe7d3,
         granite #b4a68c / #a09278 / #c8bca1, cobbles #bcb099, tar #3d3734, timber #9a6a46 / #6a4a33 / #bd9165;
         painted houses falu #a8463b, ochre #d7a64a, mint #6e9a88, cream #ebdfc6, blue #5a7897, salmon #cd8470;
         roofs slate #4f5a69, tarred felt #5c4a40, tile #b05d3f; window panes #eeb25a (glow #ffc45a);
         lanterns #e2533a / #f0a03b / #c94640 (glow #ff8442); ink #2f221a. The one warm note of life: windows and
         lanterns. Ground ~0.18 lighter and less saturated than the cards.
LIGHT    Starts in this world's golden set (key #ffc890 3.4 from dir [-0.86, 0.50, 0.46], cool fill #b9bcd8 0.8,
         haze #e2c39c) and blends to its dusk set (key #ffb38a 3.2 from [-0.88, 0.40, 0.42], violet fill #6f63a8
         1.2, haze #9a8db6 30-90 at 0.4, vignette 0.12 #191832, shadow tint #1b2350) with smootherstep(4.0, 9.6, t).
         Window glow 0.35 -> 1.1 with the mood; each lantern post lights at 6.4 + 0.075 * (x + 30) s over 0.35 s
         with a flicker, glow 0.1 -> 0.9; 5 lamp pools on every other post (k 0.6, 9 units) and the lighthouse lamp
         (k 1.2, 14 units) follow their lanterns. A mood in the URL (?mood=golden|dusk|night) holds that light.
         Shadow box: shadowExtent 60, distance 120, maxPenumbra 0.9 (long low-sun shadows keep their shape).
LENS     focusBand 0.36, ramp 0.32, maxBlur 14 px; focus on the moving camera target (the quay); greenDesat 0.08
         so the sea stays blue.
FORMAT   16:9 (authored) and 9:16 (the same glide aimed further right, pitch +3, dist x1.08, so the end frame
         holds the lighthouse and the lit quay; the subject stays in the upper half, clear of captions).
         Film: 12 s at 30 fps (papercraft.json film).
GROUND   One sheet, bounds x -64..64, z -60..36. Land washes and salt grass, a lane to the church. The sea runs
         from the quay faces past the lower and right frame edges, a built cut lip (edge: 'cut'), a deeper band
         from ~7 units out, ~1500 long pale and dark ripple slivers sparse near the quay, foam arcs round the rocks,
         120 warm dashes of lantern light printed on the water below the quay. A shingle breakwater strip from the
         quay's end out to the lighthouse rock.
LAYOUT   The quay front is the leading line: three raised granite segments from (-34, 10.6) via (-10, 4.6) and
         (6, -1.4) to (17.5, -7.6), lower-left to upper-right, bending twice; decks 12.5 deep, faces 1.15-1.07
         high, each next segment ~0.04 lower where they overlap. On the decks: the front row of houses at
         z -7.6 (eaves to the water, colours never repeated side by side); the promenade with bollards every
         4.6, the lantern string at z -1.6 (posts every ~5.2), a crane, the fish stall, net racks, crates, pots,
         a handcart, an upturned dinghy, two figures and a cat. Behind on the ground: a back row of smaller
         houses at z -15.6, roofs over the front row (16 houses in both rows), the church (-5, -21.5),
         16 pines and birches, three nested headland stacks at z -28..-33. In the water: two landing stages on posts with gangways, four
         trawlers, a sailboat, three skiffs with rowers, four buoys, four piles (two with gulls), granite stairs
         at three points of the quay face. The lighthouse on its rocks at (19.8, -0.8), a net shed at (24.5, -12.5).
MOTION   Cue at 0.9 s: every piece rises once, by rows of 6 units from the camera back (1.0, 1.48, 1.96 ... 3.9 s)
         with 0.005 s per unit of x across a row; deck pieces never before their deck + 0.35 s. Camera: one
         committed glide (glideSchedule 12 s, hold 0.9, ease in 2.6, ease out 2.4, hold 0.8): target (-4.5, 1.4,
         -2.4) -> (6.8, 2.2, -4.2), azimuth -0.17 -> +0.21 rad, pitch 55 -> 43.5, distance 60 -> 44 (crossTurn
         32); checkContinuity clean for both frame shapes. Movers: the crane boom luffs 0.32 +- 0.1 rad at
         0.42 rad/s, its crate swings +-0.09 rad; boats roll 0.04-0.07 rad and bob 0.07 on the swell.
LIFE     A flock of five gulls crossing at 2.5 H every ~6.5 s (wings 0.3 H); chimney smoke curls from every other
         chimney; two gulls standing on piles; grass tufts in the wind.
TYPES    built ground: 3 quay platforms (block face, cobbled deck), 2 landing stages + 2 gangways (posts faces),
         3 stair flats; box folds: 16 houses, church hall, net shed; prisms: lighthouse (10 sides, flat lid),
         lantern room (8 sides, pyramid), church tower (square, spire); slotted: pines and birches (full cross),
         trawlers (half cross with a beam view), rocks (V-fold, quarter at 126 deg); layered: headland stacks of
         sails, the fish stall (two cards on one hinge); cards (drawnPiece): lantern strings, bollards, crates,
         barrels, pots, net racks, bench, handcart, upturned dinghy, figures, cat, piles, gull-on-pile, buoys,
         skiffs, sailboat, tufts. 33 kinds, 133 hinged pieces.
SOUND    One paper flap per rising piece (H.fold logs them for the offline mix). Score: felt piano, 72 bpm,
         G - Em - C - D broken chords with a written melody (MIDI 59-67), a harp run at 1.0 s as the page opens,
         warm bells at 6.5 and 8.9 s as the lanterns light; fade in 0.3 s, out 1.8 s.
BANNED   A horizon or sky in frame; the countryside example's river, path, palette or prints; text on signs;
         a sepia cast (the gold comes from the low warm key against the cool fill); lanterns glowing white
         (they keep their paper colour); identical props stamped in rows beyond the quay's bollards.
QA       Build 2.3-3.0 s (buildMs), ready < 4 s; console clean (no papercraft warnings); restart(); step(t)
         frames identical across sessions (md5 checked at t = 6); key-only diag (?diag=key&mood=golden): every
         standing piece throws its shadow right and behind; contact sheet at 0.8 / 2.2 / 4.5 / 7.5 / 9 / 11.5 s:
         flat print, rows rising, glide, dusk falling, lanterns half lit, all lit; no neighbours alike.
```
