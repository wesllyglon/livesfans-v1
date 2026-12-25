import fs from "node:fs";
import path from "node:path";
import {
  AdType,
  ConsentType,
  LiveStatus,
  MediaType,
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  PlayerType,
  PrismaClient,
  SubscriptionStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { parseKeywordsCsv } from "../src/modules/seo/keyword-service";
import { DEFAULT_SEO_MARKETS } from "../src/modules/seo/markets-service";

const prisma = new PrismaClient();

const DEMO_PASSWORD = process.env.DEMO_SEED_PASSWORD ?? "Demo@1234";
const TEST_HLS_STREAM_PRIMARY = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
const TEST_HLS_STREAM_SECONDARY =
  "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8";

async function seedRbac() {
  const rolesData = [
    { name: "SUPER_ADMIN", description: "Acesso irrestrito a toda a plataforma" },
    { name: "ADMIN", description: "Gerenciamento operacional e de catálogo" },
    { name: "MODERATOR", description: "Moderação de chat e denúncias" },
    { name: "FINANCE", description: "Gestão financeira, pagamentos e reembolsos" },
  ];

  const roles: Record<string, { id: string; name: string }> = {};
  for (const role of rolesData) {
    roles[role.name] = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  const permissionsData = [
    { code: "lives:manage", description: "Criar, editar e publicar lives" },
    { code: "users:manage", description: "Consultar, suspender e bloquear usuários" },
    { code: "finance:manage", description: "Visualizar transações e processar reembolsos" },
    { code: "chat:moderate", description: "Moderar mensagens e silenciar usuários" },
    { code: "ads:manage", description: "Gerenciar anúncios e banners" },
    { code: "appearance:manage", description: "Editar tema e construtor visual" },
    { code: "security:manage", description: "Consultar logs de auditoria e eventos" },
  ];

  const permissions: Record<string, { id: string; code: string }> = {};
  for (const perm of permissionsData) {
    permissions[perm.code] = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { description: perm.description },
      create: perm,
    });
  }

  for (const perm of Object.values(permissions)) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roles.SUPER_ADMIN.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: roles.SUPER_ADMIN.id,
        permissionId: perm.id,
      },
    });
  }

  for (const code of ["lives:manage", "users:manage", "chat:moderate", "ads:manage"]) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roles.ADMIN.id,
          permissionId: permissions[code].id,
        },
      },
      update: {},
      create: {
        roleId: roles.ADMIN.id,
        permissionId: permissions[code].id,
      },
    });
  }

  return { roles };
}

async function seedUsers(superAdminRoleId: string) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const adultBirthDate = new Date("1995-05-15T00:00:00.000Z");
  const now = new Date();

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@livesfans.demo" },
    update: {
      name: "Admin Demo",
      passwordHash,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
    },
    create: {
      name: "Admin Demo",
      email: "admin@livesfans.demo",
      passwordHash,
      birthDate: adultBirthDate,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
      profile: {
        create: {
          displayName: "Admin LivesFans",
          bio: "Conta administrativa de demonstração.",
          preferredCurrency: "BRL",
          preferredLocale: "pt-BR",
        },
      },
    },
  });

  const admin = await prisma.admin.upsert({
    where: { userId: adminUser.id },
    update: { roleId: superAdminRoleId },
    create: {
      userId: adminUser.id,
      roleId: superAdminRoleId,
      mfaEnabled: false,
    },
  });

  const vipUser = await prisma.user.upsert({
    where: { email: "vip@livesfans.demo" },
    update: {
      name: "Marina VIP Demo",
      passwordHash,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
    },
    create: {
      name: "Marina VIP Demo",
      email: "vip@livesfans.demo",
      passwordHash,
      birthDate: adultBirthDate,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
      profile: {
        create: {
          displayName: "Marina VIP",
          bio: "Assinante demo com acesso ativo.",
          preferredCurrency: "BRL",
          preferredLocale: "pt-BR",
        },
      },
    },
  });

  const freeUser = await prisma.user.upsert({
    where: { email: "demo@livesfans.demo" },
    update: {
      name: "Lucas Demo",
      passwordHash,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
    },
    create: {
      name: "Lucas Demo",
      email: "demo@livesfans.demo",
      passwordHash,
      birthDate: adultBirthDate,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
      profile: {
        create: {
          displayName: "Lucas",
          bio: "Usuário demo para testar prévia de 60s e checkout.",
          preferredCurrency: "BRL",
          preferredLocale: "pt-BR",
        },
      },
    },
  });

  for (const user of [adminUser, vipUser, freeUser]) {
    const existingConsents = await prisma.consentRecord.count({
      where: { userId: user.id },
    });
    if (existingConsents === 0) {
      await prisma.consentRecord.createMany({
        data: [
          {
            userId: user.id,
            consentType: ConsentType.AGE_18_PLUS,
            version: "1.0",
            accepted: true,
            ipAddress: "127.0.0.1",
          },
          {
            userId: user.id,
            consentType: ConsentType.TERMS,
            version: "1.0",
            accepted: true,
            ipAddress: "127.0.0.1",
          },
          {
            userId: user.id,
            consentType: ConsentType.PRIVACY,
            version: "1.0",
            accepted: true,
            ipAddress: "127.0.0.1",
          },
        ],
      });
    }
  }

  return { adminUser, admin, vipUser, freeUser };
}

