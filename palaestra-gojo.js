// =============================================================
// palaestra-gojo.js — PROJECT GOJO, the Fitness Studio's program.
//
// GENERATED from docs/gojo/gojo-program.json (the program Damian
// supplied, 2026-12-13) by the scratchpad's gen-gojo.mjs. The JSON
// is the canonical source; edit it there, or edit this file by hand
// and accept it has left the generator.
//
// THIS IS CONTENT, NOT DATA. Nothing here is ever written to storage.
// palaestra-data.js builds the four routines (pal:templates) from
// `days`, and every logged set lives in pal:sessions. Keeping the
// program out of the logs is what lets the program change at a
// week-4 reassessment without touching a single logged weight.
//
// `ref` (e.g. 'thursday-c1') is the join: it is stamped on each
// routine item and copied onto each logged entry, so a card can find
// its technique, research and physique note from either side.
//
// RESEARCH starts PENDING. The export carried site domains, not paper
// links. A record is 'verified' only when the paper was found and the
// quotation was checked against it; nothing here is invented.
// =============================================================
(function (global) {
  'use strict';
  global.PalGojo = {
    "name": "PROJECT GOJO",
    "subtitle": "Physique development",
    "version": "gojo-2026-12",
    "weeks": 12,
    "sessionMinutes": 30,
    "warmupMinutes": 5,
    "warmup": "Warm up 5–8 minutes with easy movement and lighter practice sets.",
    "dumbbells": [
      15,
      25,
      35,
      45
    ],
    "progressionRule": "When every set reaches the top of the rep range on two sessions, move to the next weight if it still allows the bottom of the range. Otherwise add reps (up to 20–25 where comfortable), use a lighter intermediate weight, or progress the variation.",
    "moves": {
      "assisted-pull-up": {
        "name": "Assisted Pull-Up",
        "muscle": "Back",
        "equipment": "Pull-up Bar",
        "assisted": true,
        "aliases": [],
        "progression": "Use a secure rack rated for your body weight. Start with foot-assisted reps from a stable platform, choosing assistance that leaves 2–3 reps in reserve. Move to unassisted reps when ready; no kipping, jumping negatives or forced hangs."
      },
      "incline-db-press": {
        "name": "Incline Dumbbell Press",
        "muscle": "Chest",
        "equipment": "Dumbbell",
        "aliases": [
          "Incline Dumbbell Press",
          "Incline DB Press"
        ],
        "progression": "Use a low incline only if the bench is designed to adjust — never improvise one. Otherwise do a flat press or a floor press."
      },
      "one-arm-row": {
        "name": "Supported One-Arm Row",
        "muscle": "Back",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": "Support the row on a stable bench and avoid twisting. No unsupported bent-over rows in this starting block."
      },
      "lateral-raise": {
        "name": "Dumbbell Lateral Raise",
        "muscle": "Shoulders",
        "equipment": "Dumbbell",
        "aliases": [
          "Lateral Raises",
          "Lateral Raise"
        ],
        "progression": "If 15 lb is too heavy, use light household bottles. Add reps toward 20–25 before moving to a heavier pair."
      },
      "hammer-curl": {
        "name": "Hammer Curl",
        "muscle": "Biceps",
        "equipment": "Dumbbell",
        "aliases": [
          "Hammer Curls",
          "Hammer Curl"
        ],
        "progression": ""
      },
      "floor-press": {
        "name": "Close-Grip Floor Press",
        "muscle": "Triceps",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": "Also the stand-in if the shoulder press bothers your back or shoulders: add one floor-press set instead."
      },
      "rear-delt-row": {
        "name": "Supported Rear-Delt Row",
        "muscle": "Shoulders",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": ""
      },
      "chair-squat": {
        "name": "Chair Squat",
        "muscle": "Legs",
        "equipment": "Bodyweight",
        "aliases": [],
        "progression": "Bodyweight first, then hold a dumbbell at the chest (goblet). Also the substitute if split squats or lunges are uncomfortable."
      },
      "glute-bridge": {
        "name": "Glute Bridge",
        "muscle": "Glutes",
        "equipment": "Bodyweight",
        "aliases": [],
        "progression": "If bridges provoke back symptoms, stop and get individual advice."
      },
      "split-squat": {
        "name": "Supported Split Squat",
        "muscle": "Legs",
        "equipment": "Bodyweight",
        "aliases": [],
        "progression": "If split squats are uncomfortable, use chair squats instead."
      },
      "calf-raise": {
        "name": "Supported Calf Raise",
        "muscle": "Calves",
        "equipment": "Bodyweight",
        "aliases": [
          "Standing Calf Raises",
          "Standing Calf Raise"
        ],
        "progression": ""
      },
      "dead-bug": {
        "name": "Dead Bug",
        "muscle": "Core",
        "equipment": "Mat",
        "aliases": [],
        "progression": "If core work provokes symptoms, stop and get individual advice."
      },
      "assisted-push-up": {
        "name": "Assisted Push-Up",
        "muscle": "Chest",
        "equipment": "Bodyweight",
        "assisted": true,
        "aliases": [],
        "progression": "Lower the hand elevation as you get stronger. A dumbbell bench press is the alternative."
      },
      "lat-row": {
        "name": "Lat-Focused Supported Row",
        "muscle": "Back",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": ""
      },
      "shoulder-press": {
        "name": "Supported Shoulder Press",
        "muscle": "Shoulders",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": "Seated, supported, neutral grip, and only if comfortable. If it bothers your back or shoulders, swap in incline push-ups or an extra floor-press set."
      },
      "supinating-curl": {
        "name": "Supinating Dumbbell Curl",
        "muscle": "Biceps",
        "equipment": "Dumbbell",
        "aliases": [],
        "progression": ""
      },
      "heel-dig-bridge": {
        "name": "Heel-Dig Bridge",
        "muscle": "Glutes",
        "equipment": "Bodyweight",
        "aliases": [],
        "progression": "If bridges provoke back symptoms, stop and get individual advice."
      },
      "bird-dog": {
        "name": "Bird Dog",
        "muscle": "Core",
        "equipment": "Mat",
        "aliases": [],
        "progression": ""
      },
      "side-plank": {
        "name": "Modified Side Plank",
        "muscle": "Core",
        "equipment": "Mat",
        "aliases": [],
        "progression": ""
      }
    },
    "days": [
      {
        "key": "mon",
        "day": "Monday",
        "title": "Upper A",
        "focus": [
          "Shoulder width",
          "V-taper",
          "Upper chest",
          "Arms"
        ],
        "objective": "Build the V-taper: vertical pulling, upper-chest pressing, side delts and arms.",
        "fullSets": 18,
        "blocks": [
          {
            "id": "A",
            "kind": "Superset",
            "title": "Vertical pull and chest press",
            "rounds": 3,
            "restText": "120–180 sec",
            "restMin": 120,
            "restMax": 180,
            "notes": [
              "Research type: Muscle activation. The studies support the movement patterns, although they did not directly test your assisted pull-up and dumbbell variations."
            ],
            "exercises": [
              {
                "ref": "monday-a1",
                "label": "A1",
                "move": "assisted-pull-up",
                "name": "Assisted Pull-Up",
                "sets": 3,
                "repsText": "3–8 reps",
                "repMin": 3,
                "repMax": 8,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Lats",
                  "biceps",
                  "lower trapezius"
                ],
                "technique": "Pull your elbows downward without swinging. Gradually reduce assistance.",
                "research": "ld-pulling",
                "evidenceLabel": "Scientific research (2026)",
                "evidence": "“The latissimus dorsi (LD) is a primary muscle involved in pulling exercises used in resistance training”",
                "evidenceIsQuote": true,
                "benefit": "Develops wider lats, creating the pronounced V-taper characteristic of his physique.",
                "alt": "Assisted pull-up exercise demonstration"
              },
              {
                "ref": "monday-a2",
                "label": "A2",
                "move": "incline-db-press",
                "name": "Incline Dumbbell Press",
                "sets": 3,
                "repsText": "8–12 reps",
                "repMin": 8,
                "repMax": 12,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Upper chest",
                  "front deltoids",
                  "triceps"
                ],
                "technique": "Set your adjustable bench to 15–30 degrees. Lower the dumbbells under control.",
                "research": "incline-30",
                "evidenceLabel": "Rodríguez-Ridao et al. (2020)",
                "evidence": "“An inclination of 30° produces greater activation of the upper portion of the pectoralis major.”",
                "evidenceIsQuote": true,
                "benefit": "Builds upper-chest fullness and a more muscular transition between your chest and shoulders.",
                "alt": "Incline dumbbell press exercise demonstration"
              }
            ]
          },
          {
            "id": "B",
            "kind": "Superset",
            "title": "Back and shoulder width",
            "rounds": 3,
            "restText": "90–120 sec",
            "restMin": 90,
            "restMax": 120,
            "notes": [
              "Research type: Related rowing activation research and direct lateral-deltoid hypertrophy research."
            ],
            "exercises": [
              {
                "ref": "monday-b1",
                "label": "B1",
                "move": "one-arm-row",
                "name": "Supported One-Arm Row",
                "sets": 3,
                "repsText": "8–15 reps/arm",
                "repMin": 8,
                "repMax": 15,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Lats",
                  "rhomboids",
                  "trapezius",
                  "biceps"
                ],
                "technique": "Support yourself on your bench and pull your elbow toward your hip without twisting.",
                "research": "ld-row-grip",
                "evidenceLabel": "Scientific research (2026)",
                "evidence": "“a narrower grip and a lower shoulder-abduction angle were each associated with greater LD amplitude”",
                "evidenceIsQuote": true,
                "benefit": "Develops back thickness and lat musculature, complementing the width developed through pull-ups.",
                "alt": "Supported one-arm row exercise demonstration"
              },
              {
                "ref": "monday-b2",
                "label": "B2",
                "move": "lateral-raise",
                "name": "Dumbbell Lateral Raise",
                "sets": 3,
                "repsText": "12–20 reps",
                "repMin": 12,
                "repMax": 20,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Lateral deltoids"
                ],
                "technique": "Raise your arms smoothly without swinging or shrugging. Use lighter resistance if necessary.",
                "research": "lateral-raise-2025",
                "evidenceLabel": "Larsen et al. (2025)",
                "evidence": "“both dumbbell and cable lateral raises are similarly effective for increasing lateral deltoid muscle hypertrophy in resistance-trained lifters.”",
                "evidenceIsQuote": true,
                "benefit": "Directly develops broader, rounded shoulders and improves your shoulder-to-waist proportions.",
                "alt": "Dumbbell lateral raise exercise demonstration"
              }
            ]
          },
          {
            "id": "C",
            "kind": "Superset",
            "title": "Biceps and triceps",
            "rounds": 2,
            "restText": "90 sec",
            "restMin": 90,
            "restMax": 90,
            "notes": [
              "Research type: Muscle activation. Bench-press grip findings are indirect evidence for floor pressing."
            ],
            "exercises": [
              {
                "ref": "monday-c1",
                "label": "C1",
                "move": "hammer-curl",
                "name": "Hammer Curl",
                "sets": 2,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Brachialis",
                  "brachioradialis",
                  "biceps"
                ],
                "technique": "Keep your palms facing inward and upper arms relatively stationary.",
                "research": "curl-grip-2023",
                "evidenceLabel": "Coratella et al. (2023)",
                "evidence": "“no difference in biceps brachii and brachioradial excitation was found” when discussing prior research comparing neutral and supinated dumbbell curls.",
                "evidenceIsQuote": true,
                "benefit": "Builds elbow-flexor strength and upper-arm thickness, contributing to muscular-looking arms.",
                "alt": "Hammer curl exercise demonstration"
              },
              {
                "ref": "monday-c2",
                "label": "C2",
                "move": "floor-press",
                "name": "Close-Grip Floor Press",
                "sets": 2,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Triceps",
                  "chest",
                  "front deltoids"
                ],
                "technique": "Maintain a neutral grip and lower your upper arms gently to the floor.",
                "research": "bench-grip-2021",
                "evidenceLabel": "Grip-width study (2021)",
                "evidence": "“wide grip displayed lower triceps brachii activation than medium and narrow.”",
                "evidenceIsQuote": true,
                "benefit": "Develops triceps thickness, making your upper arms appear more muscular from the side and rear.",
                "alt": "Close-grip floor press exercise demonstration"
              }
            ]
          },
          {
            "id": "D",
            "kind": "Finisher",
            "title": "Rear shoulders",
            "rounds": 2,
            "restText": "90 sec",
            "restMin": 90,
            "restMax": 90,
            "notes": [],
            "exercises": [
              {
                "ref": "monday-d1",
                "label": "D1",
                "move": "rear-delt-row",
                "name": "Supported Rear-Delt Row",
                "sets": 2,
                "repsText": "12–15 reps",
                "repMin": 12,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Rear deltoids",
                  "rhomboids",
                  "trapezius"
                ],
                "technique": "Support your chest against the incline bench and pull with your elbows outward.",
                "research": "ace-shoulder",
                "evidenceLabel": "ACE shoulder research",
                "evidence": "“The seated rear lateral raise and the 45-degree incline row activated the posterior deltoids the best.”",
                "evidenceIsQuote": true,
                "benefit": "Creates more complete, three-dimensional shoulders instead of excessively front-dominant development.",
                "alt": "Supported rear-delt row exercise demonstration"
              }
            ]
          }
        ]
      },
      {
        "key": "tue",
        "day": "Tuesday",
        "title": "Lower A",
        "focus": [
          "Quadriceps",
          "Glutes",
          "Calves",
          "Core stability"
        ],
        "objective": "Strong, balanced legs and a steady trunk, without heavy loading on the back.",
        "fullSets": 12,
        "blocks": [
          {
            "id": "A",
            "kind": "Superset",
            "title": "Quadriceps and posterior chain",
            "rounds": 3,
            "restText": "120 sec",
            "restMin": 120,
            "restMax": 120,
            "notes": [
              "Research type: Functional training and muscle activation. The chair-squat trial involved older adults, limiting its direct application to your age group."
            ],
            "exercises": [
              {
                "ref": "tuesday-a1",
                "label": "A1",
                "move": "chair-squat",
                "name": "Chair Squat",
                "sets": 3,
                "repsText": "8–15 reps",
                "repMin": 8,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Quadriceps",
                  "glutes",
                  "adductors"
                ],
                "technique": "Lower yourself toward a stable chair, keeping your feet planted. Stand without using momentum.",
                "research": "chair-squat-2021",
                "evidenceLabel": "Scientific research (2021)",
                "evidence": "“home-based weight-bearing squat training improves lower limb function in older adults”",
                "evidenceIsQuote": true,
                "benefit": "Develops muscular thighs and hips while establishing the foundation for progressively heavier lower-body training.",
                "alt": "Chair squat exercise demonstration"
              },
              {
                "ref": "tuesday-a2",
                "label": "A2",
                "move": "glute-bridge",
                "name": "Glute Bridge",
                "sets": 3,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Glutes",
                  "hamstrings",
                  "trunk stabilizers"
                ],
                "technique": "Drive through your feet and extend your hips without excessively arching your lower back.",
                "research": "bridge-2024",
                "evidenceLabel": "Scientific research (2024)",
                "evidence": "“Bridging with PF (feet flat) was most effective in recruiting the hamstrings”",
                "evidenceIsQuote": true,
                "benefit": "Develops posterior-chain strength and supports balanced, athletic lower-body musculature.",
                "alt": "Glute bridge exercise demonstration"
              }
            ]
          },
          {
            "id": "B",
            "kind": "Superset",
            "title": "Unilateral strength and calves",
            "rounds": 2,
            "restText": "120 sec",
            "restMin": 120,
            "restMax": 120,
            "notes": [
              "Research type: Muscle activation for split squats; direct hypertrophy research for standing calf raises."
            ],
            "exercises": [
              {
                "ref": "tuesday-b1",
                "label": "B1",
                "move": "split-squat",
                "name": "Supported Split Squat",
                "sets": 2,
                "repsText": "8–12 reps/side",
                "repMin": 8,
                "repMax": 12,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Quadriceps",
                  "glutes",
                  "hip stabilizers"
                ],
                "technique": "Hold a stable support and lower yourself through a comfortable range of motion.",
                "research": "split-squat-2019",
                "evidenceLabel": "Knoll et al. (2019)",
                "evidence": "“All three quadricep muscles had greater peak and mean EMG” during the traditional split squat compared with the tested single-leg squat variation.",
                "evidenceIsQuote": true,
                "benefit": "Develops muscular thighs, unilateral strength and athletic balance.",
                "alt": "Supported split squat exercise demonstration"
              },
              {
                "ref": "tuesday-b2",
                "label": "B2",
                "move": "calf-raise",
                "name": "Supported Calf Raise",
                "sets": 2,
                "repsText": "12–20 reps",
                "repMin": 12,
                "repMax": 20,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Gastrocnemius",
                  "soleus"
                ],
                "technique": "Rise onto your toes, pause briefly and lower your heels under control.",
                "research": "calf-raise-2023",
                "evidenceLabel": "Kinoshita et al. (2023)",
                "evidence": "“muscle hypertrophy of the gastrocnemius, and consequently the Whole-TS, was significantly greater after standing than seated calf-raise training”",
                "evidenceIsQuote": true,
                "benefit": "Builds proportionate lower legs and supports future running and jump-rope conditioning.",
                "alt": "Supported calf raise exercise demonstration"
              }
            ]
          },
          {
            "id": "C",
            "kind": "Finisher",
            "title": "Core stability",
            "rounds": 2,
            "restText": "60 sec",
            "restMin": 60,
            "restMax": 60,
            "notes": [],
            "exercises": [
              {
                "ref": "tuesday-c1",
                "label": "C1",
                "move": "dead-bug",
                "name": "Dead Bug",
                "sets": 2,
                "repsText": "6–10 reps/side",
                "repMin": 6,
                "repMax": 10,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Abdominals",
                  "transversus abdominis",
                  "trunk stabilizers"
                ],
                "technique": "Extend opposite limbs slowly while maintaining a comfortable, stable trunk position.",
                "research": "dead-bug-2023",
                "evidenceLabel": "Scientific research (2023)",
                "evidence": "“the dead bug exercise resulted in the highest TrA activation, followed by the side plank”",
                "evidenceIsQuote": true,
                "benefit": "Improves abdominal control and provides a stronger foundation for calisthenics, lifting and athletic movements.",
                "alt": "Dead bug exercise demonstration"
              }
            ]
          }
        ]
      },
      {
        "key": "thu",
        "day": "Thursday",
        "title": "Upper B",
        "focus": [
          "Back width",
          "Three-dimensional shoulders",
          "Arm thickness"
        ],
        "objective": "Back width and three-dimensional shoulders, with a second dose of pull-ups and lateral raises.",
        "fullSets": 19,
        "blocks": [
          {
            "id": "A",
            "kind": "Superset",
            "title": "Vertical pull and horizontal push",
            "rounds": 3,
            "restText": "120–180 sec",
            "restMin": 120,
            "restMax": 180,
            "notes": [
              "Research type: Muscle activation for pulling; direct hypertrophy research for load-matched push-ups."
            ],
            "exercises": [
              {
                "ref": "thursday-a1",
                "label": "A1",
                "move": "assisted-pull-up",
                "name": "Assisted Pull-Up",
                "sets": 3,
                "repsText": "3–8 reps",
                "repMin": 3,
                "repMax": 8,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Lats",
                  "biceps",
                  "lower trapezius"
                ],
                "technique": "Gradually reduce assistance as your strength improves. Avoid swinging.",
                "research": "ld-pullup-grips",
                "evidenceLabel": "Research finding (2026)",
                "evidence": "Pull-up variations generally produced similar lat activation across different grip configurations.",
                "evidenceIsQuote": false,
                "benefit": "Builds back width and relative strength. Training pull-ups twice weekly reinforces your V-taper specialization.",
                "alt": "Assisted pull-up exercise demonstration"
              },
              {
                "ref": "thursday-a2",
                "label": "A2",
                "move": "assisted-push-up",
                "name": "Assisted Push-Up",
                "sets": 3,
                "repsText": "8–15 reps",
                "repMin": 8,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Chest",
                  "triceps",
                  "front deltoids",
                  "core"
                ],
                "technique": "Keep your body aligned. Reduce the elevation as you progress.",
                "research": "pushup-2017",
                "evidenceLabel": "Scientific research (2017)",
                "evidence": "“Push-up exercise with similar load to 40%1RM bench press is comparably effective for muscle hypertrophy and strength gain over an 8-week training period.”",
                "evidenceIsQuote": true,
                "benefit": "Builds chest and arm musculature while improving bodyweight strength and control.",
                "alt": "Assisted push-up exercise demonstration"
              }
            ]
          },
          {
            "id": "B",
            "kind": "Superset",
            "title": "Lats and shoulder strength",
            "rounds": 2,
            "restText": "120 sec",
            "restMin": 120,
            "restMax": 120,
            "notes": [
              "Research type: Muscle activation. Shoulder pressing remains conditional on back and shoulder tolerance."
            ],
            "exercises": [
              {
                "ref": "thursday-b1",
                "label": "B1",
                "move": "lat-row",
                "name": "Lat-Focused Supported Row",
                "sets": 2,
                "repsText": "10–15 reps/arm",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Lats",
                  "upper back",
                  "biceps"
                ],
                "technique": "Keep your elbow relatively close to your torso and pull toward your hip.",
                "research": "ld-row-grip",
                "evidenceLabel": "Research finding (2026)",
                "evidence": "Lower shoulder-abduction angles were associated with greater lat activation in seated rowing research.",
                "evidenceIsQuote": false,
                "benefit": "Reinforces lat development and helps create a wider torso relative to your waist.",
                "alt": "Lat-focused supported row exercise demonstration"
              },
              {
                "ref": "thursday-b2",
                "label": "B2",
                "move": "shoulder-press",
                "name": "Supported Shoulder Press",
                "sets": 2,
                "repsText": "8–12 reps",
                "repMin": 8,
                "repMax": 12,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Front deltoids",
                  "lateral deltoids",
                  "triceps"
                ],
                "technique": "Keep your back supported and avoid excessive lumbar arching.",
                "research": "shoulder-press-2013",
                "evidenceLabel": "Scientific research (2013)",
                "evidence": "“For the upper trapezius and anterior deltoid muscles, shoulder press activation was significantly greater than incline press”",
                "evidenceIsQuote": true,
                "benefit": "Adds overall shoulder mass and pressing strength, complementing your lateral and rear-deltoid exercises.",
                "alt": "Supported shoulder press exercise demonstration"
              }
            ]
          },
          {
            "id": "C",
            "kind": "Superset",
            "title": "Rounded shoulder specialization",
            "rounds": 2,
            "restText": "90–120 sec",
            "restMin": 90,
            "restMax": 120,
            "notes": [
              "Complete two paired rounds, then one additional lateral-raise set at full volume."
            ],
            "exercises": [
              {
                "ref": "thursday-c1",
                "label": "C1",
                "move": "lateral-raise",
                "name": "Dumbbell Lateral Raise",
                "sets": 3,
                "repsText": "12–20 reps",
                "repMin": 12,
                "repMax": 20,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Lateral deltoids"
                ],
                "technique": "Use controlled motion without swinging. Lower the resistance if necessary.",
                "research": "lateral-raise-2025",
                "evidenceLabel": "Larsen et al. (2025)",
                "evidence": "The eight-week study found that both dumbbell and cable lateral raises increased lateral-deltoid muscle thickness.",
                "evidenceIsQuote": false,
                "benefit": "Your primary shoulder-width isolation exercise. Twice-weekly training emphasizes the broad-shouldered silhouette you want.",
                "alt": "Dumbbell lateral raise exercise demonstration"
              },
              {
                "ref": "thursday-c2",
                "label": "C2",
                "move": "rear-delt-row",
                "name": "Supported Rear-Delt Row",
                "sets": 2,
                "repsText": "12–15 reps",
                "repMin": 12,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Posterior deltoids",
                  "rhomboids",
                  "trapezius"
                ],
                "technique": "Maintain chest support and pull with your elbows outward without excessive shrugging.",
                "research": "ace-shoulder",
                "evidenceLabel": "ACE shoulder research",
                "evidence": "The incline row and seated rear lateral raise were identified as particularly effective at recruiting the posterior deltoids.",
                "evidenceIsQuote": false,
                "benefit": "Develops shoulder fullness from the side and rear, producing a more complete, rounded appearance.",
                "alt": "Supported rear-delt row exercise demonstration"
              }
            ]
          },
          {
            "id": "D",
            "kind": "Superset",
            "title": "Arm specialization",
            "rounds": 2,
            "restText": "90 sec",
            "restMin": 90,
            "restMax": 90,
            "notes": [
              "Research type: Muscle activation. The pressing study provides indirect evidence for your floor-press variation."
            ],
            "exercises": [
              {
                "ref": "thursday-d1",
                "label": "D1",
                "move": "supinating-curl",
                "name": "Supinating Dumbbell Curl",
                "sets": 2,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Biceps brachii",
                  "brachialis",
                  "brachioradialis"
                ],
                "technique": "Rotate your palms upward as you curl. Avoid swinging your torso.",
                "research": "curl-grip-2023",
                "evidenceLabel": "Coratella et al. (2023)",
                "evidence": "“biceps brachii excitation was greater with the supinated compared to the pronated” grip.",
                "evidenceIsQuote": true,
                "benefit": "Develops prominent biceps and contributes to the defined, muscular upper arms characteristic of your target.",
                "alt": "Supinating dumbbell curl exercise demonstration"
              },
              {
                "ref": "thursday-d2",
                "label": "D2",
                "move": "floor-press",
                "name": "Close-Grip Floor Press",
                "sets": 2,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Triceps",
                  "chest",
                  "front deltoids"
                ],
                "technique": "Keep your elbows relatively close and avoid bouncing your arms off the floor.",
                "research": "bench-grip-2021",
                "evidenceLabel": "Research finding (2021)",
                "evidence": "Narrower bench-press grips produced greater triceps activation than wide grips in the cited study.",
                "evidenceIsQuote": false,
                "benefit": "Complements your curls by developing the back of your upper arms and increasing overall arm thickness.",
                "alt": "Close-grip floor press exercise demonstration"
              }
            ]
          }
        ]
      },
      {
        "key": "sat",
        "day": "Saturday",
        "title": "Lower B",
        "focus": [
          "Unilateral strength",
          "Athletic legs",
          "Posterior chain",
          "Body control"
        ],
        "objective": "Single-leg strength, posterior chain and body control.",
        "fullSets": 14,
        "blocks": [
          {
            "id": "A",
            "kind": "Superset",
            "title": "Unilateral strength and posterior chain",
            "rounds": 3,
            "restText": "120 sec",
            "restMin": 120,
            "restMax": 120,
            "notes": [
              "Research note: Standard feet-flat bridges may recruit the hamstrings more effectively than heel-supported bridges. Either variation can be used according to comfort and training objectives."
            ],
            "exercises": [
              {
                "ref": "saturday-a1",
                "label": "A1",
                "move": "split-squat",
                "name": "Supported Split Squat",
                "sets": 3,
                "repsText": "8–12 reps/side",
                "repMin": 8,
                "repMax": 12,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Quadriceps",
                  "glutes",
                  "hip stabilizers"
                ],
                "technique": "Maintain a stable stance and lower yourself without forcing excessive depth.",
                "research": "split-squat-2019",
                "evidenceLabel": "Research finding — Knoll et al. (2019)",
                "evidence": "Traditional split squats produced greater quadriceps activation than the alternative single-leg squat variation examined in the study.",
                "evidenceIsQuote": false,
                "benefit": "Builds balanced, muscular thighs and independent leg strength, supporting athletic movement and body control.",
                "alt": "Supported split squat exercise demonstration"
              },
              {
                "ref": "saturday-a2",
                "label": "A2",
                "move": "heel-dig-bridge",
                "name": "Heel-Dig Bridge",
                "sets": 3,
                "repsText": "8–15 reps",
                "repMin": 8,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Glutes",
                  "hamstrings",
                  "trunk stabilizers"
                ],
                "technique": "Press through your heels and extend your hips without excessively arching your back.",
                "research": "bridge-2024",
                "evidenceLabel": "Scientific research (2024)",
                "evidence": "“bridging with DF (feet up) was most effective in recruiting the quadriceps, hip adductors, and internal and external obliques.”",
                "evidenceIsQuote": true,
                "benefit": "Develops hip-extension strength and contributes to posterior-chain and trunk development.",
                "alt": "Heel-dig bridge exercise demonstration"
              }
            ]
          },
          {
            "id": "B",
            "kind": "Superset",
            "title": "Thigh and calf development",
            "rounds": 2,
            "restText": "90–120 sec",
            "restMin": 90,
            "restMax": 120,
            "notes": [
              "Research type: Functional training and direct muscle hypertrophy."
            ],
            "exercises": [
              {
                "ref": "saturday-b1",
                "label": "B1",
                "move": "chair-squat",
                "name": "Chair Squat",
                "sets": 2,
                "repsText": "10–15 reps",
                "repMin": 10,
                "repMax": 15,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Quadriceps",
                  "glutes",
                  "adductors"
                ],
                "technique": "Maintain planted feet and control your descent toward the chair.",
                "research": "chair-squat-2021",
                "evidenceLabel": "Research finding (2021)",
                "evidence": "Home-based squat training using chairs as depth targets improved lower-limb function and physical performance in older adults.",
                "evidenceIsQuote": false,
                "benefit": "Builds foundational thigh strength and helps maintain balanced proportions between your upper and lower body.",
                "alt": "Chair squat exercise demonstration"
              },
              {
                "ref": "saturday-b2",
                "label": "B2",
                "move": "calf-raise",
                "name": "Supported Calf Raise",
                "sets": 2,
                "repsText": "12–20 reps",
                "repMin": 12,
                "repMax": 20,
                "unit": "reps",
                "perSide": false,
                "targets": [
                  "Gastrocnemius",
                  "soleus"
                ],
                "technique": "Raise your heels smoothly, pause and lower under control.",
                "research": "calf-raise-2023",
                "evidenceLabel": "Research finding — Kinoshita et al. (2023)",
                "evidence": "Standing calf raises produced greater gastrocnemius growth than seated calf raises during the training intervention.",
                "evidenceIsQuote": false,
                "benefit": "Develops proportionate calves and establishes a muscular foundation for future athletic conditioning.",
                "alt": "Supported calf raise exercise demonstration"
              }
            ]
          },
          {
            "id": "C",
            "kind": "Superset",
            "title": "Functional core development",
            "rounds": 2,
            "restText": "60–90 sec",
            "restMin": 60,
            "restMax": 90,
            "notes": [
              "Research type: Muscle activation and stabilization. These exercises strengthen your core but do not independently reduce waist fat or guarantee protection against back injuries."
            ],
            "exercises": [
              {
                "ref": "saturday-c1",
                "label": "C1",
                "move": "bird-dog",
                "name": "Bird Dog",
                "sets": 2,
                "repsText": "6–10 reps/side",
                "repMin": 6,
                "repMax": 10,
                "unit": "reps",
                "perSide": true,
                "targets": [
                  "Lumbar multifidus",
                  "spinal stabilizers",
                  "abdominals",
                  "glutes"
                ],
                "technique": "Extend opposite limbs while keeping your hips level and torso stable.",
                "research": "bird-dog-2026",
                "evidenceLabel": "Scientific research (2026)",
                "evidence": "“the bird-dog best activates the DLM with minimal synergistic activation”",
                "evidenceIsQuote": true,
                "benefit": "Improves coordinated trunk control, supporting resistance training, calisthenics and eventual combat-style conditioning.",
                "alt": "Bird dog exercise demonstration"
              },
              {
                "ref": "saturday-c2",
                "label": "C2",
                "move": "side-plank",
                "name": "Modified Side Plank",
                "sets": 2,
                "repsText": "15–30 seconds/side",
                "repMin": 15,
                "repMax": 30,
                "unit": "sec",
                "perSide": true,
                "targets": [
                  "Obliques",
                  "quadratus lumborum",
                  "lateral trunk stabilizers"
                ],
                "technique": "Maintain alignment between your shoulders, hips and knees while breathing normally.",
                "research": "side-bridge-2016",
                "evidenceLabel": "Scientific research (2016)",
                "evidence": "“the side bridge is effective in recruiting the quadratus lumborum.”",
                "evidenceIsQuote": true,
                "benefit": "Develops lateral core stability and the ability to resist unwanted torso movement during athletic activities.",
                "alt": "Modified side plank exercise demonstration"
              }
            ]
          }
        ]
      }
    ],
    "research": [
      {
        "id": "ld-pulling",
        "label": "Latissimus dorsi in pulling exercises",
        "year": 2026,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "The latissimus dorsi (LD) is a primary muscle involved in pulling exercises used in resistance training",
        "reading": "Pulling movements like pull-ups recruit the lats heavily, which is why vertical pulling anchors both upper days.",
        "limits": "Activation research. It supports the movement pattern; it did not test assisted pull-ups directly.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "ld-pullup-grips",
        "label": "Lat activation across pull-up grips",
        "year": 2026,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "",
        "paraphrase": "Pull-up variations generally produced similar lat activation across different grip configurations.",
        "reading": "Grip choice matters less than doing the pull-ups. Use whichever grip is comfortable on your rack.",
        "limits": "Activation research. Paraphrased in the export, not quoted.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "quote2": ""
      },
      {
        "id": "ld-row-grip",
        "label": "Grip and shoulder angle in rowing",
        "year": 2026,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "a narrower grip and a lower shoulder-abduction angle were each associated with greater LD amplitude",
        "reading": "Keeping the elbow close to the body as you row shifts more of the work onto the lats.",
        "limits": "Measured in seated rowing; applied here to a bench-supported dumbbell row.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "incline-30",
        "label": "Bench incline and upper-chest activation",
        "authors": "Rodríguez-Ridao et al.",
        "year": 2020,
        "site": "mdpi.com",
        "kind": "activation",
        "quote": "An inclination of 30° produces greater activation of the upper portion of the pectoralis major.",
        "reading": "A low incline puts more of the press onto the upper chest than a flat bench does.",
        "limits": "Activation research with a barbell; your press uses dumbbells.",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "lateral-raise-2025",
        "label": "Dumbbell vs cable lateral raises",
        "authors": "Larsen et al.",
        "year": 2025,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "hypertrophy",
        "quote": "both dumbbell and cable lateral raises are similarly effective for increasing lateral deltoid muscle hypertrophy in resistance-trained lifters.",
        "reading": "Dumbbell lateral raises grew the side delts as well as cables did over eight weeks, so your dumbbells are enough.",
        "limits": "Trained lifters; you are returning from a break.",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "curl-grip-2023",
        "label": "Curl grip and elbow-flexor excitation",
        "authors": "Coratella et al.",
        "year": 2023,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "biceps brachii excitation was greater with the supinated compared to the pronated",
        "reading": "Palms-up curls work the biceps harder than palms-down; neutral (hammer) curls sit close to palms-up in earlier research.",
        "limits": "The hammer-curl line refers to prior research the paper discusses, not its own measurement.",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "bench-grip-2021",
        "label": "Bench-press grip width and triceps",
        "year": 2021,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "related",
        "quote": "wide grip displayed lower triceps brachii activation than medium and narrow.",
        "reading": "A narrower grip puts more of the press on the triceps.",
        "limits": "Bench-press research, used as indirect evidence for floor pressing.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "ace-shoulder",
        "label": "ACE shoulder exercise study",
        "site": "acefitness.org",
        "kind": "activation",
        "quote": "The seated rear lateral raise and the 45-degree incline row activated the posterior deltoids the best.",
        "reading": "Chest-supported incline rows with the elbows out are among the best rear-delt movements tested.",
        "limits": "A sponsored fitness-industry study, not a peer-reviewed journal article.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "chair-squat-2021",
        "label": "Home-based chair squat training",
        "year": 2021,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "functional",
        "quote": "home-based weight-bearing squat training improves lower limb function in older adults",
        "reading": "Squatting to a chair at home improved leg function — a safe base to build heavier leg work on.",
        "limits": "The trial involved older adults, which limits how directly it applies to you.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "bridge-2024",
        "label": "Bridging foot positions",
        "year": 2024,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "Bridging with PF (feet flat) was most effective in recruiting the hamstrings",
        "quote2": "bridging with DF (feet up) was most effective in recruiting the quadriceps, hip adductors, and internal and external obliques.",
        "reading": "Feet flat favours the hamstrings; heels dug in with toes up shifts work toward the quads and obliques. Either is fine by comfort.",
        "limits": "Activation research. The export cited it from two different sites.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": ""
      },
      {
        "id": "split-squat-2019",
        "label": "Split squat vs single-leg squat",
        "authors": "Knoll et al.",
        "year": 2019,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "All three quadricep muscles had greater peak and mean EMG",
        "reading": "The traditional split squat worked the quads harder than the single-leg squat variation it was compared with.",
        "limits": "Activation research; your version is supported by a hand-hold.",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "calf-raise-2023",
        "label": "Standing vs seated calf raises",
        "authors": "Kinoshita et al.",
        "year": 2023,
        "site": "frontiersin.org",
        "kind": "hypertrophy",
        "quote": "muscle hypertrophy of the gastrocnemius, and consequently the Whole-TS, was significantly greater after standing than seated calf-raise training",
        "reading": "Standing calf raises grew the calves more than seated ones, so stand for yours.",
        "limits": "Direct growth research; a training study, not your exact setup.",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "dead-bug-2023",
        "label": "Core exercises and transversus abdominis",
        "year": 2023,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "the dead bug exercise resulted in the highest TrA activation, followed by the side plank",
        "reading": "The dead bug was the strongest of the tested exercises for the deep abdominal wall.",
        "limits": "Core exercises build stability; they do not reduce abdominal fat on their own.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "pushup-2017",
        "label": "Push-ups vs bench press",
        "year": 2017,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "hypertrophy",
        "quote": "Push-up exercise with similar load to 40%1RM bench press is comparably effective for muscle hypertrophy and strength gain over an 8-week training period.",
        "reading": "Push-ups at a matched load built muscle and strength about as well as bench pressing.",
        "limits": "Load-matched comparison; assisted push-ups are lighter than standard ones.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "shoulder-press-2013",
        "label": "Shoulder press vs incline press",
        "year": 2013,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "For the upper trapezius and anterior deltoid muscles, shoulder press activation was significantly greater than incline press",
        "reading": "Pressing overhead works the front delts and upper traps more than an incline press does.",
        "limits": "Activation research. Shoulder pressing stays conditional on back and shoulder tolerance.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "bird-dog-2026",
        "label": "Bird dog and the deep lumbar multifidus",
        "year": 2026,
        "site": "pubmed.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "the bird-dog best activates the DLM with minimal synergistic activation",
        "reading": "The bird dog trains the deep back stabilisers (the DLM, deep lumbar multifidus) without much help from other muscles.",
        "limits": "Activation research. Not a guarantee against back injury.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "side-bridge-2016",
        "label": "Side bridge and quadratus lumborum",
        "year": 2016,
        "site": "pmc.ncbi.nlm.nih.gov",
        "kind": "activation",
        "quote": "the side bridge is effective in recruiting the quadratus lumborum.",
        "reading": "The side plank works the deep side-of-the-spine muscle that steadies your trunk.",
        "limits": "Activation research. Does not reduce waist fat on its own.",
        "authors": "",
        "journal": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      },
      {
        "id": "supersets-2025",
        "label": "Supersets vs traditional sets (meta-analysis)",
        "year": 2025,
        "site": "link.springer.com",
        "journal": "Sports Medicine",
        "kind": "hypertrophy",
        "quote": "similar chronic adaptations in maximal strength, strength endurance, and muscle hypertrophy",
        "reading": "Supersets built muscle and strength about as well as straight sets, in less time — at a higher perceived effort. Do not rush them while breathlessness is an issue.",
        "limits": "Systematic review and meta-analysis; perceived exertion was higher with supersets.",
        "authors": "",
        "title": "",
        "url": "",
        "doi": "",
        "status": "pending",
        "note": "",
        "paraphrase": "",
        "quote2": ""
      }
    ],
    "roadmap": [
      {
        "id": "reactivation",
        "weeks": [
          1,
          2
        ],
        "title": "Reactivation",
        "rir": "3–4",
        "mode": "intro",
        "rounds": "1–2 per block",
        "goals": [
          "Re-establish exercise technique",
          "Find your current working weights",
          "One to two rounds per block",
          "Keep three to four reps in reserve"
        ]
      },
      {
        "id": "restoration",
        "weeks": [
          3,
          4
        ],
        "title": "Strength restoration",
        "rir": "3",
        "mode": "intro",
        "rounds": "2, a third only if recovered",
        "goals": [
          "Improve rep performance",
          "Make the four days consistent",
          "Add volume only when recovery allows",
          "About three reps in reserve"
        ]
      },
      {
        "id": "foundation",
        "weeks": [
          5,
          8
        ],
        "title": "Hypertrophy foundation",
        "rir": "2–3",
        "mode": "full",
        "rounds": "Work toward full volume",
        "goals": [
          "Progress reps, then resistance",
          "Emphasise side delts, lats and upper chest",
          "Two to three reps in reserve"
        ]
      },
      {
        "id": "specialization",
        "weeks": [
          9,
          11
        ],
        "title": "Gojo specialization",
        "rir": "2–3",
        "mode": "full",
        "rounds": "As tolerated",
        "goals": [
          "Prioritise shoulder width",
          "Prioritise lat development",
          "Keep building the upper chest",
          "Improve relative strength",
          "Keep lower-body training balanced"
        ]
      },
      {
        "id": "reassessment",
        "weeks": [
          12,
          12
        ],
        "title": "Reassessment",
        "rir": "3–4",
        "mode": "intro",
        "rounds": "Reassess; reduce as needed",
        "goals": [
          "Compare bodyweight and waist trends",
          "Compare exercise performance",
          "Evaluate conditioning",
          "Review nutrition and recovery",
          "Decide the next training block"
        ]
      }
    ],
    "checkpoints": [
      {
        "week": 1,
        "title": "Baseline"
      },
      {
        "week": 4,
        "title": "Week 4 check"
      },
      {
        "week": 8,
        "title": "Week 8 check"
      },
      {
        "week": 12,
        "title": "Week 12 reassessment"
      }
    ],
    "priorities": [
      {
        "key": "lateral-delts",
        "label": "Side delts",
        "note": "Rounded, broad shoulders"
      },
      {
        "key": "rear-delts",
        "label": "Rear delts",
        "note": "Shoulders that read from every side"
      },
      {
        "key": "lats",
        "label": "Lats and upper back",
        "note": "Width and the V-taper"
      },
      {
        "key": "upper-chest",
        "label": "Upper chest",
        "note": "Fullness under the collarbone"
      },
      {
        "key": "arms",
        "label": "Biceps and triceps",
        "note": "Arm thickness"
      },
      {
        "key": "forearms",
        "label": "Forearms",
        "note": "Trained through curls and rows"
      },
      {
        "key": "legs",
        "label": "Balanced athletic legs",
        "note": "Kept in proportion"
      },
      {
        "key": "core",
        "label": "Core stability",
        "note": "Control, not fat loss"
      },
      {
        "key": "conditioning",
        "label": "Conditioning",
        "note": "Walking first, then more"
      }
    ],
    "topFive": [
      {
        "move": "lateral-raise",
        "why": "Shoulder width and rounded deltoids.",
        "evidence": "Direct hypertrophy evidence"
      },
      {
        "move": "assisted-pull-up",
        "why": "Lat development, relative strength and V-taper.",
        "evidence": "Muscle activation evidence"
      },
      {
        "move": "incline-db-press",
        "why": "Upper-chest fullness and pressing strength.",
        "evidence": "Related muscle activation evidence"
      },
      {
        "move": "one-arm-row",
        "why": "Back thickness, lat development and pulling strength.",
        "evidence": "Related muscle activation evidence"
      },
      {
        "move": "rear-delt-row",
        "why": "Three-dimensional shoulder development.",
        "evidence": "Muscle activation evidence"
      }
    ],
    "rules": [
      "Prioritise supersets A and B when you only have 30 minutes.",
      "Add reps before moving to heavier dumbbells.",
      "Never trade controlled technique for more rounds.",
      "Account for delivery-shift fatigue and short sleep.",
      "Confirm your pull-up rack’s weight rating before using it.",
      "Get unexplained breathlessness and current back symptoms checked before strenuous training."
    ],
    "activationNote": "Higher muscle activation in a study is not proof of more muscle growth. Activation research shows which movements load a muscle; only training studies measure growth.",
    "totals": {
      "sets": 63,
      "entries": 26
    }
  };
})(window);
