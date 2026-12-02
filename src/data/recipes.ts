export type Lang = 'ru' | 'kz' | 'en'
export type L = { ru: string; kz: string; en: string }
export type Unit = 'g' | 'ml' | 'pcs'
export type Dept = 'veg' | 'meat' | 'dairy' | 'grocery' | 'greens'
export type Meal = 'breakfast' | 'lunch' | 'dinner'

export interface Ingredient {
  name: L
  unit: Unit
  dept: Dept
  /** Средняя цена в ₸: за кг (g), за литр (ml) или за штуку (pcs) — по Алматы */
  price: number
  emoji: string
}

export interface Step {
  t: L
  /** длительность шага в минутах (для таймера и обратного таймлайна) */
  min: number
  /** показывать таймер в режиме готовки */
  timer?: boolean
  /** шаг занимает духовку при этой температуре */
  oven?: number
}

export interface Recipe {
  id: string
  title: L
  subtitle: L
  img: string
  emoji: string
  meals: Meal[]
  kcal: number
  halal: boolean
  pork: boolean
  lactose: boolean
  pp: boolean
  national: boolean
  /** [id ингредиента, количество на 1 порцию] */
  ingredients: [string, number][]
  steps: Step[]
  custom?: boolean
  source?: string
  /** ингредиенты импортированного рецепта, которых нет в справочнике */
  extra?: Record<string, Ingredient>
}

