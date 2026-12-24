import type {
  AboutContent,
  AppDatabase,
  BannerItem,
  BlogPost,
  Brand,
  Category,
  Product,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../types';

export const MEDIA_ASSETS = {
  heroSolarPlant: '/src/assets/images/hero_solar_plant_1798107677094.jpg',
  solarPanel: '/src/assets/images/product_solar_panel_1798107678792.jpg',
  lithiumBattery: '/src/assets/images/product_lithium_battery_1798107676619.jpg',
  hybridInverter: '/src/assets/images/product_hybrid_inverter_1798107678294.jpg',
  commercialProject: '/src/assets/images/project_commercial_solar_1798107678196.jpg',
  solarPump: '/src/assets/images/service_solar_pump_1798107678497.jpg',
} as const;

export const defaultSettings: SiteSettings = {
  companyNameAr: 'أحمدو للطاقة المتجددة',
  companyNameEn: 'Ahmedou Renewable Energy',
  taglineAr: 'طاقة مستدامة لمستقبل أفضل',
  taglineEn: 'Sustainable Energy for a Better Future',
  logoUrl: '',
  phone: '',
  whatsapp: '',
  email: '',
  addressAr: '',
  addressEn: '',
  workingHoursAr: '',
  workingHoursEn: '',
  googleMapsEmbedUrl: '',
  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
    twitter: '',
    youtube: '',
  },
  defaultCurrency: 'USD',
  seoTitleAr: 'أحمدو للطاقة المتجددة | حلول الطاقة الشمسية المتكاملة',
  seoTitleEn: 'Ahmedou Renewable Energy | Integrated Solar Energy Solutions',
  seoDescriptionAr:
    'بيع وتوريد وتركيب الألواح الشمسية، بطاريات الليثيوم، المحولات وأنظمة ضخ المياه بالطاقة الشمسية للمنازل والشركات والمزارع.',
  seoDescriptionEn:
    'Supply and installation of solar panels, lithium batteries, hybrid inverters, and solar pumping systems for homes, businesses, and farms.',
  seoKeywordsAr: 'طاقة شمسية, ألواح شمسية, بطاريات ليثيوم, محولات طاقة, ضخ مياه شمسي',
  seoKeywordsEn: 'solar energy, solar panels, lithium batteries, inverters, solar water pumps',
};

export const defaultAbout: AboutContent = {
  summaryAr:
    'تعمل مؤسسة أحمدو للطاقة المتجددة في بيع وتوريد وتركيب أنظمة الطاقة الشمسية وحلول الطاقة المتجددة، لخدمة الأفراد والشركات والمؤسسات والمزارع والمشاريع التجارية والصناعية ضمن معايير فنية واضحة وجودة توريد موثوقة.',
  summaryEn:
    'Ahmedou Renewable Energy supplies and installs solar energy systems and renewable power infrastructure for homeowners, businesses, institutions, farms, and industrial facilities with clear engineering standards and reliable equipment sourcing.',
  visionAr:
    'الإسهام في بناء قطاع طاقة نظيفة ومستدامة يتيح للمنازل والأعمال الاعتماد على مصدر كهرباء موثوق واقتصادي طويل الأمد.',
  visionEn:
    'To contribute to a resilient clean-energy ecosystem where homes, farms, and enterprises rely on economical, long-term solar power.',
  missionAr:
    'توفير معدات طاقة شمسية معتمدة وتنفيذ دراسات أحمال وتركيبات هندسية متقنة مدعومة بالصيانة والمتابعة الفنية المستمرة.',
  missionEn:
    'To supply dependable solar hardware and deliver precise load assessments, disciplined installations, and responsive technical support.',
  goalsAr: [
    'تسهيل الانتقال الآمن إلى الطاقة الشمسية للمنازل والشركات والمزارع.',
    'الالتزام بدقة الحسابات الهندسية واختيار مكونات عالية الكفاءة.',
    'تقديم خدمات صيانة ودعم فني تحفظ استمرارية الأنظمة على المدى الطويل.',
    'نشر الوعي الفني حول كفاءة الطاقة وإدارة الأحمال الكهربائية.',
  ],
  goalsEn: [
    'Enable smooth solar transitions for residential, commercial, and agricultural sites.',
    'Maintain rigorous load calculations and high-efficiency component selection.',
    'Provide maintenance and technical support that preserve long-term system uptime.',
    'Promote practical awareness around energy efficiency and load management.',
  ],
  valuesAr: [
    {
      title: 'الجودة الهندسية',
      description: 'اختيار مكونات متوافقة مع طبيعة المناخ والأحمال الفعلية لكل موقع.',
    },
    {
      title: 'الشفافية التقنية',
      description: 'تقديم مواصفات واضحة وتقديرات واقعية للإنتاج والاستهلاك دون وعود مبالغ فيها.',
    },
    {
      title: 'الالتزام بالسلامة',
      description: 'تطبيق معايير الحماية والتأريض والقواطع الكهربائية في كل تركيب.',
    },
    {
      title: 'الاستدامة وخدمة ما بعد البيع',
      description: 'دعم الأنظمة بعد التشغيل لضمان استقرار الأداء وكفاءة الاستثمار.',
    },
  ],
  valuesEn: [
    {
      title: 'Engineering Quality',
      description: 'Specifying hardware matched to climate conditions and real site loads.',
    },
    {
      title: 'Technical Transparency',
      description: 'Delivering honest specifications and realistic yield estimates without exaggeration.',
    },
    {
      title: 'Safety First',
      description: 'Applying proper grounding, DC/AC protection, and cabling standards on every install.',
    },
    {
      title: 'Long-Term Support',
      description: 'Supporting systems post-commissioning to protect uptime and investment life.',
    },
  ],
  strengthsAr: [
    {
      title: 'دراسة أحمال قبل التوريد',
      description: 'نبدأ بتحليل الاستهلاك الفعلي وتحديد السعات المناسبة قبل اقتراح أي منظومة.',
    },
    {
      title: 'مكونات متكاملة ومتوافقة',
      description: 'توريد الألواح والبطاريات والمحولات والحمايات كنظام متناغم يسهل صيانته.',
    },
    {
      title: 'حلول قابلة للتوسع',
      description: 'تصاميم مرنة تسمح بإضافة ألواح أو بطاريات لاحقاً مع نمو احتياجاتك.',
    },
    {
      title: 'استشارة ومتابعة مستمرة',
      description: 'دعم فني واضح في مراحل التشغيل والفحص الدوري ومعالجة الأعطال.',
    },
  ],
  strengthsEn: [
    {
      title: 'Load Study Before Supply',
      description: 'We review actual consumption and surge loads before proposing any system size.',
    },
    {
      title: 'Matched System Architecture',
      description: 'Panels, batteries, inverters, and protection engineered to work cleanly together.',
    },
    {
      title: 'Scalable Designs',
      description: 'Modular layouts that allow adding panels or battery storage as demand grows.',
    },
    {
      title: 'Ongoing Technical Support',
      description: 'Clear guidance through commissioning, preventive checks, and troubleshooting.',
    },
  ],
  team: [],
  certifications: [],
};

