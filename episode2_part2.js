// ============================================================================
// MEET CHLOE — CHAPTER ONE: EPISODE TWO, PART 2 (episode2_part2.js)
// Covers Scenes 5–6, Bonus Scenes, & Finale Dossier
// Depends on: characters.js, engine.js, episode2_part1.js
// ============================================================================

function ep2ChloeModeLine(pursueText, controlText) {
  if (typeof chloeStateLine === "function") {
    return chloeStateLine(pursueText, controlText);
  }
  return state.chloeMode === "PURSUE" ? pursueText : controlText;
}

function ep2ChloeChoiceLabel(pursueLabel, controlLabel) {
  return state.chloeMode === "PURSUE" ? pursueLabel : controlLabel;
}

function ep2TransitionToScene(targetSceneId) {
  if (state && state.activeArc) {
    state.activeArc = null;
  }
  goToScene(targetSceneId);
}

function ep2PassedAnyJobCheck() {
  return Boolean(
    state.mem.passedJobCheck ||
    state.mem.councilRole === "fresher_liaison" ||
    state.mem.councilRole === "policy_coordinator"
  );
}

function ep2HasAnonymousVipInvite() {
  return Boolean(
    state.mem.anonVipInvite ||
    state.mem.anonymousVipInvite ||
    state.mem.ep1AnonVipInvite ||
    state.mem.receivedAnonVipMessage
  );
}

function ep2HasVipMixerAccess() {
  return Boolean(
    ep2HasAnonymousVipInvite() ||
    state.mem.hasVIPMixerTicket ||
    state.mem.vipMixerInvite ||
    state.mem.ep1VipTicket ||
    state.mem.hasVIPWristband ||
    state.mem.tanyaPersonalVipGranted
  );
}

function ep2BrandonStanding() {
  const metBrandon = Boolean(
    state.mem.brandonBond ||
    state.mem.metBrandon ||
    (state.rep && (state.rep.brandon || 0) !== 0) ||
    (typeof npcRemembers === "function" &&
      (npcRemembers("brandon", "ep2_brandon_side_bond") || npcRemembers("brandon", "ep1_met_brandon")))
  );
  if (!metBrandon) return "unmet";
  if ((state.rep && (state.rep.brandon || 0) < 0) || state.mem.brandonFoe) return "foe";
  return "friend";
}

function ep2IsChloeGirlfriend() {
  return Boolean(
    state.mem.chloeGirlfriend ||
    state.mem.isChloeBoyfriend ||
    state.mem.girlfriend === "chloe" ||
    state.mem.night1Ending === "chloe_boyfriend_accepted" ||
    state.mem.night1Ending === "pursue_room_six_beats_sfw_bf"
  );
}

function ep2SleptWithChloe() {
  return Boolean(
    state.mem.sleptWithChloe ||
    [
      "chloe_dorm_sfw",
      "chloe_boyfriend_accepted",
      "chloe_boyfriend_refused",
      "pursue_dorm_sfw",
      "pursue_room_six_beats_sfw_bf",
      "pursue_room_six_beats_sfw_refused"
    ].includes(state.mem.night1Ending)
  );
}

function ep2RejectedChloeBoyfriend() {
  return Boolean(
    state.mem.rejectedChloeBoyfriend ||
    state.mem.night1Ending === "chloe_boyfriend_refused" ||
    state.mem.night1Ending === "pursue_room_six_beats_sfw_refused"
  );
}

