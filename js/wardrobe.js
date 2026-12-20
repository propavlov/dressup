'use strict';
// Гардероб растровой девочки. Картинка вещи лежит в assets/items/<id>.js (DU.rData), здесь описание.
// orig – цвет, в котором вещь сгенерирована (для подписи). colors – плитки: 'orig' и перекраски.
// Вещь без картинки в игру не попадает, поэтому список можно держать на вырост.
(function () {
  const SOLID = ['red', 'pink', 'orange', 'yellow', 'mint', 'sky', 'blue', 'lilac', 'purple', 'white', 'gray', 'black'];
  const PAT = ['polka:pink', 'stripes:white:blue', 'hearts:sky', 'stars:navy', 'flowers:mint', 'check:red', 'rainbow'];
  const pick = (orig, solids, pats) => ['orig'].concat(solids.filter((c) => c !== orig), pats);
  const I = (def) => DU.rItem(def);

  // ---------- верх ----------
  I({ id: 'tshirt', cat: 'tops', slot: 'top', name: 'футболка', gender: 'f', orig: 'sky', colors: pick('sky', SOLID, ['polka:pink', 'stripes:white:blue', 'hearts:sky', 'rainbow']) });
  I({ id: 'longsleeve', cat: 'tops', slot: 'top', name: 'кофточка', gender: 'f', orig: 'pink', colors: pick('pink', SOLID, ['stripes:white:red', 'polka:navy', 'stars:navy']) });
  I({ id: 'hoodie', cat: 'tops', slot: 'top', name: 'худи', gender: 'n', orig: 'mint', colors: pick('mint', SOLID, ['rainbow']) });
  I({ id: 'sweater', cat: 'tops', slot: 'top', name: 'свитер', gender: 'm', orig: 'red', colors: pick('red', SOLID, ['stripes:white:navy', 'hearts:pink']) });
  I({ id: 'blouse', cat: 'tops', slot: 'top', name: 'блузка', gender: 'f', orig: 'yellow', colors: pick('yellow', SOLID, ['flowers:sky', 'polka:red']) });

  // ---------- низ ----------
  I({ id: 'jeans', cat: 'bottoms', slot: 'bottom', name: 'джинсы', gender: 'pl', orig: 'blue', notuck: 1, colors: ['orig', 'white', 'black', 'pink', 'lilac', 'mint', 'sky'] });
  I({ id: 'skirt', cat: 'bottoms', slot: 'bottom', name: 'юбка', gender: 'f', orig: 'lilac', colors: pick('lilac', SOLID, ['check:red', 'polka:navy', 'stripes:white:pink']) });
  I({ id: 'tutu', cat: 'bottoms', slot: 'bottom', name: 'пышная юбка', gender: 'f', orig: 'pink', colors: pick('pink', SOLID, ['stars:navy', 'rainbow']) });
  I({ id: 'leggings', cat: 'bottoms', slot: 'bottom', name: 'леггинсы', gender: 'pl', orig: 'purple', colors: pick('purple', SOLID, ['polka:pink', 'stars:navy', 'hearts:sky']) });
  I({ id: 'overalls', cat: 'bottoms', slot: 'bottom', name: 'комбинезон', gender: 'm', orig: 'sky', colors: pick('sky', SOLID, ['check:red', 'stripes:white:navy']) });
  I({ id: 'shorts', cat: 'bottoms', slot: 'bottom', name: 'шорты', gender: 'pl', orig: 'yellow', colors: pick('yellow', SOLID, ['flowers:mint', 'check:red']) });

  // ---------- платья ----------
  I({ id: 'sundress', cat: 'dresses', slot: 'dress', name: 'сарафан', gender: 'm', orig: 'pink', colors: pick('pink', SOLID, ['polka:red', 'flowers:sky', 'check:pink', 'stripes:white:red', 'rainbow']) });
  I({ id: 'partydress', cat: 'dresses', slot: 'dress', name: 'нарядное платье', gender: 'n', orig: 'lilac', colors: pick('lilac', SOLID, ['stars:navy', 'hearts:pink']) });
  // комбинезоны целиком (вместо верха и низа, как платье); у длинных штанины заправляются в сапоги (pants)
  I({ id: 'romper', cat: 'dresses', slot: 'dress', name: 'комбинезон с шортиками', gender: 'm', orig: 'mint', colors: pick('mint', SOLID, ['polka:pink', 'flowers:sky', 'stripes:white:blue', 'check:red']) });
  I({ id: 'jumpsuit', cat: 'dresses', slot: 'dress', name: 'комбинезон с брючками', gender: 'm', orig: 'pink', pants: 1, colors: pick('pink', SOLID, ['polka:navy', 'flowers:mint', 'stripes:white:red']) });
  I({ id: 'snowsuit', cat: 'dresses', slot: 'dress', name: 'зимний комбинезон', gender: 'm', orig: 'sky', pants: 1, colors: pick('sky', SOLID, ['stars:navy', 'hearts:pink']) });
  I({ id: 'tshirtdress', cat: 'dresses', slot: 'dress', name: 'платье-футболка', gender: 'n', orig: 'red', colors: pick('red', SOLID, ['stripes:white:navy', 'polka:pink', 'hearts:sky', 'rainbow']) });
  I({ id: 'pajamas', cat: 'dresses', slot: 'dress', name: 'пижама', gender: 'f', orig: 'sky', pants: 1, colors: pick('sky', SOLID, ['stars:navy', 'polka:pink', 'hearts:sky']) });
  I({ id: 'swimsuit', cat: 'dresses', slot: 'dress', name: 'купальник', gender: 'm', orig: 'orange', colors: pick('orange', SOLID, ['polka:navy', 'stripes:white:red', 'flowers:sky']) });

  // ---------- курточки ----------
  I({ id: 'raincoat', cat: 'outer', slot: 'outer', name: 'дождевик', gender: 'm', orig: 'yellow', colors: pick('yellow', SOLID, ['polka:navy', 'stars:navy']) });
  I({ id: 'puffer', cat: 'outer', slot: 'outer', name: 'пуховик', gender: 'm', orig: 'pink', colors: pick('pink', SOLID, []) });
  I({ id: 'coat', cat: 'outer', slot: 'outer', name: 'пальто', gender: 'n', orig: 'red', colors: pick('red', SOLID, ['check:red']) });
  I({ id: 'denimjacket', cat: 'outer', slot: 'outer', name: 'джинсовка', gender: 'f', orig: 'blue', colors: ['orig', 'pink', 'lilac', 'mint', 'white', 'black'] });
  I({ id: 'furcoat', cat: 'outer', slot: 'outer', name: 'шубка', gender: 'f', orig: 'lilac', colors: pick('lilac', SOLID, []) });
  I({ id: 'cardigan', cat: 'outer', slot: 'outer', name: 'кардиган', gender: 'm', orig: 'mint', colors: pick('mint', SOLID, ['stripes:white:pink']) });

  // ---------- обувь и носки ----------
  I({ id: 'sneakers', cat: 'shoes', slot: 'shoes', name: 'кеды', gender: 'pl', orig: 'pink', keepLight: 1, colors: pick('pink', SOLID, ['stars:navy', 'rainbow']) });
  I({ id: 'rainboots', cat: 'shoes', slot: 'shoes', name: 'резиновые сапожки', gender: 'pl', orig: 'red', tuck: 1150, tuckIn: 1, colors: pick('red', SOLID, ['polka:navy', 'stars:navy']) });
  I({ id: 'winterboots', cat: 'shoes', slot: 'shoes', name: 'зимние сапожки', gender: 'pl', orig: 'purple', tuck: 1310, tuckIn: 1, colors: pick('purple', SOLID, []) });
  I({ id: 'sandals', cat: 'shoes', slot: 'shoes', name: 'сандалии', gender: 'pl', orig: 'yellow', overSocks: true, colors: pick('yellow', SOLID, []) });
  I({ id: 'slippers', cat: 'shoes', slot: 'shoes', name: 'тапочки-зайчики', gender: 'pl', orig: 'lilac', colors: pick('lilac', SOLID, []) });
  I({ id: 'flats', cat: 'shoes', slot: 'shoes', name: 'туфельки', gender: 'pl', orig: 'red', colors: pick('red', SOLID, ['polka:pink']) });
  // носочки – нижняя часть гольф с их резинкой (tools/shortsocks.py), отдельной генерации нет
  I({ id: 'socks', cat: 'socks', slot: 'socks', name: 'носочки', gender: 'pl', orig: 'pink', colors: pick('pink', SOLID, ['stripes:white:red', 'polka:navy', 'hearts:sky']) });
  I({ id: 'kneesocks', cat: 'socks', slot: 'socks', name: 'гольфы', gender: 'pl', orig: 'pink', colors: pick('pink', SOLID, ['stripes:white:red', 'polka:navy', 'hearts:sky']) });
  I({ id: 'tights', cat: 'socks', slot: 'socks', name: 'колготки', gender: 'pl', orig: 'red', rise: 40, colors: pick('red', SOLID, ['polka:pink', 'stripes:white:navy', 'hearts:pink']) });

  // ---------- прически (каштановые, перекраска в светлые, рыжие и сказочные цвета) ----------
  const HAIR = ['orig', 'blonde', 'orange', 'black', 'pink', 'lilac', 'sky'];
  const Hr = (id, name, gender, more) => I(Object.assign({ id, cat: 'hair', slot: 'hair', name, gender, orig: 'brown', hair: true, colors: HAIR }, more));
  Hr('pigtails', 'хвостики', 'pl');
  Hr('longhair', 'длинные волосы', 'pl');
  Hr('braid', 'коса', 'f');
  Hr('ponytail', 'хвост', 'm', { topKnot: true });
  Hr('buns', 'пучки', 'pl', { topKnot: true });
  Hr('bob', 'каре', 'n', { coversEars: true });
  Hr('curls', 'кудряшки', 'pl', { coversEars: true });
  Hr('braids', 'косички', 'pl');

  // ---------- головные уборы ----------
  I({ id: 'beanie', cat: 'hats', slot: 'hat', name: 'шапка', gender: 'f', orig: 'mint', colors: pick('mint', SOLID, ['stripes:white:red', 'stars:navy']) });
  I({ id: 'sunhat', cat: 'hats', slot: 'hat', name: 'панамка', gender: 'f', orig: 'yellow', colors: pick('yellow', SOLID, ['flowers:mint', 'polka:navy']) });
  I({ id: 'cap', cat: 'hats', slot: 'hat', name: 'кепка', gender: 'f', orig: 'red', colors: pick('red', SOLID, ['stars:navy']) });
  I({ id: 'cathat', cat: 'hats', slot: 'hat', name: 'шапка с ушками', gender: 'f', orig: 'pink', colors: pick('pink', SOLID, ['stripes:white:red', 'polka:navy']) });
  I({ id: 'beret', cat: 'hats', slot: 'hat', name: 'берет', gender: 'm', orig: 'purple', colors: pick('purple', SOLID, []) });
  I({ id: 'bow', cat: 'hats', slot: 'hairacc', name: 'бантик', gender: 'm', orig: 'pink', colors: pick('pink', SOLID, ['polka:red']) });
  I({ id: 'headband', cat: 'hats', slot: 'hairacc', name: 'ободок', gender: 'm', orig: 'sky', colors: pick('sky', SOLID, ['polka:pink']) });

  // ---------- аксессуары ----------
  I({ id: 'sunglasses', cat: 'acc', slot: 'glasses', name: 'солнечные очки', gender: 'pl', orig: 'pink', colors: pick('pink', SOLID, []) });
  I({ id: 'scarf', cat: 'acc', slot: 'scarf', name: 'шарф', gender: 'm', orig: 'red', colors: pick('red', SOLID, ['stripes:white:red', 'check:red']) });
  I({ id: 'mittens', cat: 'acc', slot: 'mitts', name: 'варежки', gender: 'pl', orig: 'sky', colors: pick('sky', SOLID, ['stars:navy', 'hearts:pink']) });
  I({ id: 'backpack', cat: 'acc', slot: 'back', name: 'рюкзак', gender: 'm', orig: 'orange', colors: pick('orange', SOLID, ['polka:navy', 'stars:navy']) });
  I({ id: 'crossbag', cat: 'acc', slot: 'bag', name: 'сумочка', gender: 'f', orig: 'pink', colors: pick('pink', SOLID, ['polka:red', 'hearts:sky']) });
  // сумочки в руке: слот held, рука с правки (пальцы сжаты на ручке)
  I({ id: 'handbag', cat: 'acc', slot: 'held', name: 'сумочка с ручкой', gender: 'f', orig: 'pink', colors: pick('pink', SOLID, ['polka:navy', 'check:red']) });
  I({ id: 'clutch', cat: 'acc', slot: 'held', name: 'клатч', gender: 'm', orig: 'gold', colors: pick('gold', ['silver', 'pink', 'red', 'sky', 'purple', 'black', 'white'], []) });
  I({ id: 'basket', cat: 'acc', slot: 'held', name: 'корзинка', gender: 'f', orig: 'beige', colors: ['orig'], recolor: false });
  I({ id: 'heartbag', cat: 'acc', slot: 'bag', name: 'сумочка-сердечко', gender: 'f', orig: 'red', colors: pick('red', SOLID, ['polka:pink']) });
  I({ id: 'necklace', cat: 'acc', slot: 'neck', name: 'бусы', gender: 'pl', orig: 'pink', colors: pick('pink', SOLID, []) });
  I({ id: 'earrings', cat: 'acc', slot: 'ears', name: 'сережки', gender: 'pl', orig: 'gold', colors: ['orig'], recolor: false });
  I({ id: 'bracelet', cat: 'acc', slot: 'wrist', name: 'браслетик', gender: 'm', orig: 'pink', colors: pick('pink', SOLID, []) });

  // ---------- котенок: вещи на его основе (assets/pet.js), свои слоты, на девочку не надеваются ----------
  const P = (id, slot, name, gender, orig, colors, more) => I(Object.assign({ id, cat: 'pet', slot, pet: true, name, gender, orig, colors }, more));
  P('pet-bow', 'pethead', 'бантик', 'm', 'pink', pick('pink', SOLID, ['polka:red']));
  P('pet-beanie', 'pethead', 'шапочка', 'f', 'red', pick('red', SOLID, ['stripes:white:red']));
  P('pet-crown', 'pethead', 'веночек', 'm', 'pink', ['orig'], { recolor: false });
  P('pet-collar', 'petneck', 'ошейник', 'm', 'red', pick('red', SOLID, []));
  P('pet-scarf', 'petneck', 'шарфик', 'm', 'red', pick('red', SOLID, ['stripes:white:red']));
  P('pet-sweater', 'petbody', 'свитерок', 'm', 'red', pick('red', SOLID, ['stripes:white:navy', 'hearts:pink']));
  P('pet-raincoat', 'petbody', 'дождевичок', 'm', 'yellow', pick('yellow', SOLID, ['polka:navy']));
  P('pet-sunglasses', 'peteyes', 'очки', 'pl', 'pink', pick('pink', SOLID, []));
})();