export const defaultBanners: BannerItem[] = [
  {
    id: 'banner-hero-1',
    placement: 'hero',
    titleAr: 'حلول طاقة شمسية متكاملة لمستقبل أكثر استدامة',
    titleEn: 'Integrated Solar Energy Solutions for a More Sustainable Future',
    subtitleAr:
      'نورّد ونركّب أنظمة الطاقة الشمسية، بطاريات الليثيوم، المحولات وحلول ضخ المياه للمنازل والشركات والمزارع والمشاريع الصناعية بمعايير هندسية موثوقة.',
    subtitleEn:
      'We supply and install solar panels, lithium storage batteries, hybrid inverters, and solar water pumping systems for homes, businesses, farms, and industrial sites.',
    ctaLabelAr: 'تصفح المنتجات',
    ctaLabelEn: 'Browse Products',
    ctaLink: '/products',
    image: MEDIA_ASSETS.heroSolarPlant,
    active: true,
    order: 1,
  },
];

export const demoCategories: Category[] = [
  {
    id: 'cat-solar-panels',
    nameAr: 'الألواح الشمسية',
    nameEn: 'Solar Panels',
    slug: 'solar-panels',
    descriptionAr: 'ألواح أحادية البلورة وثنائية الوجه عالية الكفاءة للاستخدام السكني والتجاري.',
    descriptionEn: 'High-efficiency monocrystalline and bifacial photovoltaic modules.',
    image: MEDIA_ASSETS.solarPanel,
    order: 1,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-batteries',
    nameAr: 'البطاريات',
    nameEn: 'Batteries',
    slug: 'batteries',
    descriptionAr: 'بطاريات دورة عميقة مخصصة لتخزين الطاقة في الأنظمة المستقلة والهجينة.',
    descriptionEn: 'Deep-cycle batteries engineered for off-grid and hybrid solar backup.',
    image: MEDIA_ASSETS.lithiumBattery,
    order: 2,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-lithium-batteries',
    nameAr: 'بطاريات الليثيوم',
    nameEn: 'Lithium Batteries',
    slug: 'lithium-batteries',
    descriptionAr: 'بطاريات LiFePO4 عالية العمر الافتراضي مع نظام إدارة ذكي BMS.',
    descriptionEn: 'Long-cycle LiFePO4 storage banks with integrated smart BMS protection.',
    image: MEDIA_ASSETS.lithiumBattery,
    order: 3,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-inverters',
    nameAr: 'محولات الطاقة',
    nameEn: 'Inverters',
    slug: 'inverters',
    descriptionAr: 'محولات هجينة وشبكية ومستقلة بقدرات متعددة للأفراد والمنشآت.',
    descriptionEn: 'Hybrid, on-grid, and off-grid inverters across residential and industrial ratings.',
    image: MEDIA_ASSETS.hybridInverter,
    order: 4,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-charge-controllers',
    nameAr: 'منظمات الشحن',
    nameEn: 'Charge Controllers',
    slug: 'charge-controllers',
    descriptionAr: 'منظمات MPPT دقيقة لرفع كفاءة الشحن وحماية مصفوفات البطاريات.',
    descriptionEn: 'High-tracking MPPT charge controllers protecting battery banks.',
    image: MEDIA_ASSETS.hybridInverter,
    order: 5,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-solar-systems',
    nameAr: 'أنظمة الطاقة الشمسية المتكاملة',
    nameEn: 'Solar Systems',
    slug: 'solar-systems',
    descriptionAr: 'باقات طاقة متكاملة مصممة للمنازل والمكاتب والمنشآت التجارية.',
    descriptionEn: 'Complete engineered solar kits for homes, offices, and commercial facilities.',
    image: MEDIA_ASSETS.commercialProject,
    order: 6,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-water-pumps',
    nameAr: 'مضخات المياه الشمسية',
    nameEn: 'Solar Water Pumps',
    slug: 'solar-water-pumps',
    descriptionAr: 'حلول ضخ مياه غاطسة وسطحية للري الزراعي والآبار بالطاقة الشمسية.',
    descriptionEn: 'Submersible and surface solar pumping systems for agricultural irrigation.',
    image: MEDIA_ASSETS.solarPump,
    order: 7,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-accessories',
    nameAr: 'الكابلات والملحقات',
    nameEn: 'Accessories',
    slug: 'accessories',
    descriptionAr: 'كابلات شمسية، قواطع حماية DC/AC، هياكل تثبيت وموصلات MC4.',
    descriptionEn: 'Solar cables, DC/AC surge protection, mounting rails, and connectors.',
    image: MEDIA_ASSETS.solarPanel,
    order: 8,
    published: true,
    isDemo: true,
  },
  {
    id: 'cat-energy-storage',
    nameAr: 'أنظمة تخزين الطاقة',
    nameEn: 'Energy Storage Systems',
    slug: 'energy-storage-systems',
    descriptionAr: 'خزائن تخزين طاقة عالية السعة للمنشآت الصناعية والشبكات المصغرة.',
    descriptionEn: 'High-capacity commercial and microgrid battery energy storage cabinets.',
    image: MEDIA_ASSETS.lithiumBattery,
    order: 9,
    published: true,
    isDemo: true,
  },
];

