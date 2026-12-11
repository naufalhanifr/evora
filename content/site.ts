// All site copy and links live here (PRD FR6). Copy is final, from vault 05 §6.1.

export const site = {
  url: "https://www.evora-studio.com",
  name: "Evora Studio",
  owner: "Naufal Hanif R",
  title: "Evora Studio — Naufal Hanif R., Product Designer",
  description:
    "Evora Studio designs and builds digital products: product design (UI/UX), web development and mobile app development. Based in Bekasi, Indonesia, available worldwide.",
  email: "naufalhanifr001@gmail.com",
  linkedin: "https://www.linkedin.com/in/naufalhaniframadhan",
  dribbble: "https://dribbble.com/naufalhanifr",
};

export const mailto = (subject?: string) =>
  `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

export const nav = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "Dribbble", href: "/#dribbble" },
];

export const home = {
  hero: "Digital products built around your users to solve business problems.",
  about: "Evora helps your business grow through digital products designed around the problems you need to solve.",
  howLabel: "How a project runs",
  howIntro: "Every project gets its own plan. These are the broad stages.",
  servicesTitle: "Choose one or combine them.",
  servicesIntro: "Each service page explains what is included, how the work runs and what it solves.",
  whyTitle: "Why work with Evora?",
  whyIntro: "Research, design and development aligned with your business objectives.",
  why: [
    { title: "Built on research", text: "Every decision starts with user research and clear user flows, so the product addresses real needs." },
    { title: "Business focused", text: "Every design decision is made to solve a real problem in your business, so the product works for you." },
    { title: "Scalable foundation", text: "A consistent design system allows new features to be added efficiently as the product grows." },
    { title: "Better usability", text: "Clear flows and familiar patterns help users complete tasks with confidence, supporting long-term retention." },
  ],
  workTitle: "Concept work.",
  dribbbleTitle: "Shots on Dribbble.",
  dribbbleLink: "See more on Dribbble",
  contactTitle: "Have a project in mind?",
  contactIntro: "Send a short description and your timeline.",
};

export type Step = { name: string; text: string };

export const steps: Step[] = [
  { name: "Discuss", text: "You share the idea: what it is, who it is for and what it should achieve." },
  { name: "Research", text: "Studying your users and the problem, then working out the right way to solve it." },
  { name: "Design", text: "Turning that solution into user flows and screens, so every step makes sense for your users." },
  { name: "Implementation", text: "Building the approved design into a working website, web app or mobile app, then launching it." },
];

export const comingSoon = {
  meta: "In progress",
  name: "Coming soon",
  text: "This case study is being written. It will be published here soon.",
};

// Blurred stand-in images for unpublished case studies (from Figma).
export const workImages = [
  "/images/work/blur-1.jpg",
  "/images/work/blur-2.jpg",
  "/images/shots/04-meeting-web.jpg",
  "/images/shots/01-cokpi.jpg",
];

// Order follows Figma (newest first) until the owner supplies view counts.
export const shots = [
  { title: "COKPI - Coffee Mobile App", src: "/images/shots/01-cokpi.jpg", href: "https://dribbble.com/shots/22604518-COKPI-Coffee-Mobile-App" },
  { title: "Calculator - Mobile App", src: "/images/shots/02-calculator.jpg", href: "https://dribbble.com/shots/22540646-Calculator-Mobile-App" },
  { title: "Fitness Mobile App", src: "/images/shots/03-fitness.jpg", href: "https://dribbble.com/shots/22486350-Fitness-Mobile-App" },
  { title: "Meeting - Web Version", src: "/images/shots/04-meeting-web.jpg", href: "https://dribbble.com/shots/22393674-Meeting-Web-Version" },
  { title: "Meeting - Mobile App", src: "/images/shots/05-meeting-mobile.jpg", href: "https://dribbble.com/shots/22346305-Meeting-Mobile-App" },
  { title: "Augmented Reality - Virtual Place", src: "/images/shots/06-augmented-reality.jpg", href: "https://dribbble.com/shots/22273472-Augmented-Reality-Virtual-Place" },
  { title: "Landing Page Travel - Mobile Version", src: "/images/shots/07-travel-mobile.jpg", href: "https://dribbble.com/shots/22218879-Landing-Page-Travel-Mobile-Version" },
  { title: "Jalan - Travel Landing Page", src: "/images/shots/08-jalan.jpg", href: "https://dribbble.com/shots/22168619-Jalan-Travel-Landing-Page" },
  { title: "Mobile Dating App", src: "/images/shots/09-dating-app.jpg", href: "https://dribbble.com/shots/22085730-Mobile-Dating-App" },
];

export type Service = {
  slug: string;
  number: string;
  name: string;
  summary: string;
  foot: string;
  lead: string;
  format: string;
  cover: string;
  deliverables: { title: string; text: string }[];
  problems: string[];
  steps: Step[];
  faq: { q: string; a: string }[];
};

export const services: Service[] = [
  {
    slug: "product-design",
    number: "01",
    name: "Product design (UI/UX)",
    summary: "Designing your product from research to screens around what your users need.",
    foot: "Research / Screens / Prototype",
    lead: "Research, user flows and screen design that turn an idea into a product people can use.",
    format: "Figma file and clickable prototype",
    cover: "[Service image · Product design]",
    deliverables: [
      { title: "User research", text: "Learn who uses the product and what they need from it." },
      { title: "User flows", text: "Map each step people take, before any screen is drawn." },
      { title: "Wireframes", text: "Agree the layout of every screen before visual detail is added." },
      { title: "UI design", text: "Final screens for desktop and mobile, consistent from page to page." },
      { title: "Prototype", text: "A clickable prototype to test with real users." },
      { title: "Developer handoff", text: "Specs and notes, so developers know exactly what to build." },
    ],
    problems: [
      "Users get lost or give up halfway through.",
      "Screens look different from one page to the next.",
      "Developers keep asking how a screen should behave.",
    ],
    steps: [
      ...steps.slice(0, 3),
      { name: "Handoff", text: "Specs, notes and the prototype handed to your developers." },
    ],
    faq: [
      { q: "What is needed to start?", a: "A short description of the idea, who it is for, and any existing screens or brand files." },
      { q: "Can the design be built too?", a: "Yes. Combine it with web development or mobile app development." },
      { q: "How is the price set?", a: "After the first discussion, based on the scope." },
      { q: "What if something needs to change?", a: "Changes are discussed and agreed before work continues." },
    ],
  },
  {
    slug: "web-development",
    number: "02",
    name: "Web development",
    summary: "Websites and web apps, designed and coded to work on any screen.",
    foot: "Design / Build / Launch",
    lead: "Websites and web apps, designed and coded to work on phones, tablets and desktops.",
    format: "Live website or web app, plus source code",
    cover: "[Service image · Web development]",
    deliverables: [
      { title: "Page and feature plan", text: "Decide which pages and features the product needs." },
      { title: "Design", text: "Screens designed and approved before any code is written." },
      { title: "Development", text: "Code built to match the approved design, fast and accessible." },
      { title: "Launch", text: "Hosting set up, domain connected and everything tested before going live." },
      { title: "Handover", text: "A short guide to editing the content, plus the full source code." },
    ],
    problems: [
      "The site is slow or breaks on phones.",
      "Updating a line of text needs a developer.",
      "The live site does not match the approved design.",
    ],
    steps,
    faq: [
      { q: "Can the content be edited without code?", a: "Yes. Text and images can be changed without touching code." },
      { q: "What is hosting?", a: "Hosting is where the site lives online. It is set up on your own account, so you keep control." },
      { q: "What is needed to start?", a: "A short description, your text and images if available, and the domain you want to use." },
      { q: "How is the price set?", a: "After the first discussion, based on the pages and features." },
    ],
  },
  {
    slug: "mobile-app-development",
    number: "03",
    name: "Mobile app development",
    summary: "iPhone and Android apps, from the first screens to a working app.",
    foot: "iPhone / Android / App",
    lead: "iPhone and Android apps, designed and developed from the first screens to a working app.",
    format: "Working app for iPhone and Android",
    cover: "[Service image · Mobile app development]",
    deliverables: [
      { title: "Platform check", text: "Follow how iPhone and Android apps each work, so the app feels familiar on both." },
      { title: "Screen design", text: "Every screen in the main journey, including empty, loading and error states." },
      { title: "Prototype", text: "A tap-through prototype to test before development starts." },
      { title: "App development", text: "The approved design built into a working app for iPhone and Android." },
    ],
    problems: [
      "There is an idea, but no app yet.",
      "The app feels different on iPhone and Android.",
      "Design files never turned into a working app.",
    ],
    steps,
    faq: [
      { q: "Are both iPhone and Android covered?", a: "Yes. Each one follows its own conventions instead of copying the other." },
      { q: "What is needed to start?", a: "A short description of the app, who it is for, and any screens or brand files." },
      { q: "How is the price set?", a: "After the first discussion, based on the screens and features." },
      { q: "What if something needs to change?", a: "Changes are discussed and agreed before work continues." },
    ],
  },
];

export const serviceCopy = {
  facts: { timeline: "Set per project", price: "Quoted after the first discussion" },
  howIntro: "Every project gets its own plan. These are the broad stages.",
  otherIntro: "Choose one or combine them.",
  ctaTitle: "Ask about this service.",
  ctaText: "The email opens with the service already in the subject line.",
};

export type Project = {
  slug: string;
  name: string;
  type: string;
  year: string;
  why: string;
  cover: string;
  problem: string;
  goal: string;
  steps: (Step & { time?: string })[];
  solution: { label: string; text: string }[];
  screens: { name: string; src?: string }[];
  lessons: { title: string; text: string }[];
};

// Case studies are written by the owner later (PRD FR3). Empty until then;
// the draft below only renders in `next dev` so the template can be checked.
export const projects: Project[] = [];

export const draftProject: Project = {
  slug: "template",
  name: "Project name",
  type: "Project type",
  year: "Year",
  why: "Why it was made: [one line]",
  cover: "[Cover image · Project name]",
  problem: "Problem statement. What is wrong today, and for whom.",
  goal: "Goal. What the project should achieve.",
  steps: [1, 2, 3, 4].map(() => ({ name: "Step name", text: "What happened in this step and what came out of it.", time: "Time frame" })),
  solution: [
    { label: "Approach", text: "How the project solves the problem." },
    { label: "Key decision", text: "The main design decision, and why." },
    { label: "Trade-off", text: "What was given up, and why." },
  ],
  screens: [1, 2, 3, 4, 5].map((n) => ({ name: `0${n} · Screen name` })),
  lessons: [1, 2, 3].map(() => ({ title: "Lesson title", text: "One or two sentences on what this project taught." })),
};

export const projectCopy = {
  processIntro: "The flow and workflow used for this project.",
  screensIntro: "A line on which screens are shown and where the full flow lives.",
  ctaTitle: "Planning a similar project?",
  ctaText: "Send a short description and your timeline.",
};
