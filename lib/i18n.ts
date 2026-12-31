// Languages of the website.
//
// English is the default and lives at the root (/about/, /news/…). Every other
// language lives under its own prefix (/es/about/, /es/news/…).
//
// To add a language (e.g. French):
//   1. add its code to `locales` below and remove it from `plannedLocales`;
//   2. add its interface texts to `dict` (anything missing falls back to English);
//   3. translate content into content/<type>/<code>/ (pages, projects, news…).
//      Anything not translated is shown in its original language with a note.

export type Lang = 'en' | 'es' | 'fr';

export const defaultLang: Lang = 'en';
export const locales: Lang[] = ['en', 'es'];
/** Languages shown greyed out in the language switcher until they are ready. */
export const plannedLocales: Lang[] = ['fr'];
/** Languages with a URL prefix (all but the default). */
export const prefixedLocales = locales.filter((l) => l !== defaultLang);

export const localeNames: Record<Lang, string> = { en: 'English', es: 'Español', fr: 'Français' };

/** Language names as written in each site language (for notes, filters and file labels). */
const languageNamesIn: Record<Lang, Record<Lang, string>> = {
  en: { en: 'English', es: 'Spanish', fr: 'French' },
  es: { en: 'inglés', es: 'español', fr: 'francés' },
  fr: { en: 'anglais', es: 'espagnol', fr: 'français' },
};
export function languageNames(lang: Lang): Record<Lang, string> {
  return languageNamesIn[lang] ?? languageNamesIn.en;
}
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** Capitalised language names for filters and labels. */
export function languageLabels(lang: Lang): Record<Lang, string> {
  const n = languageNames(lang);
  return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, cap(v)])) as Record<Lang, string>;
}
export const dateLocales: Record<Lang, string> = { en: 'en-GB', es: 'es', fr: 'fr-FR' };

export const isLang = (x: string): x is Lang => (locales as string[]).includes(x);

/** Path of a page in a language: lp('es', '/about/') → '/es/about/'. */
export const lp = (lang: Lang, path: string) => (lang === defaultLang ? path : `/${lang}${path}`);

/** Path without its language prefix: '/es/about/' → '/about/'. */
export function basePath(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/([a-z]{2})(\/.*|$)/);
  if (m && isLang(m[1]) && m[1] !== defaultLang) return { lang: m[1], path: m[2] || '/' };
  return { lang: defaultLang, path: pathname || '/' };
}

/**
 * Metadata links between language versions of a page (hreflang), for search engines.
 * `translatedIn` lists the languages in which this page really has its own text;
 * by default, every language (interface pages, institutional pages).
 */
export function alternates(lang: Lang, path: string, translatedIn: Lang[] = locales) {
  const own = translatedIn.includes(lang);
  const languages: Record<string, string> = {};
  for (const l of translatedIn) languages[l] = lp(l, path);
  if (translatedIn.includes(defaultLang)) languages['x-default'] = path;
  // A page shown in a language it has no text in points search engines to the original.
  return { canonical: own ? lp(lang, path) : lp(translatedIn[0] ?? defaultLang, path), languages };
}