export const demoBrands: Brand[] = [
  { id: 'brand-demo-1', nameAr: 'سولاريكس (نموذج)', nameEn: 'Solarix (Demo)', slug: 'solarix-demo', order: 1, isDemo: true },
  { id: 'brand-demo-2', nameAr: 'إنيرجي كور (نموذج)', nameEn: 'EnergyCore (Demo)', slug: 'energycore-demo', order: 2, isDemo: true },
  { id: 'brand-demo-3', nameAr: 'هيليو فولت (نموذج)', nameEn: 'HelioVolt (Demo)', slug: 'heliovolt-demo', order: 3, isDemo: true },
  { id: 'brand-demo-4', nameAr: 'أكوا سول (نموذج)', nameEn: 'AquaSol (Demo)', slug: 'aquasol-demo', order: 4, isDemo: true },
];

export const demoProducts: Product[] = [
  {
    id: 'prod-demo-1',
    nameAr: 'لوح شمسي أحادي البلورة 580 واط (تجريبي)',
    nameEn: '580W Monocrystalline Bifacial Solar Panel (Demo)',
    slug: '580w-mono-bifacial-panel-demo',
    shortDescriptionAr: 'لوح شمسي عالي الكفاءة بتقنية N-Type ثنائية الوجه مناسب للمنازل والمحطات التجارية.',
    shortDescriptionEn: 'High-efficiency N-type bifacial solar module suited for residential and commercial arrays.',
    descriptionAr:
      'نموذج تجريبي لاستعراض تفاصيل المنتج في المتجر. يتميز هذا اللوح بإطار ألمنيوم مؤكسد مقاوم للتآكل وطبقة زجاج مقوى مزدوج لرفع الاستقرار الحراري وتوليد الطاقة في الأجواء المشمسة والحارة.',
    descriptionEn:
      'Demo sample listing demonstrating the product catalog structure. Engineered with an anodized aluminum frame and dual tempered glass to maintain steady output in high-irradiance climates.',
    categoryId: 'cat-solar-panels',
    brandId: 'brand-demo-1',
    model: 'SLX-580N-BF',
    sku: 'ARE-SP-580',
    price: 165,
    discountPrice: 149,
    currency: 'USD',
    showPrice: true,
    images: [MEDIA_ASSETS.solarPanel, MEDIA_ASSETS.commercialProject],
    powerWatts: 580,
    voltage: '42.8V Vmp',
    capacity: '—',
    efficiency: '22.4%',
    warrantyAr: 'ضمان مصنعي (نموذج قابل للتعديل)',
    warrantyEn: 'Manufacturer Warranty (Editable Demo)',
    availability: 'in_stock',
    stock: 48,
    featured: true,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's1', labelAr: 'القدرة القصوى', labelEn: 'Max Power', valueAr: '580 واط', valueEn: '580 W' },
      { id: 's2', labelAr: 'نوع الخلايا', labelEn: 'Cell Type', valueAr: 'N-Type Mono Half-Cut', valueEn: 'N-Type Mono Half-Cut' },
      { id: 's3', labelAr: 'الكفاءة', labelEn: 'Module Efficiency', valueAr: '22.4%', valueEn: '22.4%' },
      { id: 's4', labelAr: 'درجة الحماية', labelEn: 'Junction Box', valueAr: 'IP68', valueEn: 'IP68' },
    ],
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'prod-demo-2',
    nameAr: 'بطارية ليثيوم جدارية 10.24 kWh (تجريبي)',
    nameEn: '10.24kWh Wall-Mounted LiFePO4 Battery (Demo)',
    slug: '10kwh-lifepo4-battery-demo',
    shortDescriptionAr: 'وحدة تخزين طاقة LiFePO4 بجهد 51.2 فولت مع نظام إدارة ذكي وقابلية للتوسعة بالتوازي.',
    shortDescriptionEn: '51.2V LiFePO4 wall-mounted energy storage unit with smart BMS and parallel scalability.',
    descriptionAr:
      'نموذج تجريبي لوحدة تخزين الطاقة المنزلية والتجارية. توفر حماية متعددة المستويات ضد الشحن الزائد والتفريغ العميق مع واجهات اتصال متوافقة مع أغلب المحولات الهجينة.',
    descriptionEn:
      'Demo sample energy storage battery. Offers multi-layer protection against overcharge and thermal drift with communication protocols compatible with modern hybrid inverters.',
    categoryId: 'cat-lithium-batteries',
    brandId: 'brand-demo-2',
    model: 'EC-LFP-51200',
    sku: 'ARE-LB-102',
    price: 2150,
    discountPrice: null,
    currency: 'USD',
    showPrice: true,
    images: [MEDIA_ASSETS.lithiumBattery],
    powerWatts: 5000,
    voltage: '51.2V',
    capacity: '200Ah / 10.24kWh',
    efficiency: '96%',
    warrantyAr: 'ضمان تخزين (نموذج تجريبي)',
    warrantyEn: 'Storage Warranty (Demo)',
    availability: 'in_stock',
    stock: 16,
    featured: true,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's5', labelAr: 'التركيب الكيميائي', labelEn: 'Chemistry', valueAr: 'LiFePO4', valueEn: 'LiFePO4' },
      { id: 's6', labelAr: 'السعة الاسمية', labelEn: 'Nominal Energy', valueAr: '10.24 kWh', valueEn: '10.24 kWh' },
      { id: 's7', labelAr: 'الجهد الاسمي', labelEn: 'Nominal Voltage', valueAr: '51.2 V', valueEn: '51.2 V' },
      { id: 's8', labelAr: 'منافذ الاتصال', labelEn: 'Communication', valueAr: 'CAN / RS485', valueEn: 'CAN / RS485' },
    ],
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-01-12T10:00:00.000Z',
  },
  {
    id: 'prod-demo-3',
    nameAr: 'محول طاقة هجين 8 kW (تجريبي)',
    nameEn: '8kW Hybrid Solar Inverter (Demo)',
    slug: '8kw-hybrid-inverter-demo',
    shortDescriptionAr: 'انفرتر هجين ثلاثي الأوضاع مع جهازي تتبع MPPT مستقلين وإدارة ذكية للشبكة والبطارية.',
    shortDescriptionEn: 'Three-mode hybrid inverter featuring dual MPPT trackers and smart grid/battery dispatch.',
    descriptionAr:
      'نموذج تجريبي لمحول طاقة هجين مصمم للعمل مع بطاريات الليثيوم والبطاريات التقليدية، ويوفر تحويلاً سريعاً للأحمال عند انقطاع الشبكة العامة.',
    descriptionEn:
      'Demo sample hybrid inverter designed to coordinate solar arrays, battery storage, and grid/generator backup with fast transfer response.',
    categoryId: 'cat-inverters',
    brandId: 'brand-demo-3',
    model: 'HV-HYB-8000',
    sku: 'ARE-INV-8K',
    price: 1380,
    discountPrice: 1290,
    currency: 'USD',
    showPrice: true,
    images: [MEDIA_ASSETS.hybridInverter],
    powerWatts: 8000,
    voltage: '230V AC / 48V DC',
    capacity: '8 kW',
    efficiency: '97.6%',
    warrantyAr: 'ضمان المحول (نموذج تجريبي)',
    warrantyEn: 'Inverter Warranty (Demo)',
    availability: 'in_stock',
    stock: 12,
    featured: true,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's9', labelAr: 'القدرة الخارجة', labelEn: 'Rated Output', valueAr: '8000 واط', valueEn: '8000 W' },
      { id: 's10', labelAr: 'عدد مدخلات MPPT', labelEn: 'MPPT Trackers', valueAr: '2 مستقلان', valueEn: '2 Independent' },
      { id: 's11', labelAr: 'الموجة الخارجة', labelEn: 'Waveform', valueAr: 'موجة جيبية نقية', valueEn: 'Pure Sine Wave' },
      { id: 's12', labelAr: 'الحماية البيئية', labelEn: 'Ingress Rating', valueAr: 'IP65', valueEn: 'IP65' },
    ],
    createdAt: '2026-01-14T10:00:00.000Z',
    updatedAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 'prod-demo-4',
    nameAr: 'منظومة ضخ مياه شمسية زراعية 5.5 kW (تجريبي)',
    nameEn: '5.5kW Solar Agricultural Water Pump Kit (Demo)',
    slug: '5-5kw-solar-water-pump-demo',
    shortDescriptionAr: 'نظام متكامل للآبار والري الزراعي يشمل المضخة ووحدة التحكم الشمسية MPPT.',
    shortDescriptionEn: 'Complete solar pumping kit for boreholes and irrigation with integrated MPPT controller.',
    descriptionAr:
      'نموذج تجريبي لأنظمة ضخ المياه بالطاقة الشمسية المصممة لتقليل تكاليف الوقود في المزارع والمشاريع الريفية.',
    descriptionEn:
      'Demo sample solar water pumping solution engineered to replace diesel pumping across farms and rural water sites.',
    categoryId: 'cat-water-pumps',
    brandId: 'brand-demo-4',
    model: 'AQ-SP-5500',
    sku: 'ARE-WP-55',
    price: 0,
    discountPrice: null,
    currency: 'USD',
    showPrice: false,
    images: [MEDIA_ASSETS.solarPump, MEDIA_ASSETS.solarPanel],
    powerWatts: 5500,
    voltage: '380V 3-Phase',
    capacity: '5.5 kW',
    efficiency: '94%',
    warrantyAr: 'ضمان المضخة (نموذج تجريبي)',
    warrantyEn: 'Pump Warranty (Demo)',
    availability: 'on_order',
    stock: 0,
    featured: true,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's13', labelAr: 'القدرة الاسمية', labelEn: 'Motor Rating', valueAr: '5.5 kW', valueEn: '5.5 kW' },
      { id: 's14', labelAr: 'نوع التشغيل', labelEn: 'Operation', valueAr: 'تشغيل نهاري مباشر أو هجين', valueEn: 'Direct Solar / Hybrid' },
      { id: 's15', labelAr: 'مادة الهيكل', labelEn: 'Housing', valueAr: 'ستانلس ستيل مقاوم للصدأ', valueEn: 'Stainless Steel' },
    ],
    createdAt: '2026-01-16T10:00:00.000Z',
    updatedAt: '2026-01-16T10:00:00.000Z',
  },
  {
    id: 'prod-demo-5',
    nameAr: 'نظام طاقة شمسية متكامل 15 kW للشركات (تجريبي)',
    nameEn: '15kW Commercial Complete Solar System (Demo)',
    slug: '15kw-commercial-solar-system-demo',
    shortDescriptionAr: 'باقة مصممة للمكاتب والمنشآت المتوسطة تشمل الألواح والمحول الهجين وتخزين الليثيوم.',
    shortDescriptionEn: 'Turnkey commercial package combining rooftop panels, hybrid inverter, and lithium storage.',
    descriptionAr:
      'نموذج تجريبي لباقات الأنظمة التجارية المتكاملة. يُحدد السعر النهائي بعد زيارة الموقع ودراسة الأحمال والمساحات المتاحة.',
    descriptionEn:
      'Demo sample turnkey commercial system. Final pricing depends on site survey, roof mounting geometry, and storage capacity.',
    categoryId: 'cat-solar-systems',
    brandId: 'brand-demo-1',
    model: 'ARE-COM-15K',
    sku: 'ARE-SYS-15',
    price: 0,
    discountPrice: null,
    currency: 'USD',
    showPrice: false,
    images: [MEDIA_ASSETS.commercialProject, MEDIA_ASSETS.heroSolarPlant],
    powerWatts: 15000,
    voltage: '400V 3-Phase',
    capacity: '15 kW',
    efficiency: '—',
    warrantyAr: 'ضمان متكامل قابل للتخصيص',
    warrantyEn: 'Customizable System Warranty',
    availability: 'on_order',
    stock: 0,
    featured: false,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's16', labelAr: 'الاستخدام المقترح', labelEn: 'Application', valueAr: 'مكاتب، متاجر، عيادات', valueEn: 'Offices, Retail, Clinics' },
      { id: 's17', labelAr: 'قابلية التوسعة', labelEn: 'Scalability', valueAr: 'قابلة لإضافة بطاريات لاحقاً', valueEn: 'Expandable Storage Bank' },
    ],
    createdAt: '2026-01-18T10:00:00.000Z',
    updatedAt: '2026-01-18T10:00:00.000Z',
  },
  {
    id: 'prod-demo-6',
    nameAr: 'منظم شحن MPPT 100A ذكي (تجريبي)',
    nameEn: '100A Smart MPPT Charge Controller (Demo)',
    slug: '100a-mppt-charge-controller-demo',
    shortDescriptionAr: 'تتبع دقيق لنقطة القدرة القصوى لحماية بطاريات 12/24/48 فولت.',
    shortDescriptionEn: 'Precision maximum power point tracker protecting 12/24/48V battery banks.',
    descriptionAr:
      'نموذج تجريبي لمنظم شحن MPPT مناسب للأنظمة المستقلة ومحطات الاتصالات والمنازل الريفية.',
    descriptionEn:
      'Demo sample MPPT controller suited for off-grid cabins, telecom sites, and rural backup installations.',
    categoryId: 'cat-charge-controllers',
    brandId: 'brand-demo-3',
    model: 'HV-MPPT-100',
    sku: 'ARE-CC-100',
    price: 390,
    discountPrice: null,
    currency: 'USD',
    showPrice: true,
    images: [MEDIA_ASSETS.hybridInverter],
    powerWatts: 5200,
    voltage: '12 / 24 / 48V Auto',
    capacity: '100 A',
    efficiency: '98.5%',
    warrantyAr: 'ضمان مصنعي (تجريبي)',
    warrantyEn: 'Manufacturer Warranty (Demo)',
    availability: 'out_of_stock',
    stock: 0,
    featured: false,
    published: true,
    isDemo: true,
    specifications: [
      { id: 's18', labelAr: 'تيار الشحن الأقصى', labelEn: 'Max Charge Current', valueAr: '100 أمبير', valueEn: '100 A' },
      { id: 's19', labelAr: 'كفاءة التتبع', labelEn: 'Tracking Efficiency', valueAr: '99%', valueEn: '99%' },
    ],
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z',
  },
];