async function seedCatalog() {
  const categoriesData = [
    { name: "Destaques", slug: "destaques", description: "Transmissões em destaque na plataforma", sortOrder: 1 },
    { name: "VIP Exclusive", slug: "vip-exclusive", description: "Sessões exclusivas de alta demanda", sortOrder: 2 },
    { name: "Solo", slug: "solo", description: "Transmissões individuais ao vivo", sortOrder: 3 },
    { name: "Casais", slug: "casais", description: "Transmissões em dupla e casais", sortOrder: 4 },
    { name: "Novidades", slug: "novidades", description: "Estreias recentes no catálogo", sortOrder: 5 },
  ];

  const categories: Record<string, { id: string; slug: string }> = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.liveCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
  }

  const tagsData = [
    { name: "4K Ultra HD", slug: "4k-ultra-hd" },
    { name: "Interativo", slug: "interativo" },
    { name: "Bastidores", slug: "bastidores" },
    { name: "Noturno", slug: "noturno" },
    { name: "Exclusivo", slug: "exclusivo" },
  ];

  const tags: Record<string, { id: string }> = {};
  for (const tag of tagsData) {
    tags[tag.slug] = await prisma.liveTag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
    });
  }

  const now = new Date();
  const livesData = [
    {
      slug: "demo-neon-lounge-vip",
      title: "Neon Lounge VIP — Edição Especial 4K",
      description:
        "Transmissão ao vivo com iluminação neon, áudio imersivo e chat interativo moderado em tempo real.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "destaques",
      priceCents: 2990,
      internationalPriceCents: 699,
      accessDurationHours: 24,
      isRecurring: false,
      streamUrl: TEST_HLS_STREAM_PRIMARY,
      playerType: PlayerType.HLS,
      isFeatured: true,
      isNew: true,
      viewCount: 1480,
      subscriptionCount: 142,
      tagSlugs: ["4k-ultra-hd", "interativo", "exclusivo"],
    },
    {
      slug: "demo-after-hours-studio",
      title: "After Hours Studio — Sessão Privada",
      description:
        "Transmissão noturna em estúdio fechado com interação direta no chat e acesso por 7 dias.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "vip-exclusive",
      priceCents: 4990,
      internationalPriceCents: 999,
      accessDurationHours: 168,
      isRecurring: false,
      streamUrl: TEST_HLS_STREAM_SECONDARY,
      playerType: PlayerType.HLS,
      isFeatured: true,
      isNew: false,
      viewCount: 2310,
      subscriptionCount: 215,
      tagSlugs: ["noturno", "exclusivo"],
    },
    {
      slug: "demo-acustico-intimo-solo",
      title: "Sessão Solo — Bastidores ao Vivo",
      description:
        "Acesso completo à transmissão individual com prévia gratuita de 60 segundos.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "solo",
      priceCents: 1990,
      internationalPriceCents: 499,
      accessDurationHours: 24,
      isRecurring: false,
      streamUrl: TEST_HLS_STREAM_PRIMARY,
      playerType: PlayerType.M3U8,
      isFeatured: true,
      isNew: true,
      viewCount: 890,
      subscriptionCount: 74,
      tagSlugs: ["bastidores", "interativo"],
    },
    {
      slug: "demo-noite-casais-premium",
      title: "Noite Especial Casais — Passe 30 Dias",
      description:
        "Transmissão especial em dupla com gravação disponível durante os 30 dias de assinatura.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "casais",
      priceCents: 6990,
      internationalPriceCents: 1490,
      accessDurationHours: 720,
      isRecurring: false,
      streamUrl: TEST_HLS_STREAM_SECONDARY,
      playerType: PlayerType.HLS,
      isFeatured: false,
      isNew: false,
      viewCount: 1750,
      subscriptionCount: 163,
      tagSlugs: ["4k-ultra-hd", "noturno"],
    },
    {
      slug: "demo-clube-mensal-exclusivo",
      title: "Clube Mensal — Acesso Recorrente",
      description:
        "Assinatura mensal recorrente com transmissões semanais e sala de chat prioritária.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "vip-exclusive",
      priceCents: 8990,
      internationalPriceCents: 1990,
      accessDurationHours: 720,
      isRecurring: true,
      streamUrl: TEST_HLS_STREAM_PRIMARY,
      playerType: PlayerType.HLS,
      isFeatured: true,
      isNew: false,
      viewCount: 3120,
      subscriptionCount: 289,
      tagSlugs: ["exclusivo", "4k-ultra-hd", "interativo"],
    },
    {
      slug: "demo-estreia-velvet-room",
      title: "Velvet Room — Estreia da Semana",
      description:
        "Nova transmissão recém-adicionada ao catálogo com qualidade adaptativa HLS.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
      categorySlug: "novidades",
      priceCents: 2490,
      internationalPriceCents: 599,
      accessDurationHours: 24,
      isRecurring: false,
      streamUrl: TEST_HLS_STREAM_SECONDARY,
      playerType: PlayerType.HLS,
      isFeatured: false,
      isNew: true,
      viewCount: 540,
      subscriptionCount: 41,
      tagSlugs: ["bastidores", "noturno"],
    },
  ];

  const createdLives: Record<string, { id: string; slug: string; title: string; priceCents: number }> = {};

  for (const item of livesData) {
    const live = await prisma.live.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        description: item.description,
        coverImageUrl: item.coverImageUrl,
        categoryId: categories[item.categorySlug].id,
        priceCents: item.priceCents,
        internationalPriceCents: item.internationalPriceCents,
        accessDurationHours: item.accessDurationHours,
        isRecurring: item.isRecurring,
        streamUrl: item.streamUrl,
        playerType: item.playerType,
        status: LiveStatus.PUBLISHED,
        isFeatured: item.isFeatured,
        isNew: item.isNew,
        previewEnabled: true,
        previewDurationSeconds: 60,
        publishedAt: now,
        viewCount: item.viewCount,
        subscriptionCount: item.subscriptionCount,
      },
      create: {
        slug: item.slug,
        title: item.title,
        description: item.description,
        coverImageUrl: item.coverImageUrl,
        categoryId: categories[item.categorySlug].id,
        priceCents: item.priceCents,
        currency: "BRL",
        internationalPriceCents: item.internationalPriceCents,
        internationalCurrency: "USD",
        accessDurationHours: item.accessDurationHours,
        isRecurring: item.isRecurring,
        streamUrl: item.streamUrl,
        playerType: item.playerType,
        status: LiveStatus.PUBLISHED,
        isFeatured: item.isFeatured,
        isNew: item.isNew,
        previewEnabled: true,
        previewDurationSeconds: 60,
        publishedAt: now,
        viewCount: item.viewCount,
        subscriptionCount: item.subscriptionCount,
      },
    });

    for (const tagSlug of item.tagSlugs) {
      await prisma.liveTagLink.upsert({
        where: {
          liveId_tagId: {
            liveId: live.id,
            tagId: tags[tagSlug].id,
          },
        },
        update: {},
        create: {
          liveId: live.id,
          tagId: tags[tagSlug].id,
        },
      });
    }

    await prisma.chatRoom.upsert({
      where: { liveId: live.id },
      update: { isEnabled: true },
      create: {
        liveId: live.id,
        isEnabled: true,
        slowModeSeconds: 0,
      },
    });

    createdLives[item.slug] = live;
  }

  return { categories, createdLives };
}

