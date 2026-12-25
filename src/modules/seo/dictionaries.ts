import type { SupportedLocale } from "./types";

export interface SeoLocaleDictionary {
  localeLabel: string;
  htmlLang: string;
  nav: {
    home: string;
    lives: string;
    categories: string;
    creators: string;
    login: string;
  };
  home: {
    seoTitle: string;
    metaDescription: string;
    h1: string;
    subtitle: string;
    featuredHeading: string;
    exploreCta: string;
    previewBadge: string;
  };
  lives: {
    seoTitle: string;
    metaDescription: string;
    h1: string;
    subtitle: string;
    emptyState: string;
  };
  categories: {
    seoTitle: string;
    metaDescription: string;
    h1: string;
    subtitle: string;
    emptyState: string;
  };
  creators: {
    seoTitle: string;
    metaDescription: string;
    h1: string;
    subtitle: string;
    emptyState: string;
  };
  compliance: {
    adultWarning: string;
    fallbackNotice: string;
  };
}

export const SEO_DICTIONARIES: Record<SupportedLocale, SeoLocaleDictionary> = {
  "pt-BR": {
    localeLabel: "Português (BR)",
    htmlLang: "pt-BR",
    nav: {
      home: "Início",
      lives: "Lives",
      categories: "Categorias",
      creators: "Criadores",
      login: "Entrar",
    },
    home: {
      seoTitle: "LivesFans Brasil — Transmissões ao Vivo Exclusivas (18+)",
      metaDescription:
        "Descubra transmissões ao vivo para adultos no Brasil, teste 60 segundos gratuitos e assine apenas as lives que desejar com PIX ou cartão.",
      h1: "Transmissões ao vivo selecionadas com experiência premium.",
      subtitle:
        "Experimente 60 segundos gratuitos em cada transmissão e assine apenas as lives que desejar.",
      featuredHeading: "Destaques ao Vivo",
      exploreCta: "Explorar catálogo completo",
      previewBadge: "Prévia 60s grátis",
    },
    lives: {
      seoTitle: "Catálogo de Lives ao Vivo (18+) — LivesFans",
      metaDescription:
        "Explore transmissões ao vivo em alta definição no LivesFans, com prévia gratuita de 60 segundos e acesso individual.",
      h1: "Catálogo de Lives ao Vivo",
      subtitle:
        "Transmissões verificadas com acesso individual por passe ou assinatura.",
      emptyState: "Nenhuma transmissão publicada neste idioma no momento.",
    },
    categories: {
      seoTitle: "Categorias de Lives ao Vivo — LivesFans",
      metaDescription:
        "Navegue pelas categorias oficiais do LivesFans e descubra transmissões ao vivo por estilo e formato.",
      h1: "Categorias de Transmissões",
      subtitle:
        "Encontre transmissões organizadas por categoria e disponibilidade.",
      emptyState: "Nenhuma categoria disponível no momento.",
    },
    creators: {
      seoTitle: "Criadores Verificados — LivesFans",
      metaDescription:
        "Conheça os criadores verificados no LivesFans e acompanhe suas transmissões ao vivo exclusivas.",
      h1: "Criadores na Plataforma",
      subtitle: "Perfis verificados com transmissões ao vivo autorizadas.",
      emptyState:
        "Os perfis públicos de criadores estão sendo preparados e verificados.",
    },
    compliance: {
      adultWarning: "Conteúdo exclusivo para maiores de 18 anos.",
      fallbackNotice:
        "Conteúdo exibido em idioma de origem por ausência de tradução editorial completa.",
    },
  },
  en: {
    localeLabel: "English",
    htmlLang: "en",
    nav: {
      home: "Home",
      lives: "Live Streams",
      categories: "Categories",
      creators: "Creators",
      login: "Sign In",
    },
    home: {
      seoTitle: "LivesFans — Exclusive Adult Live Streams by Subscription (18+)",
      metaDescription:
        "Discover curated 18+ live broadcasts worldwide, preview 60 seconds for free, and subscribe individually to the live streams you choose.",
      h1: "Curated live broadcasts with a premium viewing experience.",
      subtitle:
        "Preview 60 seconds for free on every live stream and subscribe only to the broadcasts you want.",
      featuredHeading: "Featured Live Streams",
      exploreCta: "Explore full catalog",
      previewBadge: "60s free preview",
    },
    lives: {
      seoTitle: "Live Streams Catalog (18+) — LivesFans",
      metaDescription:
        "Browse published adult live streams on LivesFans with a 60-second free preview and individual subscription passes.",
      h1: "Live Streams Catalog",
      subtitle:
        "Verified broadcasts with individual pass and recurring access.",
      emptyState: "No published live streams are currently available.",
    },
    categories: {
      seoTitle: "Live Stream Categories — LivesFans",
      metaDescription:
        "Explore official LivesFans categories to discover live broadcasts by format and theme.",
      h1: "Broadcast Categories",
      subtitle: "Discover live streams organized by category.",
      emptyState: "No categories available at the moment.",
    },
    creators: {
      seoTitle: "Verified Creators — LivesFans",
      metaDescription:
        "Discover verified creators on LivesFans and follow their exclusive live broadcasts.",
      h1: "Platform Creators",
      subtitle: "Verified creator profiles with authorized live broadcasts.",
      emptyState:
        "Public creator profiles are currently being verified and published.",
    },
    compliance: {
      adultWarning: "Adults only (18+).",
      fallbackNotice:
        "Displayed with controlled fallback because a complete editorial translation is not yet available.",
    },
  },
  es: {
    localeLabel: "Español",
    htmlLang: "es",
    nav: {
      home: "Inicio",
      lives: "En Vivo",
      categories: "Categorías",
      creators: "Creadores",
      login: "Iniciar sesión",
    },
    home: {
      seoTitle: "LivesFans — Transmisiones en Vivo Exclusivas (18+)",
      metaDescription:
        "Descubre transmisiones en vivo para adultos, prueba 60 segundos gratis y suscríbete de forma individual a los directos que elijas.",
      h1: "Transmisiones en vivo seleccionadas con experiencia premium.",
      subtitle:
        "Prueba 60 segundos gratis en cada transmisión y suscríbete solo a los directos que desees.",
      featuredHeading: "Destacados en Vivo",
      exploreCta: "Explorar catálogo completo",
      previewBadge: "Vista previa 60s gratis",
    },
    lives: {
      seoTitle: "Catálogo de Transmisiones en Vivo (18+) — LivesFans",
      metaDescription:
        "Explora transmisiones en vivo en LivesFans con vista previa gratuita de 60 segundos y suscripción individual.",
      h1: "Catálogo de Transmisiones en Vivo",
      subtitle:
        "Transmisiones verificadas con acceso individual por pase o suscripción.",
      emptyState: "No hay transmisiones publicadas en este momento.",
    },
    categories: {
      seoTitle: "Categorías de Transmisiones — LivesFans",
      metaDescription:
        "Explora las categorías oficiales de LivesFans y descubre transmisiones en vivo por estilo.",
      h1: "Categorías de Transmisiones",
      subtitle: "Encuentra directos organizados por categoría.",
      emptyState: "No hay categorías disponibles en este momento.",
    },
    creators: {
      seoTitle: "Creadores Verificados — LivesFans",
      metaDescription:
        "Conoce a los creadores verificados en LivesFans y sigue sus transmisiones en vivo exclusivas.",
      h1: "Creadores en la Plataforma",
      subtitle: "Perfiles verificados con transmisiones en vivo autorizadas.",
      emptyState:
        "Los perfiles públicos de creadores están en proceso de verificación.",
    },
    compliance: {
      adultWarning: "Contenido exclusivo para mayores de 18 años.",
      fallbackNotice:
        "Contenido mostrado con respaldo controlado por falta de traducción editorial completa.",
    },
  },
};