export const demoServices: ServiceItem[] = [
  {
    id: 'srv-1',
    titleAr: 'تصميم أنظمة الطاقة الشمسية',
    titleEn: 'Solar System Engineering & Design',
    descriptionAr: 'إعداد المخططات الكهربائية وتحديد الزوايا وتوزيع الألواح والبطاريات وفق طبيعة الموقع.',
    descriptionEn: 'Electrical schematics, array tilt planning, and component sizing tailored to site conditions.',
    detailsAr: 'يشمل التصميم دراسة الظلال، حسابات الكابلات والقواطع، وتحديد قدرة المحول وسعة التخزين.',
    detailsEn: 'Covers shading analysis, cable sizing, DC/AC protection, and inverter/storage matching.',
    iconName: 'Compass',
    image: MEDIA_ASSETS.heroSolarPlant,
    order: 1,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-2',
    titleAr: 'توريد وتركيب الأنظمة الشمسية',
    titleEn: 'Supply & Installation',
    descriptionAr: 'توريد المعدات المعتمدة وتنفيذ التركيب والتشغيل التجريبي وفق معايير السلامة.',
    descriptionEn: 'Certified equipment supply, disciplined mechanical/electrical installation, and commissioning.',
    detailsAr: 'نتولى التثبيت الهيكلي والتأريض وفحص الأداء قبل تسليم المنظومة.',
    detailsEn: 'Includes mounting structures, grounding, protection testing, and performance verification.',
    iconName: 'Wrench',
    image: MEDIA_ASSETS.commercialProject,
    order: 2,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-3',
    titleAr: 'حلول الطاقة للمنازل',
    titleEn: 'Residential Solar Solutions',
    descriptionAr: 'منظومات هجينة ومستقلة تضمن استمرار الكهرباء المنزلية وتخفض الاعتماد على الشبكة والمولدات.',
    descriptionEn: 'Hybrid and off-grid home systems ensuring uninterrupted power and lower fuel/grid expenses.',
    detailsAr: 'تركيب نظيف وهادئ مع بطاريات ليثيوم آمنة داخل المنازل.',
    detailsEn: 'Quiet, compact installations using safe indoor-rated LiFePO4 storage.',
    iconName: 'Home',
    image: MEDIA_ASSETS.lithiumBattery,
    order: 3,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-4',
    titleAr: 'حلول الطاقة للشركات والمصانع',
    titleEn: 'Commercial & Industrial Solar',
    descriptionAr: 'أنظمة متوسطة وعالية القدرة للأسطح التجارية والمستودعات والمشاريع الإنتاجية.',
    descriptionEn: 'Medium and large-scale rooftop or ground-mounted arrays for offices, warehouses, and plants.',
    detailsAr: 'تخطيط يراعي أوقات الذروة وتكلفة التشغيل وتوسعات المصنع المستقبلية.',
    detailsEn: 'Designed around daytime peak demand, operational continuity, and future expansion.',
    iconName: 'Building2',
    image: MEDIA_ASSETS.commercialProject,
    order: 4,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-5',
    titleAr: 'أنظمة ضخ المياه بالطاقة الشمسية',
    titleEn: 'Solar Water Pumping Systems',
    descriptionAr: 'تشغيل مضخات الري والآبار الزراعية بالطاقة الشمسية المباشرة دون تكاليف وقود متكررة.',
    descriptionEn: 'Direct solar-driven irrigation and borehole pumping systems removing ongoing diesel costs.',
    detailsAr: 'مناسبة للمزارع والمشاريع الريفية ومرافق تخزين المياه.',
    detailsEn: 'Well suited for agricultural estates, orchards, and rural water supply networks.',
    iconName: 'Droplets',
    image: MEDIA_ASSETS.solarPump,
    order: 5,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-6',
    titleAr: 'حلول تخزين الطاقة',
    titleEn: 'Energy Storage Systems',
    descriptionAr: 'تصميم وتوريد بنوك بطاريات ليثيوم قابلة للتوسع لتأمين الأحمال الحساسة ليلاً وعند الانقطاع.',
    descriptionEn: 'Scalable lithium battery banks securing critical loads overnight and during grid outages.',
    detailsAr: 'دمج احترافي مع المحولات الهجينة ومراقبة حالة الشحن ودرجات الحرارة.',
    detailsEn: 'Integrated cleanly with hybrid inverters, BMS monitoring, and thermal safety margins.',
    iconName: 'BatteryCharging',
    image: MEDIA_ASSETS.lithiumBattery,
    order: 6,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-7',
    titleAr: 'الصيانة والدعم الفني',
    titleEn: 'Maintenance & Technical Support',
    descriptionAr: 'فحص دوري، تنظيف احترافي للألواح، تشخيص أعطال المحولات وتحديث إعدادات البطاريات.',
    descriptionEn: 'Preventive inspections, panel cleaning guidance, inverter diagnostics, and BMS checks.',
    detailsAr: 'حماية الاستثمار وضمان أعلى كفاءة إنتاجية على مدار السنة.',
    detailsEn: 'Protecting long-term hardware lifespan and consistent seasonal generation.',
    iconName: 'ShieldCheck',
    image: MEDIA_ASSETS.hybridInverter,
    order: 7,
    published: true,
    isDemo: true,
  },
  {
    id: 'srv-8',
    titleAr: 'الاستشارات ودراسة الأحمال الكهربائية',
    titleEn: 'Energy Consulting & Load Auditing',
    descriptionAr: 'قياس وتحليل الاستهلاك الكهربائي واقتراح البديل الأفضل من حيث التكلفة والأداء.',
    descriptionEn: 'Practical consumption audits identifying the most cost-effective solar architecture.',
    detailsAr: 'تقارير واضحة تساعد أصحاب المشاريع على اتخاذ قرار استثماري سليم.',
    detailsEn: 'Clear technical recommendations empowering informed investment decisions.',
    iconName: 'LineChart',
    image: MEDIA_ASSETS.solarPanel,
    order: 8,
    published: true,
    isDemo: true,
  },
];

