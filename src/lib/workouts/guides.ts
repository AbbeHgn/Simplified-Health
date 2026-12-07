/**
 * A longer how-to for every exercise in the library: how to set up, and the
 * mistake people make most often. The short cue in exercises.ts covers the
 * movement itself.
 */
export type Guide = { setup: string; mistake: string };

export const guides: Record<string, Guide> = {
  /* ---------------- Gym ---------------- */
  "Barbell back squat": {
    setup: "Set the bar at upper-chest height in a rack. Step under it so it rests on your upper back, not your neck. Stand up, take two steps back, feet shoulder-width apart, toes turned slightly out.",
    mistake: "Letting the knees cave inward or the heels lift. Push your knees out over your toes and keep the whole foot on the floor.",
  },
  "Leg press": {
    setup: "Sit with your back and hips flat against the pad, feet shoulder-width apart in the middle of the platform. Release the safety handles.",
    mistake: "Lowering so far that your hips roll off the pad, or locking your knees hard at the top. Stop just before either happens.",
  },
  "Romanian deadlift": {
    setup: "Stand holding a barbell at your thighs, hands just outside your legs, knees slightly bent. That knee bend stays the same the whole time.",
    mistake: "Rounding the back to reach lower. Only go as far as your hamstrings allow with a flat back, usually to just below the knees.",
  },
  "Barbell hip thrust": {
    setup: "Sit on the floor with your shoulder blades against a bench and a padded bar across your hips. Feet flat, about hip-width, so your shins are upright at the top.",
    mistake: "Arching the lower back to get higher. Keep your ribs down and chin tucked, and finish by squeezing your glutes.",
  },
  "Bulgarian split squat": {
    setup: "Stand about two feet in front of a bench or chair and rest the top of one foot on it behind you. Hold dumbbells at your sides if you use weight.",
    mistake: "Standing too close, which pushes the front knee far past the toes and lifts the heel. Hop the front foot forward until the heel stays down.",
  },
  "Walking lunge": {
    setup: "Stand tall with dumbbells at your sides and clear space ahead of you.",
    mistake: "Taking short steps and pushing off the back foot. Step long and drive up through the front heel.",
  },
  "Bench press": {
    setup: "Lie with your eyes under the bar, feet flat on the floor. Grip a little wider than your shoulders and squeeze your shoulder blades together. Use a spotter or safety bars when it gets heavy.",
    mistake: "Bouncing the bar off the chest or flaring the elbows straight out. Lower with control, elbows about 45 degrees from your body.",
  },
  "Incline dumbbell press": {
    setup: "Set a bench to about 30 degrees. Sit with the dumbbells on your thighs, then lie back and bring them to your shoulders.",
    mistake: "Setting the bench too steep, which turns it into a shoulder press. Keep the angle low.",
  },
  "Overhead press": {
    setup: "Take the bar from a rack at upper-chest height, hands just outside your shoulders, elbows slightly in front of the bar. Stand with feet hip-width apart.",
    mistake: "Leaning back to push the weight up. Squeeze your glutes and abs so your ribs stay down.",
  },
  "Seated dumbbell shoulder press": {
    setup: "Set a bench almost upright. Bring the dumbbells to shoulder height with your palms facing forward and elbows under your wrists.",
    mistake: "Stopping the dumbbells at eye level. Lower them until your hands are about level with your ears.",
  },
  "Seated cable row": {
    setup: "Sit with your feet on the platform and knees slightly bent. Hold the handle with straight arms and sit tall.",
    mistake: "Rocking the upper body back and forth to move the weight. Your torso stays nearly still while the arms do the work.",
  },
  "Chest-supported row": {
    setup: "Lie face down on an incline bench or use the chest-supported row machine, arms hanging straight down holding the handles or dumbbells.",
    mistake: "Lifting the chest off the pad to finish the rep. If you have to, the weight is too heavy.",
  },
  "Lat pulldown": {
    setup: "Adjust the thigh pad so your legs are held firmly. Grip the bar a little wider than your shoulders and lean back very slightly.",
    mistake: "Pulling the bar behind the neck or leaning far back and using your body weight. Pull to the top of your chest.",
  },
  "Pull-up (assisted if needed)": {
    setup: "Grip the bar a little wider than your shoulders, palms facing away. Use the assisted machine or a band under your feet if you can't yet do five clean reps.",
    mistake: "Half reps. Start each rep from straight arms and finish with your chin over the bar.",
  },
  "Cable fly": {
    setup: "Set both pulleys at about shoulder height. Take a handle in each hand and step forward into a split stance with your arms open wide.",
    mistake: "Bending the elbows more and more until it becomes a press. Keep the same slight bend throughout.",
  },
  "Pec deck": {
    setup: "Adjust the seat so the handles are level with your chest. Sit with your back flat against the pad.",
    mistake: "Letting the shoulders roll forward as the handles meet. Keep your chest lifted and shoulders back.",
  },
  "Dumbbell lateral raise": {
    setup: "Stand with a light dumbbell in each hand at your sides, leaning forward very slightly.",
    mistake: "Going too heavy and swinging the weights up. This exercise works best with weights that feel almost too light.",
  },
  "Cable lateral raise": {
    setup: "Set a pulley at the lowest position. Stand side-on and hold the handle in the far hand so the cable runs behind your legs.",
    mistake: "Shrugging the shoulder up toward your ear. Think of pushing your hand out to the wall, not up.",
  },
  "Face pull": {
    setup: "Attach a rope to a pulley at about face height. Hold the ends with thumbs pointing back toward you and step back until your arms are straight.",
    mistake: "Turning it into a row to the chest. Pull toward your forehead and finish with your hands beside your ears.",
  },
  "Reverse pec deck": {
    setup: "Sit facing the pad of the pec deck machine with the handles set all the way back. Hold them with your arms straight out in front.",
    mistake: "Using too much weight and squeezing the shoulder blades hard. Keep it light and lead with the backs of your hands.",
  },
  "Dumbbell curl": {
    setup: "Stand or sit tall with a dumbbell in each hand, palms facing forward, arms straight.",
    mistake: "Swinging the body or letting the elbows drift forward. Pin your elbows to your sides.",
  },
  "Cable curl": {
    setup: "Attach a straight bar to the lowest pulley. Stand close, palms up, elbows at your sides.",
    mistake: "Leaning back as you curl. Stay upright and let only your forearms move.",
  },
  "Cable triceps pushdown": {
    setup: "Attach a rope or bar to a high pulley. Stand close with your elbows tucked into your sides and forearms level with the floor.",
    mistake: "Letting the elbows flare out and the shoulders roll over the bar. Only your forearms should move.",
  },
  "Overhead cable triceps extension": {
    setup: "Attach a rope to a low pulley. Face away from the machine, hold the rope behind your head with your elbows pointing up, and step forward.",
    mistake: "Letting the elbows spread wide. Keep them pointing forward and close to your head.",
  },
  "Standing calf raise": {
    setup: "Stand with the balls of your feet on the edge of the platform and the pads on your shoulders, legs straight.",
    mistake: "Bouncing through short, fast reps. Drop your heels all the way, pause for a second, then rise as high as you can.",
  },
  "Seated calf raise": {
    setup: "Sit with the pad across your lower thighs and the balls of your feet on the platform.",
    mistake: "Rushing. Calves respond to a full stretch and a pause at the bottom.",
  },
  Plank: {
    setup: "Rest on your forearms and toes with your elbows under your shoulders.",
    mistake: "Letting the hips sag or pike up. If you can't keep a straight line, drop to your knees or stop the set.",
  },
  "Hanging knee raise": {
    setup: "Hang from a pull-up bar with straight arms and your shoulders pulled slightly down.",
    mistake: "Swinging to throw the knees up. Pause at the bottom of each rep to kill the swing.",
  },
  "Lying leg curl": {
    setup: "Lie face down with the pad just above your heels and your knees just off the end of the bench.",
    mistake: "Lifting the hips off the pad as you curl. Press them down and use less weight.",
  },
  "Seated leg curl": {
    setup: "Sit with your back against the pad, the lower pad just above your heels and the thigh pad snug on top of your legs.",
    mistake: "Letting the weight snap back up. Take two to three seconds on the way back.",
  },
  "Leg extension": {
    setup: "Sit with your back against the pad and your knees lined up with the machine's hinge. The pad rests on your lower shins.",
    mistake: "Kicking the weight up and letting it drop. Lift smoothly and lower slowly.",
  },

  /* ---------------- Dumbbells at home ---------------- */
  "Goblet squat": {
    setup: "Hold one dumbbell upright against your chest with both hands, elbows pointing down. Feet shoulder-width apart, toes slightly out.",
    mistake: "Letting the dumbbell pull your chest forward. Keep it tight to your body and your elbows inside your knees at the bottom.",
  },
  "Dumbbell front squat": {
    setup: "Rest one end of each dumbbell on your shoulders, elbows lifted in front of you. Feet shoulder-width apart.",
    mistake: "Dropping the elbows, which tips you forward. Keep them high all the way down and up.",
  },
  "Dumbbell Romanian deadlift": {
    setup: "Stand holding the dumbbells in front of your thighs, knees slightly bent.",
    mistake: "Bending the knees more as you go down, which turns it into a squat. Your hips go back, your knees stay put.",
  },
  "Dumbbell hip thrust": {
    setup: "Sit on the floor with your shoulder blades against a sofa or bench and a dumbbell resting on your hips. Feet flat and hip-width apart.",
    mistake: "Pushing through your toes. Keep your weight in your heels and squeeze your glutes at the top.",
  },
  "Reverse lunge": {
    setup: "Stand tall with your feet hip-width apart, dumbbells at your sides if you use them.",
    mistake: "Stepping straight back onto a tightrope. Keep your feet hip-width apart for balance.",
  },
  "Dumbbell bench or floor press": {
    setup: "Lie on a bench or on the floor with your knees bent, a dumbbell in each hand above your chest, palms facing your feet.",
    mistake: "Letting the dumbbells drift toward your face. They should travel in a line above your lower chest.",
  },
  "Push-up (feet raised when easy)": {
    setup: "Hands on the floor slightly wider than your shoulders, body straight from head to heels. Put your feet on a chair once you can do 15 good reps.",
    mistake: "Sagging hips and a poking chin. Squeeze your glutes and lead with your chest.",
  },
  "Dumbbell shoulder press": {
    setup: "Stand or sit with the dumbbells at shoulder height, palms facing forward, elbows under your wrists.",
    mistake: "Arching the back as the weights go up. Tighten your abs and glutes before each rep.",
  },
  "Arnold press": {
    setup: "Sit or stand with the dumbbells in front of your shoulders, palms facing you, elbows down.",
    mistake: "Rushing the rotation. Turn your palms outward smoothly as the weights pass your face.",
  },
  "One-arm dumbbell row": {
    setup: "Put one hand and the same-side knee on a bench or chair, back flat and level with the floor. The other hand holds the dumbbell with a straight arm.",
    mistake: "Twisting the torso open to lift the weight. Keep your chest pointing at the floor.",
  },
  "Bent-over dumbbell row": {
    setup: "Stand with a dumbbell in each hand, bend your knees a little and push your hips back until your chest is about 45 degrees from the floor.",
    mistake: "Standing up more with every rep. Hold the same back angle for the whole set.",
  },
  "Dumbbell pullover": {
    setup: "Lie on a bench or the floor holding one dumbbell with both hands above your chest, arms almost straight.",
    mistake: "Bending the elbows as the weight goes back, which shifts the work to your triceps. Keep the arm angle fixed.",
  },
  "Pull-up or chin-up (if you have a bar), otherwise one-arm row": {
    setup: "Hang from a doorway bar with straight arms, palms facing away for a pull-up or toward you for a chin-up. No bar: do the one-arm dumbbell row.",
    mistake: "Kicking and half reps. If you can't do five clean reps, lower yourself slowly from the top for three to five seconds.",
  },
  "Dumbbell fly": {
    setup: "Lie on a bench or the floor with the dumbbells above your chest, palms facing each other, elbows slightly bent.",
    mistake: "Going too heavy and too deep. Stop when you feel a comfortable stretch across the chest.",
  },
  "Leaning lateral raise": {
    setup: "Hold a door frame or post with one hand and lean away until that arm is straight. The other hand holds a light dumbbell at your side.",
    mistake: "Raising above shoulder height. Stop when your arm is level with the floor.",
  },
  "Bent-over reverse fly": {
    setup: "Hold light dumbbells, push your hips back and lean forward until your chest is nearly level with the floor, arms hanging down.",
    mistake: "Pulling with the back like a row. Keep the arms almost straight and sweep them wide.",
  },
  "Hammer curl": {
    setup: "Stand tall with a dumbbell in each hand, palms facing your thighs.",
    mistake: "Swinging the weights. Keep your elbows by your sides and lower slowly.",
  },
  "Overhead dumbbell triceps extension": {
    setup: "Hold one dumbbell with both hands and press it overhead. Sit or stand tall.",
    mistake: "Letting the elbows flare wide or the back arch. Point your elbows forward and keep your ribs down.",
  },
  "Close-grip push-up": {
    setup: "Take a push-up position with your hands directly under your shoulders.",
    mistake: "Letting the elbows flare out. Keep them close enough to brush your ribs on the way down.",
  },
  "Single-leg calf raise": {
    setup: "Stand with the ball of one foot on a step, holding a dumbbell on the same side and a wall or rail with the other hand.",
    mistake: "Cutting the range short. Let the heel sink below the step, pause, then rise fully.",
  },
  "Dead bug": {
    setup: "Lie on your back with your arms pointing at the ceiling and your knees bent above your hips.",
    mistake: "Letting the lower back arch off the floor. Only lower your arm and leg as far as you can keep it pressed down.",
  },
  "Single-leg glute bridge": {
    setup: "Lie on your back with one foot flat on the floor near your hips and the other leg raised.",
    mistake: "Letting one hip drop. Keep both hip bones level as you lift.",
  },
  "Sliding leg curl": {
    setup: "Lie on your back on a smooth floor with your heels on a towel, or wear socks. Lift your hips into a bridge.",
    mistake: "Letting the hips drop as the heels slide out. If you can't hold them up, only do the lowering half.",
  },
  "Heel-raised goblet squat": {
    setup: "Stand with your heels on a thick book or weight plate, feet close together, holding a dumbbell at your chest.",
    mistake: "Sitting back as in a normal squat. Stay upright and let your knees travel forward over your toes.",
  },

  /* ---------------- No equipment ---------------- */
  "Slow bodyweight squat": {
    setup: "Stand with your feet shoulder-width apart, toes slightly out, arms out in front for balance.",
    mistake: "Dropping quickly and bouncing up. The slow lowering is what makes it hard enough to work.",
  },
  "Split squat": {
    setup: "Take a long step forward and stay there, back heel lifted, hands on your hips.",
    mistake: "Leaning forward and pushing off the back leg. Stay upright and let the front leg do the work.",
  },
  "Glute bridge (single-leg when easy)": {
    setup: "Lie on your back with your knees bent and feet flat near your hips. Once 20 reps is easy, do it with one leg raised.",
    mistake: "Arching the lower back at the top. Stop when your body is straight from shoulders to knees.",
  },
  "Single-leg Romanian deadlift": {
    setup: "Stand on one leg with that knee slightly bent. Keep a hand near a wall for balance while you learn it.",
    mistake: "Opening the hips to the side. Keep both hip bones pointing at the floor as the back leg rises.",
  },
  "Step-up on a chair or stair": {
    setup: "Put one whole foot on a sturdy chair or a high stair. Place the chair against a wall so it cannot slide.",
    mistake: "Jumping off the lower foot. Lean slightly forward and let the top leg lift you.",
  },
  "Push-up (hands raised if needed)": {
    setup: "Hands slightly wider than your shoulders, body straight from head to heels. If floor push-ups are too hard, put your hands on a table or sofa.",
    mistake: "Doing half reps on the floor instead of full reps on a raised surface. Full range comes first.",
  },
  "Feet-raised push-up": {
    setup: "Put your feet on a chair or sofa and your hands on the floor slightly wider than your shoulders.",
    mistake: "Letting the hips sag as you tire. End the set when you can't hold a straight line.",
  },
  "Pike push-up": {
    setup: "From a push-up position, walk your feet toward your hands until your hips are high and your body makes an upside-down V.",
    mistake: "Lowering the face straight between the hands. Aim the top of your head at a spot in front of your hands.",
  },
  "Inverted row under a sturdy table": {
    setup: "Lie under a heavy, stable table and grip its edge with both hands. Check it can take your weight before every session. Bend your knees to make it easier.",
    mistake: "Letting the hips sag. Keep your body in one straight line from shoulders to knees or heels.",
  },
  "Backpack row": {
    setup: "Load a backpack with books or water bottles. Push your hips back, lean forward with a flat back and hold the pack by its top handle or straps.",
    mistake: "Jerking the pack up with your back. Pull your elbows to your ribs and pause there.",
  },
  "Pull-up or chin-up (if you have a bar), otherwise backpack row": {
    setup: "Hang from a doorway bar with straight arms, palms facing away for a pull-up or toward you for a chin-up. No bar: do the backpack row.",
    mistake: "Kicking and half reps. If you can't do five clean reps, lower yourself slowly from the top for three to five seconds.",
  },
  "Wide push-up": {
    setup: "Take a push-up position with your hands about one and a half shoulder-widths apart.",
    mistake: "Going so wide that your shoulders feel pinched. Bring the hands in a little if they do.",
  },
  "Lateral raise with water bottles": {
    setup: "Hold a full bottle in each hand at your sides. Larger bottles make it harder.",
    mistake: "Rushing. With light weights, the slow three-second lowering does the work.",
  },
  "Prone Y-raise": {
    setup: "Lie face down with your forehead on a towel and your arms stretched out in a Y shape.",
    mistake: "Lifting the chest and arching the back. Only the arms move.",
  },
  "Backpack curl": {
    setup: "Load a backpack and hold it by the top handle with both hands, or by one strap in each hand.",
    mistake: "Leaning back to swing it up. Stand against a wall if you catch yourself doing it.",
  },
  "Chair dip": {
    setup: "Sit on the edge of a sturdy chair pushed against a wall, hands beside your hips. Slide forward off the seat with your knees bent.",
    mistake: "Going too deep, which strains the front of the shoulder. Stop when your elbows reach about 90 degrees.",
  },
  "Single-leg calf raise on a step": {
    setup: "Stand with the ball of one foot on a step, holding a wall or rail for balance.",
    mistake: "Cutting the range short. Let the heel sink below the step, pause, then rise fully.",
  },
  "Wall sit": {
    setup: "Lean your back against a wall and slide down until your thighs are level with the floor, knees above your ankles.",
    mistake: "Resting your hands on your thighs. Keep them off your legs so the legs do the work.",
  },
};

/** A video search for the exercise, so readers can watch the movement. */
export function demoSearchUrl(exerciseName: string): string {
  // Drop the bracketed notes ("assisted if needed") so the search stays clean.
  const clean = exerciseName.replace(/\(.*?\)/g, "").replace(/, otherwise.*$/, "").trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to do ${clean} proper form`)}`;
}
