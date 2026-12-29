/**
 * English content. The Arabic counterpart is content.ar.js, with the same shape.
 *
 * Everything here comes from Hady's own profile, kept short on purpose: the
 * page should read in seconds. Nothing is invented. Where a detail was not
 * supplied (email, profile links, university) there is a PLACEHOLDER comment,
 * and the field is left empty or generic.
 *
 * The layout adapts on its own: the hero statement wraps to any text, and
 * lists grow and shrink with their arrays.
 */
export default {
  name: 'Hady Taha',
  role: 'Software Engineer',

  // The large statement in the hero. Remove it to show the name there instead.
  heroLine: 'Building Technology That Moves Businesses Forward',
  // Words of that statement to set quieter, so the others carry it.
  heroQuiet: ['that'],
  // Words of that statement to set in the accent colour.
  heroAccent: ['technology'],

  // Used for the browser tab, search engines and link previews.
  description:
    'Hady Taha is a software engineer building backend systems, REST APIs and web platforms. Featured projects, experience and contact.',

  // The introduction in the hero. Keep it to a line or two.
  tagline:
    "I'm Hady Taha. I'm a Software Engineer building scalable SaaS products, APIs, and web applications.",

  experienceLength: '3 years',

  // PLACEHOLDER: replace with your real address.
  email: 'your.email@example.com',

  // PLACEHOLDER: replace LinkedIn's '#' with your profile URL.
  socials: [
    { label: 'LinkedIn', href: '#' },
    { label: 'GitHub', href: 'https://github.com/Hady-Taha' },
  ],

  about: {
    // Large statement that lights up word by word as it scrolls into view.
    statement:
      'Three years building software people depend on, including a platform that serves more than 200,000 users.',
    // Only figures stated in the profile.
    stats: [
      { value: '3', suffix: '', label: 'Years of experience' },
      { value: '200', suffix: 'K+', label: 'Users on one platform' },
      { value: '20', suffix: '+', label: 'Educational platforms' },
      { value: '2', suffix: '', label: 'Countries: Egypt and Algeria' },
    ],
  },

  /**
   * Featured projects. Each is one screen: artwork, two sentences, one headline
   * fact, a few key points and the stack.
   *
   * `cover` picks one of the built-in animated artworks: 'orbit' | 'bars' |
   * 'flow' | 'stack'. To use a screenshot instead, add `image: '/my-project.jpg'`
   * (a 16:10 file in the public folder); it shows in a window in place of the artwork.
   *
   * Optional: `fact`, `points`, `stack`, and `href` (a public link; the cover
   * then opens it). For a group of sites, list `examples: [{ href, image }]`:
   * each is linked by its address, and up to six with an `image` (16:9)
   * appear on the cover.
   */
  projects: [
    {
      title: 'Educational Platforms',
      kind: 'Egypt and Algeria',
      category: 'Egypt & Algeria',
      summary:
        'Production platforms for teachers and educational businesses in Egypt and Algeria, some built from scratch.',
      fact: { value: '20+', label: 'Platforms in production' },
      points: [
        'Student and teacher management',
        'Educational content management',
        'Custom backends and REST APIs',
        'A year with chemistry teacher Khaled Sakr',
      ],
      examples: [
        { href: 'https://www.mahmoud-abozaid.com/', image: '/edu-mahmoud-abozaid.jpg' },
        { href: 'https://fahem-edu.com/', image: '/edu-fahem.jpg' },
        { href: 'https://mahmoud-elgharabawy.com/', image: '/edu-mahmoud-elgharabawy.jpg' },
        { href: 'https://nassef-youssef.com/', image: '/edu-nassef-youssef.jpg' },
        { href: 'https://stemverse-edu.com/', image: '/edu-stemverse.jpg' },
        { href: 'https://herr-salah-sami.com/', image: '/edu-herr-salah-sami.jpg' },
      ],
      cover: 'orbit',
    },
    {
      title: 'Amaan Stream',
      kind: 'Video-on-demand SaaS platform',
      category: 'Video',
      href: 'https://www.amaan-stream.com/',
      image: '/amaan-stream.jpg',
      summary:
        'A SaaS platform for video hosting, processing and secure delivery. I build the backend that joins storage, delivery, authentication and customer management.',
      fact: { value: 'HLS + DRM', label: 'Secure video delivery' },
      points: [
        'HLS streaming over CDN',
        'DRM with Widevine and FairPlay',
        'Large video uploads',
        'Per-customer storage and streaming',
      ],
      stack: [
        'Python',
        'Django',
        'Django REST Framework',
        'PostgreSQL',
        'Redis',
        'Cloudflare R2',
        'Bunny Stream',
        'HLS',
        'Shaka Player',
        'Widevine',
        'FairPlay',
      ],
      cover: 'flow',
    },
  ],

  // Further work, listed under the case studies. The list is hidden while this is empty.
  // Each entry: { title, type, summary (optional), href (optional) }.
  archive: [],

  experienceHeadline: 'Three years of freelance work on production systems.',
  // Shown in the section header.
  experienceNote: '3 years, freelance',

  experience: [
    {
      period: 'Freelance',
      role: 'Software Engineer',
      company: 'EasyTech',
      summary: 'Building and maintaining web applications and backend systems.',
      highlights: [
        'Backends and REST APIs with Django and DRF',
        'Database design on PostgreSQL and Redis',
        'Third-party service integrations',
        'Production debugging and performance',
        'SaaS, educational and business systems',
      ],
    },
    {
      period: 'Freelance',
      role: 'Full-Stack Development',
      company: 'Independent projects',
      summary: 'Websites and platforms built end to end, from requirements and database design to the frontend.',
      highlights: [
        'Educational platforms',
        'Student and teacher management systems',
        'E-commerce websites',
        'Question-and-answer platforms',
        'Custom business applications',
      ],
    },
  ],

  // PLACEHOLDER: add `place` (university, faculty, year) to the degree when you want it shown.
  education: [
    { kind: 'Education', title: "Bachelor's degree" },
    {
      kind: 'Teaching',
      title: 'Google Developer Student Clubs',
      place: 'Suez University',
      summary: 'Taught Python, Django, Bootstrap, PostgreSQL and web fundamentals to university students.',
    },
    {
      kind: 'Teaching',
      title: 'Programming lectures',
      place: 'Educational institute, under Dr. Nabil',
    },
  ],

  contact: {
    headline: "Let's build something reliable.",
  },

  // Interface wording: navigation, buttons, captions.
  ui: {
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    nav: { about: 'About', work: 'Projects', experience: 'Experience', contact: 'Contact' },
    hero: {
      role: 'Role',
      experience: 'Experience',
      contact: 'Get in touch',
      work: 'View projects',
      scroll: 'Scroll',
    },
    about: { title: 'About' },
    work: {
      title: 'Featured projects',
      note: 'Case studies',
      figure: 'Fig.',
      view: 'Visit project',
      preview: 'preview',
      highlights: 'Highlights',
      stack: 'Stack',
      examples: 'Live examples',
      archive: 'More work',
    },
    experience: { title: 'Experience', education: 'Education and teaching' },
    contact: {
      title: 'Contact',
      hello: 'Say hello',
      write: 'Write to me',
      copy: 'Copy',
      copied: 'Copied',
      elsewhere: 'Elsewhere',
      built: 'Built with Vue, Tailwind CSS and GSAP',
      top: 'Back to top',
    },
  },
}
