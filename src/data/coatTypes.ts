export type CoatType =
  | 'curly_wavy'
  | 'double'
  | 'long_silky'
  | 'short_smooth'
  | 'feathered'
  | 'wire';

export type CareTask = {
  title: string;
  cadence: string;
};

export type CoatMeta = {
  key: CoatType;
  /** User facing label. Copy rule: no dashes anywhere. */
  label: string;
  /** Short form for pills, e.g. "Curly coat". */
  shortLabel: string;
  /** Example breeds shown on the quiz card, in Australian vernacular. */
  exampleBreeds: string;
  /** Whether this coat has a card in the visual quiz. */
  quizCard: boolean;
  /**
   * Whether Dogify stocks products for this coat yet. When false, product
   * surfaces show a warm "coat support coming soon" state instead of
   * recommendations. Flipping this to true (plus tagging products in
   * Shopify) is all that is needed to launch a new coat range.
   */
  productsAvailable: boolean;
  /** Shopify product tag used to filter every product surface. */
  shopifyTag: string;
  /** Name of the recommended kit for this coat. */
  kitName: string;
  /** Weekly care plan template. */
  weeklyPlan: CareTask[];
  /** One warm sentence about this coat for the results screen. */
  blurb: string;
};

export const COAT_ORDER: CoatType[] = [
  'curly_wavy',
  'double',
  'long_silky',
  'short_smooth',
  'feathered',
  'wire',
];

export const COAT_META: Record<CoatType, CoatMeta> = {
  curly_wavy: {
    key: 'curly_wavy',
    label: 'Curly and wavy',
    shortLabel: 'Curly coat',
    exampleBreeds: 'Oodles, Poodles, Bichons',
    quizCard: true,
    productsAvailable: true,
    shopifyTag: 'coat:curly_wavy',
    kitName: 'The Oodle Kit',
    weeklyPlan: [
      { title: 'Line brush, ears and armpits', cadence: '3 times a week' },
      { title: 'Comb check for matting', cadence: 'twice a week' },
      { title: 'Bath and conditioner', cadence: 'weekly' },
    ],
    blurb: 'Curly coats love a gentle routine. Regular brushing works with the curl, not against it, and keeps matting away between grooms.',
  },
  double: {
    key: 'double',
    label: 'Double coat',
    shortLabel: 'Double coat',
    exampleBreeds: 'Huskies, Shepherds, Corgis',
    quizCard: true,
    productsAvailable: true,
    shopifyTag: 'coat:double',
    kitName: 'The Double Coat Kit',
    weeklyPlan: [
      { title: 'Undercoat rake through the body', cadence: 'twice a week' },
      { title: 'Slicker brush the feathering', cadence: 'twice a week' },
      { title: 'Deshedding session', cadence: 'weekly' },
    ],
    blurb: 'Double coats do their best work when the undercoat can breathe. A regular rake through keeps shedding manageable and the coat healthy.',
  },
  long_silky: {
    key: 'long_silky',
    label: 'Long and silky',
    shortLabel: 'Silky coat',
    exampleBreeds: 'Yorkies, Maltese, Shih Tzus',
    quizCard: true,
    productsAvailable: true,
    shopifyTag: 'coat:long_silky',
    kitName: 'The Silky Coat Kit',
    weeklyPlan: [
      { title: 'Gentle brush from the skin out', cadence: 'daily' },
      { title: 'Comb through the ears and tail', cadence: '3 times a week' },
      { title: 'Bath and light conditioner', cadence: 'weekly' },
    ],
    blurb: 'Silky coats stay flowing with little and often care. A daily once over keeps tangles from ever getting a head start.',
  },
  short_smooth: {
    key: 'short_smooth',
    label: 'Short and smooth',
    shortLabel: 'Smooth coat',
    exampleBreeds: 'Staffies, Frenchies, Kelpies',
    quizCard: true,
    productsAvailable: true,
    shopifyTag: 'coat:short_smooth',
    kitName: 'The Smooth Coat Kit',
    weeklyPlan: [
      { title: 'Rubber brush to lift loose hair', cadence: 'twice a week' },
      { title: 'Wipe down after big walks', cadence: 'as needed' },
      { title: 'Bath with gentle shampoo', cadence: 'fortnightly' },
    ],
    blurb: 'Smooth coats are wonderfully low fuss. A quick rubber brush keeps the shine up and the sofa fur down.',
  },
  feathered: {
    key: 'feathered',
    label: 'Feathered',
    shortLabel: 'Feathered coat',
    exampleBreeds: 'Spaniels, Border Collies, Golden Retrievers',
    quizCard: true,
    productsAvailable: true,
    shopifyTag: 'coat:feathered',
    kitName: 'The Feathered Coat Kit',
    weeklyPlan: [
      { title: 'Slicker brush the feathering', cadence: '3 times a week' },
      { title: 'Comb behind ears and under legs', cadence: 'twice a week' },
      { title: 'Bath and conditioner', cadence: 'weekly' },
    ],
    blurb: 'Feathered coats shine when the soft bits behind the ears and legs get a little extra love. The rest mostly looks after itself.',
  },
  wire: {
    key: 'wire',
    label: 'Wire',
    shortLabel: 'Wire coat',
    exampleBreeds: 'Schnauzers, Westies, Scotties',
    quizCard: false,
    productsAvailable: false,
    shopifyTag: 'coat:wire',
    kitName: 'The Wire Coat Kit',
    weeklyPlan: [],
    blurb: 'Wire coats are wonderfully hardy and have their own special routine. We are putting together care plans and products made just for them.',
  },
};

export function coatMeta(coat: CoatType): CoatMeta {
  return COAT_META[coat];
}

/** The five coats that appear as cards in the visual quiz. */
export function quizCoats(): CoatMeta[] {
  return COAT_ORDER.map((c) => COAT_META[c]).filter((m) => m.quizCard);
}

/** Coats with a live product range, for the "Kits for every coat" grid. */
export function supportedCoats(): CoatMeta[] {
  return COAT_ORDER.map((c) => COAT_META[c]).filter((m) => m.productsAvailable);
}