const l = (ru: string, kz: string, en: string): L => ({ ru, kz, en })
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`

export const INGREDIENTS: Record<string, Ingredient> = {
  beef: { name: l('Говядина', 'Сиыр еті', 'Beef'), unit: 'g', dept: 'meat', price: 4600, emoji: '🥩' },
  lamb: { name: l('Баранина', 'Қой еті', 'Lamb'), unit: 'g', dept: 'meat', price: 4900, emoji: '🍖' },
  horse: { name: l('Конина (казы)', 'Жылқы еті (қазы)', 'Horse meat (kazy)'), unit: 'g', dept: 'meat', price: 6200, emoji: '🍖' },
  liver: { name: l('Печень говяжья', 'Сиыр бауыры', 'Beef liver'), unit: 'g', dept: 'meat', price: 2300, emoji: '🥩' },
  chicken: { name: l('Куриное филе', 'Тауық филесі', 'Chicken breast'), unit: 'g', dept: 'meat', price: 2400, emoji: '🍗' },
  bacon: { name: l('Бекон (свинина)', 'Бекон (шошқа еті)', 'Bacon (pork)'), unit: 'g', dept: 'meat', price: 7500, emoji: '🥓' },

  onion: { name: l('Лук репчатый', 'Пияз', 'Onion'), unit: 'pcs', dept: 'veg', price: 55, emoji: '🧅' },
  carrot: { name: l('Морковь', 'Сәбіз', 'Carrot'), unit: 'pcs', dept: 'veg', price: 60, emoji: '🥕' },
  potato: { name: l('Картофель', 'Картоп', 'Potato'), unit: 'pcs', dept: 'veg', price: 55, emoji: '🥔' },
  pumpkin: { name: l('Тыква', 'Асқабақ', 'Pumpkin'), unit: 'g', dept: 'veg', price: 380, emoji: '🎃' },
  tomato: { name: l('Помидоры', 'Қызанақ', 'Tomatoes'), unit: 'pcs', dept: 'veg', price: 170, emoji: '🍅' },
  pepper: { name: l('Болгарский перец', 'Болгар бұрышы', 'Bell pepper'), unit: 'pcs', dept: 'veg', price: 260, emoji: '🫑' },
  garlic: { name: l('Чеснок (зубчики)', 'Сарымсақ (тістері)', 'Garlic (cloves)'), unit: 'pcs', dept: 'veg', price: 25, emoji: '🧄' },
  cucumber: { name: l('Огурцы', 'Қияр', 'Cucumbers'), unit: 'pcs', dept: 'veg', price: 130, emoji: '🥒' },
  avocado: { name: l('Авокадо', 'Авокадо', 'Avocado'), unit: 'pcs', dept: 'veg', price: 690, emoji: '🥑' },
  radish: { name: l('Редька зелёная', 'Жасыл шалқан', 'Green radish'), unit: 'pcs', dept: 'veg', price: 150, emoji: '🥬' },

  dill: { name: l('Укроп', 'Аскөк', 'Dill'), unit: 'g', dept: 'greens', price: 2400, emoji: '🌿' },
  parsley: { name: l('Петрушка', 'Ақжелкен', 'Parsley'), unit: 'g', dept: 'greens', price: 2400, emoji: '🌿' },
  cilantro: { name: l('Кинза', 'Кинза', 'Cilantro'), unit: 'g', dept: 'greens', price: 2400, emoji: '🌿' },
  greenonion: { name: l('Зелёный лук', 'Көк пияз', 'Green onion'), unit: 'g', dept: 'greens', price: 2200, emoji: '🌱' },

  milk: { name: l('Молоко 3,2%', 'Сүт 3,2%', 'Milk 3.2%'), unit: 'ml', dept: 'dairy', price: 560, emoji: '🥛' },
  cream: { name: l('Сливки 20%', 'Кілегей 20%', 'Cream 20%'), unit: 'ml', dept: 'dairy', price: 2300, emoji: '🥛' },
  cottage: { name: l('Творог 5%', 'Сүзбе 5%', 'Cottage cheese 5%'), unit: 'g', dept: 'dairy', price: 2500, emoji: '🧀' },
  sourcream: { name: l('Сметана 20%', 'Қаймақ 20%', 'Sour cream 20%'), unit: 'g', dept: 'dairy', price: 1700, emoji: '🥣' },
  butter: { name: l('Сливочное масло', 'Сары май', 'Butter'), unit: 'g', dept: 'dairy', price: 4800, emoji: '🧈' },
  parmesan: { name: l('Пармезан', 'Пармезан ірімшігі', 'Parmesan'), unit: 'g', dept: 'dairy', price: 9500, emoji: '🧀' },
  egg: { name: l('Яйца', 'Жұмыртқа', 'Eggs'), unit: 'pcs', dept: 'dairy', price: 62, emoji: '🥚' },

  flour: { name: l('Мука в/с', 'Ұн (жоғары сұрып)', 'Flour'), unit: 'g', dept: 'grocery', price: 320, emoji: '🌾' },
  rice: { name: l('Рис девзира', 'Девзира күріші', 'Devzira rice'), unit: 'g', dept: 'grocery', price: 1500, emoji: '🍚' },
  quinoa: { name: l('Киноа', 'Киноа', 'Quinoa'), unit: 'g', dept: 'grocery', price: 2900, emoji: '🌾' },
  fettuccine: { name: l('Паста феттучини', 'Феттучини', 'Fettuccine'), unit: 'g', dept: 'grocery', price: 1700, emoji: '🍝' },
  spaghetti: { name: l('Спагетти', 'Спагетти', 'Spaghetti'), unit: 'g', dept: 'grocery', price: 1200, emoji: '🍝' },
  noodles: { name: l('Лапша для лагмана', 'Лағман кеспесі', 'Lagman noodles'), unit: 'g', dept: 'grocery', price: 1300, emoji: '🍜' },
  chickpeas: { name: l('Нут', 'Ноқат', 'Chickpeas'), unit: 'g', dept: 'grocery', price: 1200, emoji: '🫘' },
  oil: { name: l('Масло растительное', 'Өсімдік майы', 'Vegetable oil'), unit: 'ml', dept: 'grocery', price: 950, emoji: '🫒' },
  salt: { name: l('Соль', 'Тұз', 'Salt'), unit: 'g', dept: 'grocery', price: 150, emoji: '🧂' },
  sugar: { name: l('Сахар', 'Қант', 'Sugar'), unit: 'g', dept: 'grocery', price: 480, emoji: '🍬' },
  yeast: { name: l('Дрожжи сухие', 'Құрғақ ашытқы', 'Dry yeast'), unit: 'g', dept: 'grocery', price: 4500, emoji: '🫙' },
  cumin: { name: l('Зира', 'Зире', 'Cumin'), unit: 'g', dept: 'grocery', price: 6500, emoji: '🌰' },
  blackpepper: { name: l('Перец чёрный молотый', 'Ұнтақ қара бұрыш', 'Ground black pepper'), unit: 'g', dept: 'grocery', price: 9000, emoji: '🌶️' },
  soy: { name: l('Соевый соус', 'Соя соусы', 'Soy sauce'), unit: 'ml', dept: 'grocery', price: 2600, emoji: '🥢' },
  tomatopaste: { name: l('Томатная паста', 'Томат пастасы', 'Tomato paste'), unit: 'g', dept: 'grocery', price: 1900, emoji: '🥫' },
}

export const RECIPES: Recipe[] = [
  {
    id: 'beshbarmak',
    title: l('Бешбармак классический', 'Классикалық бесбармақ', 'Classic Beshbarmak'),
    subtitle: l('Мясо, тонкое тесто и тұздық — как у мамы', 'Ет, жұқа қамыр және тұздық — анамыздікіндей', 'Meat, thin dough and tuzdyk — like mom makes'),
    img: img('1582878826629-29b7ad1cdc43'),
    emoji: '🍲',
    meals: ['dinner', 'lunch'],
    kcal: 720, halal: true, pork: false, lactose: false, pp: false, national: true,
    ingredients: [['beef', 180], ['horse', 60], ['onion', 0.75], ['flour', 80], ['egg', 0.25], ['salt', 4], ['blackpepper', 1], ['greenonion', 5]],
    steps: [
      { t: l('Залейте мясо холодной водой, доведите до кипения и снимите пену.', 'Етті суық сумен құйып, қайнатып, көбігін алыңыз.', 'Cover the meat with cold water, bring to a boil and skim the foam.'), min: 15, timer: true },
      { t: l('Варите на слабом огне под крышкой, за 30 минут до готовности посолите.', 'Қақпағын жауып, баяу отта пісіріңіз, дайын болуына 30 минут қалғанда тұздаңыз.', 'Simmer covered on low heat; salt 30 minutes before it is done.'), min: 120, timer: true },
      { t: l('Замесите крутое тесто из муки, яйца, воды и щепотки соли. Дайте отдохнуть.', 'Ұн, жұмыртқа, су және бір шымшым тұздан қатты қамыр илеп, тынықтырыңыз.', 'Knead a stiff dough from flour, egg, water and a pinch of salt. Let it rest.'), min: 20, timer: true },
      { t: l('Тонко раскатайте тесто и нарежьте ромбами 6–7 см.', 'Қамырды жұқа жайып, 6–7 см ромб етіп кесіңіз.', 'Roll the dough thin and cut into 6–7 cm diamonds.'), min: 15 },
      { t: l('Нарежьте лук полукольцами, залейте горячим бульоном с перцем — это тұздық.', 'Пиязды жартылай сақина етіп турап, бұрышы бар ыстық сорпа құйыңыз — бұл тұздық.', 'Slice the onion into half-rings and pour hot broth with pepper over it — that is tuzdyk.'), min: 5 },
      { t: l('Отварите тесто в бульоне 3–4 минуты, выложите на блюдо, сверху — мясо и тұздық.', 'Қамырды сорпада 3–4 минут қайнатып, табаққа салыңыз, үстіне ет пен тұздық қойыңыз.', 'Boil the dough in broth for 3–4 minutes, plate it and top with meat and tuzdyk.'), min: 5, timer: true },
    ],
  },
  {
    id: 'kuyrdak',
    title: l('Куырдак по-домашнему', 'Үй қуырдағы', 'Homestyle Kuyrdak'),
    subtitle: l('Баранина с печенью и хрустящим картофелем', 'Бауыр мен қытырлақ картоп қосылған қой еті', 'Lamb with liver and crispy potatoes'),
    img: img('1600891964092-4316c288032e'),
    emoji: '🥘',
    meals: ['dinner', 'lunch'],
    kcal: 680, halal: true, pork: false, lactose: false, pp: false, national: true,
    ingredients: [['lamb', 150], ['liver', 70], ['potato', 1.5], ['onion', 0.75], ['oil', 20], ['salt', 3], ['blackpepper', 1], ['cumin', 1], ['parsley', 4]],
    steps: [
      { t: l('Нарежьте баранину и печень кубиками 2 см, картофель — брусочками.', 'Қой еті мен бауырды 2 см текше, картопты таяқша етіп тураңыз.', 'Cut lamb and liver into 2 cm cubes, potatoes into sticks.'), min: 10 },
      { t: l('Обжарьте баранину в казане на сильном огне до румяной корочки.', 'Қой етін қазанда күшті отта қызарғанша қуырыңыз.', 'Sear the lamb in a kazan over high heat until browned.'), min: 15, timer: true },
      { t: l('Добавьте печень и лук, жарьте ещё 8 минут, посолите и поперчите.', 'Бауыр мен пиязды қосып, тағы 8 минут қуырып, тұз бен бұрыш салыңыз.', 'Add liver and onion, fry 8 more minutes, season with salt and pepper.'), min: 8, timer: true },
      { t: l('Отдельно обжарьте картофель до золотистого цвета.', 'Картопты бөлек алтын түстенгенше қуырыңыз.', 'Fry the potatoes separately until golden.'), min: 15, timer: true },
      { t: l('Соедините всё, присыпьте зирой и зеленью, томите 5 минут под крышкой.', 'Барлығын қосып, зире мен көк шөп сеуіп, қақпақ астында 5 минут бұқтырыңыз.', 'Combine everything, sprinkle cumin and herbs, rest covered for 5 minutes.'), min: 5, timer: true },
    ],
  },
  {
    id: 'ppbowl',
    title: l('ПП-боул с курицей и киноа', 'Тауық пен киноа қосылған ПП-боул', 'Chicken & Quinoa Power Bowl'),
    subtitle: l('Белок, клетчатка и 30 минут на всё', 'Ақуыз, талшық және барлығына 30 минут', 'Protein, fiber and 30 minutes total'),
    img: img('1546069901-ba9599a7e63c'),
    emoji: '🥗',
    meals: ['lunch', 'dinner'],
    kcal: 480, halal: true, pork: false, lactose: false, pp: true, national: false,
    ingredients: [['chicken', 150], ['quinoa', 60], ['avocado', 0.5], ['cucumber', 0.5], ['tomato', 0.75], ['soy', 15], ['oil', 5], ['greenonion', 5], ['salt', 1]],
    steps: [
      { t: l('Разогрейте духовку до 180 °C. Замаринуйте филе в соевом соусе.', 'Пешті 180 °C-қа қыздырып, филені соя соусында маринадтаңыз.', 'Preheat the oven to 180 °C. Marinate the chicken in soy sauce.'), min: 10 },
      { t: l('Запекайте курицу 20 минут, затем дайте отдохнуть и нарежьте.', 'Тауықты 20 минут пісіріп, сәл тынықтырып, тураңыз.', 'Bake the chicken for 20 minutes, rest and slice.'), min: 20, timer: true, oven: 180 },
      { t: l('Промойте киноа и варите 15 минут в подсоленной воде (1:2).', 'Киноаны жуып, тұзды суда (1:2) 15 минут қайнатыңыз.', 'Rinse quinoa and simmer 15 minutes in salted water (1:2).'), min: 15, timer: true },
      { t: l('Нарежьте огурец, томаты и авокадо, соберите боул, полейте маслом.', 'Қияр, қызанақ пен авокадоны турап, боулды жинап, май құйыңыз.', 'Chop cucumber, tomatoes and avocado, assemble the bowl and drizzle with oil.'), min: 7 },
    ],
  },
  {
    id: 'alfredo',
    title: l('Паста Альфредо с курицей', 'Тауық қосылған Альфредо пастасы', 'Chicken Fettuccine Alfredo'),
    subtitle: l('Сливочный соус и пармезан — ужин за 25 минут', 'Кілегейлі соус пен пармезан — 25 минуттық кешкі ас', 'Creamy sauce and parmesan — dinner in 25 minutes'),
    img: img('1645112411341-6c4fd023714a'),
    emoji: '🍝',
    meals: ['dinner'],
    kcal: 780, halal: true, pork: false, lactose: true, pp: false, national: false,
    ingredients: [['fettuccine', 100], ['chicken', 100], ['cream', 100], ['parmesan', 30], ['butter', 15], ['garlic', 1], ['parsley', 3], ['salt', 2], ['blackpepper', 0.5]],
    steps: [
      { t: l('Поставьте воду для пасты, посолите. Нарежьте курицу полосками.', 'Пастаға су қойып, тұздаңыз. Тауықты жолақ етіп тураңыз.', 'Put on salted water for pasta. Slice the chicken into strips.'), min: 5 },
      { t: l('Обжарьте курицу на сливочном масле с чесноком до готовности.', 'Тауықты сары майда сарымсақпен піскенше қуырыңыз.', 'Fry the chicken in butter with garlic until cooked.'), min: 8, timer: true },
      { t: l('Отварите феттучини на 1 минуту меньше, чем на упаковке.', 'Феттучиниді қаптамадағыдан 1 минут аз қайнатыңыз.', 'Cook the fettuccine 1 minute less than the package says.'), min: 9, timer: true },
      { t: l('Влейте сливки к курице, добавьте пармезан, прогрейте до загустения.', 'Тауыққа кілегей құйып, пармезан қосып, қоюланғанша жылытыңыз.', 'Pour cream over the chicken, add parmesan and heat until thick.'), min: 4, timer: true },
      { t: l('Смешайте пасту с соусом, подавайте с петрушкой и перцем.', 'Пастаны соуспен араластырып, ақжелкен мен бұрыш қосып ұсыныңыз.', 'Toss pasta in the sauce, serve with parsley and pepper.'), min: 2 },
    ],
  },
  {
    id: 'manty',
    title: l('Манты с тыквой и мясом', 'Асқабақ пен ет қосылған манты', 'Manty with Pumpkin & Meat'),
    subtitle: l('Сочные, на пару, с каплей сливочного масла', 'Шырынды, бумен піскен, сары майы бар', 'Juicy, steamed, with a drop of butter'),
    img: img('1534422298391-e4f8c172dddb'),
    emoji: '🥟',
    meals: ['lunch', 'dinner'],
    kcal: 620, halal: true, pork: false, lactose: true, pp: false, national: true,
    ingredients: [['beef', 110], ['pumpkin', 100], ['onion', 1], ['flour', 100], ['egg', 0.25], ['butter', 10], ['salt', 3], ['blackpepper', 1], ['cumin', 1]],
    steps: [
      { t: l('Замесите тесто из муки, яйца, воды и соли, накройте и оставьте.', 'Ұн, жұмыртқа, су мен тұздан қамыр илеп, жауып қойыңыз.', 'Knead dough from flour, egg, water and salt; cover and set aside.'), min: 15, timer: true },
      { t: l('Мелко нарежьте мясо, тыкву и лук, смешайте с зирой, солью и перцем.', 'Етті, асқабақ пен пиязды ұсақ турап, зире, тұз, бұрышпен араластырыңыз.', 'Finely chop meat, pumpkin and onion; mix with cumin, salt and pepper.'), min: 15 },
      { t: l('Раскатайте сочни 10×10 см, выложите начинку и защипните конвертом.', '10×10 см шырын жайып, ішіне фарш салып, конверт етіп қымтаңыз.', 'Roll 10×10 cm sheets, add filling and pinch into envelopes.'), min: 20 },
      { t: l('Смажьте ярусы мантоварки маслом и готовьте на пару.', 'Мантышқа деңгейлерін маймен майлап, бумен пісіріңіз.', 'Grease the steamer tiers and steam the manty.'), min: 45, timer: true },
      { t: l('Подавайте со сметаной или острым соусом.', 'Қаймақпен немесе ащы соуспен ұсыныңыз.', 'Serve with sour cream or hot sauce.'), min: 2 },
    ],
  },
  {
    id: 'lagman',
    title: l('Лагман тянутый', 'Созба лағман', 'Hand-pulled Lagman'),
    subtitle: l('Густой соус-уйгуро с говядиной и овощами', 'Сиыр еті мен көкөніс қосылған қою соус', 'Rich Uyghur-style sauce with beef and vegetables'),
    img: img('1585032226651-759b368d7246'),
    emoji: '🍜',
    meals: ['lunch', 'dinner'],
    kcal: 650, halal: true, pork: false, lactose: false, pp: false, national: true,
    ingredients: [['beef', 130], ['noodles', 120], ['pepper', 0.5], ['tomato', 1], ['onion', 0.5], ['radish', 0.25], ['garlic', 1], ['oil', 15], ['tomatopaste', 15], ['cumin', 0.5], ['salt', 3]],
    steps: [
      { t: l('Нарежьте говядину соломкой, овощи — кубиками, чеснок — пластинами.', 'Сиыр етін жолақ, көкөністі текше, сарымсақты жұқа етіп тураңыз.', 'Cut beef into strips, vegetables into cubes, garlic into slices.'), min: 12 },
      { t: l('Обжарьте мясо в казане на сильном огне 7 минут.', 'Етті қазанда күшті отта 7 минут қуырыңыз.', 'Stir-fry the meat in a kazan over high heat for 7 minutes.'), min: 7, timer: true },
      { t: l('Добавьте лук, редьку, перец, томаты и пасту; влейте стакан воды, тушите.', 'Пияз, шалқан, бұрыш, қызанақ пен паста қосып, бір стақан су құйып бұқтырыңыз.', 'Add onion, radish, pepper, tomatoes and paste; add a cup of water and stew.'), min: 25, timer: true },
      { t: l('Отварите лапшу, промойте и полейте маслом.', 'Кеспені қайнатып, жуып, май құйыңыз.', 'Boil the noodles, rinse and toss with oil.'), min: 8, timer: true },
      { t: l('Разложите лапшу по касам и щедро полейте соусом.', 'Кеспені кесеге салып, соусты мол құйыңыз.', 'Place noodles in bowls and generously top with sauce.'), min: 3 },
    ],
  },
  {
    id: 'syrniki',
    title: l('Сырники на завтрак', 'Таңғы асқа сырниктер', 'Breakfast Syrniki'),
    subtitle: l('Нежные творожные с золотистой корочкой', 'Алтын қабықшалы жұмсақ сүзбе құймақтары', 'Tender cottage cheese pancakes with a golden crust'),
    img: img('1567620905732-2d1ec7ab7445'),
    emoji: '🥞',
    meals: ['breakfast'],
    kcal: 420, halal: true, pork: false, lactose: true, pp: false, national: false,
    ingredients: [['cottage', 120], ['egg', 0.5], ['flour', 25], ['sugar', 15], ['sourcream', 40], ['oil', 10], ['salt', 0.5]],
    steps: [
      { t: l('Разомните творог вилкой с яйцом, сахаром и щепоткой соли.', 'Сүзбені жұмыртқа, қант және бір шымшым тұзбен шанышқымен езіңіз.', 'Mash cottage cheese with egg, sugar and a pinch of salt.'), min: 4 },
      { t: l('Добавьте муку, сформируйте шайбочки и обваляйте в муке.', 'Ұн қосып, домалақ пішін жасап, ұнға аунатыңыз.', 'Add flour, shape into patties and dust with flour.'), min: 6 },
      { t: l('Жарьте на среднем огне по 3 минуты с каждой стороны.', 'Орташа отта әр жағын 3 минуттан қуырыңыз.', 'Fry over medium heat for 3 minutes per side.'), min: 6, timer: true },
      { t: l('Подавайте со сметаной, мёдом или вареньем.', 'Қаймақ, бал немесе тосапен ұсыныңыз.', 'Serve with sour cream, honey or jam.'), min: 1 },
    ],
  },
  {
    id: 'shurpa',
    title: l('Шурпа из баранины', 'Қой етінен сорпа', 'Lamb Shurpa'),
    subtitle: l('Прозрачный наваристый бульон с овощами', 'Көкөністері бар мөлдір, қою сорпа', 'Clear, rich broth with vegetables'),
    img: img('1617093727343-374698b1b08d'),
    emoji: '🍵',
    meals: ['lunch', 'dinner'],
    kcal: 520, halal: true, pork: false, lactose: false, pp: true, national: true,
    ingredients: [['lamb', 180], ['potato', 1.5], ['carrot', 0.5], ['onion', 0.5], ['tomato', 0.5], ['pepper', 0.5], ['dill', 5], ['cilantro', 5], ['salt', 3], ['blackpepper', 0.5]],
    steps: [
      { t: l('Залейте баранину холодной водой, доведите до кипения, снимите пену.', 'Қой етіне суық су құйып, қайнатып, көбігін алыңыз.', 'Cover lamb with cold water, bring to a boil, skim the foam.'), min: 15, timer: true },
      { t: l('Добавьте целую луковицу и варите на слабом огне.', 'Бүтін пиязды салып, баяу отта пісіріңіз.', 'Add a whole onion and simmer on low heat.'), min: 60, timer: true },
      { t: l('Положите крупно нарезанные морковь, картофель и перец.', 'Ірі туралған сәбіз, картоп пен бұрышты салыңыз.', 'Add coarsely chopped carrot, potato and pepper.'), min: 20, timer: true },
      { t: l('Добавьте томаты, посолите, поперчите и варите ещё 10 минут.', 'Қызанақ қосып, тұз-бұрыш салып, тағы 10 минут қайнатыңыз.', 'Add tomatoes, season and cook 10 more minutes.'), min: 10, timer: true },
      { t: l('Подавайте с рубленой зеленью и свежей лепёшкой.', 'Туралған көк шөп пен жаңа нанмен ұсыныңыз.', 'Serve with chopped herbs and fresh flatbread.'), min: 2 },
    ],
  },
  {
    id: 'plov',
    title: l('Плов с бараниной и нутом', 'Қой еті мен ноқат қосылған палау', 'Lamb Plov with Chickpeas'),
    subtitle: l('Рассыпчатый девзира, зира и головка чеснока', 'Үгітілмелі девзира, зире және тұтас сарымсақ', 'Fluffy devzira rice, cumin and whole garlic'),
    img: img('1631515243349-e0cb75fb8d3a'),
    emoji: '🍛',
    meals: ['lunch', 'dinner'],
    kcal: 820, halal: true, pork: false, lactose: false, pp: false, national: true,
    ingredients: [['lamb', 150], ['rice', 100], ['carrot', 1.5], ['onion', 0.5], ['oil', 40], ['garlic', 2], ['chickpeas', 20], ['cumin', 2], ['salt', 4]],
    steps: [
      { t: l('Замочите нут с вечера, рис — на 1 час в тёплой воде.', 'Ноқатты кешке, күрішті 1 сағатқа жылы суға салып қойыңыз.', 'Soak chickpeas overnight and rice for 1 hour in warm water.'), min: 10 },
      { t: l('Раскалите масло в казане, обжарьте лук и мясо до корочки.', 'Қазандағы майды қыздырып, пияз бен етті қызартып қуырыңыз.', 'Heat oil in a kazan, fry onion and meat until browned.'), min: 15, timer: true },
      { t: l('Добавьте морковь соломкой и нут, жарьте, затем залейте водой — это зирвак.', 'Жолақ сәбіз бен ноқатты қосып қуырып, су құйыңыз — бұл зірбақ.', 'Add carrot sticks and chickpeas, fry, then add water — this is the zirvak.'), min: 40, timer: true },
      { t: l('Выложите рис ровным слоем, воткните чеснок, залейте водой на 1,5 см.', 'Күрішті тегіс жайып, сарымсақты батырып, 1,5 см су құйыңыз.', 'Spread rice evenly, push in the garlic, add water 1.5 cm above.'), min: 5 },
      { t: l('Когда вода уйдёт, соберите горкой, накройте и томите на минимуме.', 'Су сіңгенде, үйіп, жауып, ең баяу отта демдеңіз.', 'Once water is absorbed, mound the rice, cover and steam on lowest heat.'), min: 30, timer: true },
      { t: l('Перемешайте и подавайте с салатом шакароб.', 'Араластырып, шакароб салатымен ұсыныңыз.', 'Stir and serve with shakarob salad.'), min: 3 },
    ],
  },
  {
    id: 'baursak',
    title: l('Баурсаки пышные', 'Үлпілдек бауырсақ', 'Fluffy Baursaks'),
    subtitle: l('К чаю, к сорпе и просто на радость', 'Шайға, сорпаға және жай қуаныш үшін', 'For tea, for broth, or just for joy'),
    img: img('1586444248902-2f64eddc13df'),
    emoji: '🥯',
    meals: ['breakfast'],
    kcal: 450, halal: true, pork: false, lactose: true, pp: false, national: true,
    ingredients: [['flour', 100], ['milk', 60], ['yeast', 2], ['sugar', 8], ['egg', 0.25], ['butter', 8], ['oil', 50], ['salt', 1]],
    steps: [
      { t: l('Растворите дрожжи и сахар в тёплом молоке, оставьте до пенки.', 'Ашытқы мен қантты жылы сүтте ерітіп, көбіктенгенше қалдырыңыз.', 'Dissolve yeast and sugar in warm milk; wait until foamy.'), min: 10, timer: true },
      { t: l('Добавьте яйцо, растопленное масло, соль и муку; замесите мягкое тесто.', 'Жұмыртқа, ерітілген май, тұз бен ұн қосып, жұмсақ қамыр илеңіз.', 'Add egg, melted butter, salt and flour; knead a soft dough.'), min: 10 },
      { t: l('Накройте и дайте подойти в тепле.', 'Жауып, жылы жерде көтерілуге қойыңыз.', 'Cover and let rise in a warm place.'), min: 60, timer: true },
      { t: l('Раскатайте пласт 1 см, нарежьте ромбами или кругами.', '1 см қалыңдықта жайып, ромб немесе дөңгелек етіп кесіңіз.', 'Roll out to 1 cm, cut into diamonds or circles.'), min: 10 },
      { t: l('Жарьте во фритюре до золотистого цвета, переворачивая.', 'Аударып отырып, алтын түстенгенше майға қуырыңыз.', 'Deep-fry until golden, turning over.'), min: 15, timer: true },
    ],
  },
  {
    id: 'omelette',
    title: l('Омлет с овощами', 'Көкөністі омлет', 'Veggie Omelette'),
    subtitle: l('Быстрый белковый завтрак за 15 минут', '15 минуттық жылдам ақуызды таңғы ас', 'Quick protein breakfast in 15 minutes'),
    img: img('1525351484163-7529414344d8'),
    emoji: '🍳',
    meals: ['breakfast'],
    kcal: 310, halal: true, pork: false, lactose: true, pp: true, national: false,
    ingredients: [['egg', 2.5], ['milk', 40], ['tomato', 0.5], ['pepper', 0.3], ['greenonion', 5], ['butter', 5], ['salt', 1]],
    steps: [
      { t: l('Взбейте яйца с молоком и солью.', 'Жұмыртқаны сүт пен тұзбен шайқаңыз.', 'Whisk eggs with milk and salt.'), min: 3 },
      { t: l('Обжарьте перец и томаты на сливочном масле 3 минуты.', 'Бұрыш пен қызанақты сары майда 3 минут қуырыңыз.', 'Sauté pepper and tomatoes in butter for 3 minutes.'), min: 3, timer: true },
      { t: l('Влейте яйца, накройте крышкой и готовьте на слабом огне.', 'Жұмыртқаны құйып, қақпақпен жауып, баяу отта пісіріңіз.', 'Pour in the eggs, cover and cook on low heat.'), min: 6, timer: true },
      { t: l('Посыпьте зелёным луком и подавайте горячим.', 'Көк пияз сеуіп, ыстықтай ұсыныңыз.', 'Sprinkle green onion and serve hot.'), min: 1 },
    ],
  },
  {
    id: 'samsa',
    title: l('Самса с бараниной', 'Қой етінен самса', 'Lamb Samsa'),
    subtitle: l('Слоёная, из духовки, с зирой', 'Қатпарлы, пештен, зиресі бар', 'Flaky, oven-baked, with cumin'),
    img: img('1555507036-ab1f4038808a'),
    emoji: '🥐',
    meals: ['lunch', 'breakfast'],
    kcal: 560, halal: true, pork: false, lactose: true, pp: false, national: true,
    ingredients: [['lamb', 100], ['onion', 1], ['flour', 90], ['butter', 25], ['egg', 0.25], ['cumin', 1], ['salt', 2], ['blackpepper', 0.5]],
    steps: [
      { t: l('Замесите тесто на воде, раскатайте, смажьте маслом и сверните рулетом.', 'Суға қамыр илеп, жайып, маймен майлап, орама етіп ораңыз.', 'Knead a water dough, roll it, brush with butter and roll into a log.'), min: 20 },
      { t: l('Нарежьте баранину и лук мелким кубиком, добавьте зиру, соль, перец.', 'Қой еті мен пиязды ұсақ текше етіп турап, зире, тұз, бұрыш қосыңыз.', 'Dice lamb and onion finely; add cumin, salt and pepper.'), min: 12 },
      { t: l('Разогрейте духовку до 220 °C. Сформируйте треугольники с начинкой.', 'Пешті 220 °C-қа қыздырыңыз. Ішіне фарш салып, үшбұрыш жасаңыз.', 'Preheat oven to 220 °C. Shape filled triangles.'), min: 15 },
      { t: l('Смажьте желтком и выпекайте до золотистого цвета.', 'Сарыуызбен майлап, алтын түстенгенше пісіріңіз.', 'Brush with yolk and bake until golden.'), min: 25, timer: true, oven: 220 },
    ],
  },
  {
    id: 'carbonara',
    title: l('Карбонара с беконом', 'Беконды карбонара', 'Spaghetti Carbonara'),
    subtitle: l('Классика Рима: яйцо, пармезан, перец', 'Рим классикасы: жұмыртқа, пармезан, бұрыш', 'Roman classic: egg, parmesan, pepper'),
    img: img('1612874742237-6526221588e3'),
    emoji: '🍝',
    meals: ['dinner'],
    kcal: 720, halal: false, pork: true, lactose: true, pp: false, national: false,
    ingredients: [['spaghetti', 100], ['bacon', 60], ['egg', 1], ['parmesan', 25], ['garlic', 1], ['blackpepper', 1], ['salt', 2]],
    steps: [
      { t: l('Отварите спагетти в подсоленной воде до аль денте.', 'Спагеттиді тұзды суда аль денте күйіне дейін қайнатыңыз.', 'Cook spaghetti in salted water until al dente.'), min: 9, timer: true },
      { t: l('Обжарьте бекон с чесноком до хруста.', 'Беконды сарымсақпен қытырлағанша қуырыңыз.', 'Fry bacon with garlic until crisp.'), min: 6, timer: true },
      { t: l('Смешайте яйца с тёртым пармезаном и перцем.', 'Жұмыртқаны үгітілген пармезан мен бұрышпен араластырыңыз.', 'Whisk eggs with grated parmesan and pepper.'), min: 2 },
      { t: l('Снимите сковороду с огня, вмешайте пасту и яичную смесь.', 'Табаны оттан алып, паста мен жұмыртқа қоспасын араластырыңыз.', 'Off the heat, toss pasta with the egg mixture.'), min: 2 },
    ],
  },
]

export const recipeTime = (r: Recipe) => r.steps.reduce((s, x) => s + x.min, 0)
