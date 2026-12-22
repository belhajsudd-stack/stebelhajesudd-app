import { LangCode } from './i18n';

export const IMG_HERO_LUXURY = '/src/assets/images/luxury_hero_oil_1797936343684.jpg';
export const IMG_5W30_GOLD = '/src/assets/images/luxury_5w30_gold_1797936342630.jpg';
export const IMG_75W90_GEAR = '/src/assets/images/luxury_75w90_gear_1797936344417.jpg';
export const IMG_DOT4_BRAKE = '/src/assets/images/luxury_dot4_brake_1797936343340.jpg';
export const IMG_COOLANT_5L = '/src/assets/images/luxury_coolant_5l_1797936344439.jpg';
export const IMG_20W50_5L = '/src/assets/images/luxury_20w50_5l_1797936344489.jpg';
export const IMG_SAE40_4L = '/src/assets/images/oil_sae40_4l_1797935373681.jpg';
export const IMG_10W40_5L = '/src/assets/images/oil_10w40_5l_1797935372695.jpg';
export const IMG_15W40_4L = '/src/assets/images/oil_15w40_4l_1797935372219.jpg';
export const IMG_DRUM_200L = '/src/assets/images/oil_drum_200l_1797935371758.jpg';
export const IMG_5W30_1L = '/src/assets/images/oil_5w30_1l_1797935371664.jpg';
export const IMG_DEPOT = '/src/assets/images/marrakech_depot_hero_1797935373382.jpg';

export type CategoryId = 'engine' | 'gear' | 'brake' | 'care';

export interface ProductReview {
  name: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  initials: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  size: '1L' | '4L' | '5L' | '200L';
  price: number;
  oldPrice?: number;
  badge?: 'Promo -20%' | 'Best Seller' | 'Nouveau';
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  image: string;
  gallery: string[];
  viscosity: string;
  oilType: string;
  usage: string;
  compatibleCars: string;
  description: Record<LangCode, string>;
  reviews: ProductReview[];
}

export const WHATSAPP_NUMBER = '212661223344';
export const FREE_DELIVERY_THRESHOLD = 1000;