async function seedEngagementAndBilling(
  vipUserId: string,
  freeUserId: string,
  createdLives: Record<string, { id: string; slug: string; title: string; priceCents: number }>
) {
  const featuredLive = createdLives["demo-neon-lounge-vip"];
  const recurringLive = createdLives["demo-clube-mensal-exclusivo"];
  const soloLive = createdLives["demo-acustico-intimo-solo"];

  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const pixPayment = await prisma.payment.upsert({
    where: { externalPaymentId: "demo-mp-pix-001" },
    update: {},
    create: {
      userId: vipUserId,
      liveId: featuredLive.id,
      provider: PaymentProvider.MERCADOPAGO,
      externalPaymentId: "demo-mp-pix-001",
      method: PaymentMethod.PIX,
      amountCents: featuredLive.priceCents,
      currency: "BRL",
      status: PaymentStatus.APPROVED,
      paidAt: now,
      metadataJson: { demo: true, pixTxId: "E0000000020261225DEMO" },
    },
  });

  await prisma.liveSubscription.upsert({
    where: { paymentId: pixPayment.id },
    update: { status: SubscriptionStatus.ACTIVE, expiresAt: in24Hours },
    create: {
      userId: vipUserId,
      liveId: featuredLive.id,
      paymentId: pixPayment.id,
      status: SubscriptionStatus.ACTIVE,
      startsAt: now,
      expiresAt: in24Hours,
      isRecurring: false,
    },
  });

  const stripePayment = await prisma.payment.upsert({
    where: { externalPaymentId: "demo-stripe-sub-001" },
    update: {},
    create: {
      userId: vipUserId,
      liveId: recurringLive.id,
      provider: PaymentProvider.STRIPE,
      externalPaymentId: "demo-stripe-sub-001",
      method: PaymentMethod.CARD,
      amountCents: recurringLive.priceCents,
      currency: "BRL",
      status: PaymentStatus.APPROVED,
      paidAt: now,
      metadataJson: { demo: true, cardBrand: "visa", last4: "4242" },
    },
  });

  await prisma.liveSubscription.upsert({
    where: { paymentId: stripePayment.id },
    update: { status: SubscriptionStatus.ACTIVE, expiresAt: in30Days },
    create: {
      userId: vipUserId,
      liveId: recurringLive.id,
      paymentId: stripePayment.id,
      status: SubscriptionStatus.ACTIVE,
      startsAt: now,
      expiresAt: in30Days,
      isRecurring: true,
      externalSubscriptionId: "sub_demo_stripe_001",
    },
  });

  await prisma.livePreview.upsert({
    where: {
      userId_liveId: {
        userId: freeUserId,
        liveId: soloLive.id,
      },
    },
    update: {},
    create: {
      userId: freeUserId,
      liveId: soloLive.id,
      startedAt: now,
      expiresAt: new Date(now.getTime() + 60 * 1000),
      consumedSeconds: 35,
      completed: false,
      ipAddress: "127.0.0.1",
    },
  });

  const room = await prisma.chatRoom.findUnique({ where: { liveId: featuredLive.id } });
  if (room) {
    const existingMsgs = await prisma.chatMessage.count({ where: { roomId: room.id } });
    if (existingMsgs === 0) {
      await prisma.chatMessage.createMany({
        data: [
          {
            roomId: room.id,
            userId: vipUserId,
            content: "Qualidade 4K impecável hoje! 💜",
          },
          {
            roomId: room.id,
            userId: freeUserId,
            content: "Testando a prévia de 60s, já vou garantir o passe!",
          },
        ],
      });
    }
  }

  const existingNotifs = await prisma.notification.count({ where: { userId: vipUserId } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: vipUserId,
          title: "Assinatura ativada",
          message: `Seu acesso à live "${featuredLive.title}" foi liberado via PIX.`,
          type: "SUBSCRIPTION_ACTIVE",
          linkUrl: `/lives/${featuredLive.slug}`,
        },
        {
          userId: freeUserId,
          title: "Bem-vindo ao LivesFans",
          message: "Aproveite 60 segundos gratuitos em qualquer transmissão do catálogo.",
          type: "WELCOME",
          linkUrl: "/catalogo",
        },
      ],
    });
  }
}

