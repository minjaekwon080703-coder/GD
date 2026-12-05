// All game content and tuning numbers live here.
// Pure data: no browser code, so a desktop build can reuse it unchanged.
// Anything marked DRAFT is a placeholder call from the plan doc; change freely.

export const SHIFT_MINUTES = 360;        // 10pm → 4am, in game minutes
export const REAL_SECONDS_PER_GAME_MINUTE = 1; // ~1 real minute per game hour (DECIDED)

export const STEPS = ['base', 'sauce', 'topping'];
export const STEP_LABEL = { base: '베이스', sauce: '국물 · 양념', topping: '토핑' };

// cost = price per serving at prep (DRAFT); short = label on the small counter tiles
export const INGREDIENTS = {
  tteok:     { name: '떡',         step: 'base',    cost: 400 },
  eomuk:     { name: '어묵',       step: 'base',    cost: 400 },
  myeon:     { name: '면',         step: 'base',    cost: 300 },
  banjuk:    { name: '반죽',       step: 'base',    cost: 0, secret: true },
  gochujang: { name: '고추장 양념', short: '고추장', step: 'sauce',   cost: 200 },
  myeolchi:  { name: '멸치 육수',   short: '멸치육수', step: 'sauce',   cost: 200, broth: true },
  ramyeon:   { name: '라면 국물',   short: '라면국물', step: 'sauce',   cost: 200, broth: true },
  ganjang:   { name: '간장 양념',   short: '간장양념', step: 'sauce',   cost: 200 },
  egg:       { name: '달걀',       step: 'topping', cost: 200 },
  pa:        { name: '대파',       step: 'topping', cost: 100 },
  hobak:     { name: '애호박',     step: 'topping', cost: 150 },
  oi:        { name: '오이',       step: 'topping', cost: 150 },
  kkae:      { name: '깨',         step: 'topping', cost: 100 },
};

export const STARTING_INGREDIENTS = [
  'tteok', 'eomuk', 'myeon', 'gochujang', 'myeolchi', 'ramyeon', 'egg', 'pa', 'hobak',
];

// Tags: filling, soup, fast, light (DECIDED builds and tags; prices DRAFT)
export const DISHES = {
  tteokbokki: { name: '떡볶이',   build: ['tteok', 'gochujang', 'egg'],   tags: ['filling'],        price: 3500 },
  ramyeon:    { name: '라면',     build: ['myeon', 'ramyeon', 'egg'],     tags: ['filling', 'soup'], price: 4000 },
  eomuktang:  { name: '어묵탕',   build: ['eomuk', 'myeolchi', 'pa'],     tags: ['soup', 'fast'],    price: 3000 },
  janchi:     { name: '잔치국수', build: ['myeon', 'myeolchi', 'hobak'],  tags: ['soup', 'light'],   price: 4000 },
  bibim:      { name: '비빔국수', build: ['myeon', 'gochujang', 'oi'],    tags: ['light', 'fast'],   price: 4500 },
  tteokkochi: { name: '떡꼬치',   build: ['tteok', 'ganjang', 'kkae'],    tags: ['fast'],            price: 2500 },
  sujebi:     { name: '수제비',   build: ['banjuk', 'myeolchi', 'hobak'], tags: ['soup'],            price: 4500, secret: true },
};

export const TAG_LABEL = { filling: '든든한', soup: '국물', fast: '빨리 나오는', light: '가벼운' };

// Crowds by game minute since 10pm (DECIDED times and wants; rates DRAFT, passers-by per game hour)
export const CROWDS = [
  { id: 'dinner',  name: '저녁 손님',     from: 0,   to: 120, wants: 'filling', rate: 7 },
  { id: 'concert', name: '공연 끝난 관객', from: 120, to: 210, wants: 'fast',    rate: 16 },
  { id: 'shift',   name: '야간 근무자',   from: 210, to: 330, wants: 'soup',    rate: 8 },
  { id: 'jogger',  name: '새벽 러너',     from: 330, to: 360, wants: 'light',   rate: 6 },
];

export const TIP_FIT = 1000;    // dish fits the crowd (DRAFT)
export const TIP_OTHER = 300;   // still sells, smaller tip (DRAFT)
export const FIT_WEIGHT = 3;    // how much more likely a customer orders a dish that fits their crowd

export const STARTING_MONEY = 50000;   // DRAFT
export const BUNDLE = 5;               // stock is bought in bundles of 5 servings
export const RUSH_PRICE_MULT = 2;      // buying 1 serving mid-shift from the corner shop
export const LINE_CAP = 5;             // passers-by won't join a longer line (nobody ever *leaves* it)
export const COOK_MINUTES = 4;
export const POT_CAP = 6;              // ladles of broth before a refill
export const BIG_POT_CAP = 12;
export const POT_REFILL_MINUTES = 6;
export const LANTERN_MULT = 1.3;

// Dawn shop (DRAFT prices)
export const SHOP = [
  { id: 'oi',      kind: 'ingredient', name: '오이',        price: 110000, gives: ['oi'],      note: '비빔국수를 만들 수 있어요' },
  { id: 'ganjang', kind: 'ingredient', name: '간장 양념',   price: 60000, gives: ['ganjang'], note: '깨와 함께 떡꼬치' },
  { id: 'kkae',    kind: 'ingredient', name: '깨',          price: 50000, gives: ['kkae'],    note: '간장 양념과 함께 떡꼬치' },
  { id: 'burner2', kind: 'upgrade',    name: '화구 하나 더', price: 150000, note: '두 그릇을 한 번에 끓여요' },
  { id: 'bigPot',  kind: 'upgrade',    name: '큰 육수 냄비', price: 100000, note: `국물 ${BIG_POT_CAP}국자까지` },
  { id: 'lantern', kind: 'upgrade',    name: '더 밝은 등',   price: 130000, note: '지나가던 사람이 더 들러요' },
];

// The night nurse (name and lines DRAFT; the memory order clues are DECIDED, in Korean)
export const NURSE = {
  name: '윤희',
  arriveAt: 240,          // 2:00am
  lingerMinutes: 40,
  lines: {
    1: { order: '…어묵탕 하나요.', served: '…감사합니다.' },
    2: {
      order: '어묵탕이요. 오늘도.',
      served: '고마워요. 아, 저 윤희예요. 저기 병원에서 일해요.',
      linger: [
        '비가 오면 이상하게 할머니 생각이 나요.',
        '할머니가 비 오는 날마다 해주시던 게 있었는데.',
        '이름이… 기억이 안 나요. 냄새는 기억나는데.',
      ],
    },
    3: {
      intro: [
        '오늘은 부탁이 하나 있어요.',
        '할머니가 비 오는 날 해주시던 거… 그거 만들어 주실 수 있어요?',
      ],
      clues: [
        '면은 아니었어요. 할머니가 반죽을 손으로 뚝뚝 떼어 넣으셨어요.',
        '온 집 안에 바다 냄새가 났어요.',
        '할머니 텃밭에서 딴 초록색 거… 부드럽고 살짝 달았어요.',
      ],
      learnBanjuk: '반죽 만드는 법을 배웠다!',
      correct: [
        '…이 냄새. 맞아요. 수제비.',
        '할머니 부엌에 앉아 있는 것 같아요. 정말 고마워요.',
      ],
      wrong: [
        '음… 이것도 맛있어요. 고마워요.',
        '다음에 또 올게요. 그때 다시 해 봐요.',
      ],
    },
  },
};

// Memory order answer (DECIDED)
export const MEMORY_ANSWER = ['banjuk', 'myeolchi', 'hobak'];

export const DEMO_NIGHTS = 3;