export const demoProjects: ProjectItem[] = [
  {
    id: 'proj-demo-1',
    titleAr: 'نموذج مشروع: محطة سطح تجاري',
    titleEn: 'Demo Showcase: Commercial Rooftop Array',
    slug: 'commercial-rooftop-array-demo',
    locationAr: 'يُحدّد من لوحة التحكم',
    locationEn: 'Editable in Admin',
    typeAr: 'تجاري / صناعي',
    typeEn: 'Commercial / Industrial',
    capacityLabel: '50 kWp (Demo)',
    completionDate: '2026-01',
    descriptionAr:
      'نموذج تجريبي يوضح طريقة عرض المشاريع المنفذة مع بيانات الموقع، القدرة الإنتاجية، والمعدات المستخدمة. يمكنك تعديله أو حذفه وإضافة مشاريع المؤسسة الفعلية من لوحة التحكم.',
    descriptionEn:
      'Demo sample project card illustrating portfolio presentation. Replace or delete this sample via the Admin Dashboard with verified company installations.',
    equipmentAr: ['ألواح شمسية ثنائية الوجه', 'محولات طاقة هجينة', 'قواطع حماية DC/AC وهياكل ألمنيوم'],
    equipmentEn: ['Bifacial solar modules', 'Hybrid string inverters', 'DC/AC protection & aluminum racking'],
    images: [MEDIA_ASSETS.commercialProject, MEDIA_ASSETS.heroSolarPlant],
    published: true,
    featured: true,
    isDemo: true,
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'proj-demo-2',
    titleAr: 'نموذج مشروع: منظومة ضخ زراعي بالطاقة الشمسية',
    titleEn: 'Demo Showcase: Solar Agricultural Pumping',
    slug: 'solar-agricultural-pumping-demo',
    locationAr: 'يُحدّد من لوحة التحكم',
    locationEn: 'Editable in Admin',
    typeAr: 'زراعي',
    typeEn: 'Agricultural',
    capacityLabel: '11 kWp (Demo)',
    completionDate: '2026-01',
    descriptionAr:
      'نموذج تجريبي لمشاريع الري الزراعي بالطاقة الشمسية. يوضح البنية الكاملة لحقول الصور وتفاصيل المعدات.',
    descriptionEn:
      'Demo sample showcase for agricultural pumping projects. Editable and removable from Admin.',
    equipmentAr: ['ألواح شمسية أحادية البلورة', 'وحدة تحكم MPPT للمضخات', 'هياكل تثبيت أرضية مجلفنة'],
    equipmentEn: ['Monocrystalline solar array', 'Solar pump MPPT drive', 'Galvanized ground mounting'],
    images: [MEDIA_ASSETS.solarPump],
    published: true,
    featured: true,
    isDemo: true,
    createdAt: '2026-01-08T09:00:00.000Z',
  },
];