const EPISODE2_PART2_SCENES = {
  // ==========================================================================
  // SCENE 5 ROUTER: POST-AFTERNOON CLASS VS CONDITIONAL BRANDON SIDE-EVENT
  // ==========================================================================
  ep2_scene5_router: {
    id: "ep2_scene5_router",
    chapter: "CHAPTER I · EPISODE II",
    title: "1:54 PM — Block B Corridor",
    presentNPCs: [],
    render: () => {
      const failedAllJobs = !ep2PassedAnyJobCheck();
      const failedTeachersPet = !npcRemembers("elliot", "ep1_outshone_elliot");
      const isAlone = !state.mem.lunchCompanion || state.mem.lunchCompanion === "alone";

      if (failedAllJobs && failedTeachersPet && isAlone) {
        startGetToKnowYouArc("ep2_brandon_side", "brandon", "ep2_post_class_convergence", 4);
        return {
          text: [
            "By 1:54 PM, the Block B corridor has emptied out. The heavy oak door to Lecture Room 4 is already latched shut, Professor Vance's voice carrying muffled and relentless through the frosted glass.",
            "On the wooden bench outside the stairwell alcove sits a familiar figure—tapered locs, wired studio headphones around his collar, and a beat-up lyric notebook balanced on one knee."
          ],
          choices: [
            {
              label: "Drop onto the bench beside Brandon instead of knocking on Vance's door.",
              action: () => {
                goToScene("ep2_scene5_brandon");
              }
            }
          ]
        };
      }

      const companionMap = {
        chloe_maya: ["chloe", "maya", "elliot", "rob", "malik"],
        twins: ["brandy", "mandy", "elliot", "chloe", "rob", "malik"],
        laura: ["laura", "elliot", "chloe", "rob", "malik"],
        backrow: ["rob", "malik", "elliot", "chloe"],
        alone: ["chloe", "elliot", "rob", "malik"]
      };
      const primaryMap = {
        chloe_maya: "chloe",
        twins: "brandy",
        laura: "laura",
        backrow: "malik",
        alone: "elliot"
      };
      const key = state.mem.lunchCompanion || "alone";
      state.mem.scene5Present = companionMap[key];
      startGetToKnowYouArc("ep2_scene5_class_arc", primaryMap[key], "ep2_post_class_convergence", 4);

      return {
        text: [
          "You reach the heavy double doors of Block B Lecture Room 4 seven minutes past the bell, Vance's voice already echoing through the transom."
        ],
        choices: [
          {
            label: "Push open the door and step inside.",
            action: () => {
              goToScene("ep2_scene5_class");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // SCENE 5 SIDE BRANCH: BRANDON (4 BEATS -> CONVERGES TO POST-CLASS QUAD)
  // ==========================================================================
  ep2_scene5_brandon: {
    id: "ep2_scene5_brandon",
    chapter: "CHAPTER I · EPISODE II",
    title: "Side Alcove — Brandon",
    presentNPCs: ["brandon"],
    render: () => {
      const arc = state.activeArc || startGetToKnowYouArc("ep2_brandon_side", "brandon", "ep2_post_class_convergence", 4);
      const beat = arc.beatIndex;

      if (beat === 1) {
        return {
          text: [
            "Brandon looks up from his lyric notebook, tapping his pen twice against his knee as he recognizes you. \"Look who's locked out of the circus,\" he says with an easy smirk. \"No council lanyard, no front-row gold star—just out here breathing actual air.\""
          ],
          choices: [
            {
              label: "\"Turns out playing politics at Orientation wasn't worth the headache. How's the tape coming?\"",
              action: () => {
                state.rep.brandon += 4;
                state.mem.brandonBond = true;
                applyTone("factual", { targetNpc: "brandon", memoryTag: "ep2_brandon_side_bond", memoryText: "Skipped the locked afternoon door and talked beats with Brandon in the corridor alcove." });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_brandon");
              }
            },
            {
              label: "\"Somebody had to keep you company out here so you don't start rapping to the vending machines.\"",
              action: () => {
                state.rep.brandon += 4;
                state.mem.brandonBond = true;
                applyTone("tease", { targetNpc: "brandon", memoryTag: "ep2_brandon_side_bond", memoryText: "Traded jokes with Brandon outside Room 4 while skipping the afternoon lecture." });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_brandon");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        return {
          text: [
            "Brandon laughs, sliding one wired headphone cup off his ear and handing it over. A raw beat loops from his phone—crisp snare, heavy sub-bass, and an unmixed vocal hook he cut last night.",
            "\"People around here stress over who sits where at lunch like it's life or death,\" Brandon says, shaking his locs back. \"Meanwhile half of them couldn't survive five minutes without a group chat telling them what to think.\""
          ],
          choices: [
            {
              label: "\"Beat knocks hard. Keep that hook raw—don't over-polish it.\"",
              action: () => {
                state.rep.brandon += 3;
                state.aura = clamp(state.aura + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_brandon");
              }
            },
            {
              label: "\"Half this fresher class is terrified of standing alone for ten minutes.\"",
              action: () => {
                state.control = clamp(state.control + 3, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_brandon");
              }
            }
          ]
        };
      }

      if (beat === 3) {
        return {
          text: [
            "Brandon tucks his notebook under his arm as the stairwell clock ticks toward 4:25 PM. \"I've got a five o'clock studio slot downtown, so I'm ghost before the west pines hangout starts,\" he says, standing up and offering a fist bump. \"Don't let those kids at the pavilion get in your head tonight.\""
          ],
          choices: [
            {
              label: "\"Good luck with the session, Brandon. Catch you around.\"",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_brandon");
              }
            }
          ]
        };
      }

      return {
        text: [
          "Brandon heads down the side stairwell toward the street gate right as the dismissal chime rings and the heavy doors of Lecture Room 4 swing open down the hall."
        ],
        choices: [
          {
            label: "Step into the hallway flow toward the West Pines Pavilion →",
            action: () => {
              ep2TransitionToScene("ep2_post_class_convergence");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // SCENE 5 MAIN: POST-AFTERNOON CLASS (4 BEATS/PERSON, ENTRY, HOMEWORK)
  // ==========================================================================
  ep2_scene5_class: {
    id: "ep2_scene5_class",
    chapter: "CHAPTER I · EPISODE II",
    title: "Post-Afternoon Lecture",
    presentNPCs: ["chloe", "maya", "brandy", "mandy", "rob", "malik", "elliot"],
    render: () => {
      state.presentNPCs = state.mem.scene5Present || ["chloe", "elliot", "rob", "malik"];
      const arc = state.activeArc || startGetToKnowYouArc("ep2_scene5_class_arc", "chloe", "ep2_post_class_convergence", 4);
      const beat = arc.beatIndex;
      const highAura = state.aura >= 55;
      const companion = state.mem.lunchCompanion || "alone";

      if (beat === 1) {
        const companionDesc =
          companion === "chloe_maya"
            ? ep2ChloeModeLine(
                "Chloe and Maya slide into the back-left bench right beside you, Chloe leaning a fraction closer with a low, amused grin as the door clicks shut.",
                "Chloe and Maya slide into the back-left bench right beside you, Chloe keeping her posture cool and unreadable as the door clicks shut."
              )
            : companion === "twins"
              ? "Brandy and Mandy claim the aisle seats beside you without blinking, dropping their bags beside the aisle eight minutes past the bell."
              : companion === "laura"
                ? "Laura slips into the shadowed corner seat beside you, tugging her oversized black sleeve over her wrist."
                : companion === "backrow"
                  ? "Rob and Malik squeeze onto the top wooden bench beside you, trying and failing not to make the floorboards creak."
                  : "You take an open bench near the rear aisle on your own.";

        return {
          text: [
            highAura
              ? "The oak latch clicks behind you. Professor Vance's chalk freezes mid-equation. Thirty heads pivot toward the back row in unison—and in row two, Elliot's pen stills as he clocks your late entrance with a tight, sour smirk."
              : "You slip through the rear door into the back row without drawing a glance. Vance keeps writing across the chalkboard without breaking his cadence.",
            companionDesc
          ],
          choices: [
            {
              label: highAura
                ? "Hold Vance's stare for a beat, then take your seat without apologizing."
                : "Settle into the bench and flip your notebook open quietly.",
              action: () => {
                if (highAura) state.control = clamp(state.control + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_class");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        const hasHomework =
          [
            "flipped_lib",
            "control_did_homework",
            "control_library_tension_raised",
            "chloe_dorm_sfw",
            "escort_chloe_with_elliot",
            "chloe_boyfriend_accepted",
            "chloe_boyfriend_refused",
            "cuddle_in_bed",
            "pursue_library_elliot_done",
            "pursue_dorm_sfw",
            "pursue_escort_with_elliot",
            "pursue_room_six_beats_sfw_bf",
            "pursue_room_six_beats_sfw_refused",
            "pursue_room_six_beats_cuddle"
          ].includes(state.mem.night1Ending) ||
          state.mem.middayRoute === "library" ||
          npcRemembers("elliot", "ep1_outshone_elliot");

        return {
          text: [
            "Ten minutes in, Vance sets down his chalk and taps the lectern. \"Before we move to pricing models, pass yesterday's diagnostic homework down to the aisle. No extensions.\"",
            "Elliot snaps his crisp, stapled packet onto the aisle desk within two seconds, glancing back toward your row to see if you're empty-handed.",
            hasHomework
              ? "Your completed diagnostic is already tucked cleanly inside your folder, stapled and ready."
              : "Your folder is thin—yesterday's detours left the diagnostic half-finished."
          ],
          choices: hasHomework
            ? [
                {
                  label: "Pass your completed packet down the row.",
                  action: () => {
                    state.mastery = clamp(state.mastery + 3, 0, 100);
                    promoteGrade();
                    state.mem.homeworkBluffOutcome = null;
                    recordChoiceMemory("ep2_submitted_homework", "elliot", "Turned in yesterday's homework cleanly during the post-afternoon class.");
                    advanceGetToKnowYouBeat();
                    goToScene("ep2_scene5_class");
                  }
                }
              ]
            : [
                {
                  label: "\"Here's the outline—I'll take the hit on the back half.\"",
                  action: () => {
                    demoteGrade();
                    state.mem.homeworkBluffOutcome = "partial";
                    recordChoiceMemory("ep2_missed_homework", "elliot", "Got caught short when Vance collected yesterday's homework.");
                    advanceGetToKnowYouBeat();
                    goToScene("ep2_scene5_class");
                  }
                },
                {
                  label: "\"I uploaded the digital draft before the 1:45 cutoff—check the portal.\"",
                  action: () => {
                    if (state.control >= 56) {
                      state.control = clamp(state.control + 2, 0, 100);
                      state.mem.homeworkBluffOutcome = "passed";
                    } else {
                      demoteGrade();
                      state.mem.homeworkBluffOutcome = "failed";
                      recordChoiceMemory("ep2_missed_homework", "elliot", "Tried to bluff Vance about an online upload and got called out.");
                    }
                    advanceGetToKnowYouBeat();
                    goToScene("ep2_scene5_class");
                  }
                }
              ]
        };
      }

      if (beat === 3) {
        const bluffLine =
          state.mem.homeworkBluffOutcome === "passed"
            ? "Vance squints at you for two seconds, then clicks his pen and moves down the aisle without calling your bluff. Elliot's jaw tightens in row two."
            : state.mem.homeworkBluffOutcome === "failed"
              ? "Vance doesn't blink. \"The portal closed at noon, not 1:45. Zero on the check-in.\" Elliot suppresses a smug cough behind his sleeve."
              : state.mem.homeworkBluffOutcome === "partial"
                ? "Vance takes the thin packet, ticks his roster once without looking up, and moves on."
                : null;

        const banterText =
          companion === "chloe_maya"
            ? ep2ChloeModeLine(
                "Under the desk, Chloe slides a folded corner of paper toward your wrist—'Pavilion. 6 PM' with a small smiley inked beside it. Maya nudges her elbow and shakes her head fondly.",
                "Under the desk, Chloe slides a folded corner of paper toward your wrist with two crisp words: 'Pavilion. 6 PM.' She keeps her eyes on the chalkboard without giving anything away."
              )
            : companion === "twins"
              ? "Mandy leans over, whispering bets on who's folding first at tonight's pavilion hangout while Brandy rolls her eyes with a smirk."
              : companion === "laura"
                ? "Laura scribbles a single black star on the corner of your page—silent confirmation she's actually showing up tonight."
                : companion === "backrow"
                  ? "Malik leans forward to show you the speaker playlist he lined up for the pavilion tonight while Rob nods in approval."
                  : "Across the aisle, Malik holds up two fingers toward the west pines—tonight's hangout is still on.";

        return {
          text: [
            ...(bluffLine ? [bluffLine] : []),
            "The lecture rolls forward through supply shocks and elasticity curves as afternoon light turns amber across the chalkboard.",
            banterText
          ],
          choices: [
            {
              label: ep2ChloeChoiceLabel(
                "Catch Chloe's eye and give a quick, knowing nod.",
                "Give one short nod and tuck the note into your pocket."
              ),
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene5_class");
              }
            }
          ]
        };
      }

      return {
        text: [
          "At 4:25 PM sharp, the dismissal chime echoes down Block B. Notebooks snap shut and the fresher cohort spills out toward the west pines for the evening."
        ],
        choices: [
          {
            label: "Step out of Block B with the crowd →",
            action: () => {
              ep2TransitionToScene("ep2_post_class_convergence");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // CONVERGENCE BRIDGE: DUSK TRAIL -> SCENE 6 SCHOOL HANGOUT
  // ==========================================================================
  ep2_post_class_convergence: {
    id: "ep2_post_class_convergence",
    chapter: "CHAPTER I · EPISODE II",
    title: "Dusk Trail to the Pavilion",
    presentNPCs: ["chloe", "maya", "brandy", "mandy", "rob", "malik", "elliot"],
    render: () => {
      if (knowsLaura(state) && !state.presentNPCs.includes("laura")) {
        state.presentNPCs.push("laura");
      }

      const councilNote =
        state.mem.tanyaAcknowledged || state.tanyaStatus === "HOT"
          ? "Word of Tanya backing you at the morning assembly already travels ahead of you—even upperclassmen give a second glance as you pass."
          : ep2PassedAnyJobCheck()
            ? "Your new Student Council badge peeks out from your collar, drawing a few quiet looks from the fresher line."
            : "The morning's assembly and afternoon lectures are finally behind everyone as the dusk trail opens up.";

      return {
        text: [
          "By 5:45 PM, the gravel footpath behind the west pines hums with footsteps, portable bass, and paper bags of snacks. " + councilNote,
          "Every detour from the afternoon converges at the timber-framed Pavilion Shelter overlooking the lower pond—where warm string lights flicker on above wooden benches and the core fresher circle gathers."
        ],
        choices: [
          {
            label: "Step under the pavilion lights and join the circle.",
            action: () => {
              startGetToKnowYouArc("ep2_hangout_arc", "chloe", "ep2_winding_down", 6);
              goToScene("ep2_scene6_hangout");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // SCENE 6: THE SCHOOL HANGOUT (6 BEATS + TRUTH OR DARE + 5-TURN SPIN THE BOTTLE)
  // ==========================================================================
  ep2_scene6_hangout: {
    id: "ep2_scene6_hangout",
    chapter: "CHAPTER I · EPISODE II",
    title: "The School Hangout — West Pines Pavilion",
    presentNPCs: ["chloe", "maya", "brandy", "mandy", "rob", "malik", "elliot"],
    render: () => {
      const baseCast = ["brandy", "mandy", "rob", "malik", "elliot"];
      if (!state.mem.bitter_meltdown) {
        baseCast.unshift("chloe", "maya");
      }
      if (knowsLaura(state)) baseCast.push("laura");
      state.presentNPCs = baseCast;

      const arc = state.activeArc || startGetToKnowYouArc("ep2_hangout_arc", "chloe", "ep2_winding_down", 6);
      const beat = arc.beatIndex;

      if (beat === 1) {
        const lauraLine = knowsLaura(state)
          ? "Near the shadowed corner post, Laura leans against the timber beam in her black layers, nursing a canned soda with a deadpan half-smirk."
          : "A quiet girl in oversized black layers sits near the far post, keeping to herself outside the main circle.";

        return {
          text: [
            "Eight voices overlap under the warm string lights of the West Pines Pavilion. Malik drops a Bluetooth speaker onto the center crate while Rob passes out cold sodas.",
            ep2ChloeModeLine(
              "Chloe sits cross-legged on the wide bench beside Maya, golden hair catching the amber bulbs as she shoots you a quick, teasing look. Brandy and Mandy claim the opposite rail; Elliot sits stiffly at the edge trying to prove he isn't a square; and " + lauraLine,
              "Chloe sits cross-legged on the wide bench beside Maya, golden hair catching the amber bulbs thumb resting still on the edge of her phone. Brandy and Mandy claim the opposite rail; Elliot sits stiffly at the edge trying to prove he isn't a square; and " + lauraLine
            ),
            "Malik claps twice. \"Truth or Dare first—no dodging, no weak answers. Starting with you.\""
          ],
          choices: [
            {
              label: "\"Truth. Someone in this pavilion is hiding a real streak behind their nice-kid reputation.\"",
              action: () => {
                applyTone("tease", { chloeDirect: true, targetNpc: "chloe", memoryTag: "ep2_tod_truth", memoryText: "Picked Truth at the pavilion hangout and hinted at hidden reputations." });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            },
            {
              label: "\"Dare. Pass the phone—read my last three sent DMs out loud, Malik.\"",
              action: () => {
                state.aura = clamp(state.aura + 3, 0, 100);
                state.rep.malik += 3;
                applyTone("factual", { chloeDirect: true, targetNpc: "malik", memoryTag: "ep2_tod_dare", memoryText: "Took Malik's DM dare in front of the entire pavilion without flinching." });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            },
            {
              label: "\"Truth. Maya's the only person here who actually kept everyone sane today.\"",
              action: () => {
                state.rep.maya += 4;
                applyTone("complimentary", { chloeDirect: true, targetNpc: "maya" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            },
            {
              label: "\"Dare? Easy—Elliot's highlighters and Nate's fake VIP act belong in the same trash can.\"",
              action: () => {
                state.rep.elliot -= 4;
                state.rep.brandy += 2;
                applyTone("bully", { chloeDirect: true, targetNpc: "elliot" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        return {
          text: [
            "The Truth or Dare queue whips around the circle—Brandy dares Elliot to chug warm ginger ale without blinking; Maya picks Truth and admits she almost took a train home on day one; Chloe takes Dare and swaps jackets with Rob for ten minutes.",
            "Then Malik sets an empty glass bottle flat on the center plank and spins it hard. \"Five-turn Spin the Bottle,\" Malik grins. \"Wherever the neck lands, if she's feeling you, you don't chicken out.\""
          ],
          choices: [
            {
              label: "Lean forward as the bottle clatters across the plank.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            }
          ]
        };
      }

      if (beat === 3) {
        const brandyHot = isGirlHot("brandy", state);
        return {
          text: [
            ep2ChloeModeLine(
              "The bottle slows toward Chloe first. She doesn't look away—her chin tilts up with a sudden spark as she mouths, 'Your move,' before Malik spins again and the neck settles squarely on Brandy.",
              "The bottle slows toward Chloe first. She rests her chin lightly on her knuckles, gaze cool and unreadable, before Malik spins again and the neck settles squarely on Brandy."
            ),
            brandyHot
              ? "Brandy doesn't blink—she leans forward onto her knees, glossy lips curving in a challenge."
              : "Brandy crosses her arms with a dry laugh, waving two fingers dismissively. \"Not tonight, rookie.\""
          ],
          choices: [
            {
              label: "Ignore the second spin and lean in to kiss Chloe—slow and unhurried.",
              action: () => {
                registerHangoutKiss("chloe");
                adjustChloeMatrix(2, 4);
                state.aura = clamp(state.aura + 2, 0, 100);
                recordChoiceMemory("ep2_kissed_chloe_bottle", "chloe", "Kissed Chloe during Spin the Bottle at the pavilion hangout.");
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            },
            ...(brandyHot
              ? [
                  {
                    label: "\"Fair enough—don't blink.\" Cross the circle and kiss Brandy while everyone hoots.",
                    action: () => {
                      const meltdown = registerHangoutKiss("brandy");
                      state.rep.brandy += 5;
                      if (meltdown) {
                        goToScene("ep2_chloe_meltdown");
                        return;
                      }
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ]
              : []),
            {
              label: "\"Save the encore for later.\" Flick the bottle back into the center with a smirk.",
              action: () => {
                applyTone("tease", { chloeDirect: true, targetNpc: "brandy" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            }
          ]
        };
      }

      if (beat === 4) {
        const mandyHot = isGirlHot("mandy", state);
        const mayaPresent = !state.mem.bitter_meltdown;
        const mayaHot = mayaPresent && isGirlHot("maya", state);

        return {
          text: [
            state.mem.bitter_meltdown
              ? "With Chloe and Maya gone down the dark trail, the circle feels smaller—and sharper. Malik spins anyway, and the bottle slows toward Mandy."
              : "The bottle clatters across the wood—pointing at Mandy on Turn 3, then spinning past Rob straight toward Maya on Turn 4.",
            mandyHot
              ? "Mandy tilts her head tapping her silver rings once against her knee, waiting to see if you'll blink."
              : "Mandy laughs and shakes her head, tossing the bottle back to Malik.",
            mayaPresent
              ? mayaHot
                ? "Maya's cheeks flush warm under the amber lights, though she doesn't look away—her soft gaze steady on yours."
                : "Maya tucks a strand of hair behind her ear with a polite, shy smile, keeping her distance."
              : "The empty space on the bench beside the rail sits conspicuously quiet."
          ],
          choices: [
            ...(mandyHot
              ? [
                  {
                    label: "Take Mandy's grin as an invitation and kiss her right there.",
                    action: () => {
                      const meltdown = registerHangoutKiss("mandy");
                      state.rep.mandy += 5;
                      if (meltdown) {
                        goToScene("ep2_chloe_meltdown");
                        return;
                      }
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ]
              : []),
            ...(mayaHot
              ? [
                  {
                    label: "Step over to Maya, brush a loose strand behind her ear, and kiss her.",
                    action: () => {
                      const meltdown = registerHangoutKiss("maya");
                      state.rep.maya += 5;
                      if (meltdown) {
                        goToScene("ep2_chloe_meltdown");
                        return;
                      }
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ]
              : []),
            {
              label: "\"Keep it moving, Malik. Last spin.\"",
              action: () => {
                state.control = clamp(state.control + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_scene6_hangout");
              }
            }
          ]
        };
      }

      if (beat === 5) {
        const lauraKnown = knowsLaura(state);
        const lauraHot = lauraKnown && isGirlHot("laura", state);
        const chloePresent = !state.mem.bitter_meltdown;

        return {
          text: [
            lauraKnown
              ? lauraHot
                ? "The final spin wobbles to a halt pointing toward the shadowed corner post where Laura stands in her oversized black layers. She doesn't flinch—just steps into the edge of the string light with deadpan intrigue."
                : "The final spin points toward Laura by the post; she gives a flat, unimpressed look and flicks the bottle back into the center."
              : "The final spin whirs fast across the plank, landing right between Rob and Malik as Rob yells, 'Double or nothing!'",
            "Around the pavilion, the energy drops from loud dares to low, late-evening conversations as phones start lighting up with invitations to the VIP Mixer across campus."
          ],
          choices: [
            ...(lauraHot
              ? [
                  {
                    label: "Step up to Laura and kiss her briefly, deadpan and electric.",
                    action: () => {
                      const meltdown = registerHangoutKiss("laura");
                      state.rep.laura += 5;
                      if (meltdown) {
                        goToScene("ep2_chloe_meltdown");
                        return;
                      }
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ]
              : []),
            ...(chloePresent
              ? [
                  {
                    label: ep2ChloeChoiceLabel(
                      "Drop onto the bench beside Chloe as the game winds down.",
                      "Take the empty spot beside Chloe as the game winds down."
                    ),
                    action: () => {
                      adjustChloeMatrix(2, 1);
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ]
              : [
                  {
                    label: "Grab a cold soda from the crate and lean against the rail.",
                    action: () => {
                      advanceGetToKnowYouBeat();
                      goToScene("ep2_scene6_hangout");
                    }
                  }
                ])
          ]
        };
      }

      return {
        text: [
          "Malik turns the speaker volume down to a low bass hum as cool night air rolls off the pond. Bottles are gathered, jackets pulled back on, and the circle begins breaking into smaller pairs."
        ],
        choices: [
          {
            label: "Step out to the edge of the pavilion as the night winds down →",
            action: () => {
              ep2TransitionToScene("ep2_winding_down");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // CHLOE MULTI-GIRL KISS MELTDOWN (LOOPS BACK INTO SCENE 6 HANGOUT)
  // ==========================================================================
  ep2_chloe_meltdown: {
    id: "ep2_chloe_meltdown",
    chapter: "CHAPTER I · EPISODE II",
    title: "Fracture Under the Lights",
    presentNPCs: ["chloe", "maya", "brandy", "mandy", "rob", "malik"],
    render: () => {
      const isPursue = state.chloeMode === "PURSUE";
      const highControl = state.control >= 58;

      return {
        text: isPursue
          ? [
              "The second you pull back, Chloe stands up so fast the wooden bench scrapes loudly against the concrete. Her phone hits the bench face-down; her jaw tightens and her eyes sting.",
              "\"Unbelievable,\" Chloe snaps, her voice tight in front of the whole circle before she turns on her heel toward the dark pine trail. \"Don't even bother texting me tonight.\""
            ]
          : [
              "Chloe doesn't raise her voice at all—which makes the sudden quiet ten times sharper. She locks her phone, smooths her skirt, and gives Brandy and Mandy a slow, glassy smile.",
              "\"Cute performance,\" Chloe says, voice flat as she zips her jacket to the collar. \"Have fun playing mascot for the whole fresher class.\" She walks off toward the trail with Maya grabbing her bag to follow."
            ],
        choices: highControl
          ? [
              {
                label: "Step away from the circle and catch Chloe quietly by the pine rail before she disappears.",
                action: () => {
                  adjustChloeMatrix(6, 2);
                  state.rep.chloe += 4;
                  state.mem.resolvedMeltdown = true;
                  recordChoiceMemory("ep2_resolved_meltdown", "chloe", "Caught Chloe by the pine rail and calmed things down privately after Spin the Bottle.");
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_scene6_hangout");
                }
              }
            ]
          : [
              {
                label: "Stand there under everyone's stare and let her walk down the dark path.",
                action: () => {
                  adjustChloeMatrix(-5, -6);
                  state.rep.chloe -= 6;
                  state.mem.bitter_meltdown = true;
                  recordChoiceMemory("ep2_bitter_meltdown", "chloe", "Let Chloe's hangout meltdown end bitterly in front of the circle.");
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_scene6_hangout");
                }
              }
            ]
      };
    }
  },

  // ==========================================================================
  // PRE-BONUS CONVERGENCE: WINDING DOWN -> ROUTING TO BONUS SCENES
  // ==========================================================================
  ep2_winding_down: {
    id: "ep2_winding_down",
    chapter: "CHAPTER I · EPISODE II",
    title: "Winding Down",
    presentNPCs: ["chloe", "maya", "brandy", "mandy"],
    render: () => {
      const otherGirls = ["maya", "brandy", "mandy"];
      if (knowsLaura(state)) otherGirls.push("laura");
      const hotOtherGirls = otherGirls.filter((g) => isGirlHot(g, state));

      const allGirls = ["chloe", ...otherGirls];
      const hotAllGirls = allGirls.filter((g) => isGirlHot(g, state));

      const hasAnonInvite = ep2HasAnonymousVipInvite();
      const canSingleSleepover = hotOtherGirls.length >= 1 && state.aura >= 60;
      const canGroupSleepover = hotAllGirls.length >= 2 && !state.mem.bitter_meltdown;
      const canChloeSleepover = !state.mem.bitter_meltdown;
      const canVIPMixer = state.aura >= 62;

      return {
        text: [
          "By 8:30 PM, the pavilion string lights flicker against the mist rising off the pond. Distant bass thumps from the east courtyard where the invite-only VIP Mixer Party is getting underway.",
          hasAnonInvite
            ? "Your phone buzzes in your palm—that anonymous Night One thread lighting up with a rooftop lounge pin—while the rest of the circle lingers on the gravel path."
            : "Your phone vibrates once in your pocket as the last of the group lingers on the gravel path, nobody quite ready to call it a night."
        ],
        choices: [
          ...(hasAnonInvite
            ? [
                {
                  label: "Follow the anonymous Night One invite up to the VIP Mixer lounge.",
                  action: () => {
                    state.mem.vipMode = "ally_anon";
                    startGetToKnowYouArc("ep2_bonus_vip_ally_arc", "ally", "ep2_night2_close", 10);
                    goToScene("ep2_vip_ally");
                  }
                }
              ]
            : []),
          ...(canSingleSleepover
            ? [
                {
                  label: "Walk one of the girls back to your dorm alone.",
                  action: () => {
                    goToScene("ep2_single_sleepover_setup");
                  }
                }
              ]
            : []),
          ...(canGroupSleepover
            ? [
                {
                  label: "Invite a few of the girls back to the suite for an after-hours hangout.",
                  action: () => {
                    goToScene("ep2_sleepover_setup");
                  }
                }
              ]
            : []),
          ...(canChloeSleepover
            ? [
                {
                  label: "Pull Chloe aside before everyone splits up for the night.",
                  action: () => {
                    goToScene("ep2_chloe_alone_sleepover_router");
                  }
                }
              ]
            : []),
          ...(canVIPMixer
            ? [
                {
                  label: "Head over to the VIP Mixer Party on your own.",
                  action: () => {
                    state.mem.vipMode = "alone";
                    startGetToKnowYouArc("ep2_bonus_vip_alone_arc", "tanya", "ep2_night2_close", 10);
                    goToScene("ep2_vip_alone");
                  }
                }
              ]
            : []),
          {
            label: "Call it a night and walk back across the quiet quad to your dorm.",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE S1: SINGLE-GIRL SLEEPOVER (6 BEATS)
  // ==========================================================================
  ep2_single_sleepover_setup: {
    id: "ep2_single_sleepover_setup",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "Late Walk Back",
    presentNPCs: ["maya", "brandy", "mandy"],
    render: () => {
      const candidates = ["maya", "brandy", "mandy"];
      if (knowsLaura(state)) candidates.push("laura");
      const hotCandidates = candidates.filter((g) => isGirlHot(g, state));

      return {
        text: [
          "At the edge of the residence walkway, a few of the girls linger under the lamplight—none of them in a rush to head back to an empty dorm."
        ],
        choices: [
          ...hotCandidates.map((g) => {
            const name = CHARACTERS[g] ? CHARACTERS[g].name : g;
            return {
              label: `Ask ${name} if she wants to come upstairs for a bit.`,
              action: () => {
                state.mem.singleSleepoverGirl = g;
                startGetToKnowYouArc("ep2_single_sleepover_arc", g, "ep2_night2_close", 6);
                goToScene("ep2_single_sleepover");
              }
            };
          }),
          {
            label: "Step back toward the pavilion path instead.",
            action: () => {
              ep2TransitionToScene("ep2_winding_down");
            }
          }
        ]
      };
    }
  },

  ep2_single_sleepover: {
    id: "ep2_single_sleepover",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "Behind Closed Doors",
    presentNPCs: [],
    render: () => {
      const girl = state.mem.singleSleepoverGirl || "maya";
      const name = CHARACTERS[girl] ? CHARACTERS[girl].name : girl;
      state.presentNPCs = [girl];
      const arc = state.activeArc || startGetToKnowYouArc("ep2_single_sleepover_arc", girl, "ep2_night2_close", 6);
      const beat = arc.beatIndex;

      if (beat === 1) {
        return {
          text: [
            `The dorm door clicks shut behind you and ${name}, sealing out the noise of the quad. She kicks off her shoes by the mat and drops onto the edge of the bed with an unguarded smile.`
          ],
          choices: [
            {
              label: `"Glad you came up instead of heading back early."`,
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 2;
                applyTone("complimentary", { targetNpc: girl });
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            },
            {
              label: `"Careful—people might start talking if you stay past midnight."`,
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 2;
                applyTone("tease", { targetNpc: girl });
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        return {
          text: [
            `${name} borrows one of your oversized hoodies, tugging the sleeves over her wrists as low music hums from your desk speaker. Without anyone else in the room watching, she drops every bit of campus armor.`
          ],
          choices: [
            {
              label: "Sit beside her and let the conversation flow without forcing anything.",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 2;
                state.control = clamp(state.control + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            },
            {
              label: "\"Don't get too comfortable—I've got an early morning.\"",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) - 8;
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 3) {
        return {
          text: [
            `Halfway through a late-night card round on the mattress, ${name} leans her shoulder against yours, tilting her face up so her eyes meet yours under the warm desk lamp.`
          ],
          choices: [
            {
              label: "Hold her gaze and match her closeness.",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 2;
                state.aura = clamp(state.aura + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            },
            {
              label: "Shift back and check your phone notifications.",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) - 8;
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 4) {
        return {
          text: [
            `The desk lamp clicks off into silver streetlight through the blinds. ${name} shifts closer under the blanket, her fingers tracing lightly across your wrist.`
          ],
          choices: [
            {
              label: "Lean in and kiss her slowly.",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 3;
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            },
            {
              label: "Roll toward the wall and pull the blanket up. \"We should get some sleep.\"",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) - 8;
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 5) {
        return {
          text: [
            `${name}'s breath catches softly against your collarbone as the last few inches between you disappear.`
          ],
          choices: [
            {
              label: "Pull her close and let the rest of the campus fade out.",
              action: () => {
                state.rep[girl] = (state.rep[girl] || 0) + 2;
                advanceGetToKnowYouBeat();
                goToScene("ep2_single_sleepover");
              }
            }
          ]
        };
      }

      const stillHot = isGirlHot(girl, state);

      if (!state.mem.singleSleepoverResolved) {
        state.mem.singleSleepoverResolved = true;
        if (stillHot) {
          state.mem.girlfriend = girl;
          state.mem.datingNonNegotiable = true;
          state.rep[girl] = (state.rep[girl] || 0) + 6;
          recordChoiceMemory(
            `ep2_single_sleepover_bf_${girl}`,
            girl,
            `Spent the night with ${name} behind closed doors; by morning, she made it clear you're officially hers.`
          );
        } else {
          recordChoiceMemory(
            `ep2_single_sleepover_cooled_${girl}`,
            girl,
            `Things cooled off with ${name} before the night ended; you both fell asleep side by side without taking things further.`
          );
        }
      }

      return {
        text: stillHot
          ? [
              `Silver streetlight stripes the sheets as the night turns quiet, unhurried, and completely yours behind the locked door.`,
              `When morning light filters across the pillows, ${name} rests her chin against your chest her fingers still against your collarbone. "Just so we're clear—you're mine now. Non-negotiable."`
            ]
          : [
              `Somewhere along the way, the spark cooled. The two of you pull the blankets up and fall asleep side by side without taking things further.`
            ],
        choices: [
          {
            label: "Step out into the quiet morning quad →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE A: MULTI-PERSON SLEEPOVER (6 BEATS PER IN-SCENE PERSON)
  // ==========================================================================
  ep2_sleepover_setup: {
    id: "ep2_sleepover_setup",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "After-Hours Suite",
    presentNPCs: ["chloe", "maya", "brandy", "mandy"],
    render: () => {
      const rosterPool = ["chloe", "maya", "brandy", "mandy"];
      if (knowsLaura(state)) rosterPool.push("laura");
      const hotPool = rosterPool.filter((g) => isGirlHot(g, state));

      const threeGroup = hotPool.slice(0, 3);
      const fourGroup = hotPool.slice(0, 4);
      const fiveGroup = hotPool.slice(0, 5);

      return {
        text: [
          "By the corner of the residence courtyard, nobody wants to head back to an empty dorm yet. Someone suggests crashing in the open suite upstairs—it's just a question of who's coming up."
        ],
        choices: [
          {
            label: "Invite Chloe and Maya up for the night.",
            action: () => {
              const group = ["chloe", "maya"];
              state.mem.sleepoverGroup = group;
              startGetToKnowYouArc("ep2_bonus_sleepover_arc", "chloe", "ep2_night2_close", group.length * 6);
              goToScene("ep2_bonus_sleepover");
            }
          },
          {
            label: "Invite Brandy and Mandy up for the night.",
            action: () => {
              const group = ["brandy", "mandy"];
              state.mem.sleepoverGroup = group;
              startGetToKnowYouArc("ep2_bonus_sleepover_arc", "brandy", "ep2_night2_close", group.length * 6);
              goToScene("ep2_bonus_sleepover");
            }
          },
          ...(threeGroup.length >= 3
            ? [
                {
                  label: `Bring ${threeGroup.map((g) => CHARACTERS[g]?.name || g).join(", ")} up to the suite.`,
                  action: () => {
                    state.mem.sleepoverGroup = threeGroup;
                    startGetToKnowYouArc("ep2_bonus_sleepover_arc", threeGroup[0], "ep2_night2_close", threeGroup.length * 6);
                    goToScene("ep2_bonus_sleepover");
                  }
                }
              ]
            : []),
          ...(fourGroup.length >= 4
            ? [
                {
                  label: `Bring ${fourGroup.map((g) => CHARACTERS[g]?.name || g).join(", ")} up to the suite.`,
                  action: () => {
                    state.mem.sleepoverGroup = fourGroup;
                    startGetToKnowYouArc("ep2_bonus_sleepover_arc", fourGroup[0], "ep2_night2_close", fourGroup.length * 6);
                    goToScene("ep2_bonus_sleepover");
                  }
                }
              ]
            : []),
          ...(fiveGroup.length >= 5
            ? [
                {
                  label: `Bring the whole crew (${fiveGroup.map((g) => CHARACTERS[g]?.name || g).join(", ")}) up to the suite.`,
                  action: () => {
                    state.mem.sleepoverGroup = fiveGroup;
                    startGetToKnowYouArc("ep2_bonus_sleepover_arc", fiveGroup[0], "ep2_night2_close", fiveGroup.length * 6);
                    goToScene("ep2_bonus_sleepover");
                  }
                }
              ]
            : []),
          {
            label: "Step back to the courtyard before locking anything in.",
            action: () => {
              ep2TransitionToScene("ep2_winding_down");
            }
          }
        ]
      };
    }
  },

  ep2_bonus_sleepover: {
    id: "ep2_bonus_sleepover",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "After-Hours Group Sleepover",
    presentNPCs: ["chloe", "maya", "brandy", "mandy"],
    render: () => {
      const group = state.mem.sleepoverGroup || ["chloe", "maya"];
      state.presentNPCs = group;
      const totalBeats = group.length * 6;
      const arc = state.activeArc || startGetToKnowYouArc("ep2_bonus_sleepover_arc", group[0], "ep2_night2_close", totalBeats);
      const beat = arc.beatIndex;

      const personIdx = Math.min(group.length - 1, Math.floor((beat - 1) / 6));
      const personBeat = ((beat - 1) % 6) + 1;
      const currentGirl = group[personIdx];
      const currentName = CHARACTERS[currentGirl] ? CHARACTERS[currentGirl].name : currentGirl;

      if (beat < totalBeats) {
        const beatScripts = [
          `Inside the locked suite, ${currentName} kicks off her shoes and settles onto the floor cushions as low R&B plays from the desk speaker.`,
          `${currentName} trades quick banter with the room while glancing across the coffee table to see how effortlessly you're steering the night.`,
          `During a late-night card round, ${currentName} leans in close against your shoulder, letting her hand linger on your knee under the warm lamp light.`,
          `Even with everyone else in the room, ${currentName}'s guard drops as the conversation turns quiet and unhurried.`,
          `${currentName} locks eyes with you across the dim glow of the suite, matching the rising tension without breaking frame.`,
          `As the room quiets down around ${currentName}, every girl present is watching to see how you steer the rest of the night.`
        ];

        return {
          text: [beatScripts[personBeat - 1]],
          choices: [
            {
              label:
                currentGirl === "chloe"
                  ? ep2ChloeChoiceLabel(
                      "Keep your composure steady and match Chloe's forward energy.",
                      "Keep your voice low and hold Chloe's gaze calmly."
                    )
                  : `Keep the room steady and hold ${currentName}'s attention.`,
              action: () => {
                state.rep[currentGirl] = (state.rep[currentGirl] || 0) + 1;
                if (currentGirl === "chloe") adjustChloeMatrix(1, 1);
                advanceGetToKnowYouBeat();
                goToScene("ep2_bonus_sleepover");
              }
            }
          ]
        };
      }

      const uberCost = group.length * 25;
      const hasHighAura = state.aura >= 62;
      const allGirlsHot = group.every((g) => isGirlHot(g, state));
      const chloePresent = group.includes("chloe");
      const chloePursueOk = !chloePresent || state.chloeMode === "PURSUE";
      const hasHighControl = state.control >= 58;
      const hasUberCash = (state.cash || 0) >= uberCost;

      const groupIntimacyUnlocked =
        group.length >= 3 &&
        hasHighAura &&
        allGirlsHot &&
        chloePursueOk &&
        hasHighControl &&
        hasUberCash;

      const labelMap = {
        3: "Threesome",
        4: "Foursome",
        5: "Fivesome"
      };
      const eventLabel = labelMap[group.length] || "Group Intimacy";

      if (!state.mem.sleepoverResolved) {
        state.mem.sleepoverResolved = true;
        if (groupIntimacyUnlocked) {
          state.cash = Math.max(0, (state.cash || 0) - uberCost);
          state.aura = clamp(state.aura + 5, 0, 100);
          group.forEach((g) => {
            state.rep[g] = (state.rep[g] || 0) + 5;
          });
          if (chloePresent) adjustChloeMatrix(4, 4);
          recordChoiceMemory(
            `ep2_sleepover_${eventLabel.toLowerCase()}`,
            group[0],
            `Shared an unforgettable night (${eventLabel}) with ${group.map((g) => CHARACTERS[g]?.name || g).join(", ")} and called Ubers home ($${uberCost}) before dawn.`
          );
        } else {
          state.aura = clamp(state.aura + 2, 0, 100);
          if (chloePresent) adjustChloeMatrix(2, 1);
          recordChoiceMemory(
            "ep2_sleepover_normal_bed",
            group[0],
            "Wrapped up the group sleepover quietly; everyone claimed blankets and went to sleep."
          );
        }
      }

      return {
        text: groupIntimacyUnlocked
          ? [
              `Nobody bothers pretending they're tired anymore. Every glance across the dim suite lands on the same page, and the last bit of restraint dissolves behind the locked door.`,
              `Before dawn breaks over the quad, you pull out your phone and order Ubers ($${uberCost}) so every girl makes it back to her own dorm safely.`
            ]
          : [
              `Somewhere past midnight the energy settles into quiet yawns and laughter. Everyone claims pillows and blankets across the suite and drifts off to sleep.`
            ],
        choices: [
          {
            label: "Head out into the quiet morning quad →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE B: CHLOE ALONE SLEEPOVER ROUTER & 6-BEAT SCENE
  // ==========================================================================
  ep2_chloe_alone_sleepover_router: {
    id: "ep2_chloe_alone_sleepover_router",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "Alone With Chloe",
    presentNPCs: ["chloe"],
    render: () => {
      const hasPartyInvite = ep2HasVipMixerAccess();
      const isGirlfriend = ep2IsChloeGirlfriend();

      return {
        text: [
          ep2ChloeModeLine(
            "Away from the pavilion crowd, Chloe stops beneath the residence archway, tilting her golden head toward you with a warm, lingering gaze as distant bass from the VIP Mixer carries across the quad.",
            "Away from the pavilion crowd, Chloe stops beneath the residence archway, tilting her golden head toward you with a poised, unreadable look as distant bass from the VIP Mixer carries across the quad."
          )
        ],
        choices: [
          ...(hasPartyInvite
            ? [
                {
                  label: "\"Want to crash that VIP Mixer upstairs with me?\"",
                  action: () => {
                    if (isGirlfriend) {
                      state.mem.chloeAloneMode = "gf_refused_party";
                      startGetToKnowYouArc("ep2_chloe_alone_arc", "chloe", "ep2_night2_close", 6);
                      goToScene("ep2_chloe_alone_sleepover");
                    } else {
                      state.mem.vipMode = "with_chloe";
                      startGetToKnowYouArc("ep2_bonus_vip_chloe_arc", "chloe", "ep2_night2_close", 10);
                      goToScene("ep2_vip_with_chloe");
                    }
                  }
                }
              ]
            : []),
          {
            label: "\"Skip the noise. Come back to my room for the night.\"",
            action: () => {
              state.mem.chloeAloneMode = isGirlfriend ? "gf_refused_party" : "default_matrix";
              startGetToKnowYouArc("ep2_chloe_alone_arc", "chloe", "ep2_night2_close", 6);
              goToScene("ep2_chloe_alone_sleepover");
            }
          },
          {
            label: "Step back toward the pavilion path instead.",
            action: () => {
              ep2TransitionToScene("ep2_winding_down");
            }
          }
        ]
      };
    }
  },

  ep2_chloe_alone_sleepover: {
    id: "ep2_chloe_alone_sleepover",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "Behind Closed Doors — Chloe",
    presentNPCs: ["chloe"],
    render: () => {
      const arc = state.activeArc || startGetToKnowYouArc("ep2_chloe_alone_arc", "chloe", "ep2_night2_close", 6);
      const beat = arc.beatIndex;
      const mode = state.mem.chloeAloneMode || (ep2IsChloeGirlfriend() ? "gf_refused_party" : "default_matrix");

      if (beat === 1) {
        return {
          text: [
            mode === "gf_refused_party"
              ? ep2ChloeModeLine(
                  "Chloe shakes her head looping her fingers through yours without letting go. \"Forget that party—I'm already yours, and I'd rather stay locked in with you tonight.\" Inside the room, the heavy door clicks shut.",
                  "Chloe shakes her head with a cool, self-assured smirk, looping her fingers through yours. \"Forget that party—I'm already yours, and I'd rather stay locked in with you tonight.\" Inside the room, the heavy door clicks shut."
                )
              : ep2ChloeModeLine(
                  "Inside the dorm room, the heavy door clicks shut, sealing out the campus noise. Chloe drops her leather jacket over the desk chair, kicks off her boots, and looks over at you with open curiosity.",
                  "Inside the dorm room, the heavy door clicks shut, sealing out the campus noise. Chloe drops her leather jacket over the desk chair, kicks off her boots, and sets her phone face-up on the desk."
                )
          ],
          choices: [
            {
              label: "Drop your keys on the desk and sit beside her.",
              action: () => {
                adjustChloeMatrix(1, 1);
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        return {
          text: [
            ep2ChloeModeLine(
              "Without an audience to perform for, Chloe's sharp campus armor softens into quiet, unhurried candor as she leans toward you on the edge of the bed.",
              "Without an audience to perform for, Chloe sits a neat foot away on the edge of the bed, hands folded in her lap, watching to see what you do next."
            )
          ],
          choices: [
            {
              label: "\"You looked exhausted out there by the end. Glad you're here.\"",
              action: () => {
                adjustChloeMatrix(3, 0);
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            },
            {
              label: "Hold her gaze with a slow smirk. \"Still pretending you didn't want an excuse to ditch them?\"",
              action: () => {
                adjustChloeMatrix(0, 3);
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 3) {
        return {
          text: [
            "She pulls out a small portfolio of editorial fashion layouts she hasn't shown anyone else on campus, watching your face closely as you flip through the pages."
          ],
          choices: [
            {
              label: "\"These spreads actually have a point of view. Stop hiding them behind your major.\"",
              action: () => {
                adjustChloeMatrix(3, 1);
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 4) {
        return {
          text: [
            "The desk lamp clicks off into silver streetlight through the blinds. Chloe leans back against the pillows, leaving the space between you charged and open."
          ],
          choices: [
            {
              label: "Close the distance slowly without rushing.",
              action: () => {
                adjustChloeMatrix(1, 2);
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            }
          ]
        };
      }

      if (beat === 5) {
        return {
          text: [
            "Chloe's fingers catch the front of your collar as she looks up through lowered lashes, her pulse fluttering softly against your thumb along her jawline."
          ],
          choices: [
            {
              label: "Stay right there with her.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_chloe_alone_sleepover");
              }
            }
          ]
        };
      }

      if (mode === "gf_refused_party") {
        return {
          text: [
            "With the door locked and the rest of campus shut out, Chloe rests her forehead lightly against yours, waiting on your lead."
          ],
          choices: [
            {
              label: "Pull her under the blanket and hold her close until morning.",
              action: () => {
                adjustChloeMatrix(4, 1);
                recordChoiceMemory("ep2_chloe_gf_cuddle", "chloe", "Chloe turned down the VIP party to stay with you and spent the night cuddling.");
                ep2TransitionToScene("ep2_night2_close");
              }
            },
            {
              label: "Kiss her deeply and let the rest of the night unfold.",
              action: () => {
                state.mem.sleptWithChloe = true;
                adjustChloeMatrix(3, 4);
                recordChoiceMemory("ep2_chloe_gf_sfw", "chloe", "Chloe turned down the VIP party to stay with you behind closed doors.");
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      const sleptWithChloe = ep2SleptWithChloe();
      const rejectedBf = ep2RejectedChloeBoyfriend();
      const highTension = state.tension >= 24;
      const highComfort = state.comfort >= 20;

      if (!sleptWithChloe) {
        if (highTension) {
          if (!state.mem.chloeAloneResolved) {
            state.mem.chloeAloneResolved = true;
            state.mem.sleptWithChloe = true;
            adjustChloeMatrix(2, 4);
            recordChoiceMemory("ep2_chloe_first_sfw", "chloe", "Shared an intimate night with Chloe behind closed doors.");
          }
          return {
            text: [
              "The last bit of restraint between you snaps—warm hands tangling at your collar, breathless laughter swallowed against your mouth as the night unfolds behind closed doors until morning light breaks across the blinds."
            ],
            choices: [
              {
                label: "Step out into the morning quad →",
                action: () => {
                  ep2TransitionToScene("ep2_night2_close");
                }
              }
            ]
          };
        }

        if (highComfort) {
          if (!state.mem.chloeAloneResolved) {
            state.mem.chloeAloneResolved = true;
            adjustChloeMatrix(4, 0);
            recordChoiceMemory("ep2_chloe_cuddle_end", "chloe", "Spent the night in a quiet, unguarded cuddle with Chloe.");
          }
          return {
            text: [
              "Neither of you pushes for more—Chloe simply curls against your chest under the blankets, trading quiet jokes in the dark until dawn."
            ],
            choices: [
              {
                label: "Step out into the morning quad →",
                action: () => {
                  ep2TransitionToScene("ep2_night2_close");
                }
              }
            ]
          };
        }

        if (!state.mem.chloeAloneResolved) {
          state.mem.chloeAloneResolved = true;
          recordChoiceMemory("ep2_chloe_separate_beds", "chloe", "Kept things distant with Chloe; ended in separate beds.");
        }
        return {
          text: [
            "The moment never quite catches. Chloe offers a polite goodnight and takes the separate bed across the room, leaving the air between you unfinished."
          ],
          choices: [
            {
              label: "Step out into the morning quad →",
              action: () => {
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      if (rejectedBf && !highComfort) {
        if (!state.mem.chloeAloneResolved) {
          state.mem.chloeAloneResolved = true;
          adjustChloeMatrix(-8, -6);
          state.rep.chloe -= 8;
          state.mem.bitter_meltdown = true;
          recordChoiceMemory("ep2_chloe_womanizer_walkout", "chloe", "Chloe snapped over the mixed signals after you turned down being her boyfriend, called you a womanizer, and walked out.");
        }
        return {
          text: [
            "As the room goes quiet, the weight of everything left unsaid hits her all at once.",
            "Tears spill down Chloe's cheeks as she grabs her jacket off the chair, her voice breaking in anger: \"You already got what you wanted and couldn't even call me yours—you're just a womanizer.\" She walks out and slams the door behind her."
          ],
          choices: [
            {
              label: "Step out into the quiet quad after she leaves →",
              action: () => {
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      if (!state.mem.chloeAloneResolved) {
        state.mem.chloeAloneResolved = true;
        adjustChloeMatrix(4, 2);
        recordChoiceMemory("ep2_chloe_high_comfort_stay", "chloe", "Chloe stayed the night calmly despite turning down the boyfriend label earlier.");
      }
      return {
        text: [
          "Even with everything left undefined between you, Chloe stays curled beside you through the night without drama—resting her head on your shoulder until morning."
        ],
        choices: [
          {
            label: "Step out into the morning quad →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE C0: VIP MIXER PARTY — ANONYMOUS INVITE -> ALLY (4 BEATS) + BRANDON (6 BEATS)
  // ==========================================================================
  ep2_vip_ally: {
    id: "ep2_vip_ally",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "VIP Mixer — Ally's Guest List",
    presentNPCs: ["ally"],
    render: () => {
      const arc = state.activeArc || startGetToKnowYouArc("ep2_bonus_vip_ally_arc", "ally", "ep2_night2_close", 10);
      const beat = arc.beatIndex;
      const brandonStanding = ep2BrandonStanding();

      if (beat === 1) {
        state.presentNPCs = ["ally"];
        return {
          text: [
            "You flash the encrypted Night One code at the velvet rope and step into the rooftop lounge. Before the door shuts behind you, a sharp-dressed second-year girl with sleek dark hair waves you over from the bar.",
            "\"You actually made it,\" she says, stepping in close enough to smell vanilla and expensive perfume. \"I'm Ally. I'm the one who sent that message—everybody else on this floor just chases Tanya around for council favors, and honestly? I'd rather talk to someone who didn't have to beg for a wristband.\""
          ],
          choices: [
            {
              label: "\"Appreciate the invite, Ally. You set up a hell of a room.\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 4;
                applyTone("complimentary", { targetNpc: "ally" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            },
            {
              label: "\"Anonymous texts at midnight—you like keeping people guessing, don't you?\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 4;
                applyTone("tease", { targetNpc: "ally" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 2) {
        state.presentNPCs = ["ally"];
        return {
          text: [
            "Ally waves off a passing tray without looking, angling her shoulder so she's blocking the aisle between you and the rest of the lounge. \"Most girls up here spend half the night trying to get Tanya to notice their outfits,\" she says with a bright, practiced laugh, resting her fingertips lightly on your forearm. \"It's exhausting. I actually pay attention when someone stands out.\""
          ],
          choices: [
            {
              label: "\"So throwing a rival party is how you prove you don't need Tanya's table.\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 3;
                state.control = clamp(state.control + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            },
            {
              label: "\"Fair enough. You definitely know how to get a room's attention.\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 3;
                state.aura = clamp(state.aura + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 3) {
        state.presentNPCs = ["ally"];
        return {
          text: [
            "Bass thumps softly behind the glass partition while Ally leans against the high bar, watching how you carry yourself under the amber lights. \"I knew the rumors weren't exaggerating,\" she murmurs, lowering her voice so you have to lean in. \"Most people talk big until the lights actually come on.\""
          ],
          choices: [
            {
              label: "\"Rumors usually miss half the picture. Better to see how people move in person.\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 3;
                state.mastery = clamp(state.mastery + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            },
            {
              label: "\"Good thing I showed up to test the theory, then.\"",
              action: () => {
                state.rep.ally = (state.rep.ally || 0) + 3;
                state.aura = clamp(state.aura + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 4) {
        state.presentNPCs = ["ally"];
        return {
          text: [
            "Ally glances across the lounge toward the far balcony where Tanya is speaking with two committee chairs. \"Letting Tanya think she runs every social circle on campus gets old fast,\" Ally says, sliding a glass closer to you. \"Glad you're on my side of the room tonight.\""
          ],
          choices: [
            {
              label: "Raise your glass with Ally as footsteps approach from the lounge entrance.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      // Beats 5–10: Brandon interrupts -> 6-Beat Three-Way Dialogue
      state.presentNPCs = ["ally", "brandon"];

      if (beat === 5) {
        const brandonIntro =
          brandonStanding === "unmet"
            ? "Before you can answer, a tall guy with tapered locs and wired headphones slung low steps up to the bar—someone you haven't crossed paths with until tonight. He sizes you and Ally up both thumbs hooked in his pockets."
            : brandonStanding === "foe"
              ? "Before you can answer, Brandon steps into the circle with his tapered locs and headphones—and the second he spots you next to Ally, his grin flattens."
              : "Before you can answer, Brandon strolls up with his tapered locs and headphones—and gives you a quick, knowing nod before looking at Ally.";

        return {
          text: [
            brandonIntro,
            "\"Look who made the VIP cut,\" Brandon says, leaning one elbow against the counter between you and Ally. \"Word around the hall is Ally rolled out the red carpet tonight.\""
          ],
          choices: [
            {
              label: "\"Didn't realize the guest list was public knowledge already.\"",
              action: () => {
                if (brandonStanding === "friend") state.rep.brandon += 2;
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 6) {
        const brandonBeat6 =
          brandonStanding === "unmet"
            ? "\"I'm Brandon,\" he says, tapping his phone against his palm. \"Don't think we've officially met yet—but I like watching how people handle themselves when Ally starts playing host.\""
            : brandonStanding === "foe"
              ? "\"Careful, Ally,\" Brandon says with a sharp edge aimed straight at you. \"Rumors and reality don't always match up once the pressure's on.\""
              : "\"Good seeing you make it through the gate,\" Brandon says smoothly to you before grinning at Ally. \"Told you he doesn't sweat crowded rooms.\"";

        return {
          text: [
            brandonBeat6,
            "Ally laughs a little too brightly, angling closer to you while still keeping one eye on Brandon's read of the room."
          ],
          choices: [
            {
              label: "\"Always plenty of critics when the room fills up, Brandon.\"",
              action: () => {
                state.control = clamp(state.control + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 7) {
        const brandonBeat7 =
          brandonStanding === "foe"
            ? "Brandon presses his point, testing whether you'll lose your temper in front of Ally and half the VIP crowd."
            : brandonStanding === "friend"
              ? "Brandon tosses a dry remark about campus politics and Tanya's side of the room, letting you set the pace."
              : "Brandon leans back against the rail, watching how you carry yourself under three-way scrutiny.";

        return {
          text: [
            brandonBeat7,
            "Ally watches your face closely, weighing whether you actually belong at the center of the room or if you're just talking."
          ],
          choices: [
            {
              label: "\"Let Tanya keep her clipboard. Tonight's about who actually owns the room.\"",
              action: () => {
                state.mastery = clamp(state.mastery + 2, 0, 100);
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 8) {
        return {
          text: [
            "The three-way exchange peaks near the terrace doors as music pulses from the lounge. Brandon grins and nods toward the exit. \"Alright, I'm heading out toward the residence wing—let's see who's actually moving when the night wraps.\""
          ],
          choices: [
            {
              label: "Hold your spot beside Ally as Brandon steps back.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      if (beat === 9) {
        const passedAllThree =
          state.mastery >= 56 &&
          state.aura >= 60 &&
          state.control >= 58;

        return {
          text: [
            passedAllThree
              ? "Ally's practiced lounge smile drops into something smaller—her fingers catch your sleeve before she thinks better of it. \"Forget the rest of this party,\" Ally whispers, sliding her fingers into yours. \"Come back to my dorm with me.\""
              : "The moment slips. Under the pressure, your timing falters just enough—and Ally's bright smile cools as Brandon steps right back beside her. \"Actually, I'm going to head out with Brandon for a bit,\" Ally says quickly, turning toward him."
          ],
          choices: [
            {
              label: passedAllThree
                ? "\"Lead the way.\""
                : "\"See you around, Ally.\"",
              action: () => {
                state.mem.allyPassedCheck = passedAllThree;
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_ally");
              }
            }
          ]
        };
      }

      const passedAllThree =
        typeof state.mem.allyPassedCheck === "boolean"
          ? state.mem.allyPassedCheck
          : state.mastery >= 56 && state.aura >= 60 && state.control >= 58;

      if (!state.mem.vipAllyResolved) {
        state.mem.vipAllyResolved = true;
        if (passedAllThree) {
          state.rep.ally = (state.rep.ally || 0) + 6;
          state.aura = clamp(state.aura + 3, 0, 100);
          recordChoiceMemory("ep2_vip_ally_dorm_sfw", "ally", "Outlasted Brandon's interruption at the VIP Mixer and went back to Ally's dorm for the night.");
        } else {
          state.rep.ally = (state.rep.ally || 0) - 3;
          state.rep.brandon += 3;
          recordChoiceMemory("ep2_vip_ally_left_with_brandon", "ally", "Lost the room during Brandon's interruption at the VIP Mixer and watched Ally leave with him.");
        }
      }

      return {
        text: passedAllThree
          ? [
              "Inside Ally's dorm room, the noise of the VIP Mixer fades behind the locked door. Her practiced lounge bravado melts into close, unhurried warmth—tangled hands, silver streetlight across the sheets, and no one else on campus in the room until morning."
            ]
          : [
              "Ally slips her arm through Brandon's and heads toward the lounge doors, leaving you behind as the music hums on."
            ],
        choices: [
          {
            label: "Walk back across the quiet quad →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE C1: VIP MIXER PARTY — GO ALONE (10 BEATS: TANYA + NATE SABOTAGE)
  // ==========================================================================
  ep2_vip_alone: {
    id: "ep2_vip_alone",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "VIP Mixer — Solo Entry",
    presentNPCs: ["tanya", "nate"],
    render: () => {
      const arc = state.activeArc || startGetToKnowYouArc("ep2_bonus_vip_alone_arc", "tanya", "ep2_night2_close", 10);
      const beat = arc.beatIndex;

      const soloVipBeats = [
        "Walking up to the rooftop Student Union lounge alone, the bouncer glances at your face once and unhooks the velvet rope without asking for a pass. Warm amber uplighting reflects off the glass balcony.",
        "Tanya stands near the terrace rail in a tailored black dress, commanding the upper-class crowd without raising her voice—and she spots you walking in solo.",
        "Before you can cross the floor, Nate steps into your path swirling a glass, tight-lipped and ready to embarrass you in front of Tanya.",
        "\"Didn't realize they were handing out charity passes to freshers tonight,\" Nate says loudly enough for two committee chairs to turn their heads.",
        "You glance down at his glass, then back at his face without shifting your stance. \"If they're handing out charity passes, Nate, you must've been first in line.\" Two committee chairs behind him choke on their drinks.",
        "Nate tries a second play ten minutes later, 'accidentally' tipping tonic near your sleeve and blaming fresher clumsiness—only for Tanya to step straight between you.",
        "\"Enough, Nate,\" Tanya says, not raising her voice as she cuts him off with one look before turning her full attention to you. \"I've watched him pull that stunt all week. You're the first person who didn't flinch.\"",
        "Tanya walks with you out to the quiet north balcony away from the DJ booth, trading candid thoughts on running the campus council and cutting through fake prestige.",
        "Under the city lights overlooking the quad, Tanya leans against the glass rail beside you—setting her clipboard down on the ledge for the first time all night.",
        "You close out the VIP Mixer exclusively with Tanya, stepping out past midnight with the Student Council President firmly in your corner."
      ];

      if (beat === 10 && !state.mem.vipSoloResolved) {
        state.mem.vipSoloResolved = true;
        state.rep.tanya += 8;
        state.rep.nate -= 4;
        state.aura = clamp(state.aura + 4, 0, 100);
        recordChoiceMemory("ep2_vip_ended_with_tanya", "tanya", "Went to the VIP Mixer alone, shut down Nate's sabotage, and ended the night with Tanya.");
      }

      if (beat < 10) {
        return {
          text: [soloVipBeats[beat - 1]],
          choices: [
            {
              label: beat === 4
                ? "\"If they're handing out charity passes, Nate, you must've been first in line.\""
                : "Hold your ground and keep the conversation moving.",
              action: () => {
                applyTone("factual", { targetNpc: "tanya" });
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_alone");
              }
            }
          ]
        };
      }

      return {
        text: [soloVipBeats[9]],
        choices: [
          {
            label: "Step out into the quiet quad past midnight →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // BONUS SCENE C2: VIP MIXER PARTY — GO WITH CHLOE (10 BEATS: MAX RIVALRY)
  // ==========================================================================
  ep2_vip_with_chloe: {
    id: "ep2_vip_with_chloe",
    chapter: "CHAPTER I · BONUS CHAPTER",
    title: "VIP Mixer — With Chloe",
    presentNPCs: ["chloe", "max"],
    render: () => {
      const arc = state.activeArc || startGetToKnowYouArc("ep2_bonus_vip_chloe_arc", "chloe", "ep2_night2_close", 10);
      const beat = arc.beatIndex;
      const meetsAura = state.aura >= 62;
      const lowControl = state.control < 58;
      const meetsMastery = state.mastery >= 56;

      if (beat <= 4) {
        const earlyBeats = [
          ep2ChloeModeLine(
            "You walk past the velvet rope into the VIP Mixer with Chloe at your side, her leather jacket draped over her shoulders, golden hair catching the lounge lights, and her hand brushing lightly against yours.",
            "You walk past the velvet rope into the VIP Mixer with Chloe at your side, her leather jacket draped over her shoulders, golden hair catching the lounge lights, her hands tucked neatly into her pockets."
          ),
          "Within three minutes of grabbing drinks near the terrace, Max strolls over in his bright Australian drawl, flashing an easy grin straight at Chloe. \"Knew you'd make the VIP list, Chloe. Mind if I join the table?\"",
          "Max pulls up a stool right beside Chloe's shoulder, subtly angling his body to box you out of the conversation while talking up his track finals.",
          ep2ChloeModeLine(
            "Chloe glances between you and Max under lowered lashes resting her chin lightly on her knuckles—waiting to see how you answer when another guy presses his angle.",
            "Chloe glances between you and Max under lowered lashes with cool scrutiny—waiting to see how you hold the table when another guy presses his angle."
          )
        ];
        return {
          text: [earlyBeats[beat - 1]],
          choices: [
            {
              label: "Hold your seat at the table and watch Max's angle.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_with_chloe");
              }
            }
          ]
        };
      }

      // BRANCH 1: Fail Aura Threshold (< 62) -> Max leaves with Chloe
      if (!meetsAura) {
        const lowAuraBeats = [
          "", "", "", "",
          "Max's loud track stories and effortless charm slowly pull the center of gravity toward his side of the table.",
          "You try cutting into the banter, but your timing lands half a beat late while Max keeps Chloe laughing.",
          "Chloe checks her phone, offers you a polite, distant half-smile, and stands up as Max grabs his jacket.",
          "\"Heading down to grab food with Max before the kitchen closes,\" Chloe says smoothly—and walks out of the VIP lounge beside him.",
          "You stand alone by the terrace rail watching the elevator doors slide shut.",
          "Left alone on the rooftop terrace, you watch Max and Chloe disappear into the elevator without looking back."
        ];

        if (beat === 10 && !state.mem.vipChloeResolved) {
          state.mem.vipChloeResolved = true;
          adjustChloeMatrix(-5, -6);
          state.rep.max += 4;
          recordChoiceMemory("ep2_vip_max_took_chloe", "chloe", "Lost the room at the VIP Mixer; Max outshone you and left with Chloe.");
        }

        if (beat < 10) {
          return {
            text: [lowAuraBeats[beat - 1]],
            choices: [
              {
                label: "Watch the table dynamic slip away.",
                action: () => {
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_vip_with_chloe");
                }
              }
            ]
          };
        }

        return {
          text: [lowAuraBeats[9]],
          choices: [
            {
              label: "Walk back across the quiet quad →",
              action: () => {
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      // BRANCH 2: High Aura + Low Control -> Fight Max (Guaranteed Loss)
      if (lowControl) {
        if (beat === 5) {
          return {
            text: [
              "Max flashes a smug grin and drapes one arm across the back of Chloe's chair, practically nudging your shoulder aside. Heat rushes straight to your jaw."
            ],
            choices: [
              {
                label: "Snap and swing on Max right there beside the lounge rail.",
                action: () => {
                  state.mem.foughtMax = true;
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_vip_with_chloe");
                }
              },
              {
                label: "Shove Max's shoulder back hard enough to clear the table.",
                action: () => {
                  state.mem.foughtMax = true;
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_vip_with_chloe");
                }
              }
            ]
          };
        }

        const fightLossBeats = [
          "", "", "", "", "",
          "Max pivots on his track-trained heels before your swing even connects—clipping you cleanly across the jaw and dropping you hard onto the lounge carpet.",
          "Glasses shatter on the low table as two Student Union security guards rush in and pin your arms behind your back.",
          "Chloe stares down in stunned, cold embarrassment before turning away from the scene without a single word.",
          "Security escorts you out the service stairwell into the cold night air with a split lip.",
          "You're left sitting on the bottom stone step outside the Union with a throbbing jaw while the party hums overhead."
        ];

        if (beat === 10 && !state.mem.vipChloeResolved) {
          state.mem.vipChloeResolved = true;
          state.aura = clamp(state.aura - 8, 0, 100);
          adjustChloeMatrix(-8, -8);
          recordChoiceMemory("ep2_vip_lost_fight_max", "chloe", "Lost your temper at the VIP Mixer, fought Max, and got dropped and thrown out in front of Chloe.");
        }

        if (beat < 10) {
          return {
            text: [fightLossBeats[beat - 1]],
            choices: [
              {
                label: "Endure the fallout.",
                action: () => {
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_vip_with_chloe");
                }
              }
            ]
          };
        }

        return {
          text: [fightLossBeats[9]],
          choices: [
            {
              label: "Walk back across the quiet quad →",
              action: () => {
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      // BRANCH 3: High Aura + High Control, but Low Mastery -> Out-talked cleanly without a fight
      if (!meetsMastery) {
        const lowMasteryBeats = [
          "", "", "", "",
          "You keep your temper cool when Max drapes an arm over Chloe's chair, refusing to give him the satisfaction of a scene.",
          "You fire back a dry remark about track athletes needing an audience—but it lands a shade too stiff, and Max just laughs it off.",
          "\"Fair shot, mate,\" Max grins easily, turning right back to Chloe with a story that gets the whole neighboring table laughing.",
          "Chloe checks her phone, gives you an apologetic half-shrug, and stands up as Max motions toward the elevator.",
          "\"Catching a late bite downstairs before the kitchen closes,\" she says lightly, slipping out beside him.",
          "You kept your cool, but Max walked out with the spotlight—and Chloe—anyway."
        ];

        if (beat === 10 && !state.mem.vipChloeResolved) {
          state.mem.vipChloeResolved = true;
          adjustChloeMatrix(-3, -4);
          state.rep.max += 3;
          recordChoiceMemory("ep2_vip_max_outtalked_chloe", "chloe", "Kept your cool at the VIP Mixer, but Max out-talked you and left with Chloe.");
        }

        if (beat < 10) {
          return {
            text: [lowMasteryBeats[beat - 1]],
            choices: [
              {
                label: "Keep your composure as the table shifts.",
                action: () => {
                  advanceGetToKnowYouBeat();
                  goToScene("ep2_vip_with_chloe");
                }
              }
            ]
          };
        }

        return {
          text: [lowMasteryBeats[9]],
          choices: [
            {
              label: "Walk back across the quiet quad →",
              action: () => {
                ep2TransitionToScene("ep2_night2_close");
              }
            }
          ]
        };
      }

      // BRANCH 4: High Aura + High Control + High Mastery -> Chloe stays with you
      const winChloeVipBeats = [
        "", "", "", "",
        "You don't blink at Max's posturing. You lean back, swirl your glass once, and say evenly, \"Relax, Max—if you need to flex your split times to hold a conversation, the track's still open downstairs.\"",
        "Max's Australian grin falters as a real laugh slips out of Chloe before she can catch it, angling her chair squarely away from him and toward you.",
        "Realizing he's outmatched, Max mutters an excuse about grabbing another drink and disappears into the crowd.",
        "Alone together on the VIP terrace overlooking the quiet quad, Chloe lets her shoulders drop and leans against the glass beside you.",
        "She steps close against the glass rail, fingers lacing into yours as the city lights blur beneath you.",
        "Max walked away empty-handed, and Chloe stays pressed close beside you until the terrace lights dim."
      ];

      if (beat === 10 && !state.mem.vipChloeResolved) {
        state.mem.vipChloeResolved = true;
        adjustChloeMatrix(4, 4);
        state.aura = clamp(state.aura + 4, 0, 100);
        recordChoiceMemory("ep2_vip_chloe_stayed", "chloe", "Outclassed Max cleanly at the VIP Mixer; Max bailed and Chloe stayed with you.");
      }

      if (beat < 10) {
        return {
          text: [winChloeVipBeats[beat - 1]],
          choices: [
            {
              label: beat === 5
                ? "\"If you need to flex your split times to hold a table, Max, the track's still open.\""
                : "Keep your composure effortless as the night closes in.",
              action: () => {
                advanceGetToKnowYouBeat();
                goToScene("ep2_vip_with_chloe");
              }
            }
          ]
        };
      }

      return {
        text: [winChloeVipBeats[9]],
        choices: [
          {
            label: "Walk back across the quiet quad →",
            action: () => {
              ep2TransitionToScene("ep2_night2_close");
            }
          }
        ]
      };
    }
  },

  // ==========================================================================
  // STANDARD NIGHT 2 CLOSING -> CONVERGES INTO FINALE DOSSIER
  // ==========================================================================
  ep2_night2_close: {
    id: "ep2_night2_close",
    chapter: "CHAPTER I · END OF EPISODE II",
    title: "Quiet Quad",
    presentNPCs: [],
    render: () => ({
      text: [
        "You cross the empty quad beneath cool autumn stars as the distant bass from the VIP Mixer fades behind the stone arches.",
        "Two days in, every alliance, rivalry, and unspoken tension on this campus has been set in motion."
      ],
      choices: [
        {
          label: "Unlock Chapter One Finale Dossier →",
          action: () => {
            goToScene("ep2_finale_dossier");
          }
        }
      ]
    })
  },

  // ==========================================================================
  // CHAPTER ONE FINALE DOSSIER (REVEALS ALL HIDDEN STATS, MATRIX & MEMORY LOG)
  // ==========================================================================
  ep2_finale_dossier: {
    id: "ep2_finale_dossier",
    chapter: "CHAPTER I · FINALE DOSSIER",
    title: "The Unsealed Ledger",
    presentNPCs: [],
    render: () => {
      const girls = ["maya", "brandy", "mandy", "tanya"];
      if (knowsLaura(state)) girls.push("laura");
      if (state.mem.vipAllyResolved) girls.push("ally");

      const hotLines = girls.map((g) => {
        const name = CHARACTERS[g] ? CHARACTERS[g].name : g;
        return `${name}: ${getGirlStatus(g, state)} (Rep ${state.rep[g] || 0})`;
      });

      const memLines = state.memoryLog.length
        ? state.memoryLog.map((m) => `• [Ep.${m.episode}] ${m.text} (Witnesses: ${m.witnesses.join(", ")})`)
        : ["• No major witness flags logged."];

      return {
        text: [
          "CHAPTER ONE COMPLETE — All concealed psychological ledgers, Chloe's 2x2 Matrix, Cohort HOT/NOT standings, and witnessed Choice Memories are now unsealed:",
          `SOCIAL READ: ${computeSocialRead(state)} | CASH: $${state.cash} | GRADES: ${state.grades}`,
          `HIDDEN STATS — Aura: ${state.aura} | Mastery of Self: ${state.mastery} | Emotional Control: ${state.control} | Life Outlook: ${state.outlook} | Luck: ${state.luck}`,
          `CHLOE REED MATRIX — Comfort: ${state.comfort} | Tension: ${state.tension} | Active Box: ${state.chloeMode} (PURSUE threshold: Tension >= 24)`,
          `COHORT FEMALE STANDINGS (SCENE-SCOPED WITNESSING) — ${hotLines.join(" | ")}`,
          `WITNESSED CHOICE-MEMORY LOG:\n${memLines.join("\n")}`
        ],
        choices: [
          {
            label: "Begin a New Playthrough of Meet Chloe — Chapter One",
            action: () => {
              state = INITIAL_STATE();
              renderHUD();
              goToScene("warmup_1");
            }
          }
        ]
      };
    }
  }
};
