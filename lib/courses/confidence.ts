import type { Course } from "./types";

// Course 1 — The Savi Effect
// Built straight from Savi's 8 episode scripts. Lines in "quote" blocks are his own words.

export const confidenceCourse: Course = {
  slug: "the-savi-effect",
  title: "The Savi Effect",
  tagline: "Social confidence, the way Savi actually does it.",
  description:
    "Savi's whole system for walking up to anyone, saying what he means, and making the moment feel good for both people. You get the mindset, the approach, how to read people, and frame-by-frame breakdowns of real interactions with every move called out as it happens.",
  price: "$250",
  format: "Lessons · Drills · Video breakdowns",
  modules: [
    // ───────────────────────────── MODULE 1
    {
      slug: "mindset",
      title: "The Mindset",
      description: "Attraction starts before you say a word. You'll build the foundation everything else stands on.",
      lessons: [
        {
          slug: "stop-chasing",
          title: "Stop Chasing. Start Attracting.",
          minutes: 6,
          summary: "Why most people lose before they open their mouth, and the shift that fixes it.",
          blocks: [
            {
              type: "p",
              text: "Everybody wants to know what Savi says to these women. But the words are the smallest part of it. By the time he says anything, she's already formed an impression from **the way he walks, the way he speaks, and the way he carries himself.**",
            },
            { type: "quote", text: "Attraction starts before I even open my mouth.", by: "Savi" },
            { type: "h", text: "Asking for approval vs. expressing yourself" },
            {
              type: "p",
              text: "Most people walk up to someone already asking for something. They want approval. They're worried about rejection and about saying the wrong thing. That worry shows in their voice, their pace and their eyes, and the other person feels it straight away.",
            },
            {
              type: "p",
              text: "Savi walks up to **express** something. He thinks she's beautiful, so he tells her. That's all there is to it. Nothing is riding on her reaction, so there's nothing for him to be nervous about.",
            },
            { type: "quote", text: "If I think a woman is beautiful, I'm going to tell her. I don't need anything in return.", by: "Savi" },
            {
              type: "compare",
              left: {
                label: "Seeking attention",
                items: [
                  "Needs a good reaction to feel okay",
                  "Rehearses lines and rushes through them",
                  "Takes a 'no' as a verdict on who he is",
                  "Treats the compliment as a down payment",
                ],
              },
              right: {
                label: "Having presence",
                items: [
                  "Says what he means and lets it land",
                  "Is comfortable with a pause",
                  "Treats a 'no' as information, then moves on",
                  "Gives the compliment and expects nothing",
                ],
              },
            },
            { type: "h", text: "Comfortable with yourself first" },
            {
              type: "p",
              text: "You can't make somebody comfortable around you until you're comfortable with yourself. The rest of this course is technique, and technique only works on top of this.",
            },
            {
              type: "callout",
              tone: "rule",
              title: "Rejection doesn't determine your value",
              text: "Not everybody is going to like you, and that's perfectly fine. A 'no' tells you about one moment with one person. It says nothing about what you're worth.",
            },
            {
              type: "assignment",
              id: "a-three-compliments",
              title: "Three compliments, zero expectations",
              steps: [
                "Go outside today.",
                "Give three people a genuine compliment. They don't all have to be women. A cashier, a stranger with a good jacket, anyone works.",
                "Expect absolutely nothing back. Say it, smile, and keep moving.",
                "After each one, notice how you felt before saying it compared with after.",
              ],
              note: "You're not practicing getting numbers. You're practicing confidence.",
            },
          ],
        },
        {
          slug: "presence",
          title: "The Power of Presence",
          minutes: 5,
          summary: "People notice your energy before they hear your words. This is how to control it.",
          blocks: [
            {
              type: "p",
              text: "Before somebody hears your words, they notice your energy. Look at how you walk and how you stand. Listen to how you speak. Are you rushing? Are you nervous? Are you trying too hard to impress?",
            },
            { type: "p", text: "Almost every fix comes down to one instruction: **slow down.**" },
            {
              type: "framework",
              title: "The presence check",
              steps: [
                { title: "Walk", text: "Normal pace. Don't speed up when you get close, because rushing in reads as nerves." },
                { title: "Posture", text: "Shoulders relaxed and down, chin level. Take up your normal amount of space and don't shrink." },
                { title: "Eyes", text: "Natural eye contact. Hold it, look away, come back. Don't stare, and don't keep looking at the ground." },
                { title: "Voice", text: "Speak clearly and at a normal volume. Finish your sentences instead of trailing off." },
                { title: "Silence", text: "Let a pause sit for a moment. You don't need to fill every gap." },
              ],
            },
            {
              type: "quote",
              text: "When I approach somebody, I don't need to rush through my words. I'm comfortable allowing a moment of silence.",
              by: "Savi",
            },
            {
              type: "callout",
              tone: "tip",
              title: "Confidence isn't volume",
              text: "Being confident doesn't mean being the loudest person in the room. Often the calmest person is the one everybody notices.",
            },
            {
              type: "assignment",
              id: "a-record-60",
              title: "The 60-second mirror",
              steps: [
                "Record yourself talking to the camera for 60 seconds about anything.",
                "Watch it once on mute and look only at your posture and facial expressions.",
                "Watch it again with your eyes closed and listen only to your pace, volume and filler words.",
                "Write down one thing to fix.",
                "Re-record tomorrow and compare the two.",
              ],
              note: "Learn how you come across before you try to impress somebody else.",
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 2
    {
      slug: "the-approach",
      title: "The Approach",
      description: "The opener, the conversation, and how you deliver it. This is the part everybody asks Savi about.",
      lessons: [
        {
          slug: "mastering-the-approach",
          title: "Mastering the Approach",
          minutes: 7,
          summary: "Savi's opener in five steps, and the one rule you never break.",
          blocks: [
            {
              type: "p",
              text: "A lot of people lose the chance before they've even walked over, because they're thinking too much:",
            },
            {
              type: "list",
              items: ["What if she rejects me?", "What if she has a boyfriend?", "What if I embarrass myself?"],
            },
            {
              type: "p",
              text: "You're building a whole situation in your head that hasn't happened yet. The fix is an opener so simple there's nothing to overthink.",
            },
            {
              type: "quote",
              text: "Excuse me. I thought you looked beautiful, and I wanted to come tell you.",
              by: "Savi's opener",
            },
            { type: "p", text: "That's the whole thing. You don't need a complicated introduction." },
            {
              type: "framework",
              title: "The Savi opener",
              steps: [
                { title: "Walk up calm", text: "Come in from the front where she can see you, at a normal pace, and keep a respectful distance." },
                { title: "\"Excuse me.\"", text: "It gets her attention politely without startling her." },
                { title: "Say the truth", text: "Tell her why you came over. Keep it short and honest, with no hidden question." },
                { title: "Stop talking", text: "Give her room to respond. The pause belongs to her." },
                { title: "Read and respond", text: "If she's interested, keep the conversation going. If she isn't, respect that and keep moving." },
              ],
            },
            {
              type: "callout",
              tone: "rule",
              title: "Never confuse persistence with confidence",
              text: "If she's not interested, thank her and go. One 'no' is the answer, not the start of a negotiation. A confident man doesn't need to convince everybody to like him.",
            },
            {
              type: "callout",
              tone: "tip",
              title: "Pick the moment",
              text: "Choose a moment when she's free to talk. Don't approach someone who's working, clearly in a hurry, or somewhere she can't easily walk away. She should always feel free to end the conversation.",
            },
            {
              type: "assignment",
              id: "a-new-conversation",
              title: "One new conversation",
              steps: [
                "Start one respectful conversation with somebody new today.",
                "Keep the opener simple and honest.",
                "Give them space to respond, and pay attention to how it went rather than whether it 'worked'.",
              ],
            },
          ],
        },
        {
          slug: "the-art-of-conversation",
          title: "The Art of Conversation",
          minutes: 6,
          summary: "Why pickup lines fail, and how to make a compliment personal.",
          blocks: [
            {
              type: "p",
              text: "The biggest mistake people make when flirting is **memorizing pickup lines.** A line might get someone's attention, but your personality is what makes the conversation memorable.",
            },
            {
              type: "quote",
              text: "There's a difference between telling somebody they're beautiful and making somebody feel beautiful.",
              by: "Savi",
            },
            {
              type: "compare",
              left: {
                label: "Generic",
                items: ["\"You're really pretty.\"", "\"Nice outfit.\"", "\"You have a great smile.\""],
              },
              right: {
                label: "Personal",
                items: [
                  "\"That color looks crazy on you, and I had to say it.\"",
                  "\"You clearly put thought into that fit. The shoes are what make it.\"",
                  "\"You laughed at something on your phone and it lit up the whole line.\"",
                ],
              },
            },
            {
              type: "p",
              text: "A personal compliment shows you actually **noticed** her: her style, her sense of humor, the small details that make her different. Nobody else could have said it to her in that moment.",
            },
            {
              type: "framework",
              title: "Notice → Ask → Listen → Build",
              steps: [
                { title: "Notice", text: "Pick up on one real detail about the person in front of you." },
                { title: "Ask", text: "Ask an open question about it, one that can't be answered with yes or no." },
                { title: "Listen", text: "Actually listen to the answer instead of planning your next line." },
                { title: "Build", text: "Take something from what she said and go one step further with it." },
              ],
            },
            {
              type: "callout",
              tone: "rule",
              title: "It's an exchange, not a performance",
              text: "A good conversation goes both ways. If you're the only one talking, you're giving a speech.",
            },
            {
              type: "assignment",
              id: "a-no-lines",
              title: "Three conversations, no lines",
              steps: [
                "Have three conversations today without using a single rehearsed line.",
                "Open each one by noticing something real.",
                "Ask at least two questions in each conversation and build on the answers.",
              ],
            },
          ],
        },
        {
          slug: "seductive-communication",
          title: "Seductive Communication",
          minutes: 5,
          summary: "Tone, timing and sincerity: the same words can land completely differently.",
          blocks: [
            {
              type: "p",
              text: "Seduction isn't about how many words you can say. It's about **how you make somebody feel.** Two people can give the exact same compliment and get completely different reactions, because one of them delivered it better.",
            },
            {
              type: "framework",
              title: "Delivery",
              steps: [
                { title: "Tone", text: "Warm and relaxed. Not salesy, not over the top, and not flat." },
                { title: "Timing", text: "Don't rush the moment. Let what you said land before you add anything." },
                { title: "Sincerity", text: "Only say things you actually mean. People can tell when you don't." },
              ],
            },
            {
              type: "list",
              items: [
                "**Remember her name.** If she tells you, use it once naturally later on.",
                "**Remember what she tells you.** Bringing it back up later shows you were listening.",
                "**Be playful.** Humor lowers the pressure for both of you.",
                "**Let chemistry develop.** Don't force it, and don't skip ahead.",
              ],
            },
            {
              type: "callout",
              tone: "rule",
              title: "Create the moment, don't control it",
              text: "The goal isn't to control somebody's emotions. It's to create a moment you both enjoy.",
            },
            {
              type: "quote",
              text: "Sometimes the smoothest thing you can say is something completely genuine.",
              by: "Savi",
            },
            {
              type: "assignment",
              id: "a-three-tones",
              title: "One compliment, three tones",
              steps: [
                "Pick one compliment.",
                "Record a voice memo saying it three ways: rushed, over-the-top, and calm and warm.",
                "Play them back and pick the one that sounds most like you.",
                "Use that tone the next time you give a compliment for real.",
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 3
    {
      slug: "reading-people",
      title: "Reading People",
      description: "Knowing when to speak, when to listen and when to leave.",
      lessons: [
        {
          slug: "reading-human-nature",
          title: "Reading Human Nature",
          minutes: 6,
          summary: "How to tell polite apart from interested, and what to do with the answer.",
          blocks: [
            {
              type: "p",
              text: "Everybody communicates differently. Some people are outgoing and some are shy. Some people simply don't want to be approached, and that's their right. Your job is to **pay attention.**",
            },
            {
              type: "framework",
              title: "The three questions",
              steps: [
                { title: "Is she participating?", text: "Is she adding to the conversation, or just answering you?" },
                { title: "Is she asking you questions?", text: "Curiosity about you is the clearest sign she wants to keep talking." },
                { title: "Is she comfortable?", text: "Look at her body language. Is she relaxed and turned toward you, or angled away and looking for a way out?" },
              ],
            },
            {
              type: "compare",
              left: {
                label: "Being polite",
                items: [
                  "Short answers and no follow-up",
                  "Body or feet turned away",
                  "Looking around or at her phone",
                  "Smiling while stepping back",
                ],
              },
              right: {
                label: "Wants to keep talking",
                items: [
                  "Asks you questions back",
                  "Turns toward you",
                  "Laughs and adds to the joke",
                  "Stays even when there's an easy way to leave",
                ],
              },
            },
            {
              type: "callout",
              tone: "warning",
              title: "A smile isn't a yes",
              text: "Plenty of people smile to be polite. Don't automatically read a smile as attraction. Look for participation.",
            },
            {
              type: "p",
              text: "If the energy isn't mutual, you don't have to force it. Leaving well is part of the skill too.",
            },
            {
              type: "quote",
              text: "Being socially intelligent means knowing when to speak, when to listen and when to leave.",
              by: "Savi",
            },
            {
              type: "p",
              text: "This doesn't only apply to dating. Reading a room is a skill that pays off in relationships, in business and in everyday life.",
            },
            {
              type: "assignment",
              id: "a-read-three",
              title: "Read three conversations",
              steps: [
                "Over your next three conversations of any kind, run the three questions in your head.",
                "Afterwards, rate each one from 1 to 5 on participation, questions and comfort.",
                "Write down one moment where you should have stayed longer, or left sooner.",
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 4
    {
      slug: "identity",
      title: "Identity",
      description: "Build a life worth being curious about. That's what makes you unforgettable.",
      lessons: [
        {
          slug: "become-unforgettable",
          title: "Become Unforgettable",
          minutes: 6,
          summary: "Individuality is what people remember, and flowers are how Savi shows his.",
          blocks: [
            { type: "p", text: "What makes somebody unforgettable? **Individuality.**" },
            {
              type: "p",
              text: "Everybody is trying to look like, talk like and dress like somebody else. The people you remember are the ones who aren't.",
            },
            {
              type: "quote",
              text: "For me, flowers became part of my identity. It's something people recognize me for.",
              by: "Savi",
            },
            {
              type: "p",
              text: "Find something that represents you. It doesn't have to be flowers (that one's taken). It has to be **yours.**",
            },
            {
              type: "list",
              items: [
                "**Develop your style.** Dress like you meant to.",
                "**Work on your body.** Discipline shows.",
                "**Read books.** It gives you more to talk about.",
                "**Build your career.** Direction is attractive.",
                "**Have something you're passionate about.** Passion is contagious.",
              ],
            },
            {
              type: "p",
              text: "The more substance you build, the less you feel like you have to prove yourself, and people pick up on that.",
            },
            {
              type: "callout",
              tone: "rule",
              title: "Don't fake mystery",
              text: "Don't pretend to be mysterious. Build a life that's genuinely interesting.",
            },
            {
              type: "worksheet",
              id: "w-unforgettable",
              title: "Your identity inventory",
              prompts: [
                { id: "diff1", label: "Something that makes me different #1", placeholder: "e.g. I've been boxing since I was 12" },
                { id: "diff2", label: "Something that makes me different #2" },
                { id: "diff3", label: "Something that makes me different #3" },
                { id: "imp1", label: "Something I want to improve #1", placeholder: "e.g. my posture when I'm nervous" },
                { id: "imp2", label: "Something I want to improve #2" },
                { id: "imp3", label: "Something I want to improve #3" },
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 5
    {
      slug: "breakdowns",
      title: "The Breakdowns",
      description: "Real interactions with every move called out on screen as it happens.",
      lessons: [
        {
          slug: "the-savi-blueprint",
          title: "The Savi Blueprint: How to Watch",
          minutes: 4,
          summary: "What to look for in the breakdowns, and how the on-screen pop-ups work.",
          blocks: [
            {
              type: "quote",
              text: "I'm about to show y'all something the average viewer probably doesn't notice.",
              by: "Savi",
            },
            {
              type: "p",
              text: "Watch his approach, his tone, and how he responds to her reaction. He isn't just thinking about what to say next. He's **paying attention to the interaction.** Every conversation goes differently because every person is different.",
            },
            {
              type: "p",
              text: "That's why memorizing a whole conversation doesn't work. The breakdowns show you the principles **as they happen**, so you can see why each move is made.",
            },
            { type: "h", text: "What the pop-ups mean" },
            { type: "legend" },
            { type: "h", text: "How to get the most out of each breakdown" },
            {
              type: "list",
              ordered: true,
              items: [
                "**Watch it once straight through** with the pop-ups on.",
                "**Rewatch with 'Pause on key moments' on.** At each pause, say out loud what he's about to do before you hit play.",
                "**Watch a third time with the pop-ups off.** See whether you can spot every move yourself.",
              ],
            },
            {
              type: "callout",
              tone: "tip",
              title: "Shortcuts",
              text: "Click the player first. **Space** plays and pauses, **← / →** jump 5 seconds, **A** turns the pop-ups on and off, **K** turns pause-on-key-moments on and off, and **F** goes fullscreen.",
            },
            {
              type: "callout",
              tone: "rule",
              title: "Study the principles, not just his words",
              text: "\"I don't want you to become another Saviyeshua. I want you to become the most confident version of yourself.\"",
            },
          ],
        },
        {
          slug: "breakdown-01-the-flower-approach",
          title: "Breakdown 01: The Flower Approach",
          minutes: 8,
          layout: "wide",
          summary: "A full approach from walk-up to number, with every move called out.",
          blocks: [
            {
              type: "p",
              text: "This is the full interaction: walking up, the opener, the flower, the read, and the close. The pop-ups appear at the exact moment each thing happens.",
            },
            { type: "breakdown", id: "flower-01" },
            {
              type: "assignment",
              id: "a-breakdown-01",
              title: "Three-pass study",
              steps: [
                "Pass 1: watch it straight through with the pop-ups on.",
                "Pass 2: turn on 'Pause on key moments' and predict each move before it happens.",
                "Pass 3: turn the pop-ups off and call out every move yourself.",
                "Write down the one moment you would have handled differently before this course.",
              ],
            },
          ],
        },
      ],
    },
  ],
};