export const demoPosts: BlogPost[] = [
  {
    id: 'post-demo-1',
    titleAr: 'كيفية اختيار الألواح الشمسية المناسبة لموقعك',
    titleEn: 'How to Choose the Right Solar Panels for Your Site',
    slug: 'how-to-choose-solar-panels',
    categoryAr: 'أدلة تقنية',
    categoryEn: 'Technical Guides',
    excerptAr: 'معايير عملية لمقارنة كفاءة الخلايا، معامل الحرارة، ونوع الزجاج قبل شراء الألواح الشمسية.',
    excerptEn: 'Practical criteria to compare cell efficiency, temperature coefficient, and glass durability before buying panels.',
    contentAr: `يعتمد اختيار اللوح الشمسي المناسب على عدة عوامل تتجاوز القدرة الاسمية بالواط فقط.

أولاً: كفاءة اللوح ومساحة التركيب
إذا كانت مساحة السطح محدودة، فإن الألواح ذات الكفاءة الأعلى (مثل تقنية N-Type أحادية البلورة) تنتج طاقة أكبر من المساحة نفسها.

ثانياً: معامل الحرارة
في المناطق الحارة تنخفض إنتاجية الألواح قليلاً مع ارتفاع درجة حرارة السطح، لذلك يُفضّل اختيار ألواح ذات معامل حرارة منخفض وتوفير تهوية كافية أسفل الهياكل.

ثالثاً: الضمان وجودة الإطار
راجع شروط الضمان الخطي للأداء وجودة صندوق التوصيل IP68 وتوافق الأبعاد مع الهياكل المقاومة للرياح.`,
    contentEn: `Choosing the right solar panel requires looking beyond the headline wattage rating.

1. Module Efficiency & Roof Space
When rooftop area is limited, higher-efficiency N-type monocrystalline panels deliver greater generation per square meter.

2. Temperature Coefficient
In warm climates, panel output drops as cell temperature rises. Lower temperature coefficients and proper rear ventilation preserve midday yield.

3. Durability & Warranty Terms
Review linear performance warranties, IP68 junction box ratings, and frame strength suited for local wind conditions.`,
    coverImage: MEDIA_ASSETS.solarPanel,
    authorAr: 'فريق التحرير الفني (نموذج)',
    authorEn: 'Technical Editorial (Demo)',
    publishedAt: '2026-01-15',
    published: true,
    isDemo: true,
  },
  {
    id: 'post-demo-2',
    titleAr: 'الفرق بين بطاريات الليثيوم LiFePO4 والبطاريات التقليدية',
    titleEn: 'LiFePO4 Lithium vs. Lead-Acid Solar Batteries',
    slug: 'lifepo4-vs-lead-acid-batteries',
    categoryAr: 'تخزين الطاقة',
    categoryEn: 'Energy Storage',
    excerptAr: 'مقارنة واضحة من حيث عمر الدورات، عمق التفريغ، الكفاءة، ومتطلبات الصيانة اليومية.',
    excerptEn: 'Clear comparison across cycle life, depth of discharge, round-trip efficiency, and maintenance.',
    contentAr: `تُعد البطارية أحد أكثر المكونات تأثيراً في عمر وتكلفة أنظمة الطاقة الشمسية الهجينة والمستقلة.

بطاريات الليثيوم LiFePO4:
تتميز بعمر دورات مرتفع، وكفاءة شحن وتفريغ عالية، وقدرة على التفريغ حتى 80%–90% دون تضرر كبير، مع وجود نظام حماية إلكتروني BMS.

البطاريات التقليدية (AGM / Gel):
تكلفتها الأولية أقل، إلا أنها تحتاج إلى تخطيط أدق لعمق التفريغ (عادة 50%) وغالباً ما يكون عمرها الافتراضي أقصر في ظروف الاستخدام اليومي الكثيف.`,
    contentEn: `Battery chemistry strongly shapes the total lifecycle cost and dependability of hybrid and off-grid solar systems.

LiFePO4 Lithium Batteries:
Provide higher cycle life, strong round-trip efficiency, deeper usable discharge (typically 80–90%), and integrated electronic BMS protection.

Traditional Lead-Acid (AGM / Gel):
Offer lower upfront cost, but require shallower discharge limits (around 50%) and shorter replacement intervals under heavy daily cycling.`,
    coverImage: MEDIA_ASSETS.lithiumBattery,
    authorAr: 'فريق التحرير الفني (نموذج)',
    authorEn: 'Technical Editorial (Demo)',
    publishedAt: '2026-01-18',
    published: true,
    isDemo: true,
  },
  {
    id: 'post-demo-3',
    titleAr: 'خطوات صيانة الأنظمة الشمسية للحفاظ على كفاءتها',
    titleEn: 'Routine Solar System Maintenance Checklist',
    slug: 'solar-maintenance-checklist',
    categoryAr: 'الصيانة',
    categoryEn: 'Maintenance',
    excerptAr: 'إرشادات دورية لتنظيف الألواح وفحص التوصيلات ومراقبة أداء المحولات والبطاريات.',
    excerptEn: 'Simple seasonal checks for panel cleaning, cable integrity, inverter cooling, and battery health.',
    contentAr: `تحافظ الصيانة البسيطة والدورية على استقرار الإنتاجية وتطيل عمر المنظومة الشمسية.

1. تنظيف الألواح في الصباح الباكر أو المساء لإزالة الغبار دون تعريض الزجاج الساخن لصدمة حرارية.
2. التأكد من عدم وجود ظلال جديدة ناتجة عن نمو الأشجار أو تمديدات جديدة.
3. فحص تهوية المحولات وعدم انسداد فتحات التبريد.
4. مراجعة شد الوصلات والقواطع بواسطة فني مختص بشكل دوري.`,
    contentEn: `Consistent preventive maintenance preserves daily generation and extends equipment longevity.

1. Clean dusty panels early in the morning or after sunset to avoid thermal shock on hot glass.
2. Check for new shading sources such as growing trees or rooftop additions.
3. Keep inverter cooling fins and vents unobstructed for clean airflow.
4. Schedule periodic torque and breaker inspections with a qualified technician.`,
    coverImage: MEDIA_ASSETS.hybridInverter,
    authorAr: 'فريق التحرير الفني (نموذج)',
    authorEn: 'Technical Editorial (Demo)',
    publishedAt: '2026-01-22',
    published: true,
    isDemo: true,
  },
];

export function createInitialDatabase(): AppDatabase {
  return {
    products: demoProducts,
    categories: demoCategories,
    brands: demoBrands,
    services: demoServices,
    projects: demoProjects,
    posts: demoPosts,
    testimonials: [],
    messages: [],
    quotations: [],
    banners: defaultBanners,
    about: defaultAbout,
    settings: defaultSettings,
    auditLogs: [],
    demoSeeded: true,
  };
}

export function createEmptyDatabase(): AppDatabase {
  return {
    products: [],
    categories: [],
    brands: [],
    services: [],
    projects: [],
    posts: [],
    testimonials: [],
    messages: [],
    quotations: [],
    banners: defaultBanners,
    about: defaultAbout,
    settings: defaultSettings,
    auditLogs: [],
    demoSeeded: false,
  };
}
