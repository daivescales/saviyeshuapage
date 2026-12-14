import type { Course } from "./types";

// Course 2 — The Brand Blueprint
// How Savi built a recognizable personal brand, turned into a playbook that works in any niche.

export const brandCourse: Course = {
  slug: "brand-blueprint",
  title: "The Brand Blueprint",
  tagline: "How Savi turned being himself into a brand, and how you build yours.",
  description:
    "The system behind a personal brand people recognize in one second: a signature, a repeatable format, hooks, consistency, community, and products. Every lesson ends with a worksheet, and by the end your answers become your own Brand Card.",
  price: "Included",
  format: "Written lessons · Worksheets · Brand Card",
  modules: [
    // ───────────────────────────── MODULE 1
    {
      slug: "foundation",
      title: "The Foundation",
      description: "What a personal brand actually is, and the signature that makes yours recognizable.",
      lessons: [
        {
          slug: "a-brand-is-a-promise",
          title: "A Brand Is a Promise People Can Predict",
          minutes: 7,
          summary: "A brand isn't your logo. It's what people expect the moment they see your face.",
          blocks: [
            {
              type: "p",
              text: "When someone scrolls past a video of Savi holding flowers, they know exactly what's about to happen before he says a word. **That predictability is the brand.** He didn't get there with a logo, a color palette or a bio. He got there by doing one recognizable thing, the same way, over and over.",
            },
            {
              type: "callout",
              tone: "rule",
              title: "The definition",
              text: "A personal brand is a promise people can predict: **who you are + what you repeatedly do + how you make people feel.**",
            },
            {
              type: "compare",
              left: {
                label: "Content creator",
                items: [
                  "Posts whatever's trending",
                  "Looks different every week",
                  "The audience follows the trend",
                  "Loses everything when the trend dies",
                ],
              },
              right: {
                label: "Personal brand",
                items: [
                  "Posts what only they would post",
                  "Recognizable in one second",
                  "The audience follows the person",
                  "Takes the audience along to whatever's next",
                ],
              },
            },
            { type: "h", text: "Why this matters for money" },
            {
              type: "p",
              text: "People follow formats, but they **buy from people.** A trend gets you views. A brand gets you an audience that will buy a course, show up to an event or back the next thing you do. Savi can sell a confidence course because every video already shows the confidence. The product is just the next step.",
            },
            {
              type: "framework",
              title: "The three parts of a brand",
              steps: [
                { title: "Who you are", text: "Your real personality, values and point of view. You can't fake this for long on camera." },
                { title: "What you repeatedly do", text: "The format, signature and topic people come back for." },
                { title: "How you make people feel", text: "The emotion they leave with: inspired, entertained, confident, understood." },
              ],
            },
            {
              type: "worksheet",
              id: "w-promise",
              title: "Your brand promise",
              prompts: [
                { id: "who", label: "In one sentence, who are you on camera?", placeholder: "e.g. The guy who says what everyone's thinking" },
                { id: "get", label: "When people see my content, they know they're going to get…", placeholder: "e.g. a real reaction from a stranger" },
                { id: "feel", label: "How should people feel when they finish a video?", placeholder: "e.g. like they could do it too" },
                { id: "free", label: "What would I make content about even if it never paid?" },
              ],
            },
          ],
        },
        {
          slug: "find-your-signature",
          title: "Find Your Signature",
          minutes: 8,
          summary: "Flowers made Savi recognizable. Here's how to find the thing that makes you recognizable.",
          blocks: [
            {
              type: "quote",
              text: "For me, flowers became part of my identity. It's something people recognize me for.",
              by: "Savi",
            },
            {
              type: "p",
              text: "A signature is a **repeatable, recognizable element** that tells people it's you before they read your name. It's the reason someone tags a friend and writes \"it's the flower guy.\" Once people can describe you in three words, your content starts spreading on its own.",
            },
            { type: "h", text: "Types of signature" },
            {
              type: "list",
              items: [
                "**An object:** flowers, a specific mic, a notebook, a car.",
                "**A phrase:** a line you open or close every video with.",
                "**A look:** an outfit, a color, a setting people recognize.",
                "**A format:** a structure only you use (more on this in the next module).",
                "**A mission:** an ongoing challenge, like \"Day 87 of…\".",
                "**A character:** a recurring person in your videos, such as a friend, your mom or a rival.",
              ],
            },
            {
              type: "framework",
              title: "The signature test",
              steps: [
                { title: "One second", text: "Would someone recognize it with the sound off, mid-scroll?" },
                { title: "A hundred times", text: "Could you do it in 100 videos without getting bored or burning out?" },
                { title: "It says something", text: "Does it say something true about you? Flowers say generous, romantic and bold." },
                { title: "It's yours", text: "Is it actually yours, and not copied from a creator in your niche?" },
              ],
            },
            {
              type: "callout",
              tone: "warning",
              title: "Don't copy the flowers",
              text: "Borrowing someone else's signature makes you the knockoff version of them forever. Take the principle and come up with your own object.",
            },
            {
              type: "worksheet",
              id: "w-signature",
              title: "Pick your signature",
              prompts: [
                { id: "candidates", label: "Five possible signatures (brain-dump)", placeholder: "1. …  2. …  3. …" },
                { id: "pick", label: "The one I'm committing to", placeholder: "e.g. I always film from the passenger seat" },
                { id: "why", label: "What it says about me" },
                { id: "how", label: "How it'll show up in every single video" },
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 2
    {
      slug: "content-engine",
      title: "The Content Engine",
      description: "A format you can repeat forever, hooks that stop the scroll, and a system that keeps you posting.",
      lessons: [
        {
          slug: "one-repeatable-format",
          title: "One Repeatable Format",
          minutes: 8,
          summary: "Same structure, different person every time. Why Savi's format never runs out.",
          blocks: [
            {
              type: "p",
              text: "Look at the structure of Savi's videos: walk up, give a genuine compliment, hand over a flower, have a real conversation. **The structure never changes. The person does.** That's why he'll never run out of ideas. Every new stranger is a new episode.",
            },
            {
              type: "framework",
              title: "Format = Setup + Variable + Payoff",
              steps: [
                { title: "Setup (fixed)", text: "What happens the same way every time, so viewers know what they're watching in one second." },
                { title: "Variable (changes)", text: "The thing that's different each episode. Usually a person, a place or a challenge." },
                { title: "Payoff (the moment)", text: "The moment people stay for: the reaction, the reveal, the result." },
              ],
            },
            { type: "h", text: "Same formula, different niches" },
            {
              type: "list",
              items: [
                "**Fitness:** ask a stranger at the gym for their one tip, then try it on camera. The variable is the stranger and the payoff is your result.",
                "**Food:** rate every corner store's sandwich in your city. The variable is the store and the payoff is the score.",
                "**Money:** ask people what they'd do with $100, then actually give it to one of them. The variable is their answer and the payoff is the reaction.",
                "**Tech / building:** \"I built ___ in 24 hours.\" The variable is the product and the payoff is the demo.",
              ],
            },
            {
              type: "callout",
              tone: "tip",
              title: "Variety lives inside the format",
              text: "When you get bored, change the variable (a new person, city or twist), not the format. Viewers stick around because they know what they're getting.",
            },
            {
              type: "worksheet",
              id: "w-format",
              title: "Design your format",
              prompts: [
                { id: "setup", label: "Setup: what's the same every time?" },
                { id: "variable", label: "Variable: what changes each episode?" },
                { id: "payoff", label: "Payoff: what's the moment people stay for?" },
                { id: "name", label: "Give the format a name", placeholder: "e.g. 'Rate My Fit — Strangers Edition'" },
              ],
            },
          ],
        },
        {
          slug: "the-first-two-seconds",
          title: "The First Two Seconds",
          minutes: 7,
          summary: "If the hook doesn't land, nothing after it matters.",
          blocks: [
            {
              type: "p",
              text: "People decide whether to keep watching almost immediately. Savi's hook is **visual**: a guy holding flowers walking toward a stranger. Your brain asks \"what's about to happen?\" before you've even thought about it. The best hooks work exactly like that. They create a question the viewer has to stay to get answered.",
            },
            {
              type: "framework",
              title: "Five hook types",
              steps: [
                { title: "Visual question", text: "Something on screen that makes people wonder what's going on. Flowers plus a stranger is one." },
                { title: "Stakes", text: "Tell them what's on the line: \"If she says no, I delete the account.\"" },
                { title: "Pattern interrupt", text: "Something they don't expect to see in their feed." },
                { title: "Promise", text: "Tell them what they'll get: \"The one line that works every time.\"" },
                { title: "Start mid-action", text: "Skip the intro. Open on the most interesting second." },
              ],
            },
            {
              type: "compare",
              left: {
                label: "Weak",
                items: ["\"Hey guys, welcome back…\"", "\"So today I wanted to…\"", "A slow pan of an empty room"],
              },
              right: {
                label: "Strong",
                items: ["Open mid-sentence with the stranger", "\"I gave a stranger $500 to…\"", "Text on screen that asks a question"],
              },
            },
            {
              type: "assignment",
              id: "a-ten-hooks",
              title: "Ten hooks, one video",
              steps: [
                "Pick one video idea.",
                "Write ten different hooks for it, using at least three of the five hook types.",
                "Choose your top two.",
                "Post the same video twice over two weeks, once with each hook, and compare the retention.",
              ],
            },
          ],
        },
        {
          slug: "film-with-what-you-have",
          title: "Film With What You Have",
          minutes: 6,
          summary: "A phone and a mic are enough. Here's the minimum setup and the rules for filming people.",
          blocks: [
            {
              type: "p",
              text: "You don't need a camera crew. Most of the biggest personal brands started on a phone. What you need is footage people can **hear clearly** and **follow easily.**",
            },
            {
              type: "list",
              items: [
                "**Phone:** shoot in 1080p or 4K at 30fps and clean the lens first.",
                "**Mic:** a cheap wireless clip mic is the best upgrade you can buy. People forgive bad video, but they won't sit through bad audio.",
                "**Light:** film facing the sun or a window, never with it behind the person.",
                "**A friend:** a second person filming lets you be in the moment instead of holding the camera.",
              ],
            },
            {
              type: "framework",
              title: "The street shot list",
              steps: [
                { title: "Wide", text: "The walk-up, so viewers see the setting and the stakes." },
                { title: "Medium", text: "The conversation, with both faces in frame." },
                { title: "Reaction", text: "Tight on the payoff moment. This is your thumbnail." },
                { title: "Cutaway", text: "Hands, flowers, details. It covers your edits." },
              ],
            },
            {
              type: "callout",
              tone: "warning",
              title: "Always get permission",
              text: "Before you post anyone's face, ask them. Blur or cut anyone who says no, and remove the video if someone asks you to later. A brand built on making people feel good can't afford even one person who feels used, and platforms will take your video down if you skip this.",
            },
          ],
        },
        {
          slug: "volume-and-consistency",
          title: "Volume and Consistency",
          minutes: 6,
          summary: "Posting is reps. A simple weekly system that keeps you going.",
          blocks: [
            {
              type: "p",
              text: "Posting works the same way approaching does. The first ones feel uncomfortable, and by the fiftieth it feels natural. **You can't think your way to a brand. You have to post your way there.** Most people quit before they've posted enough to see whether it works.",
            },
            {
              type: "framework",
              title: "The weekly loop",
              steps: [
                { title: "Film day", text: "Batch-film a whole week of content in one session. Momentum makes everything easier." },
                { title: "Edit day", text: "Edit everything in one sitting, using the same template each time." },
                { title: "Post daily", text: "Schedule it all. Posting shouldn't take any willpower." },
                { title: "Review day", text: "Check which videos held attention best and why, then do more of that next week." },
              ],
            },
            {
              type: "callout",
              tone: "tip",
              title: "Track one number",
              text: "Watch how much of each video people actually watch (retention), not views. Views depend on luck. Retention tells you whether the video was good.",
            },
            {
              type: "assignment",
              id: "a-two-weeks",
              title: "Your first 14 days",
              steps: [
                "Choose your posting days and stick to them for two weeks straight.",
                "Batch-film at least 7 videos in your first film session.",
                "Post every video using the format and hooks you designed.",
                "On day 14, write down your top 3 videos by retention and what they have in common.",
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 3
    {
      slug: "community",
      title: "Audience to Community",
      description: "Viewers watch a video. Fans follow a person.",
      lessons: [
        {
          slug: "viewers-into-fans",
          title: "Turning Viewers Into Fans",
          minutes: 6,
          summary: "Show the person behind the format, so they stay for you and not just the clips.",
          blocks: [
            {
              type: "p",
              text: "The format gets people in the door. What keeps them around is **you**: your opinions, what you've learned, your life off camera. The audience that follows the person is the one that turns up when you launch something.",
            },
            {
              type: "framework",
              title: "Entertain → Teach → Invite",
              steps: [
                { title: "Entertain", text: "The format content. It brings in new people." },
                { title: "Teach", text: "Break down why you do what you do. This course is the Teach layer of Savi's brand." },
                { title: "Invite", text: "Give people somewhere to go deeper: a community, a course, a newsletter." },
              ],
            },
            {
              type: "list",
              items: [
                "**Reply to comments** in your first hour after posting, every time.",
                "**Make content from comments.** It tells people you're listening.",
                "**Show the off-camera you** once a week: the setup, the misses, the real life.",
                "**Give your audience a name or an in-joke.** Belonging is what keeps people around.",
              ],
            },
            {
              type: "worksheet",
              id: "w-community",
              title: "Your community plan",
              prompts: [
                { id: "teach", label: "What could I teach from what I already do on camera?" },
                { id: "offcam", label: "What's one thing about my life off camera people would find interesting?" },
                { id: "home", label: "Where will I invite people to go deeper?", placeholder: "e.g. a Discord, a newsletter, a Whop community" },
              ],
            },
          ],
        },
      ],
    },

    // ───────────────────────────── MODULE 4
    {
      slug: "monetize-and-protect",
      title: "Monetize & Protect",
      description: "Sell what your content already proves, and protect the reputation that makes it work.",
      lessons: [
        {
          slug: "the-product-ladder",
          title: "The Product Ladder",
          minutes: 7,
          summary: "Free content, then products, with each step a natural extension of the brand.",
          blocks: [
            {
              type: "p",
              text: "The easiest product to sell is the one your content **already demonstrates.** Savi doesn't sell supplements or random merch. He sells confidence, because every video shows it. Viewers have watched it work a hundred times, so the course is the obvious next step.",
            },
            {
              type: "framework",
              title: "The ladder",
              steps: [
                { title: "Free content", text: "Short-form videos. They show what you can do and build trust at scale." },
                { title: "Free lead magnet", text: "A guide, checklist or mini-lesson in exchange for an email or a join." },
                { title: "Core product", text: "A course or community that teaches the whole system. This is where most revenue comes from." },
                { title: "Premium", text: "1:1 coaching, in-person events, done-with-you help. Fewer people, higher price." },
              ],
            },
            {
              type: "callout",
              tone: "rule",
              title: "Sell the transformation the content proves",
              text: "If a stranger watched ten of your videos, what would they assume you could teach them? That's your product.",
            },
            {
              type: "worksheet",
              id: "w-ladder",
              title: "Build your ladder",
              prompts: [
                { id: "proves", label: "What does my content prove I can do?" },
                { id: "magnet", label: "My free lead magnet" },
                { id: "core", label: "My core product and its price" },
                { id: "premium", label: "My premium offer (it's fine to leave this blank for now)" },
              ],
            },
          ],
        },
        {
          slug: "protect-the-brand",
          title: "Protect the Brand",
          minutes: 6,
          summary: "Reputation is the asset. The rules for keeping it, and your finished Brand Card.",
          blocks: [
            {
              type: "p",
              text: "A brand takes years to build and one clip to damage. Your reputation is the asset. The followers, views and revenue all depend on it.",
            },
            {
              type: "list",
              items: [
                "**Live your values on camera.** Respect is part of Savi's brand: when someone isn't interested, he respects it on camera, every time. Your values should be visible the same way.",
                "**Skip trends that don't fit who you are.** A viral video that confuses your audience costs you more than it brings in.",
                "**Don't copy.** Being inspired by someone is fine. Being a knockoff is a ceiling.",
                "**Handle hate calmly.** Never argue in the comments. Stay calm, or say nothing.",
                "**Never fake it.** Staged content always gets exposed eventually, and the brand goes with it.",
              ],
            },
            {
              type: "callout",
              tone: "tip",
              title: "Your Brand Card",
              text: "Everything you wrote in this course's worksheets fills in the card below. Screenshot it and keep it where you'll see it every time you film.",
            },
            {
              type: "brand-card",
              title: "My Brand Card",
              fields: [
                { label: "Who I am on camera", ref: "w-promise.who" },
                { label: "My promise", ref: "w-promise.get" },
                { label: "How people feel", ref: "w-promise.feel" },
                { label: "My signature", ref: "w-signature.pick" },
                { label: "My format", ref: "w-format.name" },
                { label: "The payoff", ref: "w-format.payoff" },
                { label: "My core product", ref: "w-ladder.core" },
              ],
            },
          ],
        },
      ],
    },
  ],
};