async function seedAdsBannersAndAppearance(adminId: string) {
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "Neon Lounge VIP ao vivo agora",
          subtitle: "Experimente 60s grátis e desbloqueie acesso completo com PIX instantâneo.",
          imageUrl:
            "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
          ctaLabel: "Assistir Agora",
          ctaUrl: "/lives/demo-neon-lounge-vip",
          placement: "HERO",
          sortOrder: 1,
          isActive: true,
        },
        {
          title: "Clube Mensal Exclusivo",
          subtitle: "Transmissões semanais e chat prioritário sem interrupções.",
          imageUrl:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80",
          ctaLabel: "Conhecer Plano",
          ctaUrl: "/lives/demo-clube-mensal-exclusivo",
          placement: "HERO",
          sortOrder: 2,
          isActive: true,
        },
      ],
    });
  }

  const existingAds = await prisma.advertisement.count();
  if (existingAds === 0) {
    await prisma.advertisement.createMany({
      data: [
        {
          title: "Promoção Passe 24h via PIX",
          type: AdType.BANNER_HORIZONTAL,
          mediaUrl: "/images/bonus-100-badge.png",
          mediaType: MediaType.IMAGE,
          targetUrl: "/catalogo",
          position: "homepage",
          isActive: true,
          impressionsCount: 420,
          clicksCount: 38,
        },
        {
          title: "Acesso VIP Semanal",
          type: AdType.CATALOG_CARD,
          mediaUrl: "/images/gift-badge.png",
          mediaType: MediaType.IMAGE,
          targetUrl: "/lives/demo-after-hours-studio",
          position: "catalog",
          isActive: true,
          impressionsCount: 215,
          clicksCount: 19,
        },
      ],
    });
  }

  const defaultTheme = {
    primaryColor: "#8B5CF6",
    primaryDarkColor: "#6D28D9",
    secondaryColor: "#A78BFA",
    lightSurfaceColor: "#EDE9FE",
    backgroundColor: "#FFFFFF",
    secondaryBackgroundColor: "#F8F7FC",
    textColor: "#171421",
    fontFamily: "Poppins",
    cardBorderRadius: "1rem",
    buttonBorderRadius: "0.75rem",
    logoUrl: "/images/logo-livesfans.png",
    heroTitle: "Transmissões ao vivo selecionadas com experiência premium.",
    heroSubtitle:
      "Experimente 60 segundos gratuitos em cada transmissão e assine apenas as lives que desejar.",
    footerNotice: "Acesso proibido para menores de 18 anos.",
    sectionsOrder: ["featured", "popular", "recent", "categories"],
  };

  await prisma.siteSetting.upsert({
    where: { key: "visual_theme" },
    update: {},
    create: {
      key: "visual_theme",
      draftValueJson: defaultTheme,
      publishedValueJson: defaultTheme,
      updatedById: adminId,
    },
  });

  const sections = [
    { key: "featured", title: "Destaques ao Vivo", type: "LIVE_GRID", sortOrder: 1 },
    { key: "popular", title: "Mais Assinadas", type: "LIVE_GRID", sortOrder: 2 },
    { key: "recent", title: "Novidades no Catálogo", type: "LIVE_GRID", sortOrder: 3 },
    { key: "categories", title: "Explorar por Categoria", type: "CATEGORY_STRIP", sortOrder: 4 },
  ];

  for (const section of sections) {
    await prisma.homepageSection.upsert({
      where: { key: section.key },
      update: {},
      create: {
        key: section.key,
        title: section.title,
        type: section.type,
        sortOrder: section.sortOrder,
        isVisible: true,
        isDraft: false,
      },
    });
  }
}