export function formatDate(iso: string, lang: Lang = defaultLang, monthOnly = false) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString(dateLocales[lang], {
    ...(monthOnly ? {} : { day: 'numeric' as const }),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const en = {
  siteDescription: 'An international coalition of civil society organisations working for financial transparency.',
  skip: 'Skip to content',
  menu: 'Menu',
  search: 'Search',
  language: 'Language',
  comingSoon: 'version coming soon',
  homeLabel: 'Financial Transparency Coalition, home',

  nav: {
    about: {
      label: 'About us',
      intro: 'An international coalition of civil society organisations that sees transparency as a transformative force.',
      links: [
        ['Who we are', '/about/', 'Vision, mission and approach'],
        ['Strategy 2026–2030', '/about/strategy/', 'Ending the era of secrecy'],
        ['Members and allies', '/about/members/', 'Organisations across the Global South and North'],
        ['Secretariat and governance', '/about/secretariat/', 'Team, board and how decisions are made'],
      ],
    },
    work: {
      label: 'Our work',
      intro: 'Research and advocacy organised around the ABC-DEFG of financial transparency.',
      links: [
        ['Global Charter (ABC-DEFG)', '/our-work/global-charter/', 'Seven pillars of financial transparency'],
        ["People's Fiscal Monitor", '/our-work/peoples-fiscal-monitor/', 'Transparency to fund care and social protection'],
        ['Financial Secrets of Natural Resources', '/our-work/financial-secrets-of-natural-resources/', 'Illicit flows in fisheries, forestry and mining'],
        ['Rights-Based Economy', '/our-work/rights-based-economy/', 'Economic policy from a human rights perspective'],
        ['Global advocacy', '/our-work/global-advocacy/', 'UN Tax Convention, IMF and World Bank, FfD and more'],
      ],
    },
    latest: {
      label: 'Latest',
      intro: 'News, statements and events from the coalition and its members.',
      links: [
        ['News', '/news/', 'Statements, analysis and updates'],
        ['Events', '/events/', 'Upcoming and past events'],
      ],
    },
    resources: {
      label: 'Resources',
      intro: 'Reports, briefings and materials to use in research and advocacy.',
      links: [
        ['Reports', '/publications/?type=report', 'Research and studies by the coalition and its members'],
        ['Briefings', '/publications/?type=briefing', 'Short analyses and policy briefs'],
        ['Submissions and letters', '/publications/?type=submission', 'Positions to international processes'],
        ['All publications', '/publications/', 'Search and filter the full library'],
      ],
    },
  },

  footer: {
    about: 'About us', whoWeAre: 'Who we are', strategy: 'Strategy 2026–2030', members: 'Members and allies',
    resources: 'Resources', publications: 'Publications', news: 'News', events: 'Events',
    contact: 'Contact', contactUs: 'Contact us', brand: 'Brand and media kit', privacy: 'Privacy policy',
  },

  home: {
    eyebrow: 'Strategy 2026–2030',
    title: 'Ending the era of secrecy',
    lead: 'Our vision is a world where we know who owns what, where and how, and whether they meet their tax obligations.',
    readStrategy: 'Read the strategy',
    charter: 'The Global Charter',
    news: 'News',
    allNews: 'All news',
    publications: 'Latest publications',
    allPublications: 'All publications',
    charterEyebrow: 'Global Charter on Financial Transparency',
    charterTitle: 'The ABC-DEFG of financial transparency',
    charterLead: 'Seven policy proposals to end financial secrecy, which we call on all States, regional and international bodies to adopt.',
    workEyebrow: 'Our work',
    workTitle: "Building knowledge to build people's power",
    learnMore: 'Learn more',
    newsletterTitle: 'Stay informed',
    newsletterLead: 'Our newsletter brings new research, events and advocacy updates from across the coalition.',
  },

  pillars: [
    ['A', 'Automatic exchange of information'],
    ['B', 'Beneficial owners'],
    ['C', 'Country-by-country reporting'],
    ['D', 'Data access and whistleblowers'],
    ['E', 'Enabler professionals'],
    ['F', 'Finance industry transparency'],
    ['G', 'Global Asset Registry'],
  ] as [string, string][],

  eyebrows: { about: 'About us', work: 'Our work', latest: 'Latest', resources: 'Resources', event: 'Event' },

  pages: {
    ourWorkTitle: "Building knowledge to build people's power",
    ourWorkSummary: 'Research and advocacy organised around the ABC-DEFG of financial transparency.',
    publicationsTitle: 'Publications',
    publicationsSummary: 'Reports, studies, briefings and statements from the coalition.',
    newsTitle: 'News',
    newsSummary: 'Statements, analysis and updates from the coalition and its members.',
    newsEmpty: 'News will be published here soon.',
    eventsTitle: 'Events',
    eventsSummary: 'Events organised by the coalition and its members.',
    upcoming: 'Upcoming',
    noUpcoming: 'No upcoming events at the moment.',
    past: 'Past events',
    allEvents: '← All events',
    searchTitle: 'Search',
  },

  filters: {
    search: 'Search', placeholder: 'Title or keyword', type: 'Type', allTypes: 'All types',
    project: 'Project', allProjects: 'All projects', language: 'Language', allLanguages: 'All languages',
    year: 'Year', allYears: 'All years',
    item: 'item', items: 'items', publication: 'publication', publicationsWord: 'publications',
    showMore: 'Show more', left: 'left',
  },

  publication: {
    download: 'Download', published: 'Published', project: 'Project', charter: 'Global Charter',
    coverOf: 'Cover of', alsoIn: 'Also available in',
  },

  notes: {
    archive: 'From the FTC archive. This page was migrated from the previous website.',
    eventArchive: 'From the FTC archive. This page was migrated from the previous website.',
    onlyIn: 'This page is only available in',
    inLanguage: 'In',
  },

  searchPage: {
    label: 'Search the website', placeholder: 'e.g. beneficial ownership', results: 'results',
    kinds: { publication: 'Publication', news: 'News', work: 'Our work' },
  },

  notFound: {
    title: 'Page not found',
    summary: 'The page you are looking for may have moved with our new website.',
    home: 'Go to the home page', publications: 'Browse publications', search: 'Search',
  },

  newsletter: { email: 'Email address', placeholder: 'Your email address', subscribe: 'Subscribe', soon: 'Sign-up will be enabled soon' },

  publicationTypes: {
    report: 'Report', briefing: 'Briefing', submission: 'Submission or letter', strategy: 'Strategy',
    statement: 'Statement', factsheet: 'Factsheet', newsletter: 'Newsletter', infographic: 'Infographic', webinar: 'Webinar',
  } as Record<string, string>,

  newsKinds: { news: 'News', statement: 'Press release', blog: 'Blog', 'op-ed': 'Op-ed', video: 'Video' } as Record<string, string>,
};

export type Dict = typeof en;

const es: Dict = {
  siteDescription: 'Una coalición internacional de organizaciones de la sociedad civil que trabaja por la transparencia financiera.',
  skip: 'Ir al contenido',
  menu: 'Menú',
  search: 'Buscar',
  language: 'Idioma',
  comingSoon: 'versión próximamente',
  homeLabel: 'Financial Transparency Coalition, inicio',

  nav: {
    about: {
      label: 'Quiénes somos',
      intro: 'Una coalición internacional de organizaciones de la sociedad civil que ve en la transparencia una fuerza transformadora.',
      links: [
        ['Quiénes somos', '/about/', 'Visión, misión y enfoque'],
        ['Estrategia 2026–2030', '/about/strategy/', 'Poner fin a la era del secreto'],
        ['Miembros y aliados', '/about/members/', 'Organizaciones del Sur y del Norte Global'],
        ['Secretaría y gobernanza', '/about/secretariat/', 'Equipo, órganos de gobierno y toma de decisiones'],
      ],
    },
    work: {
      label: 'Nuestro trabajo',
      intro: 'Investigación e incidencia organizadas en torno al ABC-DEFG de la transparencia financiera.',
      links: [
        ['Carta Global (ABC-DEFG)', '/our-work/global-charter/', 'Siete pilares de la transparencia financiera'],
        ['Monitor Fiscal de los Pueblos', '/our-work/peoples-fiscal-monitor/', 'Transparencia para financiar los cuidados y la protección social'],
        ['Secretos financieros de los recursos naturales', '/our-work/financial-secrets-of-natural-resources/', 'Flujos ilícitos en la pesca, la actividad forestal y la minería'],
        ['Economía basada en derechos', '/our-work/rights-based-economy/', 'La política económica desde una perspectiva de derechos humanos'],
        ['Incidencia global', '/our-work/global-advocacy/', 'Convención Tributaria de la ONU, FMI y Banco Mundial, FpD y más'],
      ],
    },
    latest: {
      label: 'Actualidad',
      intro: 'Noticias, declaraciones y eventos de la coalición y sus miembros.',
      links: [
        ['Noticias', '/news/', 'Declaraciones, análisis y novedades'],
        ['Eventos', '/events/', 'Próximos eventos y eventos anteriores'],
      ],
    },
    resources: {
      label: 'Recursos',
      intro: 'Informes, notas de política y materiales para la investigación y la incidencia.',
      links: [
        ['Informes', '/publications/?type=report', 'Investigaciones y estudios de la coalición y sus miembros'],
        ['Notas de política', '/publications/?type=briefing', 'Análisis breves y notas de política'],
        ['Aportes y cartas', '/publications/?type=submission', 'Posiciones ante procesos internacionales'],
        ['Todas las publicaciones', '/publications/', 'Buscar y filtrar toda la biblioteca'],
      ],
    },
  },

  footer: {
    about: 'Quiénes somos', whoWeAre: 'Quiénes somos', strategy: 'Estrategia 2026–2030', members: 'Miembros y aliados',
    resources: 'Recursos', publications: 'Publicaciones', news: 'Noticias', events: 'Eventos',
    contact: 'Contacto', contactUs: 'Contáctanos', brand: 'Identidad visual y prensa', privacy: 'Política de privacidad',
  },

  home: {
    eyebrow: 'Estrategia 2026–2030',
    title: 'Poner fin a la era del secreto',
    lead: 'Nuestra visión es un mundo en el que sepamos quién es dueño de qué, dónde y cómo, y si cumple con sus obligaciones tributarias.',
    readStrategy: 'Leer la estrategia',
    charter: 'La Carta Global',
    news: 'Noticias',
    allNews: 'Todas las noticias',
    publications: 'Últimas publicaciones',
    allPublications: 'Todas las publicaciones',
    charterEyebrow: 'Carta Global por la Transparencia Financiera',
    charterTitle: 'El ABC-DEFG de la transparencia financiera',
    charterLead: 'Siete propuestas de política para poner fin al secreto financiero, que instamos a adoptar a todos los Estados y organismos regionales e internacionales.',
    workEyebrow: 'Nuestro trabajo',
    workTitle: 'Construir conocimiento para construir el poder de los pueblos',
    learnMore: 'Saber más',
    newsletterTitle: 'Mantente al día',
    newsletterLead: 'Nuestro boletín reúne nuevas investigaciones, eventos y novedades de incidencia de toda la coalición.',
  },

  pillars: [
    ['A', 'Intercambio automático de información'],
    ['B', 'Beneficiarios finales'],
    ['C', 'Informes país por país'],
    ['D', 'Acceso a datos y protección de denunciantes'],
    ['E', 'Profesionales facilitadores'],
    ['F', 'Transparencia de la industria financiera'],
    ['G', 'Registro Global de Activos'],
  ],

  eyebrows: { about: 'Quiénes somos', work: 'Nuestro trabajo', latest: 'Actualidad', resources: 'Recursos', event: 'Evento' },

  pages: {
    ourWorkTitle: 'Construir conocimiento para construir el poder de los pueblos',
    ourWorkSummary: 'Investigación e incidencia organizadas en torno al ABC-DEFG de la transparencia financiera.',
    publicationsTitle: 'Publicaciones',
    publicationsSummary: 'Informes, estudios, notas de política y declaraciones de la coalición.',
    newsTitle: 'Noticias',
    newsSummary: 'Declaraciones, análisis y novedades de la coalición y sus miembros.',
    newsEmpty: 'Pronto publicaremos noticias aquí.',
    eventsTitle: 'Eventos',
    eventsSummary: 'Eventos organizados por la coalición y sus miembros.',
    upcoming: 'Próximos eventos',
    noUpcoming: 'Por el momento no hay eventos programados.',
    past: 'Eventos anteriores',
    allEvents: '← Todos los eventos',
    searchTitle: 'Buscar',
  },

  filters: {
    search: 'Buscar', placeholder: 'Título o palabra clave', type: 'Tipo', allTypes: 'Todos los tipos',
    project: 'Proyecto', allProjects: 'Todos los proyectos', language: 'Idioma', allLanguages: 'Todos los idiomas',
    year: 'Año', allYears: 'Todos los años',
    item: 'resultado', items: 'resultados', publication: 'publicación', publicationsWord: 'publicaciones',
    showMore: 'Ver más', left: 'restantes',
  },

  publication: {
    download: 'Descargar', published: 'Fecha de publicación', project: 'Proyecto', charter: 'Carta Global',
    coverOf: 'Portada de', alsoIn: 'También disponible en',
  },

  notes: {
    archive: 'Del archivo del FTC. Esta página proviene del sitio web anterior.',
    eventArchive: 'Del archivo del FTC. Esta página proviene del sitio web anterior.',
    onlyIn: 'Esta página solo está disponible en',
    inLanguage: 'En',
  },

  searchPage: {
    label: 'Buscar en el sitio', placeholder: 'p. ej., beneficiarios finales', results: 'resultados',
    kinds: { publication: 'Publicación', news: 'Noticia', work: 'Nuestro trabajo' },
  },

  notFound: {
    title: 'Página no encontrada',
    summary: 'Es posible que la página que buscas haya cambiado de lugar con nuestro nuevo sitio web.',
    home: 'Ir al inicio', publications: 'Ver publicaciones', search: 'Buscar',
  },

  newsletter: { email: 'Correo electrónico', placeholder: 'Tu correo electrónico', subscribe: 'Suscribirme', soon: 'La suscripción estará disponible pronto' },

  publicationTypes: {
    report: 'Informe', briefing: 'Nota de política', submission: 'Aporte o carta', strategy: 'Estrategia',
    statement: 'Declaración', factsheet: 'Ficha informativa', newsletter: 'Boletín', infographic: 'Infografía', webinar: 'Seminario web',
  },

  newsKinds: { news: 'Noticia', statement: 'Comunicado de prensa', blog: 'Blog', 'op-ed': 'Columna de opinión', video: 'Video' },
};

const dict: Partial<Record<Lang, Dict>> = { en, es };

/** Interface texts of a language (falls back to English). */
export const t = (lang: Lang): Dict => dict[lang] ?? en;

/** Main menu of a language, with each link already pointing to that language. */
export function getMenu(lang: Lang) {
  const d = t(lang);
  return (Object.keys(d.nav) as (keyof Dict['nav'])[]).map((id) => ({
    id,
    label: d.nav[id].label,
    intro: d.nav[id].intro,
    links: d.nav[id].links.map(([label, href, desc]) => ({ label, href: lp(lang, href), desc })),
  }));
}
