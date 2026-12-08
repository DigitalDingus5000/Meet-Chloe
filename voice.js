// ============================================================================
// voice.js — Chloe's arrival arc (beats 1-5) rewritten from her brain card.
// Load after relationships.js. Mechanics (applyTone, matrix, memory tags,
// arc runner) are the same calls as before; only text and option wording change.
// ============================================================================
const _chloeArrivalOrig = SCENES.ep1_chloe_arrival_beat.render;

function chloeMove(label, tone, tag, memo, pursue, control, storeKey) {
  return {
    label,
    action: () => {
      const opts = { chloeDirect: true, targetNpc: "chloe" };
      if (tag) { opts.memoryTag = tag; opts.memoryText = memo; }
      applyTone(tone, opts);
      state.mem[storeKey] = chloeReplyVar(pursue, control);
      advanceGetToKnowYouBeat();
      goToScene("ep1_chloe_arrival_beat");
    }
  };
}

const CHLOE_ARRIVAL = {
  1: () => ({
    text: [
      "You take the seat beside her. Chloe doesn't look up. Her thumb stops on someone's styled mood board, holds a second too long, then scrolls on. The iced coffee migrates four inches toward her elbow.",
      chloeReplyVar(
        "\"Brave,\" she says. The screen goes dark in her hand. Not put away, just dark. \"Most people see the jacket and sit three rows back.\"",
        "\"Brave,\" she says to the screen, thumb still moving. \"Most people see the jacket and sit three rows back.\""
      )
    ],
    choices: [
      chloeMove("\"Is the coffee a warning or a toll?\"", "tease", "ep1_chloe_coffee_tease", "Teased Chloe about her iced coffee in Row Three.",
        "One corner of her mouth moves and she hides it in the straw. \"Warning,\" she says. \"Toll's for people who stay.\"",
        "\"It's coffee,\" she says. The thumb resumes.", "chloeBeat1Reaction"),
      chloeMove("\"Third row's hinge is broken. This one wasn't.\"", "factual", "ep1_chloe_seat_factual", "Told Chloe you only took the seat for the unbroken hinge.",
        "She glances at the seat, then at you. \"Huh.\" The bag she'd parked on the next chair slides to the floor.",
        "\"Fine,\" she says. The bag stays on the chair between you.", "chloeBeat1Reaction"),
      chloeMove("\"That's not a mall jacket. Where'd it come from?\"", "complimentary", "ep1_chloe_jacket_compliment", "Asked Chloe where her leather jacket came from.",
        "\"Men's vintage. Chicago, a bin outside a\u2014\" She stops. Locks the phone. \"Thrift,\" she says, flatter. \"It's a jacket.\"",
        "\"Thrift,\" she says. She pulls the lapel straight, an inch, like you touched it.", "chloeBeat1Reaction"),
      chloeMove("\"You're not scrolling. You're hiding.\"", "bully", "ep1_chloe_phone_bully", "Called Chloe out for hiding behind her phone screen.",
        "The thumb stops. For the first time she turns her whole head. It's the look she'd give a price tag she's deciding whether to pay. \"Keep going,\" she says.",
        "The screen locks with a click. \"Nobody asked you,\" she says to the window.", "chloeBeat1Reaction")
    ]
  }),

  2: () => {
    const open = state.tension >= 14;
    return {
      text: [
        state.mem.chloeBeat1Reaction || "Chloe's thumb has stopped moving.",
        "Her spiral notebook lies open on the desk between you. Down the margin, a jacket collar sketched three different ways. Under the doodles, three paragraphs of reading notes in handwriting so tidy it looks typeset.",
        open
          ? "She makes no move to cover it. She doesn't look at it either, and that takes effort."
          : "Her forearm drifts across the page like it was only resting there."
      ],
      choices: [
        chloeMove("Read her top line upside down, in a game-show voice: \"And the contestant has done the reading!\"", "tease",
          "ep1_caught_chloe_studying", "Noticed Chloe's dense pre-lecture notes hidden beside her phone.",
          "A laugh escapes through her nose before she can stop it. She slides the page toward the edge of the desk: out of your reach, not out of sight. \"Don't blow my cover before lunch.\"",
          "She draws the notebook back by one corner. \"Don't read over people's shoulders.\"", "chloeBeat2Reaction"),
        chloeMove("\"Page fourteen's case study is up first. You summarized the right one.\"", "factual",
          "ep1_validated_chloe_notes", "Acknowledged Chloe's case-study prep without making a scene.",
          "She turns the notebook a few degrees so the heading faces you. \"You checked the order too?\"",
          "One nod. \"It was on the sheet.\"", "chloeBeat2Reaction"),
        chloeMove("\"If I miss something today, I'm copying yours.\"", "complimentary",
          "ep1_praised_chloe_handwriting", "Praised Chloe's neat handwriting before class started.",
          "\"Ask like you mean it,\" she says, and uncaps her pen so you can see it isn't a no.",
          "She clips the pen to the cover. \"I don't lend notes.\"", "chloeBeat2Reaction"),
        chloeMove("\"All that pencil, and you're the one telling everyone you don't try.\"", "bully",
          "ep1_mocked_chloe_prep", "Mocked Chloe for pretending she hadn't studied.",
          "She still doesn't cover the page. \"You have a lot of opinions for day one.\" The pen is pointed at you now.",
          "She closes the notebook flat, both hands. \"Mind your own desk.\"", "chloeBeat2Reaction")
      ]
    };
  },

  3: () => ({
    text: [
      state.mem.chloeBeat2Reaction || "Chloe's hand rests near the edge of her notebook.",
      "Her fingers go to the edge of the page and pull it two inches toward her ribs.",
      state.comfort >= 17
        ? "\"Keep your voice down,\" she mutters, and it isn't a threat anymore. \"Back home, if you looked like you cared about grades, you got treated like furniture. I didn't come three hours south to be furniture again.\""
        : "\"If anyone in this room hears I read the syllabus,\" she says, chin lifting a fraction, \"I'll deny it to your face.\"",
      "Two rows back, Rob drops a textbook on his desk. Elliot flinches in row two."
    ],
    choices: [
      chloeMove("\"Your secret's safe. Coffee later. Iced, extra shot.\"", "tease",
        "ep1_chloe_coffee_leverage", "Kept Chloe's study secret in exchange for a future coffee.",
        "\"You're invoicing me before class has started.\" The pen taps the spiral once. She doesn't say no.",
        "\"Don't hold your breath on the coffee.\"", "chloeBeat3Reaction"),
      chloeMove("\"What you put on paper is your business, not theirs.\"", "factual",
        "ep1_chloe_secret_kept", "Told Chloe her academic prep was strictly her own business.",
        "She lets out a breath she's been holding since you sat down. Her hand leaves the notebook and settles an inch from yours.",
        "A short breath through her nose. The hand comes off the page.", "chloeBeat3Reaction"),
      chloeMove("\"It's not weird to care about this. I wouldn't hide it.\"", "complimentary",
        "ep1_chloe_encouraged", "Told Chloe she shouldn't have to hide taking her future seriously.",
        "She looks at you a second too long, then lets go of the page. \"Thanks,\" she says, the first word all morning she hasn't aimed.",
        "She looks at the notes a moment longer than she needs to. Her shoulders drop a quarter inch.", "chloeBeat3Reaction"),
      chloeMove("\"Relax. Nobody's watching you that closely.\"", "bully",
        "ep1_chloe_dismissed", "Dismissed Chloe by saying nobody was paying attention to her.",
        "\"Right,\" she says, flipping the pen end over end. \"Keep telling yourself you're not looking.\"",
        "The notebook goes all the way to her side of the desk. She doesn't look at you again.", "chloeBeat3Reaction")
    ]
  }),

  4: () => ({
    text: [
      state.mem.chloeBeat3Reaction || "Chloe settles back against the bench, notebook beside her.",
      "She studies the side of your face for two full seconds. The tube overhead flickers once.",
      state.tension >= 18
        ? "She puts an elbow on the desk between you. Vanilla, and cold rain on leather. \"You're either going to be very entertaining this semester,\" she says, \"or a headache.\""
        : "She crosses one ankle over the other and picks the phone back up. \"You talk like someone who's already decided how this place works.\"",
      "Her screen lights up: Maya \uD83C\uDF3F. She swipes it away without opening it."
    ],
    choices: [
      chloeMove("\"Headache. Get used to it early.\"", "tease", null, null,
        "A quiet laugh, mostly breath. She shakes her head and locks the screen, after, not before.",
        "A dry breath. She locks the screen.", "chloeBeat4Reaction"),
      chloeMove("\"I like knowing where I stand before people start performing.\"", "factual", null, null,
        "She turns her chair a few degrees toward you.",
        "One small nod. Her hand stays flat on the phone.", "chloeBeat4Reaction"),
      chloeMove("\"Entertaining. Especially if we land in the same study group.\"", "complimentary", null, null,
        "\"We'll see if you keep up,\" she says, and almost smiles at the desk.",
        "\"We'll see.\" She sets the phone down face-up, between you and her.", "chloeBeat4Reaction"),
      chloeMove("\"You screen your texts like you're running from something.\"", "bully", null, null,
        "\"Not running,\" she says. \"Selective.\" She says it to your face.",
        "Her jaw sets. She turns a full inch toward the aisle.", "chloeBeat4Reaction")
    ]
  }),

  5: () => ({
    text: [
      state.mem.chloeBeat4Reaction || "Chloe sets her phone flat on the desk, expression unreadable.",
      "Behind you, Malik climbs onto the top bench and cups both hands around his mouth like a stadium announcer. Rob grins beside him.",
      chloeReplyVar(
        "Chloe rolls her eyes at the ceiling and leans, barely, toward your side of the desk. \"Here we go,\" she mutters. \"Ten minutes in and the back row thinks it's an open mic.\"",
        "Chloe rolls her eyes at the ceiling, posture unchanged. \"Here we go,\" she mutters. \"Ten minutes in and the back row thinks it's an open mic.\""
      ),
      "Every head in the room swings toward the back. Then, one by one, they swing toward you."
    ],
    choices: [
      {
        label: "Turn toward the back row as the room converges on Rob and Malik's icebreaker.",
        action: () => { advanceGetToKnowYouBeat(); goToScene("ep1_scene2"); }
      }
    ]
  })
};

SCENES.ep1_chloe_arrival_beat.render = function () {
  const arc = state.activeArc;
  if (!arc) return _chloeArrivalOrig.apply(this, arguments);
  const fn = CHLOE_ARRIVAL[Math.min(arc.beatIndex, 5)];
  return fn ? fn() : _chloeArrivalOrig.apply(this, arguments);
};
// END OF voice.js