async function seedBaseCategories() {
  const categoriesData = [
    { name: "Destaques", slug: "destaques", description: "Transmissões em destaque na plataforma", sortOrder: 1 },
    { name: "VIP Exclusive", slug: "vip-exclusive", description: "Sessões exclusivas de alta demanda", sortOrder: 2 },
    { name: "Solo", slug: "solo", description: "Transmissões individuais ao vivo", sortOrder: 3 },
    { name: "Casais", slug: "casais", description: "Transmissões em dupla e casais", sortOrder: 4 },
    { name: "Novidades", slug: "novidades", description: "Estreias recentes no catálogo", sortOrder: 5 },
  ];

  for (const cat of categoriesData) {
    await prisma.liveCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
  }
}

async function seedSeoKeywords() {
  const dataDir = path.join(__dirname, "data");
  if (!fs.existsSync(dataDir)) {
    return;
  }

  const csvFiles = fs
    .readdirSync(dataDir)
    .filter((file) => file.toLowerCase().endsWith(".csv"))
    .sort();

  let totalParsed = 0;
  let totalInserted = 0;
  const chunkSize = 250;

  for (const file of csvFiles) {
    const csvPath = path.join(dataDir, file);
    const content = fs.readFileSync(csvPath, "utf8");
    const rows = parseKeywordsCsv(content);
    totalParsed += rows.length;

    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const res = await prisma.seoKeyword.createMany({
        data: chunk,
        skipDuplicates: true,
      });
      totalInserted += res.count;
    }
  }

  console.log(
    `Palavras-chave SEO processadas (${csvFiles.length} arquivos): ${totalParsed} linhas (novas inseridas: ${totalInserted}).`
  );
}

