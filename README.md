# Gym Shuffle

Gym Shuffle is a PWA for beginner-friendly 40-, 50-, and 60-minute gym sessions.

Choose Balanced, Cardio, Strength, or a two-round CrossFit-style circuit, then choose a duration and effort. Open **Equipment** in **Session setup**, check what is free, and select **Save equipment**. Then select **Shuffle workout**. Every session has a warm-up and cool-down. The app uses available equipment and adds bodyweight alternatives when needed. Select an exercise for a larger illustration and form cues. The workout timer and your choices are saved in the browser.

On a phone, open the hosted site in a regular browser and select **Install app**. In iPhone Safari, use **Share → Add to Home Screen**. Wait for **Available offline** before relying on the app at the gym.

Select **Finish workout** at the end of a session to save it. **History** shows saved workouts and whether they synced to your signed-in account. Workouts saved offline are queued for the next online sync. The **Starred** filter in the exercise library shows your favorites, which are saved on this device.

For a local frontend preview, serve `dist/` from an HTTP server on localhost. Run `node build-worker.mjs` to build the Sites Worker, which serves the same frontend and the authenticated history API. The project binds the `DB` database and applies the schema in `drizzle/`. Keep the service worker cache version and versioned module URLs in sync when changing cached files.

The Site stores finished workout dates, session type, effort, planned duration, and exercise IDs by signed-in Sites account. The Sunday check-in reads the owner's records through a separate read-only endpoint. Garmin credentials, recovery data, and the reconciliation with Garmin stay on the desktop.

## Google sign-in

The Worker uses Google's authorization-code flow at `https://gym.kristinn.eu/auth/google/callback`. Configure `GYM_GOOGLE_CLIENT_ID` and `GYM_GOOGLE_CLIENT_SECRET` as hosted values. It requests `openid email` and verifies Google's response before creating a signed-in session.

The owner can add Google account addresses in **History → Share access**, then share the app link with those guests. Access and workout history remain separate per account. The app recognizes the owner's existing history across the two sign-in methods.

Keep hosting private during the owner login test. Before enabling direct access for guests, deploy `GYM_GOOGLE_REQUIRED=1` and check that the app returns its sign-in screen and denies unsigned access to workout history. The Sites landing route can then accept unauthenticated requests while the Worker checks invitations and protects the app.

## Visual assets

The built-in ImageGen tool generated the hero and four illustration sheets. The selected images are in `dist/assets/`. Each exercise tile is cropped to show one move. The app icon uses the same dumbbell mark as the header.

### ImageGen prompts

**Gym equipment hero**

Photorealistic editorial photograph for a premium personal gym workout app, landscape 3:2. No text. A pair of black hex dumbbells, a single matte black kettlebell and a neatly looped dark suspension strap with a tiny electric chartreuse accent on deep almost-black rubber gym flooring. Show a clean hard side light from the upper right; objects grouped tightly in the RIGHT TWO THIRDS, left third near black with subtle soft shadows. Oblique 3/4 camera, tactile dark surfaces, restrained neutral palette. No people, logos, signs, labels, gradients of colorful light, or busy background. Dark enough to blend into a true charcoal interface.

**Strength exercises**

