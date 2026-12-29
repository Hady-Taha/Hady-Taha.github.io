/**
 * المحتوى العربي. Arabic content, the same shape as content.en.js.
 *
 * A translation of the English file, which holds the facts from Hady's profile.
 * Product, company and technology names stay in Latin script on purpose.
 * The PLACEHOLDER fields are the same as in the English file.
 */
export default {
  name: 'هادي طه',
  role: 'مهندس برمجيات',

  // The large statement in the hero, in Hady's own Arabic wording. Remove it to show the name instead.
  // Each "|" marks a place where the line may break; it never breaks anywhere else.
  heroLine: 'حلولًا تقنية | تبدأ من فكرتك | وتنمو مع | طموحك',
  // Words of that statement to set quieter, so the others carry it.
  heroQuiet: ['من', 'مع'],
  // Words of that statement to set in the accent colour.
  heroAccent: ['تقنية'],

  description:
    'هادي طه مهندس برمجيات يبني أنظمة خلفية وواجهات REST API ومنصات ويب. مشاريع مختارة، الخبرة، ووسائل التواصل.',

  tagline:
    'أنا هادي طه. مهندس برمجيات أبني منتجات SaaS قابلة للتوسّع وواجهات برمجية وتطبيقات ويب.',

  experienceLength: '3 سنوات',

  // PLACEHOLDER
  email: 'your.email@example.com',

  // PLACEHOLDER: LinkedIn only.
  socials: [
    { label: 'LinkedIn', href: '#' },
    { label: 'GitHub', href: 'https://github.com/Hady-Taha' },
  ],

  about: {
    statement: 'ثلاث سنوات في بناء برمجيات يعتمد عليها الناس، منها منصة تخدم أكثر من 200,000 مستخدم.',
    stats: [
      { value: '3', suffix: '', label: 'سنوات من الخبرة' },
      { value: '200', suffix: 'K+', label: 'مستخدم على منصة واحدة' },
      { value: '20', suffix: '+', label: 'منصة تعليمية' },
      { value: '2', suffix: '', label: 'دولتان: مصر والجزائر' },
    ],
  },

  projects: [
    {
      title: 'منصات تعليمية',
      kind: 'مصر والجزائر',
      category: 'مصر والجزائر',
      summary: 'منصات تعمل فعلياً لمعلمين ومؤسسات تعليمية في مصر والجزائر، بعضها بُني من الصفر.',
      fact: { value: '20+', label: 'منصة في بيئة الإنتاج' },
      points: [
        'إدارة الطلاب والمعلمين',
        'إدارة المحتوى التعليمي',
        'أنظمة خلفية وواجهات REST API مخصّصة',
        'عام مع معلم الكيمياء خالد صقر',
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
      kind: 'منصة SaaS للفيديو حسب الطلب',
      category: 'فيديو',
      href: 'https://www.amaan-stream.com/',
      image: '/amaan-stream.jpg',
      summary:
        'منصة SaaS لاستضافة الفيديو ومعالجته وتوصيله بأمان. أبني الخلفية التي تربط التخزين والتوصيل والمصادقة وإدارة العملاء.',
      fact: { value: 'HLS + DRM', label: 'توصيل آمن للفيديو' },
      points: [
        'بث HLS عبر CDN',
        'DRM باستخدام Widevine و FairPlay',
        'رفع ملفات الفيديو الكبيرة',
        'تخزين وبث خاص بكل عميل',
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

  // The list is hidden while this is empty. Each entry: { title, type, summary, href }.
  archive: [],

  experienceHeadline: 'ثلاث سنوات من العمل الحر على أنظمة حقيقية.',
  experienceNote: '3 سنوات، عمل حر',

  experience: [
    {
      period: 'عمل حر',
      role: 'مهندس برمجيات',
      company: 'EasyTech',
      summary: 'بناء وصيانة تطبيقات الويب والأنظمة الخلفية.',
      highlights: [
        'أنظمة خلفية وواجهات REST API باستخدام Django و DRF',
        'تصميم قواعد البيانات على PostgreSQL و Redis',
        'الربط مع خدمات خارجية',
        'معالجة مشكلات الإنتاج وتحسين الأداء',
        'منتجات SaaS وأنظمة تعليمية وتجارية',
      ],
    },
    {
      period: 'عمل حر',
      role: 'تطوير ويب متكامل',
      company: 'مشاريع مستقلة',
      summary: 'مواقع ومنصات بُنيت كاملةً، من المتطلبات وتصميم قاعدة البيانات إلى الواجهة الأمامية.',
      highlights: [
        'منصات تعليمية',
        'أنظمة إدارة الطلاب والمعلمين',
        'مواقع تجارة إلكترونية',
        'منصات أسئلة وأجوبة',
        'تطبيقات مخصّصة للأعمال',
      ],
    },
  ],

  // PLACEHOLDER: add `place` to the degree when you want it shown.
  education: [
    { kind: 'التعليم', title: 'درجة البكالوريوس' },
    {
      kind: 'التدريس',
      title: 'Google Developer Student Clubs',
      place: 'جامعة السويس',
      summary: 'شرحتُ لطلاب الجامعة Python و Django و Bootstrap و PostgreSQL وأساسيات الويب.',
    },
    {
      kind: 'التدريس',
      title: 'محاضرات في البرمجة',
      place: 'معهد تعليمي، بإشراف د. نبيل',
    },
  ],

  contact: {
    headline: 'لنبنِ معاً شيئاً يُعتمد عليه.',
  },

  ui: {
    skip: 'انتقل إلى المحتوى',
    menu: 'القائمة',
    close: 'إغلاق',
    themeToLight: 'التبديل إلى الوضع الفاتح',
    themeToDark: 'التبديل إلى الوضع الداكن',
    nav: { about: 'نبذة', work: 'المشاريع', experience: 'الخبرة', contact: 'تواصل' },
    hero: {
      role: 'الدور',
      experience: 'الخبرة',
      contact: 'تواصل معي',
      work: 'عرض المشاريع',
      scroll: 'مرّر',
    },
    about: { title: 'نبذة' },
    work: {
      title: 'مشاريع مختارة',
      note: 'دراسات حالة',
      figure: 'شكل',
      view: 'زيارة المشروع',
      preview: 'معاينة',
      highlights: 'أبرز الجوانب',
      stack: 'التقنيات',
      examples: 'أمثلة حيّة',
      archive: 'أعمال أخرى',
    },
    experience: { title: 'الخبرة', education: 'التعليم والتدريس' },
    contact: {
      title: 'تواصل',
      hello: 'راسلني',
      write: 'اكتب لي',
      copy: 'نسخ',
      copied: 'تم النسخ',
      elsewhere: 'حسابات أخرى',
      built: 'بُني باستخدام Vue و Tailwind CSS و GSAP',
      top: 'العودة إلى الأعلى',
    },
  },
}