export const MOROCCO_CITIES: Array<{ name: string; fee: number }> = [
  { name: 'Marrakech Centre', fee: 20 },
  { name: 'Marrakech (Retrait Magasin)', fee: 0 },
  { name: 'Hors Marrakech (Environs)', fee: 50 },
  { name: 'Casablanca', fee: 100 },
  { name: 'Rabat / Salé', fee: 100 },
  { name: 'Agadir', fee: 100 },
  { name: 'Tanger', fee: 150 },
  { name: 'Fès', fee: 150 },
  { name: 'Meknès', fee: 150 },
  { name: 'Oujda', fee: 150 },
  { name: 'Kénitra', fee: 100 },
  { name: 'El Jadida', fee: 100 },
  { name: 'Safi', fee: 100 },
  { name: 'Essaouira', fee: 100 },
  { name: 'Béni Mellal', fee: 100 },
  { name: 'Laâyoune', fee: 150 },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'mx-sae40-4l',
    name: 'SAE 40 Premium',
    brand: 'MOTORXIA',
    category: 'engine',
    size: '4L',
    price: 99,
    oldPrice: 120,
    badge: 'Promo -20%',
    rating: 4.9,
    reviewsCount: 148,
    inStock: true,
    image: IMG_SAE40_4L,
    gallery: [IMG_SAE40_4L, IMG_DEPOT, IMG_DRUM_200L],
    viscosity: 'SAE 40',
    oilType: 'Minérale Haute Protection',
    usage: 'Essence & Diesel',
    compatibleCars: 'Dacia Logan, Renault Clio, Peugeot 206/307, Utilitaires',
    description: {
      darija: 'زيت محرك ممتازة كتحمي الموطور مزيان فالحرارة ديال مراكش والمغرب. عرض خاص دابا بـ 99 درهم عوض 120!',
      fr: 'Huile moteur minérale haute résistance formulée pour offrir une lubrification fiable sous forte chaleur marocaine.',
      en: 'High-resistance mineral motor oil engineered for dependable lubrication in high Moroccan temperatures.',
      ar: 'زيت محرك معدني عالي المقاومة مصمم لتوفير حماية موثوقة في الأجواء الحارة.',
      es: 'Aceite mineral de alta resistencia formulado para climas cálidos.',
      tzm: 'ⵣⵣⵉⵜ ⵏ ⵓⵎⵓⵜⵓⵔ ⵉⵜⵜⵃⴼⴰⴹⵏ ⴳ ⵜⵎⵏⴰⴹⵉⵏ ⵉⵔⵖⴰⵏ.',
    },
    reviews: [
      { name: 'Hassan B.', city: 'Marrakech', rating: 5, date: 'Il y a 2 jours', comment: 'Khdit 4 bidons l garage dyali, qualité top w livraison f 2h!', initials: 'HB' },
      { name: 'Karim E.', city: 'Safi', rating: 5, date: 'Il y a 1 semaine', comment: 'Très bon rapport qualité prix à 99 DH.', initials: 'KE' },
    ],
  },
  {
    id: 'mx-10w40-5l',
    name: '10W40 Synthétique',
    brand: 'MOTORXIA',
    category: 'engine',
    size: '5L',
    price: 180,
    rating: 4.9,
    reviewsCount: 214,
    inStock: true,
    image: IMG_10W40_5L,
    gallery: [IMG_10W40_5L, IMG_HERO_LUXURY, IMG_DEPOT],
    viscosity: '10W-40',
    oilType: 'Semi-Synthétique',
    usage: 'Essence, Diesel & Turbo',
    compatibleCars: 'Golf 5/6, Megane, 208, Kangoo, Berlingo, Mercedes CDI',
    description: {
      darija: 'زيت نصف اصطناعية 5 لتر ممتازة للطريق الطويلة وكتنقص من صوت الموطور.',
      fr: 'Formule semi-synthétique avancée réduisant les frottements, l’usure à froid et la consommation de carburant.',
      en: 'Advanced semi-synthetic formula reducing friction, cold-start wear, and fuel consumption.',
      ar: 'تركيبة نصف اصطناعية متطورة تقلل الاحتكاك وتحمي المحرك عند التشغيل البارد.',
      es: 'Fórmula semisintética avanzada que reduce la fricción y el desgaste.',
      tzm: 'ⵣⵣⵉⵜ ⵜⴰⵎⴰⵢⵏⵓⵜ ⵉⵜⵜⵙⴼⵔⵓⵏ ⴰⵎⵓⵜⵓⵔ ⴳ ⵓⴱⵔⵉⴷ.',
    },
    reviews: [
      { name: 'Yassine M.', city: 'Casablanca', rating: 5, date: 'Il y a 3 jours', comment: 'Moteur walla khfif w saket, recommandé!', initials: 'YM' },
    ],
  },
  {
    id: 'mx-15w40-4l',
    name: '15W40 Heavy Duty',
    brand: 'MOTORXIA',
    category: 'engine',
    size: '4L',
    price: 150,
    rating: 4.8,
    reviewsCount: 96,
    inStock: true,
    image: IMG_15W40_4L,
    gallery: [IMG_15W40_4L, IMG_DRUM_200L, IMG_DEPOT],
    viscosity: '15W-40',
    oilType: 'Renforcée Diesel',
    usage: 'Diesel, Taxis & Utilitaires',
    compatibleCars: 'Mercedes 240/250, Fiat Ducato, Transit, Hyundai H100',
    description: {
      darija: 'زيت قوية مخصصة للديزل، الطاكسيات والطوموبيلات ديال الخدمة الثقيلة.',
      fr: 'Lubrifiant renforcé spécialement conçu pour moteurs diesel à fort kilométrage, taxis et flottes utilitaires.',
      en: 'Heavy-duty lubricant crafted for high-mileage diesel engines, taxis, and commercial fleets.',
      ar: 'زيت معزز خصيصاً لمحركات الديزل وسيارات الأجرة والمركبات التجارية.',
      es: 'Lubricante reforzado para motores diésel de alto kilometraje y flotas.',
      tzm: 'ⵣⵣⵉⵜ ⵉⴷⵓⵙⵏ ⵉ ⴷⵉⵣⵉⵍ ⴷ ⵜⵎⵙⵙⵓⴷⵉⵏ ⵏ ⵜⵡⵓⵔⵉ.',
    },
    reviews: [
      { name: 'Abdelilah R.', city: 'Agadir', rating: 5, date: 'Il y a 5 jours', comment: 'Parfaite pour mon Kangoo diesel.', initials: 'AR' },
    ],
  },
  {
    id: 'mx-5w30-4l',
    name: '5W30 Full Synthétique',
    brand: 'MOTORXIA GOLD',
    category: 'engine',
    size: '4L',
    price: 220,
    badge: 'Best Seller',
    rating: 5.0,
    reviewsCount: 312,
    inStock: true,
    image: IMG_5W30_GOLD,
    gallery: [IMG_5W30_GOLD, IMG_5W30_1L, IMG_HERO_LUXURY],
    viscosity: '5W-30',
    oilType: '100% Synthétique Long Life',
    usage: 'Essence & Diesel FAP / Turbo',
    compatibleCars: 'Golf 7/8, Audi, BMW, Mercedes, Peugeot BlueHDi, Dacia dCi',
    description: {
      darija: 'الأفضل مبيعاً! زيت 100% اصطناعية ذهبية للسيارات الجديدة كتحمي التوربو والـ FAP.',
      fr: 'Notre fleuron 100% synthétique Long Life. Protection optimale du turbo, du FAP et propreté moteur exceptionnelle.',
      en: 'Our flagship 100% synthetic Long Life oil. Peak turbo, DPF protection, and unmatched engine cleanliness.',
      ar: 'الأكثر مبيعاً! زيت اصطناعي بالكامل 100% يحمي التوربو وفلتر الجزيئات FAP.',
      es: 'Nuestro buque insignia 100% sintético Long Life para máxima protección.',
      tzm: 'ⵣⵣⵉⵜ ⵏ ⵡⵓⵔⵖ 100% ⵉ ⵜⵎⵙⵙⵓⴷⵉⵏ ⵜⵉⵎⴰⵢⵏⵓⵜⵉⵏ.',
    },
    reviews: [
      { name: 'Mehdi K.', city: 'Rabat', rating: 5, date: 'Hier', comment: 'Qualité comparable aux grandes marques européennes, packaging luxe!', initials: 'MK' },
      { name: 'Soufiane A.', city: 'Marrakech', rating: 5, date: 'Il y a 4 jours', comment: 'Golf 7 GTD — silence moteur parfait.', initials: 'SA' },
    ],
  },
  {
    id: 'mx-20w50-5l',
    name: '20W50 Classic Shield',
    brand: 'MOTORXIA',
    category: 'engine',
    size: '5L',
    price: 160,
    rating: 4.8,
    reviewsCount: 118,
    inStock: true,
    image: IMG_20W50_5L,
    gallery: [IMG_20W50_5L, IMG_SAE40_4L, IMG_DEPOT],
    viscosity: '20W-50',
    oilType: 'Anti-Usure Haute Viscosité',
    usage: 'Moteurs forts kilométrages',
    compatibleCars: 'Renault 19/Clio, Peugeot 205/405, Mercedes W124, Pick-up',
    description: {
      darija: 'زيت ثقيلة 5 لتر كتحافظ على الموطور القديم وكتنقص من نقص الزيت.',
      fr: 'Viscosité épaisse idéale pour maintenir une pression d’huile stable sur les moteurs à kilométrage élevé.',
      en: 'High-viscosity formula maintaining stable oil pressure in high-mileage engines.',
      ar: 'لزوجة مثالية للحفاظ على ضغط الزيت وتقليل الاستهلاك في المحركات القديمة.',
      es: 'Alta viscosidad ideal para motores con alto kilometraje.',
      tzm: 'ⵣⵣⵉⵜ ⵉⵖⵓⵙⵏ ⵉ ⵉⵎⵓⵜⵓⵔⵏ ⵉⵇⴱⵓⵔⵏ.',
    },
    reviews: [
      { name: 'Omar T.', city: 'Fès', rating: 5, date: 'Il y a 6 jours', comment: 'Livraison rapide à Fès et bidon bien scellé.', initials: 'OT' },
    ],
  },
  {
    id: 'mx-75w90-1l',
    name: 'Huile Boite 75W90',
    brand: 'MOTORXIA TECH',
    category: 'gear',
    size: '1L',
    price: 90,
    badge: 'Nouveau',
    rating: 4.9,
    reviewsCount: 74,
    inStock: true,
    image: IMG_75W90_GEAR,
    gallery: [IMG_75W90_GEAR, IMG_DEPOT],
    viscosity: '75W-90 GL-5',
    oilType: 'Synthétique Transmission',
    usage: 'Boite manuelle & Pont',
    compatibleCars: 'Toutes boîtes manuelles européennes, asiatiques et 4x4',
    description: {
      darija: 'زيت لابواط 75W90 كتخلي تبديل الفيتاس رطب وسلس فالصيف والشتاء.',
      fr: 'Assure des passages de vitesses fluides et une protection extrême des engrenages contre la pression et la chaleur.',
      en: 'Delivers silky gear shifts and extreme pressure protection for manual transmissions and differentials.',
      ar: 'توفر سلاسة فائقة في تغيير السرعات وحماية قوية لتروس علبة السرعة.',
      es: 'Cambios de marcha suaves y máxima protección para engranajes.',
      tzm: 'ⵣⵣⵉⵜ ⵏ ⵜⵙⵏⴷⵓⵇⵜ ⵉ ⵓⵙⵏⴼⵍ ⴰⴼⵙⴰⵙ.',
    },
    reviews: [
      { name: 'Nabil H.', city: 'Tanger', rating: 5, date: 'Il y a 1 semaine', comment: 'La boite passe comme du beurre maintenant.', initials: 'NH' },
    ],
  },
  {
    id: 'mx-dot4-1l',
    name: 'Liquide Frein DOT4',
    brand: 'MOTORXIA TECH',
    category: 'brake',
    size: '1L',
    price: 70,
    rating: 4.9,
    reviewsCount: 65,
    inStock: true,
    image: IMG_DOT4_BRAKE,
    gallery: [IMG_DOT4_BRAKE, IMG_DEPOT],
    viscosity: 'DOT 4 (270°C)',
    oilType: 'Synthétique Haute Ébullition',
    usage: 'Freinage ABS / ESP',
    compatibleCars: 'Compatible tous véhicules tourisme, SUV et utilitaires',
    description: {
      darija: 'ليكيد فران DOT4 أصلي كيحمي سيستام الفران ABS وكيقاوم السخونية.',
      fr: 'Point d’ébullition élevé pour un freinage précis et sécurisant en ville comme sur routes de montagne.',
      en: 'High boiling point synthetic fluid for crisp, dependable ABS/ESP braking.',
      ar: 'سائل فرامل بدرجة غليان عالية لضمان كبح آمن ودقيق في جميع الظروف.',
      es: 'Alto punto de ebullición para una frenada segura y precisa.',
      tzm: 'ⴰⵎⴰⵏ ⵏ ⵓⴼⵔⴰⵏ DOT4 ⵉ ⵜⵖⵍⵙⵜ ⵜⴰⵎⵇⵇⵔⴰⵏⵜ.',
    },
    reviews: [
      { name: 'Tariq S.', city: 'Marrakech', rating: 5, date: 'Il y a 3 jours', comment: 'Original et très efficace.', initials: 'TS' },
    ],
  },
  {
    id: 'mx-coolant-5l',
    name: 'Liquide Refroidissement',
    brand: 'MOTORXIA CARE',
    category: 'care',
    size: '5L',
    price: 85,
    rating: 4.8,
    reviewsCount: 103,
    inStock: true,
    image: IMG_COOLANT_5L,
    gallery: [IMG_COOLANT_5L, IMG_DEPOT],
    viscosity: '-25°C / +115°C',
    oilType: 'Organique Anti-Corrosion',
    usage: 'Radiateur & Circuit refroidissement',
    compatibleCars: 'Tous moteurs aluminium et fonte, essence et diesel',
    description: {
      darija: 'ماء رادياتور 5 لتر كيمنع السخونية والصدأ فالصيف ديال مراكش.',
      fr: 'Protection longue durée 5 ans contre la surchauffe estivale, le gel hivernal et la corrosion du radiateur.',
      en: '5-year extended-life protection against summer overheating, frost, and radiator corrosion.',
      ar: 'حماية طويلة الأمد ضد ارتفاع الحرارة والصدأ في المبرد.',
      es: 'Protección de larga duración contra sobrecalentamiento y corrosión.',
      tzm: 'ⴰⵎⴰⵏ ⵏ ⵓⵙⵙⵎⵉⴹ ⵉ ⵓⵃⴼⴰⴹ ⵙⴳ ⵜⵔⵖⵉ.',
    },
    reviews: [
      { name: 'Reda Z.', city: 'Meknès', rating: 5, date: 'Il y a 9 jours', comment: 'Ne chauffe plus même en plein été!', initials: 'RZ' },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: 'Youssef Benali',
    city: 'Marrakech',
    car: 'Golf 7 GTD',
    rating: 5,
    initials: 'YB',
    quote: 'Livraison f 2 sway3 f Guéliz, emballage luxe bhal les grandes marques mondiales. 5W30 top!',
  },
  {
    name: 'Salim Chraibi',
    city: 'Casablanca',
    car: 'Mercedes Classe C',
    rating: 5,
    initials: 'SC',
    quote: 'Commandé sur WhatsApp en 30 secondes, reçu le lendemain à Casa. Qualité irréprochable.',
  },
  {
    name: 'Imane Tazi',
    city: 'Agadir',
    car: 'Peugeot 208',
    rating: 5,
    initials: 'IT',
    quote: 'Service client rassurant et prix vraiment justes. Je recommande MOTORXIA sans hésiter.',
  },
  {
    name: 'Hamza El Idrissi',
    city: 'Tanger',
    car: 'Dacia Duster dCi',
    rating: 5,
    initials: 'HE',
    quote: 'Moteur plus silencieux dès la première vidange avec la 10W40. Bravo l’équipe Marrakech!',
  },
];