Build a single educational workout exercise contact sheet, a 3 columns by 2 rows grid, identical size rectangular cells filling the entire landscape canvas edge to edge. Six clean instructional 3D editorial illustrations, warm light gray background (#edece7) throughout. Non-branded adult gym demonstrator wearing black shorts, dark olive or charcoal top and light athletic shoes. Human anatomy and equipment must be realistic. One full-body person per cell, centered with generous safe margin to fit completely within each cell, medium-wide side/front three-quarter shot, no other props. Arrange in strict reading order: top left holding a single dumbbell at the chest in a goblet squat, knees tracking toes, heels grounded; top middle kettlebell deadlift from the floor, hips hinged, natural flat back, arms straight with hands around a single kettlebell between feet; top right dumbbell floor press lying on back, knees bent and feet flat, two dumbbells held above chest and arms extended; bottom left suspension (TRX-style) row leaning back, feet grounded, upright diagonal straight body and taut straps running up from hands FORWARD to a clearly shown high anchor, elbows bent and pulled back; bottom middle supported one-arm dumbbell row, her other hand braced on a flat bench, both feet grounded and dumbbell pulling near hip; bottom right box squat with hips lightly touching a low sturdy exercise bench behind the person, feet flat, hands held forward. Strict 3x2 equal grid with clean cell boundaries and no text, annotations, arrows, branding, borders, diagrams, numbers or watermarks. Each exercise stays in its own cell.

**Bodyweight and carry exercises**

Build a single exercise instruction contact sheet, precisely 2 columns by 2 rows, four equal cells edge to edge on landscape 3:2 canvas. Clean editorial 3D illustration of one full-body adult gym demonstrator per cell, black shorts, charcoal gym shirt and light shoes, warm gray #edece7 backgrounds, soft realistic shadows. Center each person with a comfortable margin, proper anatomy and realistic form. Upper left: incline push-up at a strong flat bench, palms flat on bench beneath shoulders, both toes grounded on floor, elbow bent close to 45 degrees from torso, straight line from shoulders through hips and ankles, side view. Upper right: supine glute bridge, back of the shoulders and head on mat, knees bent and feet planted, hips raised to aligned torso and thighs, arms at sides, side view. Lower left: single-dumbbell suitcase carry, standing upright and walking holding ONE dumbbell in one hand down by the side, shoulders level, freestanding with no bench, front three-quarter view. Lower right: dead bug, lying flat on back on mat, one arm reaching behind head close to floor with its opposite leg extended low ahead, the other arm pointing vertically up and the other leg bent 90 degrees at knee and hip, side 3/4 view. No text or labels, extra people, logos, shapes, scene decorations. Do not cross cell boundaries.

**Cardio machines**

Create a 2 column by 2 row equal-cell landscape 3:2 contact sheet of instructional cardio equipment illustrations. One full-body adult in black shorts and dark olive shirt per cell, three-quarter side view, realistic editorial matte 3D style, warm light gray backdrop #edece7, equipment and demonstrator centered completely within each cell. Upper left: standard upright stationary exercise bike, adult seated with feet ON both pedals and a soft bend in the lower knee, hands on handlebars. Upper right: adult walking (one foot at least touching belt) upright naturally on a treadmill, hands relaxed by sides, facing the console. Lower left: indoor air rower, mounted seat sliding on clearly visible rail, finish position with legs extended on rail, torso only slightly leaned back, handle drawn towards lower ribs, feet strapped to foot plates at front. Lower right: adult using a SkiErg vertical wall-mounted double-cord cross-country ski trainer, standing with torso hinged slightly, knees soft, both handles at thighs and two taut cords clearly running up to top bar. No logos, letters, borders, overlap, extra people, text, drawings, or diagrams. Clear centered silhouette and abundant cell-size safe padding.


**Bodyweight alternatives**

A single educational gym exercise illustration contact sheet, precisely 2 columns by 2 rows on a landscape 3:2 canvas. Four equal tiles edge to edge with thin simple light boundaries. Match a premium warm light gray #e8e7e1 studio style, professional realistic editorial 3D fitness illustrations, visually clean, subtle shadows. One full-body adult in charcoal athletic T-shirt, black shorts and light gym shoes in each cell, natural realistic anatomy. Keep all subjects within each cell with a visible safe margin. Top left: bodyweight squat, side-front 3/4 view, both feet flat at shoulder width, lightly lowered hips down and back, both arms extended straight forward for balance, neutral head and back. Top right: standing wall push-up, full-body side view with a vertical wall visible, both palms at chest height on wall, elbows bent, feet on floor one or two steps away from the wall, body in one straight gentle diagonal line. Bottom left: prone W raise, athletic adult lying face down horizontally on mat/floor, feet stay on floor, head facing down, both arms bent at roughly 90 degrees in a W shape beside their shoulders, hands and elbows lifted only an inch. Use overhead three-quarter camera so W shaped arms are clear. Bottom right: gentle upright marching in place, facing 3/4 toward camera, one knee at modest height, hands naturally swing, one foot supporting the person's weight, show both feet fully visible. No text, labels, overlays, watermarks, logos, machinery, or excessive decorative props.

Concept2 provides the linked [rower](https://www.concept2.com/training/rowing-technique) and [SkiErg](https://www.concept2.com/training/skierg-technique) technique guides. The font licenses are included in the assets directory.
