# Gym Shuffle

Gym Shuffle is a static PWA for beginner-friendly 40-, 50-, and 60-minute gym sessions.

Choose a duration and effort, then select **Shuffle workout**. Each plan covers a warm-up, five strength patterns, cardio and a cool-down. Select an exercise for a larger illustration and form cues. Swap a move if the equipment is occupied. The workout timer and current choices are saved in the browser.

On a phone, open the hosted site in a regular browser and select **Install app**. In iPhone Safari, use **Share → Add to Home Screen**. Wait for **Available offline** before relying on the app at the gym.

To run it locally, serve `dist/` from an HTTP server on localhost, for example `python -m http.server 4188 --bind 127.0.0.1 --directory dist`. For hosting, publish the directory over HTTPS. Increment the cache version in `dist/sw.js` when changing cached files.

The generator uses the exercise and duration selections stored on the device. It sends no workout data or Garmin credentials to the hosted site.

## Visual assets

The built-in ImageGen tool generated the hero and three illustration sheets. The selected images are in `dist/assets/`. Each exercise tile is cropped to show one move. The app icon uses the same dumbbell mark as the header.

### ImageGen prompts

**Gym equipment hero**

Photorealistic editorial photograph for a premium personal gym workout app, landscape 3:2. No text. A pair of black hex dumbbells, a single matte black kettlebell and a neatly looped dark suspension strap with a tiny electric chartreuse accent on deep almost-black rubber gym flooring. Show a clean hard side light from the upper right; objects grouped tightly in the RIGHT TWO THIRDS, left third near black with subtle soft shadows. Oblique 3/4 camera, tactile dark surfaces, restrained neutral palette. No people, logos, signs, labels, gradients of colorful light, or busy background. Dark enough to blend into a true charcoal interface.

**Strength exercises**

Build a single educational workout exercise contact sheet, a 3 columns by 2 rows grid, identical size rectangular cells filling the entire landscape canvas edge to edge. Six clean instructional 3D editorial illustrations, warm light gray background (#edece7) throughout. Non-branded adult gym demonstrator wearing black shorts, dark olive or charcoal top and light athletic shoes. Human anatomy and equipment must be realistic. One full-body person per cell, centered with generous safe margin to fit completely within each cell, medium-wide side/front three-quarter shot, no other props. Arrange in strict reading order: top left holding a single dumbbell at the chest in a goblet squat, knees tracking toes, heels grounded; top middle kettlebell deadlift from the floor, hips hinged, natural flat back, arms straight with hands around a single kettlebell between feet; top right dumbbell floor press lying on back, knees bent and feet flat, two dumbbells held above chest and arms extended; bottom left suspension (TRX-style) row leaning back, feet grounded, upright diagonal straight body and taut straps running up from hands FORWARD to a clearly shown high anchor, elbows bent and pulled back; bottom middle supported one-arm dumbbell row, her other hand braced on a flat bench, both feet grounded and dumbbell pulling near hip; bottom right box squat with hips lightly touching a low sturdy exercise bench behind the person, feet flat, hands held forward. Strict 3x2 equal grid with clean cell boundaries and no text, annotations, arrows, branding, borders, diagrams, numbers or watermarks. Each exercise stays in its own cell.

**Bodyweight and carry exercises**

Build a single exercise instruction contact sheet, precisely 2 columns by 2 rows, four equal cells edge to edge on landscape 3:2 canvas. Clean editorial 3D illustration of one full-body adult gym demonstrator per cell, black shorts, charcoal gym shirt and light shoes, warm gray #edece7 backgrounds, soft realistic shadows. Center each person with a comfortable margin, proper anatomy and realistic form. Upper left: incline push-up at a strong flat bench, palms flat on bench beneath shoulders, both toes grounded on floor, elbow bent close to 45 degrees from torso, straight line from shoulders through hips and ankles, side view. Upper right: supine glute bridge, back of the shoulders and head on mat, knees bent and feet planted, hips raised to aligned torso and thighs, arms at sides, side view. Lower left: single-dumbbell suitcase carry, standing upright and walking holding ONE dumbbell in one hand down by the side, shoulders level, freestanding with no bench, front three-quarter view. Lower right: dead bug, lying flat on back on mat, one arm reaching behind head close to floor with its opposite leg extended low ahead, the other arm pointing vertically up and the other leg bent 90 degrees at knee and hip, side 3/4 view. No text or labels, extra people, logos, shapes, scene decorations. Do not cross cell boundaries.

**Cardio machines**

Create a 2 column by 2 row equal-cell landscape 3:2 contact sheet of instructional cardio equipment illustrations. One full-body adult in black shorts and dark olive shirt per cell, three-quarter side view, realistic editorial matte 3D style, warm light gray backdrop #edece7, equipment and demonstrator centered completely within each cell. Upper left: standard upright stationary exercise bike, adult seated with feet ON both pedals and a soft bend in the lower knee, hands on handlebars. Upper right: adult walking (one foot at least touching belt) upright naturally on a treadmill, hands relaxed by sides, facing the console. Lower left: indoor air rower, mounted seat sliding on clearly visible rail, finish position with legs extended on rail, torso only slightly leaned back, handle drawn towards lower ribs, feet strapped to foot plates at front. Lower right: adult using a SkiErg vertical wall-mounted double-cord cross-country ski trainer, standing with torso hinged slightly, knees soft, both handles at thighs and two taut cords clearly running up to top bar. No logos, letters, borders, overlap, extra people, text, drawings, or diagrams. Clear centered silhouette and abundant cell-size safe padding.


Concept2 provides the linked [rower](https://www.concept2.com/training/rowing-technique) and [SkiErg](https://www.concept2.com/training/skierg-technique) technique guides. The font licenses are included in the assets directory.