async function seedSeoMarkets() {
  for (const market of DEFAULT_SEO_MARKETS) {
    await prisma.seoLocaleConfig.upsert({
      where: { code: market.code },
      update: {
        label: market.label,
        countryCode: market.countryCode,
        baseLocale: market.baseLocale,
      },
      create: {
        code: market.code,
        baseLocale: market.baseLocale,
        countryCode: market.countryCode,
        label: market.label,
        isEnabled: market.isEnabled,
        isDefault: market.isDefault,
        launchedAt: market.isEnabled ? new Date() : null,
      },
    });
  }
}

async function seedPrimarySuperAdmin(superAdminRoleId: string) {
  const email = (
    process.env.PRIMARY_ADMIN_EMAIL ?? "weslly.glon@gmail.com"
  )
    .trim()
    .toLowerCase();
  const rawPassword = process.env.PRIMARY_ADMIN_PASSWORD;
  if (!rawPassword) {
    console.warn(
      `PRIMARY_ADMIN_PASSWORD não definida; configure no .env para criar/atualizar o Super Admin (${email}).`
    );
    return;
  }
  const passwordHash = await bcrypt.hash(rawPassword, 12);
  const now = new Date();

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "Weslly Glon",
      passwordHash,
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
      status: "ACTIVE",
    },
    create: {
      name: "Weslly Glon",
      email,
      passwordHash,
      birthDate: new Date("1995-01-01T00:00:00.000Z"),
      isAdultVerified: true,
      adultVerifiedAt: now,
      emailVerified: now,
      status: "ACTIVE",
      profile: {
        create: {
          displayName: "Weslly Glon",
          bio: "Administrador Master do LivesFans.",
          preferredCurrency: "BRL",
          preferredLocale: "pt-BR",
        },
      },
    },
  });

  await prisma.admin.upsert({
    where: { userId: user.id },
    update: { roleId: superAdminRoleId },
    create: {
      userId: user.id,
      roleId: superAdminRoleId,
      mfaEnabled: false,
    },
  });

  const existingConsents = await prisma.consentRecord.count({
    where: { userId: user.id },
  });
  if (existingConsents === 0) {
    await prisma.consentRecord.createMany({
      data: [
        {
          userId: user.id,
          consentType: ConsentType.AGE_18_PLUS,
          version: "1.0",
          accepted: true,
          ipAddress: "127.0.0.1",
        },
        {
          userId: user.id,
          consentType: ConsentType.TERMS,
          version: "1.0",
          accepted: true,
          ipAddress: "127.0.0.1",
        },
        {
          userId: user.id,
          consentType: ConsentType.PRIVACY,
          version: "1.0",
          accepted: true,
          ipAddress: "127.0.0.1",
        },
      ],
    });
  }

  console.log(`Super Admin principal configurado: ${email}`);
}

async function main() {
  const isProd = process.env.NODE_ENV === "production";
  const allowDemoSeed = !isProd || process.env.ALLOW_DEMO_SEED === "true";

  console.log("Iniciando seed do LivesFans...");

  const { roles } = await seedRbac();
  await seedPrimarySuperAdmin(roles.SUPER_ADMIN.id);
  await seedSeoMarkets();
  await seedSeoKeywords();

  if (!allowDemoSeed) {
    await seedBaseCategories();
    console.log("Ambiente de produção detectado: apenas RBAC, categorias base e palavras-chave SEO foram aplicados (dados demo ignorados).");
    return;
  }

  const { admin, vipUser, freeUser } = await seedUsers(roles.SUPER_ADMIN.id);
  const { createdLives } = await seedCatalog();
  await seedEngagementAndBilling(vipUser.id, freeUser.id, createdLives);
  await seedAdsBannersAndAppearance(admin.id);

  console.log("Seed de demonstração concluído com sucesso!");
  console.log("Contas demo disponíveis (senha padrão: " + DEMO_PASSWORD + "):");
  console.log("  - Super Admin: admin@livesfans.demo");
  console.log("  - Usuário VIP: vip@livesfans.demo");
  console.log("  - Usuário Free: demo@livesfans.demo");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
