window.KaloriData = (() => {
  const CATEGORIES = [
    'Tümü',
    'Ana Yemek',
    'Kahvaltı',
    'Fit & Protein',
    'Fast Food',
    'Çorba & Salata',
    'Tatlı & İçecek'
  ];

  const MEAL_TYPES = [
    { id: 'KAHVALTI', label: 'Kahvaltı', short: 'Kahvaltı', emoji: '☀️' },
    { id: 'OGLE', label: 'Öğle Yemeği', short: 'Öğle', emoji: '🍽️' },
    { id: 'AKSAM', label: 'Akşam Yemeği', short: 'Akşam', emoji: '🌙' },
    { id: 'ARA_OGUN', label: 'Ara Öğün', short: 'Ara Öğün', emoji: '🍎' }
  ];

  const ACTIVITY_LEVELS = [
    { id: 'SEDENTARY', label: 'Masa Başı / Az Hareketli', mult: 1.2 },
    { id: 'LIGHT', label: 'Hafif Aktif (Haftada 1-3 gün)', mult: 1.375 },
    { id: 'MODERATE', label: 'Orta Aktif (Haftada 3-5 gün)', mult: 1.55 },
    { id: 'VERY_ACTIVE', label: 'Çok Aktif (Haftada 6-7 gün)', mult: 1.725 }
  ];

  const GOAL_TYPES = [
    { id: 'LOSE', label: 'Kilo Ver', delta: -400, proPerKg: 2.0 },
    { id: 'MAINTAIN', label: 'Formu Koru', delta: 0, proPerKg: 1.7 },
    { id: 'GAIN', label: 'Kas Kazan', delta: 350, proPerKg: 2.1 }
  ];

  const FOODS = [
    {
      id: 'tavuk_pilav',
      tone: 'CREAMY_WHITE',
      keywords: ['tavuk', 'pilav', 'nohut', 'pirinç'],
      result: {
        dishName: 'Tavuk Pilav',
        category: 'Fit & Protein',
        emoji: '🍗',
        portionDescription: '1 Orta Porsiyon (350 g)',
        portionGrams: 350,
        calories: 540,
        protein: 38.5,
        carbs: 56,
        fat: 16.5,
        fiber: 2.8,
        sugar: 1.2,
        sodiumMg: 620,
        healthScore: 8.1,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Haşlanmış Tavuk Göğsü', portion: '140 g', calories: 230, protein: 32 },
          { name: 'Tereyağlı Pirinç Pilavı', portion: '180 g', calories: 265, protein: 4.5 },
          { name: 'Haşlanmış Nohut', portion: '30 g', calories: 45, protein: 2 }
        ],
        vitaminsAndMinerals: [
          { name: 'B3 Vitamini (Niasin)', amount: '%65 GD', benefit: 'Enerji metabolizmasını destekler', emoji: '⚡' },
          { name: 'B6 Vitamini', amount: '%42 GD', benefit: 'Kas onarımı ve protein sentezi', emoji: '💪' },
          { name: 'Selenyum', amount: '%48 GD', benefit: 'Bağışıklık sistemini güçlendirir', emoji: '🛡️' }
        ],
        nutritionistNote: 'Spor sonrası kas onarımı ve glikojen depolarını doldurmak için oldukça dengeli bir protein-karbonhidrat ikilisi.',
        tips: [
          'Yanına 1 kase ayran veya bol limonlu yeşil salata ekleyerek lif ve probiyotik dengesini güçlendirebilirsin.',
          'Kan şekerini daha dengeli tutmak için basmati veya bulgur pilavı da harika bir alternatiftir.'
        ],
        allergens: ['Süt (Tereyağı)']
      }
    },
    {
      id: 'izgara_tavuk_salata',
      tone: 'GREEN_FRESH',
      keywords: ['izgara tavuk', 'salata', 'diyet', 'fit', 'protein'],
      result: {
        dishName: 'Izgara Tavuklu Yeşil Salata',
        category: 'Fit & Protein',
        emoji: '🥗',
        portionDescription: '1 Büyük Kase (360 g)',
        portionGrams: 360,
        calories: 345,
        protein: 42,
        carbs: 14,
        fat: 13,
        fiber: 6.2,
        sugar: 4.5,
        sodiumMg: 480,
        healthScore: 9.5,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Izgara Tavuk Göğsü', portion: '160 g', calories: 245, protein: 39 },
          { name: 'Akdeniz Yeşillikleri & Roka', portion: '120 g', calories: 25, protein: 2 },
          { name: 'Çeri Domates & Salatalık', portion: '70 g', calories: 18, protein: 1 },
          { name: 'Sızma Zeytinyağı & Limon', portion: '10 ml', calories: 57, protein: 0 }
        ],
        vitaminsAndMinerals: [
          { name: 'C Vitamini', amount: '%55 GD', benefit: 'Demir emilimini ve bağışıklığı artırır', emoji: '🍋' },
          { name: 'K Vitamini', amount: '%120 GD', benefit: 'Kemik ve damar sağlığı', emoji: '🥬' },
          { name: 'B6 Vitamini', amount: '%50 GD', benefit: 'Protein metabolizması', emoji: '💪' }
        ],
        nutritionistNote: 'Yüksek protein, düşük kalori ve bol lif içeriğiyle yağ yakımı dönemlerinin yıldız öğünü!',
        tips: [
          'Kremalı soslar yerine zeytinyağı-limon üçlüsüyle kalori tasarrufu sağlarsın.',
          'Antrenman günlerinde yanına 3-4 kaşık kinoa ekleyebilirsin.'
        ],
        allergens: ['Bilinen yaygın alerjen yok']
      }
    },
    {
      id: 'iskender',
      tone: 'RED_SAUCE',
      keywords: ['iskender', 'kebap', 'döner', 'yoğurt'],
      result: {
        dishName: 'İskender Kebap',
        category: 'Ana Yemek',
        emoji: '🥩',
        portionDescription: '1 Porsiyon (450 g)',
        portionGrams: 450,
        calories: 890,
        protein: 44,
        carbs: 64,
        fat: 51,
        fiber: 3.5,
        sugar: 8.2,
        sodiumMg: 1480,
        healthScore: 5.4,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Yaprak Et Döner', portion: '150 g', calories: 345, protein: 34 },
          { name: 'Tırnak Pide', portion: '130 g', calories: 320, protein: 7.5 },
          { name: 'Domates Sosu & Kızgın Tereyağı', portion: '85 g', calories: 155, protein: 0.5 },
          { name: 'Süzme Yoğurt & Köz Biber', portion: '85 g', calories: 70, protein: 2 }
        ],
        vitaminsAndMinerals: [
          { name: 'B12 Vitamini', amount: '%95 GD', benefit: 'Sinir sistemi ve enerji üretimi', emoji: '🔴' },
          { name: 'Demir', amount: '%38 GD', benefit: 'Oksijen taşınması ve zindelik', emoji: '⚡' },
          { name: 'Çinko', amount: '%45 GD', benefit: 'Bağışıklık ve hormon dengesi', emoji: '🛡️' }
        ],
        nutritionistNote: 'Protein, demir ve B12 açısından çok zengin ancak tereyağı ve pideden dolayı kalori yoğunluğu yüksek bir ziyafet öğünüdür.',
        tips: [
          'Üzerine dökülen ekstra tereyağını yarı yarıya azaltarak ~180 kcal tasarruf edebilirsin.',
          'Günün diğer öğünlerini sebze ağırlıklı planlamak dengeyi korur.'
        ],
        allergens: ['Gluten', 'Süt Ürünleri']
      }
    },
    {
      id: 'lahmacun',
      tone: 'RED_SAUCE',
      keywords: ['lahmacun', 'kıymalı', 'pide'],
      result: {
        dishName: 'Lahmacun (2 Adet)',
        category: 'Ana Yemek',
        emoji: '🫓',
        portionDescription: '2 Adet + Yeşillik (320 g)',
        portionGrams: 320,
        calories: 640,
        protein: 26,
        carbs: 78,
        fat: 24,
        fiber: 5.4,
        sugar: 5,
        sodiumMg: 1120,
        healthScore: 6.8,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'İnce Lahmacun Hamuru (2 adet)', portion: '180 g', calories: 420, protein: 12 },
          { name: 'Baharatlı Kıyma & Sebze Harcı', portion: '100 g', calories: 205, protein: 13 },
          { name: 'Maydanoz, Domates, Limon', portion: '40 g', calories: 15, protein: 1 }
        ],
        vitaminsAndMinerals: [
          { name: 'C Vitamini', amount: '%35 GD', benefit: 'Limon ve maydanozla yüksek emilim', emoji: '🍋' },
          { name: 'Demir', amount: '%28 GD', benefit: 'Kırmızı etten biyoyararlı demir', emoji: '🩸' },
          { name: 'Likopen', amount: 'Yüksek', benefit: 'Domates ve biberden antioksidan', emoji: '🍅' }
        ],
        nutritionistNote: 'İnce hamuru ve bol yeşillikle tüketildiğinde pek çok fast-food seçeneğine kıyasla çok daha dengeli bir geleneksel alternatiftir.',
        tips: [
          'Bol maydanoz, roka ve limon sıkarak hem C vitamini hem lif alımını artırabilirsin.',
          'Yanında şekerli içecek yerine 1 bardak soğuk ayran tercih et.'
        ],
        allergens: ['Gluten']
      }
    },
    {
      id: 'tavuk_doner',
      tone: 'GOLDEN_WARM',
      keywords: ['döner', 'dürüm', 'hatay', 'zurna', 'lavaş'],
      result: {
        dishName: 'Tavuk Döner Dürüm',
        category: 'Fast Food',
        emoji: '🌯',
        portionDescription: '1 Adet Dürüm (310 g)',
        portionGrams: 310,
        calories: 610,
        protein: 32,
        carbs: 62,
        fat: 25,
        fiber: 4,
        sugar: 4.8,
        sodiumMg: 1290,
        healthScore: 6.4,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Tavuk Döner', portion: '120 g', calories: 250, protein: 25 },
          { name: 'Lavaş Ekmeği', portion: '100 g', calories: 260, protein: 6 },
          { name: 'Patates Kızartması & Sos', portion: '50 g', calories: 88, protein: 0.7 },
          { name: 'Domates, Marul, Turşu', portion: '40 g', calories: 12, protein: 0.3 }
        ],
        vitaminsAndMinerals: [
          { name: 'B3 Vitamini', amount: '%50 GD', benefit: 'Metabolizma desteği', emoji: '⚡' },
          { name: 'B6 Vitamini', amount: '%35 GD', benefit: 'Protein sentezi', emoji: '💪' },
          { name: 'Selenyum', amount: '%38 GD', benefit: 'Antioksidan koruma', emoji: '🛡️' }
        ],
        nutritionistNote: 'Pratik ve protein oranı iyi bir öğün; ancak içindeki mayonezli soslar ve patates kızartması kaloriyi hızlıca yukarı çekebilir.',
        tips: [
          'Sosu ve patatesi çıkartıp bol yeşillik eklersen yaklaşık 140 kcal daha hafif olur.',
          'Tek lavaş seçmek karbonhidrat yükünü azaltır.'
        ],
        allergens: ['Gluten', 'Yumurta (Sos)', 'Süt']
      }
    },
    {
      id: 'bardak_noodle',
      tone: 'CREAMY_WHITE',
      keywords: ['noodle', 'indomie', 'hazır erişte', 'makarna', 'bardak'],
      result: {
        dishName: 'Hazır Bardak Noodle (Tavuk/Sebze)',
        category: 'Fast Food',
        emoji: '🍜',
        portionDescription: '1 Bardak / Paket (65 g kuru)',
        portionGrams: 300,
        calories: 315,
        protein: 7.2,
        carbs: 43,
        fat: 12.5,
        fiber: 2.1,
        sugar: 2.8,
        sodiumMg: 1320,
        healthScore: 4.6,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Kızartılmış Buğday Eriştesi', portion: '55 g', calories: 250, protein: 6.5 },
          { name: 'Baharat & Aroma Yağı Paketi', portion: '10 g', calories: 65, protein: 0.7 }
        ],
        vitaminsAndMinerals: [
          { name: 'B1 & B3 Vitamini', amount: '%18 GD', benefit: 'Buğday unundan hızlı enerji', emoji: '⚡' },
          { name: 'Sodyum Uyarısı', amount: '%57 GD', benefit: 'Yüksek tuz içerir, yanında bol su iç', emoji: '💧' }
        ],
        nutritionistNote: 'Çok pratik ve hızlı enerji veren bir atıştırmalık; ancak proteini düşük, sodyumu yüksektir. Tek başına uzun süre tok tutmaz.',
        tips: [
          'İçine 1 haşlanmış yumurta veya 100 g didiklenmiş tavuk eklersen proteini 20g+ seviyesine çıkarırsın!',
          'Baharat paketinin yarısını kullanarak sodyumu ciddi oranda azaltabilirsin.'
        ],
        allergens: ['Gluten', 'Soya', 'Susam']
      }
    },
    {
      id: 'adana_kebap',
      tone: 'DARK_GRILLED',
      keywords: ['adana', 'urfa', 'kebap', 'şiş', 'ızgara'],
      result: {
        dishName: 'Adana Kebap Porsiyon',
        category: 'Ana Yemek',
        emoji: '🍢',
        portionDescription: '1 Porsiyon + Lavaş & Köz Sebze (380 g)',
        portionGrams: 380,
        calories: 740,
        protein: 39,
        carbs: 46,
        fat: 44,
        fiber: 4.5,
        sugar: 5.2,
        sodiumMg: 1180,
        healthScore: 6.6,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Zırh Kıyma Adana Kebap', portion: '180 g', calories: 460, protein: 32 },
          { name: 'Tırnak Lavaş', portion: '80 g', calories: 210, protein: 5.5 },
          { name: 'Köz Domates, Biber & Soğan', portion: '120 g', calories: 70, protein: 1.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'B12 Vitamini', amount: '%110 GD', benefit: 'Enerji üretimi ve kan sağlığı', emoji: '🔴' },
          { name: 'Çinko', amount: '%55 GD', benefit: 'Kas onarımı ve bağışıklık', emoji: '🛡️' },
          { name: 'Demir', amount: '%36 GD', benefit: 'Yüksek biyoyararlılık', emoji: '⚡' }
        ],
        nutritionistNote: 'Protein ve mineral zengini nefis bir ızgara öğünü. Bol sumaklı soğan ve yeşillik sindirimi kolaylaştırır.',
        tips: [
          'Lavaşın yarısını tüketerek karbonhidratı 20-25 g azaltabilirsin.',
          'Şekersiz şalgam veya ayran harika bir eşlikçidir.'
        ],
        allergens: ['Gluten']
      }
    },
    {
      id: 'izgara_kofte',
      tone: 'DARK_GRILLED',
      keywords: ['köfte', 'izgara köfte', 'kasap', 'piyaz'],
      result: {
        dishName: 'Izgara Köfte & Piyaz',
        category: 'Ana Yemek',
        emoji: '🍖',
        portionDescription: '6 Adet Köfte + Salata (320 g)',
        portionGrams: 320,
        calories: 530,
        protein: 35,
        carbs: 28,
        fat: 31,
        fiber: 5.8,
        sugar: 3.2,
        sodiumMg: 890,
        healthScore: 7.7,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Dana Izgara Köfte (6 adet)', portion: '180 g', calories: 390, protein: 29 },
          { name: 'Fasulye Piyazı & Soğan', portion: '100 g', calories: 115, protein: 5.5 },
          { name: 'Köz Biber & Domates', portion: '40 g', calories: 25, protein: 0.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'B12 Vitamini', amount: '%88 GD', benefit: 'Sinir sistemi ve enerji', emoji: '🔴' },
          { name: 'Demir', amount: '%34 GD', benefit: 'Hemoglobin sentezi', emoji: '🩸' },
          { name: 'Folat', amount: '%30 GD', benefit: 'Piyazdaki fasulyeden', emoji: '🫘' }
        ],
        nutritionistNote: 'Yüksek kaliteli hayvansal protein ile piyazdan gelen bitkisel lif harika bir uyum oluşturur.',
        tips: [
          'Piyazda bol limon kullanmak demir emilimini artırır.'
        ],
        allergens: ['Gluten (Galeta unu)']
      }
    },
    {
      id: 'menemen',
      tone: 'RED_SAUCE',
      keywords: ['menemen', 'yumurta', 'kahvaltı'],
      result: {
        dishName: 'Menemen (2 Yumurtalı)',
        category: 'Kahvaltı',
        emoji: '🍳',
        portionDescription: '1 Sahan (260 g)',
        portionGrams: 260,
        calories: 315,
        protein: 16.5,
        carbs: 12,
        fat: 22.5,
        fiber: 3.2,
        sugar: 6.5,
        sodiumMg: 540,
        healthScore: 8.6,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Yumurta (2 adet)', portion: '110 g', calories: 155, protein: 13 },
          { name: 'Domates & Yeşil Biber', portion: '130 g', calories: 38, protein: 2 },
          { name: 'Zeytinyağı / Tereyağı', portion: '14 g', calories: 122, protein: 1.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kolin', amount: '%52 GD', benefit: 'Beyin fonksiyonu ve hafıza', emoji: '🧠' },
          { name: 'C Vitamini', amount: '%48 GD', benefit: 'Yeşil biber ve domatesten', emoji: '🌶️' },
          { name: 'Likopen', amount: 'Yüksek', benefit: 'Pişmiş domateste emilimi artar', emoji: '🍅' }
        ],
        nutritionistNote: 'Türk mutfağının en sağlıklı ve antioksidan zengini kahvaltılarından biri!',
        tips: [
          '1-2 dilim tam buğday ekmekle porsiyonu dengeleyebilirsin.',
          'İçine 1 yumurta beyazı ekleyerek proteini kolayca artırabilirsin.'
        ],
        allergens: ['Yumurta']
      }
    },
    {
      id: 'kahvalti_tabagi',
      tone: 'COLORFUL_MIX',
      keywords: ['kahvaltı', 'peynir', 'zeytin', 'serpme'],
      result: {
        dishName: 'Klasik Türk Kahvaltı Tabağı',
        category: 'Kahvaltı',
        emoji: '🧀',
        portionDescription: '1 Zengin Tabak (340 g)',
        portionGrams: 340,
        calories: 520,
        protein: 24,
        carbs: 42,
        fat: 28,
        fiber: 6.5,
        sugar: 11,
        sodiumMg: 980,
        healthScore: 8.4,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Haşlanmış Yumurta', portion: '55 g', calories: 78, protein: 6.5 },
          { name: 'Beyaz Peynir & Kaşar', portion: '60 g', calories: 175, protein: 11.5 },
          { name: 'Siyah & Yeşil Zeytin', portion: '35 g', calories: 55, protein: 0.5 },
          { name: 'Tam Buğday Ekmeği (2 dilim)', portion: '60 g', calories: 145, protein: 4.5 },
          { name: 'Söğüş, Ceviz, Bal', portion: '130 g', calories: 67, protein: 1 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum', amount: '%38 GD', benefit: 'Peynirden güçlü kemik desteği', emoji: '🦴' },
          { name: 'E Vitamini', amount: '%25 GD', benefit: 'Zeytin ve cevizden hücre koruma', emoji: '🫒' },
          { name: 'Omega-3', amount: 'Orta', benefit: 'Cevizden beyin ve kalp desteği', emoji: '🧠' }
        ],
        nutritionistNote: 'Protein, sağlıklı yağ, kompleks karbonhidrat ve taze sebze dengesi kusursuz!',
        tips: [
          'Zeytin ve peyniri sudan geçirerek fazla tuzu azaltabilirsin.'
        ],
        allergens: ['Süt Ürünleri', 'Yumurta', 'Gluten', 'Kuruyemiş']
      }
    },
    {
      id: 'yulaf_lapasi',
      tone: 'CREAMY_WHITE',
      keywords: ['yulaf', 'bowl', 'muz', 'fıstık ezmesi', 'porridge'],
      result: {
        dishName: 'Meyveli & Fıstık Ezmeli Yulaf Kasesi',
        category: 'Kahvaltı',
        emoji: '🥣',
        portionDescription: '1 Orta Kase (310 g)',
        portionGrams: 310,
        calories: 410,
        protein: 16.5,
        carbs: 58,
        fat: 12.5,
        fiber: 9.2,
        sugar: 14.5,
        sodiumMg: 120,
        healthScore: 9.3,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Yulaf Ezmesi', portion: '55 g', calories: 205, protein: 7.5 },
          { name: 'Yarım Yağlı Süt', portion: '180 ml', calories: 85, protein: 6 },
          { name: 'Muz & Orman Meyveleri', portion: '65 g', calories: 55, protein: 0.8 },
          { name: 'Fıstık Ezmesi & Tarçın', portion: '10 g', calories: 65, protein: 2.2 }
        ],
        vitaminsAndMinerals: [
          { name: 'Beta-Glukan Lif', amount: 'Yüksek', benefit: 'Kolesterolü dengeler, uzun tokluk verir', emoji: '🌾' },
          { name: 'Magnezyum', amount: '%32 GD', benefit: 'Kas gevşemesi ve enerji', emoji: '⚡' },
          { name: 'Potasyum', amount: '%22 GD', benefit: 'Muzdan kas ve tansiyon desteği', emoji: '🍌' }
        ],
        nutritionistNote: 'Yavaş salınımlı enerji veren şahane bir kahvaltı; spor öncesi harika performans sağlar.',
        tips: [
          '1 ölçek whey protein veya 2 kaşık süzme yoğurtla proteini 30g üzerine çıkarabilirsin.'
        ],
        allergens: ['Gluten (Yulaf)', 'Süt', 'Yer Fıstığı']
      }
    },
    {
      id: 'omlet',
      tone: 'GOLDEN_WARM',
      keywords: ['omlet', 'yumurta', 'peynirli'],
      result: {
        dishName: 'Sebzeli & Peynirli Omlet',
        category: 'Kahvaltı',
        emoji: '🍳',
        portionDescription: '3 Yumurtalı (240 g)',
        portionGrams: 240,
        calories: 360,
        protein: 26.5,
        carbs: 5.5,
        fat: 25.5,
        fiber: 1.8,
        sugar: 2.4,
        sodiumMg: 590,
        healthScore: 8.9,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Yumurta (3 adet)', portion: '165 g', calories: 230, protein: 19.5 },
          { name: 'Lor / Beyaz Peynir', portion: '40 g', calories: 75, protein: 6.2 },
          { name: 'Ispanak, Biber, Mantar', portion: '30 g', calories: 10, protein: 0.8 },
          { name: 'Zeytinyağı', portion: '5 ml', calories: 45, protein: 0 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kolin', amount: '%78 GD', benefit: 'Hafıza ve odaklanma', emoji: '🧠' },
          { name: 'B12 Vitamini', amount: '%60 GD', benefit: 'Enerji metabolizması', emoji: '⚡' },
          { name: 'Selenyum', amount: '%62 GD', benefit: 'Tiroid ve bağışıklık sağlığı', emoji: '🛡️' }
        ],
        nutritionistNote: 'Neredeyse sıfır karbonhidrat, yüksek kaliteli protein! Kas korumak isteyenler için mükemmel.',
        tips: ['Yanına avokado veya tam tahıllı tost ekleyebilirsin.'],
        allergens: ['Yumurta', 'Süt']
      }
    },
    {
      id: 'tost',
      tone: 'GOLDEN_WARM',
      keywords: ['tost', 'kaşarlı', 'karışık', 'sandviç'],
      result: {
        dishName: 'Kaşarlı Karışık Tost',
        category: 'Kahvaltı',
        emoji: '🥪',
        portionDescription: '1 Adet (200 g)',
        portionGrams: 200,
        calories: 465,
        protein: 19.5,
        carbs: 46,
        fat: 22.5,
        fiber: 3,
        sugar: 4.2,
        sodiumMg: 940,
        healthScore: 6.2,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Tost Ekmeği', portion: '100 g', calories: 255, protein: 8 },
          { name: 'Kaşar Peyniri', portion: '45 g', calories: 150, protein: 10.5 },
          { name: 'Sucuk / Domates & Tereyağı', portion: '55 g', calories: 60, protein: 1 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum', amount: '%32 GD', benefit: 'Kaşar peynirinden kemik desteği', emoji: '🧀' },
          { name: 'Fosfor', amount: '%25 GD', benefit: 'Hücre onarımı', emoji: '🦴' }
        ],
        nutritionistNote: 'Hızlı ve lezzetli bir klasik. Tam buğday ekmek ve bol yeşillikle çok daha dengeli hale gelir.',
        tips: ['Tam tahıllı ekmek tercih etmek tokluk süresini 2 saat uzatır.'],
        allergens: ['Gluten', 'Süt']
      }
    },
    {
      id: 'somon_izgara',
      tone: 'GOLDEN_WARM',
      keywords: ['somon', 'balık', 'levrek', 'çipura', 'omega'],
      result: {
        dishName: 'Izgara Somon & Sebze',
        category: 'Fit & Protein',
        emoji: '🐟',
        portionDescription: '1 Fileto + Garnitür (320 g)',
        portionGrams: 320,
        calories: 485,
        protein: 39,
        carbs: 18,
        fat: 28,
        fiber: 5,
        sugar: 4,
        sodiumMg: 420,
        healthScore: 9.7,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Izgara Somon Fileto', portion: '180 g', calories: 365, protein: 36 },
          { name: 'Buharda Brokoli & Sebze', portion: '100 g', calories: 45, protein: 3 },
          { name: 'Fırın Bebek Patates', portion: '40 g', calories: 75, protein: 0 }
        ],
        vitaminsAndMinerals: [
          { name: 'Omega-3 (EPA/DHA)', amount: '2.8 g', benefit: 'Kalp, damar ve beyin süper besini', emoji: '❤️' },
          { name: 'D Vitamini', amount: '%115 GD', benefit: 'Kemik ve bağışıklık sistemi', emoji: '☀️' },
          { name: 'B12 Vitamini', amount: '%140 GD', benefit: 'Yüksek enerji ve odaklanma', emoji: '⚡' }
        ],
        nutritionistNote: 'Besin yoğunluğu açısından zirvede bir öğün! Zengin Omega-3 enflamasyonu azaltır ve kas toparlanmasını hızlandırır.',
        tips: ['Haftada en az 2 kez yağlı balık tüketmek kalp ve beyin sağlığı için altın standarttır.'],
        allergens: ['Balık']
      }
    },
    {
      id: 'mercimek_corbasi',
      tone: 'GOLDEN_WARM',
      keywords: ['mercimek', 'çorba', 'ezogelin', 'tarhana'],
      result: {
        dishName: 'Süzme Mercimek Çorbası',
        category: 'Çorba & Salata',
        emoji: '🍲',
        portionDescription: '1 Kase + Limon (280 ml)',
        portionGrams: 280,
        calories: 195,
        protein: 10.5,
        carbs: 27,
        fat: 5,
        fiber: 6.8,
        sugar: 3,
        sodiumMg: 620,
        healthScore: 9.0,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Kırmızı Mercimek', portion: '60 g', calories: 130, protein: 9.5 },
          { name: 'Havuç, Soğan, Patates', portion: '60 g', calories: 25, protein: 1 },
          { name: 'Zeytinyağı & Baharat', portion: '5 g', calories: 40, protein: 0 }
        ],
        vitaminsAndMinerals: [
          { name: 'Folat (B9)', amount: '%45 GD', benefit: 'Kan yapımı ve hücre yenilenmesi', emoji: '🌱' },
          { name: 'Demir', amount: '%24 GD', benefit: 'Limonla birlikte emilimi artar', emoji: '🍋' },
          { name: 'Prebiyotik Lif', amount: '6.8 g', benefit: 'Bağırsak sağlığını besler', emoji: '💚' }
        ],
        nutritionistNote: 'Bitkisel protein ve lif hazinesi! Öğüne başlangıç olarak tüketildiğinde porsiyon kontrolünü kolaylaştırır.',
        tips: ['Üzerine mutlaka taze limon sık — C vitamini demir emilimini ciddi oranda artırır.'],
        allergens: ['Bilinen yaygın alerjen yok']
      }
    },
    {
      id: 'makarna_bolonez',
      tone: 'RED_SAUCE',
      keywords: ['makarna', 'spagetti', 'bolonez', 'penne'],
      result: {
        dishName: 'Kıymalı Bolonez Makarna',
        category: 'Ana Yemek',
        emoji: '🍝',
        portionDescription: '1 Orta Tabak (340 g)',
        portionGrams: 340,
        calories: 590,
        protein: 28,
        carbs: 68,
        fat: 22,
        fiber: 4.5,
        sugar: 7.5,
        sodiumMg: 810,
        healthScore: 7.4,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Haşlanmış Makarna', portion: '200 g', calories: 315, protein: 11 },
          { name: 'Dana Kıymalı Domates Sosu', portion: '125 g', calories: 215, protein: 14.5 },
          { name: 'Parmesan / Kaşar', portion: '15 g', calories: 60, protein: 2.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'B12 Vitamini', amount: '%55 GD', benefit: 'Kıymadan enerji desteği', emoji: '🔴' },
          { name: 'Likopen', amount: 'Yüksek', benefit: 'Domates sosundan antioksidan', emoji: '🍅' },
          { name: 'Demir', amount: '%26 GD', benefit: 'Kaslara oksijen taşınması', emoji: '⚡' }
        ],
        nutritionistNote: 'Antrenman günlerinde güçlü enerji sağlayan dengeli bir karbonhidrat-protein öğünüdür.',
        tips: ['Makarnayı hafif diri (al dente) pişirmek glisemik indeksi düşürür.'],
        allergens: ['Gluten', 'Süt']
      }
    },
    {
      id: 'hamburger',
      tone: 'GOLDEN_WARM',
      keywords: ['hamburger', 'burger', 'cheeseburger', 'patates'],
      result: {
        dishName: 'Cheeseburger & Patates',
        category: 'Fast Food',
        emoji: '🍔',
        portionDescription: '1 Burger + Orta Patates (380 g)',
        portionGrams: 380,
        calories: 860,
        protein: 34,
        carbs: 82,
        fat: 44,
        fiber: 5.2,
        sugar: 11.5,
        sodiumMg: 1520,
        healthScore: 4.8,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Dana Köfte', portion: '140 g', calories: 310, protein: 25 },
          { name: 'Burger Ekmeği', portion: '80 g', calories: 230, protein: 6 },
          { name: 'Cheddar & Soslar', portion: '45 g', calories: 130, protein: 2 },
          { name: 'Patates Kızartması', portion: '115 g', calories: 190, protein: 1 }
        ],
        vitaminsAndMinerals: [
          { name: 'B12 Vitamini', amount: '%80 GD', benefit: 'Dana etinden yüksek B12', emoji: '🔴' },
          { name: 'Çinko', amount: '%45 GD', benefit: 'Hücre onarımı', emoji: '🛡️' },
          { name: 'Potasyum', amount: '%24 GD', benefit: 'Patatesten', emoji: '🥔' }
        ],
        nutritionistNote: 'Protein açısından güçlü olsa da patates ve soslarla yüksek kalori içerir. Ara sıra ödül öğünü olarak keyifle yenebilir.',
        tips: ['Patatesi paylaşmak veya yerine salata almak ~200 kcal tasarruf sağlar.'],
        allergens: ['Gluten', 'Süt', 'Susam', 'Yumurta']
      }
    },
    {
      id: 'pizza',
      tone: 'RED_SAUCE',
      keywords: ['pizza', 'margherita', 'dilim', 'pepperoni'],
      result: {
        dishName: 'Karışık Pizza (3 Dilim)',
        category: 'Fast Food',
        emoji: '🍕',
        portionDescription: '3 Orta Dilim (300 g)',
        portionGrams: 300,
        calories: 750,
        protein: 29,
        carbs: 86,
        fat: 32,
        fiber: 4.2,
        sugar: 8,
        sodiumMg: 1490,
        healthScore: 5.3,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Pizza Hamuru', portion: '165 g', calories: 430, protein: 12 },
          { name: 'Mozzarella Peyniri', portion: '75 g', calories: 215, protein: 14.5 },
          { name: 'Sos, Mantar, Biber, Sucuk', portion: '60 g', calories: 105, protein: 2.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum', amount: '%40 GD', benefit: 'Mozzarelladan kemik desteği', emoji: '🧀' },
          { name: 'Likopen', amount: 'Orta', benefit: 'Domates sosundan antioksidan', emoji: '🍅' }
        ],
        nutritionistNote: 'Karbonhidrat ve yağ oranı yüksek keyifli bir öğün. İnce hamurlu ve bol sebzeli çeşitler çok daha hafif olur.',
        tips: ['Pizza öncesi 1 kase yeşil salata yemek porsiyon kontrolünü kolaylaştırır.'],
        allergens: ['Gluten', 'Süt']
      }
    },
    {
      id: 'fit_bowl',
      tone: 'COLORFUL_MIX',
      keywords: ['bowl', 'kinoa', 'avokado', 'fit tabak'],
      result: {
        dishName: 'Avokadolu & Kinoalı Protein Bowl',
        category: 'Fit & Protein',
        emoji: '🥑',
        portionDescription: '1 Büyük Kase (390 g)',
        portionGrams: 390,
        calories: 510,
        protein: 31,
        carbs: 46,
        fat: 22.5,
        fiber: 11.2,
        sugar: 6,
        sodiumMg: 450,
        healthScore: 9.6,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Izgara Tavuk / Somon', portion: '120 g', calories: 190, protein: 24 },
          { name: 'Haşlanmış Kinoa', portion: '120 g', calories: 145, protein: 5 },
          { name: 'Taze Avokado', portion: '70 g', calories: 115, protein: 1.5 },
          { name: 'Mevsim Yeşillikleri & Nar', portion: '80 g', calories: 60, protein: 0.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Sağlıklı Yağlar', amount: 'Yüksek', benefit: 'Avokadodan kalp dostu yağ asitleri', emoji: '🥑' },
          { name: 'Diyet Lifi', amount: '11.2 g', benefit: 'Üst düzey tokluk ve sindirim desteği', emoji: '🌱' },
          { name: 'Potasyum', amount: '%32 GD', benefit: 'Kas krampını önler', emoji: '⚡' }
        ],
        nutritionistNote: 'Modern beslenmenin altın standardı! Temiz karbonhidrat, kaliteli protein ve sağlıklı avokado yağları tek kasede.',
        tips: ['Öğle yemeğinde tercih ettiğinde öğleden sonra enerji düşüşü yaşamazsın.'],
        allergens: ['Bilinen yaygın alerjen yok']
      }
    },
    {
      id: 'protein_shake',
      tone: 'CREAMY_WHITE',
      keywords: ['protein', 'shake', 'smoothie', 'whey', 'muzlu'],
      result: {
        dishName: 'Muzlu Protein Smoothie',
        category: 'Tatlı & İçecek',
        emoji: '🥤',
        portionDescription: '1 Büyük Bardak (380 ml)',
        portionGrams: 380,
        calories: 290,
        protein: 31,
        carbs: 32,
        fat: 4.2,
        fiber: 3.8,
        sugar: 17.5,
        sodiumMg: 190,
        healthScore: 9.1,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Whey Protein (1 Ölçek)', portion: '30 g', calories: 120, protein: 24 },
          { name: 'Muz (1 Orta Boy)', portion: '110 g', calories: 95, protein: 1.2 },
          { name: 'Yarım Yağlı Süt', portion: '240 ml', calories: 75, protein: 5.8 }
        ],
        vitaminsAndMinerals: [
          { name: 'BCAA & Lösin', amount: '5.5 g', benefit: 'Hızlı kas sentezi tetikleyici', emoji: '💪' },
          { name: 'Potasyum', amount: '%25 GD', benefit: 'Antrenman sonrası elektrolit dengesi', emoji: '🍌' },
          { name: 'Kalsiyum', amount: '%28 GD', benefit: 'Kas ve kemik sağlığı', emoji: '🥛' }
        ],
        nutritionistNote: 'Antrenmandan hemen sonra kaslara hızlı amino asit ulaştıran düşük yağlı süper içecek!',
        tips: ['İçine 1 yemek kaşığı yulaf eklersen uzun süreli öğün yerine geçer.'],
        allergens: ['Süt (Whey)']
      }
    },
    {
      id: 'baklava',
      tone: 'GOLDEN_WARM',
      keywords: ['baklava', 'fıstıklı', 'tatlı', 'künefe'],
      result: {
        dishName: 'Fıstıklı Baklava (2 Dilim)',
        category: 'Tatlı & İçecek',
        emoji: '🥮',
        portionDescription: '2 Dilim (90 g)',
        portionGrams: 90,
        calories: 385,
        protein: 6.2,
        carbs: 46,
        fat: 19.5,
        fiber: 2,
        sugar: 28.5,
        sodiumMg: 140,
        healthScore: 4.2,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'İnce Yufka & Sade Yağ', portion: '45 g', calories: 210, protein: 2.7 },
          { name: 'Şerbet', portion: '30 g', calories: 95, protein: 0 },
          { name: 'Antep Fıstığı', portion: '15 g', calories: 80, protein: 3.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'E Vitamini', amount: '%14 GD', benefit: 'Antep fıstığından', emoji: '💚' },
          { name: 'B6 Vitamini', amount: '%12 GD', benefit: 'Fıstık kaynaklı', emoji: '✨' }
        ],
        nutritionistNote: 'Şeker yoğunluğu yüksek olduğu için 1-2 dilimde tutmak ve yanında süt veya sade kahve tüketmek kan şekerini dengeler.',
        tips: ['Proteinli bir ana öğünden sonra tüketmek ani şeker sıçramasını azaltır.'],
        allergens: ['Gluten', 'Süt', 'Antep Fıstığı']
      }
    },
    {
      id: 'latte',
      tone: 'CREAMY_WHITE',
      keywords: ['kahve', 'latte', 'iced latte', 'cappuccino', 'americano'],
      result: {
        dishName: 'Sütlü Buzlu Latte (Orta)',
        category: 'Tatlı & İçecek',
        emoji: '☕',
        portionDescription: '1 Orta Bardak (350 ml)',
        portionGrams: 350,
        calories: 135,
        protein: 7.5,
        carbs: 12.5,
        fat: 6,
        fiber: 0,
        sugar: 11.5,
        sodiumMg: 105,
        healthScore: 7.8,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Double Espresso', portion: '60 ml', calories: 5, protein: 0.2 },
          { name: 'Yarım Yağlı Süt', portion: '220 ml', calories: 130, protein: 7.3 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kafein', amount: '125 mg', benefit: 'Odaklanma ve metabolizma desteği', emoji: '⚡' },
          { name: 'Kalsiyum', amount: '%25 GD', benefit: 'Sütten gelen destek', emoji: '🥛' }
        ],
        nutritionistNote: 'Şurupsuz hazırlandığında protein ve kalsiyum sağlayan harika bir ara öğün!',
        tips: ['Şurup yerine tarçın kullanarak sıfır şekerle lezzet katabilirsin.'],
        allergens: ['Süt']
      }
    },
    {
      id: 'cig_kofte_durum',
      tone: 'RED_SAUCE',
      keywords: ['çiğ köfte', 'cig kofte', 'dürüm', 'lavaş', 'nar ekşisi'],
      result: {
        dishName: 'Çiğ Köfte Dürüm',
        category: 'Fast Food',
        emoji: '🌯',
        portionDescription: '1 Adet Dürüm (220 g)',
        portionGrams: 220,
        calories: 410,
        protein: 11.5,
        carbs: 68,
        fat: 9.5,
        fiber: 7.2,
        sugar: 6.5,
        sodiumMg: 890,
        healthScore: 7.4,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Etsiz Çiğ Köfte (Bulgur)', portion: '110 g', calories: 215, protein: 6.5 },
          { name: 'Lavaş Ekmeği', portion: '70 g', calories: 175, protein: 4.5 },
          { name: 'Marul, Nane, Limon, Nar Ekşisi', portion: '40 g', calories: 20, protein: 0.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Diyet Lifi', amount: '7.2 g', benefit: 'Bulgur ve yeşilliklerden güçlü tokluk', emoji: '🌾' },
          { name: 'C Vitamini', amount: '%30 GD', benefit: 'Limon ve taze yeşilliklerden', emoji: '🍋' },
          { name: 'B1 & B3 Vitamini', amount: '%24 GD', benefit: 'Tam bulgurdan enerji metabolizması', emoji: '⚡' }
        ],
        nutritionistNote: 'Düşük yağlı, bitkisel lif zengini ve fast-food alternatifleri içinde oldukça hafif bir seçenek! Nar ekşisi sosunu abartmadığında çok dengeli kalır.',
        tips: ['Yanında 1 bardak ayran içerek protein ve kalsiyum dengesini tamamlayabilirsin.'],
        allergens: ['Gluten', 'Ceviz (Bazı tariflerde)']
      }
    },
    {
      id: 'kiymali_borek',
      tone: 'GOLDEN_WARM',
      keywords: ['börek', 'borek', 'su böreği', 'kol böreği', 'kıymalı börek', 'peynirli börek'],
      result: {
        dishName: 'Kıymalı / Peynirli Börek (2 Dilim)',
        category: 'Kahvaltı',
        emoji: '🥐',
        portionDescription: '2 Orta Dilim (180 g)',
        portionGrams: 180,
        calories: 515,
        protein: 17,
        carbs: 48,
        fat: 28,
        fiber: 2.2,
        sugar: 2.8,
        sodiumMg: 780,
        healthScore: 5.5,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Yufka & Sos (Yağ/Süt)', portion: '120 g', calories: 365, protein: 8.5 },
          { name: 'Kıymalı veya Peynirli İç Harç', portion: '60 g', calories: 150, protein: 8.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum / Demir', amount: '%18 GD', benefit: 'İç harcına göre mineral desteği', emoji: '🦴' },
          { name: 'B12 Vitamini', amount: '%25 GD', benefit: 'Enerji desteği', emoji: '⚡' }
        ],
        nutritionistNote: 'Lezzetli ama hamur ve yağ oranı yüksek bir kahvaltılık. Yanında bol söğüş sebze ve şekersiz çay/ayranla tüketmek kan şekerini dengeler.',
        tips: ['Porsiyonu 1 dilim tutup yanına 1 haşlanmış yumurta eklersen çok daha uzun tok kalırsın.'],
        allergens: ['Gluten', 'Süt', 'Yumurta']
      }
    },
    {
      id: 'kumpir',
      tone: 'COLORFUL_MIX',
      keywords: ['kumpir', 'patates', 'fırın patates', 'ortaköy'],
      result: {
        dishName: 'Karışık Kumpir',
        category: 'Fast Food',
        emoji: '🥔',
        portionDescription: '1 Büyük Kumpir (480 g)',
        portionGrams: 480,
        calories: 820,
        protein: 22,
        carbs: 92,
        fat: 40,
        fiber: 8.5,
        sugar: 7.5,
        sodiumMg: 1240,
        healthScore: 5.8,
        glycemicIndex: 'Yüksek',
        ingredients: [
          { name: 'Fırın Patates, Tereyağı & Kaşar', portion: '320 g', calories: 560, protein: 16 },
          { name: 'Rus Salatası, Mısır, Zeytin, Sosis', portion: '160 g', calories: 260, protein: 6 }
        ],
        vitaminsAndMinerals: [
          { name: 'Potasyum', amount: '%42 GD', benefit: 'Patatesten güçlü elektrolit desteği', emoji: '⚡' },
          { name: 'C Vitamini', amount: '%35 GD', benefit: 'Fırın patates ve garnitürlerden', emoji: '🥔' }
        ],
        nutritionistNote: 'Yüksek enerjili, doyurucu bir öğün. Mayonezli mezeler yerine mısır, bezelye, kısır ve bol turşu seçerek 200 kcal hafifletebilirsin.',
        tips: ['Tereyağını ve mayonezli sosları azaltmak kumpiri çok daha sağlıklı yapar.'],
        allergens: ['Süt', 'Yumurta (Mayonez)']
      }
    },
    {
      id: 'haslanmis_yumurta',
      tone: 'CREAMY_WHITE',
      keywords: ['yumurta', 'haşlanmış yumurta', 'haslanmis', 'egg', 'kahvaltı'],
      result: {
        dishName: 'Haşlanmış Yumurta (2 Adet)',
        category: 'Kahvaltı',
        emoji: '🥚',
        portionDescription: '2 Büyük Boy (110 g)',
        portionGrams: 110,
        calories: 155,
        protein: 13.2,
        carbs: 1.1,
        fat: 10.6,
        fiber: 0,
        sugar: 0.8,
        sodiumMg: 140,
        healthScore: 9.6,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Haşlanmış Yumurta (2 adet)', portion: '110 g', calories: 155, protein: 13.2 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kolin', amount: '%54 GD', benefit: 'Beyin ve hafıza için altın besin', emoji: '🧠' },
          { name: 'B12 & D Vitamini', amount: '%46 GD', benefit: 'Enerji ve bağışıklık desteği', emoji: '☀️' },
          { name: 'Selenyum', amount: '%56 GD', benefit: 'Antioksidan koruma', emoji: '🛡️' }
        ],
        nutritionistNote: 'Doğanın en kaliteli ve biyoyararlılığı en yüksek protein kaynaklarından biri! Düşük kalorisiyle mükemmel tokluk sağlar.',
        tips: ['Üzerine biraz karabiber ve kekik serpip yeşilliklerle harika bir sabah öğünü yapabilirsin.'],
        allergens: ['Yumurta']
      }
    },
    {
      id: 'ayran',
      tone: 'CREAMY_WHITE',
      keywords: ['ayran', 'içecek', 'yoğurt', 'probiyotik'],
      result: {
        dishName: 'Ayran (1 Büyük Bardak)',
        category: 'Tatlı & İçecek',
        emoji: '🥛',
        portionDescription: '1 Bardak (300 ml)',
        portionGrams: 300,
        calories: 110,
        protein: 6.2,
        carbs: 8.5,
        fat: 5.5,
        fiber: 0,
        sugar: 7.5,
        sodiumMg: 480,
        healthScore: 8.8,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Yoğurt, Su, Az Tuz', portion: '300 ml', calories: 110, protein: 6.2 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum', amount: '%22 GD', benefit: 'Kemik ve diş sağlığı', emoji: '🦴' },
          { name: 'Probiyotikler', amount: 'Yüksek', benefit: 'Bağırsak ve sindirim dostu', emoji: '💚' }
        ],
        nutritionistNote: 'Şekerli gazlı içecekler yerine tercih edilebilecek en ferah, probiyotik ve protein destekli geleneksel içecek!',
        tips: ['Yemeklerin yanında içmek kan şekerinin ani yükselmesini dengeler.'],
        allergens: ['Süt']
      }
    },
    {
      id: 'ev_yogurdu',
      tone: 'CREAMY_WHITE',
      keywords: ['yoğurt', 'yogurt', 'süzme yoğurt', 'cacık', 'kase'],
      result: {
        dishName: 'Ev Yoğurdu (1 Orta Kase)',
        category: 'Fit & Protein',
        emoji: '🥣',
        portionDescription: '1 Kase (200 g)',
        portionGrams: 200,
        calories: 126,
        protein: 7.5,
        carbs: 9.5,
        fat: 6.4,
        fiber: 0,
        sugar: 8.5,
        sodiumMg: 95,
        healthScore: 9.3,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Doğal Yoğurt', portion: '200 g', calories: 126, protein: 7.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Kalsiyum', amount: '%26 GD', benefit: 'Güçlü kemik ve kas kasılması', emoji: '🥛' },
          { name: 'B2 & B12 Vitamini', amount: '%28 GD', benefit: 'Enerji metabolizması', emoji: '⚡' },
          { name: 'Canlı Probiyotik', amount: 'Yüksek', benefit: 'Bağışıklık ve bağırsak florası', emoji: '💚' }
        ],
        nutritionistNote: 'Hem yemeklerin yanında hem ara öğünlerde sindirimi rahatlatan, protein ve kalsiyum deposu harika bir besin.',
        tips: ['İçine tarçın, chia veya yarım muz ekleyerek tatlı krizlerini sağlıklıca bastırabilirsin.'],
        allergens: ['Süt']
      }
    },
    {
      id: 'muz',
      tone: 'GOLDEN_WARM',
      keywords: ['muz', 'meyve', 'banana', 'ara öğün', 'spor öncesi'],
      result: {
        dishName: 'Muz (1 Orta Boy)',
        category: 'Tatlı & İçecek',
        emoji: '🍌',
        portionDescription: '1 Adet (118 g)',
        portionGrams: 118,
        calories: 105,
        protein: 1.3,
        carbs: 27,
        fat: 0.4,
        fiber: 3.1,
        sugar: 14.4,
        sodiumMg: 1,
        healthScore: 9.2,
        glycemicIndex: 'Orta',
        ingredients: [
          { name: 'Taze Muz', portion: '118 g', calories: 105, protein: 1.3 }
        ],
        vitaminsAndMinerals: [
          { name: 'Potasyum', amount: '%12 GD', benefit: 'Kas kramplarını önler', emoji: '⚡' },
          { name: 'B6 Vitamini', amount: '%22 GD', benefit: 'Enerji ve serotonin desteği', emoji: '✨' },
          { name: 'Prebiyotik Lif', amount: '3.1 g', benefit: 'Sindirim desteği', emoji: '🌱' }
        ],
        nutritionistNote: 'Antrenmandan 30-45 dakika önce temiz ve hızlı enerji almak için doğanın en pratik yakıtı!',
        tips: ['1 tatlı kaşığı fıstık ezmesiyle birleştirirsen çok daha uzun tok tutar.'],
        allergens: ['Bilinen yaygın alerjen yok']
      }
    },
    {
      id: 'etli_nohut',
      tone: 'RED_SAUCE',
      keywords: ['nohut', 'etli nohut', 'kuru fasulye', 'ev yemeği', 'bakliyat'],
      result: {
        dishName: 'Etli Nohut Yemeği',
        category: 'Ana Yemek',
        emoji: '🍲',
        portionDescription: '1 Tabak (260 g)',
        portionGrams: 260,
        calories: 365,
        protein: 21.5,
        carbs: 42,
        fat: 12,
        fiber: 9.5,
        sugar: 4.5,
        sodiumMg: 680,
        healthScore: 9.0,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'Haşlanmış Nohut', portion: '170 g', calories: 220, protein: 11.5 },
          { name: 'Kuşbaşı Dana Eti', portion: '50 g', calories: 105, protein: 9.5 },
          { name: 'Domates Salçası, Soğan, Zeytinyağı', portion: '40 g', calories: 40, protein: 0.5 }
        ],
        vitaminsAndMinerals: [
          { name: 'Diyet Lifi', amount: '9.5 g', benefit: 'Uzun tokluk ve bağırsak sağlığı', emoji: '🌾' },
          { name: 'Folat & Demir', amount: '%42 GD', benefit: 'Kan yapımı ve zindelik', emoji: '🩸' },
          { name: 'B12 Vitamini', amount: '%38 GD', benefit: 'Kırmızı etten enerji desteği', emoji: '⚡' }
        ],
        nutritionistNote: 'Hem hayvansal hem bitkisel proteinin ve yüksek lifin buluştuğu, kan şekerini yavaş yükselten şahane bir ev yemeği!',
        tips: ['Yanında turşu veya cacık ile nefis ve dengeli bir akşam yemeği olur.'],
        allergens: ['Bilinen yaygın alerjen yok']
      }
    },
    {
      id: 'kisir',
      tone: 'RED_SAUCE',
      keywords: ['kısır', 'kisir', 'bulgur', 'salata', 'mercimek köftesi'],
      result: {
        dishName: 'Bol Yeşillikli Kısır',
        category: 'Çorba & Salata',
        emoji: '🥗',
        portionDescription: '1 Orta Kase (220 g)',
        portionGrams: 220,
        calories: 310,
        protein: 8.2,
        carbs: 46,
        fat: 10.5,
        fiber: 6.4,
        sugar: 4.8,
        sodiumMg: 520,
        healthScore: 8.6,
        glycemicIndex: 'Düşük',
        ingredients: [
          { name: 'İnce Bulgur & Salça', portion: '140 g', calories: 215, protein: 6.8 },
          { name: 'Maydanoz, Taze Soğan, Domates, Marul', portion: '70 g', calories: 25, protein: 1.4 },
          { name: 'Zeytinyağı & Limon / Nar Ekşisi', portion: '10 g', calories: 70, protein: 0 }
        ],
        vitaminsAndMinerals: [
          { name: 'C Vitamini', amount: '%45 GD', benefit: 'Maydanoz, domates ve limondan', emoji: '🍋' },
          { name: 'Diyet Lifi', amount: '6.4 g', benefit: 'Tam tahıl bulgurdan uzun tokluk', emoji: '🌾' }
        ],
        nutritionistNote: 'Lif ve antioksidan açısından zengin, zeytinyağlı nefis bir geleneksel tabak!',
        tips: ['Yanında 1 kase yoğurt veya ızgara tavuk ekleyerek tam bir ana öğüne dönüştürebilirsin.'],
        allergens: ['Gluten']
      }
    }
  ];

  function calcExercise(calories) {
    const k = Math.max(calories || 10, 10);
    return {
      walking: Math.max(1, Math.round(k / 4.5)),
      running: Math.max(1, Math.round(k / 10.5)),
      cycling: Math.max(1, Math.round(k / 8.0)),
      swimming: Math.max(1, Math.round(k / 9.0))
    };
  }

  function scaleResult(base, mult) {
    const m = Math.max(0.25, Math.min(4.0, mult));
    const round1 = (v) => Math.round(v * m * 10) / 10;
    const grams = Math.max(10, Math.round((base.portionGrams || 250) * m));
    const labelMult = Number.isInteger(m) ? `${m}x` : `${Number(m.toFixed(2))}x`;
    return {
      ...base,
      portionGrams: grams,
      portionDescription: Math.abs(m - 1) < 0.02 ? base.portionDescription : `${labelMult} Porsiyon (${grams} g)`,
      calories: Math.max(5, Math.round(base.calories * m)),
      protein: round1(base.protein),
      carbs: round1(base.carbs),
      fat: round1(base.fat),
      fiber: round1(base.fiber),
      sugar: round1(base.sugar),
      sodiumMg: Math.max(0, Math.round((base.sodiumMg || 0) * m)),
      ingredients: (base.ingredients || []).map((ing) => ({
        ...ing,
        calories: Math.max(1, Math.round(ing.calories * m)),
        protein: round1(ing.protein)
      }))
    };
  }

  function calculateGoals({ weightKg, heightCm, age, isMale, activityId, goalId }) {
    const act = ACTIVITY_LEVELS.find((a) => a.id === activityId) || ACTIVITY_LEVELS[2];
    const g = GOAL_TYPES.find((x) => x.id === goalId) || GOAL_TYPES[1];
    const bmr = isMale
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const tdee = Math.round(bmr * act.mult);
    const calories = Math.max(1200, Math.round((tdee + g.delta) / 10) * 10);
    const protein = Math.max(60, Math.min(260, Math.round(weightKg * g.proPerKg)));
    const fat = Math.max(40, Math.min(120, Math.round((calories * 0.27) / 9)));
    const carbs = Math.max(50, Math.round((calories - (protein * 4 + fat * 9)) / 4));
    const waterGlasses = Math.max(6, Math.min(14, Math.round((weightKg * 0.035) / 0.25)));
    return {
      calories,
      protein,
      carbs,
      fat,
      waterGlasses,
      weightKg,
      heightCm,
      age,
      isMale,
      activityId: act.id,
      goalId: g.id
    };
  }

  function inspectCanvasColors(canvas) {
    const tmp = document.createElement('canvas');
    tmp.width = 48;
    tmp.height = 48;
    const ctx = tmp.getContext('2d');
    ctx.drawImage(canvas, 0, 0, 48, 48);
    const data = ctx.getImageData(7, 7, 34, 34).data;

    let green = 0, red = 0, golden = 0, creamy = 0, dark = 0, colorful = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const d = max - min;
      const v = max;
      const s = max === 0 ? 0 : d / max;
      let h = 0;
      if (d !== 0) {
        if (max === r) h = 60 * (((g - b) / d) % 6);
        else if (max === g) h = 60 * ((b - r) / d + 2);
        else h = 60 * ((r - g) / d + 4);
      }
      if (h < 0) h += 360;

      if (v < 0.28) dark++;
      else if (s < 0.18 && v > 0.72) creamy++;
      else if (h >= 65 && h <= 165 && s > 0.25) green++;
      else if ((h < 22 || h > 340) && s > 0.35) red++;
      else if (h >= 22 && h < 65 && s > 0.28) golden++;
      else if (s > 0.35) colorful++;
      else creamy++;
    }

    const scores = [
      ['GREEN_FRESH', green * 1.35],
      ['RED_SAUCE', red * 1.25],
      ['GOLDEN_WARM', golden],
      ['CREAMY_WHITE', creamy * 0.85],
      ['DARK_GRILLED', dark * 1.15],
      ['COLORFUL_MIX', Math.min(green, red, golden) * 3 + colorful]
    ].sort((a, b) => b[1] - a[1]);

    const primary = scores[0][0];
    const secondary = scores[1][0];
    const summaryMap = {
      GREEN_FRESH: 'Taze yeşillikler ve sebze tonları tespit edildi — fit tabak ve salata önerileri öne çıkarıldı.',
      RED_SAUCE: 'Domates/soslu sıcak tonlar tespit edildi — sulu yemek, kebap ve makarna önerileri öne çıkarıldı.',
      GOLDEN_WARM: 'Altın kızarmış & sıcak tonlar tespit edildi — tost, dürüm, fırın ve ızgara önerileri sıralandı.',
      CREAMY_WHITE: 'Açık/kremsi tonlar tespit edildi — pilav, noodle, yulaf ve sütlü seçenekler öne çıkarıldı.',
      DARK_GRILLED: 'Izgara ve koyu tonlar tespit edildi — et, köfte ve kebap önerileri öne çıkarıldı.',
      COLORFUL_MIX: 'Zengin ve renkli bir tabak tespit edildi — kahvaltı ve bowl seçenekleri öne çıkarıldı.'
    };

    const suggestions = [
      ...FOODS.filter((f) => f.tone === primary),
      ...FOODS.filter((f) => f.tone === secondary && f.tone !== primary),
      ...FOODS.filter((f) => f.tone !== primary && f.tone !== secondary)
    ];

    return { primary, summary: summaryMap[primary], suggestions };
  }

  // Live Gemini Vision API with dynamic model auto-discovery + fast mode
  const Gemini = (() => {
    const CACHED_MODEL_KEY = 'kaloriai_fast_model_v2';
    let cachedKey = null;
    let cachedModels = [];

    function getSavedWorkingModel() {
      try { return localStorage.getItem(CACHED_MODEL_KEY) || ''; } catch { return ''; }
    }

    function saveWorkingModel(model) {
      try { localStorage.setItem(CACHED_MODEL_KEY, model); } catch {}
    }

    function modelPriority(name, preferSpeed = true) {
      const n = name.toLowerCase();
      const isPrev = n.includes('preview') || n.includes('exp') || n.includes('-001') || n.includes('-002');
      const isLite = n.includes('lite');
      const isFlash = n.includes('flash');
      const isPro = n.includes('pro');

      let tier = 9;
      if (preferSpeed) {
        if (n === 'gemini-2.5-flash-lite') tier = 0;
        else if (n === 'gemini-2.5-flash') tier = 1;
        else if (isFlash && isLite && !isPrev) tier = 2;
        else if (n === 'gemini-flash-latest') tier = 3;
        else if (isFlash && !isLite && !isPrev) tier = 4;
        else if (isFlash && isLite && isPrev) tier = 5;
        else if (isFlash && !isLite && isPrev) tier = 6;
        else if (isPro && !isPrev) tier = 7;
        else if (isPro) tier = 8;
      } else {
        if (n === 'gemini-2.5-flash') tier = 0;
        else if (n === 'gemini-flash-latest') tier = 1;
        else if (isFlash && !isLite && !isPrev) tier = 2;
        else if (n === 'gemini-2.5-flash-lite') tier = 3;
        else if (isFlash && isLite && !isPrev) tier = 4;
        else if (isFlash && !isLite && isPrev) tier = 5;
        else if (isFlash && isLite && isPrev) tier = 6;
        else if (isPro && !isPrev) tier = 7;
        else if (isPro) tier = 8;
      }

      const m = n.match(/gemini-(\d+)(?:\.(\d+))?/);
      const major = m ? parseInt(m[1], 10) : 1;
      const minor = m && m[2] ? parseInt(m[2], 10) : 0;
      const versionScore = Math.max(0, Math.min(99, 99 - (major * 10 + minor)));
      return tier * 100 + versionScore;
    }

    async function fetchAvailableModels(cleanKey, forceRefresh = false, preferSpeed = true) {
      if (!forceRefresh && cachedKey === cleanKey && cachedModels.length > 0) {
        return [...cachedModels].sort((a, b) => modelPriority(a, preferSpeed) - modelPriority(b, preferSpeed));
      }
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}&pageSize=100`);
        if (!res.ok) return [];
        const data = await res.json();
        const excluded = ['embedding', 'aqa', 'imagen', 'veo', 'tts', 'audio', 'robotics', 'computer-use', 'deep-research', 'image-generation', 'gemma', 'learnlm'];
        const list = (data.models || [])
          .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
          .map((m) => String(m.name || '').replace(/^models\//, '').trim())
          .filter((name) => name.startsWith('gemini-') && !excluded.some((ex) => name.toLowerCase().includes(ex)));

        const ranked = [...new Set(list)].sort((a, b) => modelPriority(a, preferSpeed) - modelPriority(b, preferSpeed));
        if (ranked.length > 0) {
          cachedKey = cleanKey;
          cachedModels = ranked;
        }
        return ranked;
      } catch {
        return [];
      }
    }

    async function testApiKey(apiKey) {
      const cleanKey = (apiKey || '').trim();
      if (!cleanKey) return { ok: false, message: 'Lütfen önce API anahtarını yapıştır.' };
      try {
        const models = await fetchAvailableModels(cleanKey, true, true);
        if (models.length > 0) {
          saveWorkingModel(models[0]);
          return {
            ok: true,
            message: `Bağlantı başarılı! Hızlı model hazır: ${models[0]} (+${Math.max(0, models.length - 1)} yedek)`
          };
        }
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`);
        if (res.ok) return { ok: true, message: 'Bağlantı başarılı! Gemini Yapay Zeka aktif.' };
        return { ok: false, message: `Anahtar doğrulanamadı (HTTP ${res.status}). Eksiksiz kopyaladığından emin ol.` };
      } catch {
        return { ok: false, message: 'Bağlantı testi başarısız: İnternet bağlantını kontrol et.' };
      }
    }

    function parseJsonFromGemini(data, model) {
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const nonThoughtTexts = parts
        .filter((p) => !p.thought && typeof p.text === 'string' && p.text.trim())
        .map((p) => p.text.trim());
      let raw = nonThoughtTexts.reverse().find((t) => t.includes('{')) || nonThoughtTexts.join('\n');
      if (!raw) return null;
      raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/, '').trim();
      const s = raw.indexOf('{');
      const e = raw.lastIndexOf('}');
      if (s >= 0 && e > s) raw = raw.slice(s, e + 1);
      const obj = JSON.parse(raw);

      return {
        dishName: obj.dishName || 'Yemek Analizi',
        category: obj.category || 'Ana Yemek',
        emoji: obj.emoji || '🍽️',
        portionDescription: obj.portionDescription || '1 Porsiyon',
        portionGrams: Math.max(1, Number(obj.portionGrams) || 250),
        calories: Math.max(0, Math.round(Number(obj.calories) || 0)),
        protein: Math.max(0, Number(obj.protein) || 0),
        carbs: Math.max(0, Number(obj.carbs) || 0),
        fat: Math.max(0, Number(obj.fat) || 0),
        fiber: Math.max(0, Number(obj.fiber) || 0),
        sugar: Math.max(0, Number(obj.sugar) || 0),
        sodiumMg: Math.max(0, Math.round(Number(obj.sodiumMg) || 0)),
        healthScore: Math.max(1, Math.min(10, Number(obj.healthScore) || 7)),
        glycemicIndex: obj.glycemicIndex || 'Orta',
        ingredients: Array.isArray(obj.ingredients) ? obj.ingredients.map((i) => ({
          name: i.name || 'Malzeme',
          portion: i.portion || '1 porsiyon',
          calories: Math.round(Number(i.calories) || 0),
          protein: Number(i.protein) || 0
        })) : [],
        vitaminsAndMinerals: Array.isArray(obj.vitaminsAndMinerals) ? obj.vitaminsAndMinerals.map((v) => ({
          name: v.name || 'Vitamin',
          amount: v.amount || 'Orta',
          benefit: v.benefit || 'Genel sağlık desteği',
          emoji: v.emoji || '✨'
        })) : [],
        nutritionistNote: obj.nutritionistNote || 'Yapay zeka tarafından fotoğraf üzerinden tahmin edilen besin profilidir.',
        tips: Array.isArray(obj.tips) && obj.tips.length ? obj.tips : ['Günlük su tüketimini ve sebze dengesini ihmal etme.'],
        allergens: Array.isArray(obj.allergens) && obj.allergens.length ? obj.allergens : ['Belirgin alerjen tespit edilmedi'],
        analysisSource: `Gemini AI (${model})`
      };
    }

    async function callSingle(model, cleanKey, prompt, base64, { useJsonMime = true, disableThinking = true } = {}) {
      try {
        const genConfig = {
          temperature: 0.2,
          maxOutputTokens: 900
        };
        if (useJsonMime) genConfig.responseMimeType = 'application/json';
        // Disabling thinking on 2.5-flash cuts analysis latency from ~10s down to ~2s
        if (disableThinking && /gemini-2\.5|gemini-3/i.test(model)) {
          genConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const parts = [{ text: prompt }];
        if (base64) {
          parts.push({ inlineData: { mimeType: 'image/jpeg', data: base64 } });
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: genConfig
            })
          }
        );

        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          try {
            const parsed = parseJsonFromGemini(data, model);
            if (parsed) return { status: 'ok', result: parsed };
            return { status: 'other', message: `Yapay zeka yanıtı işlenemedi (${model}).` };
          } catch {
            return { status: 'other', message: `JSON işlenemedi (${model}).` };
          }
        }
        const msg = data?.error?.message || '';
        if (res.status === 401 || res.status === 403 || (res.status === 400 && /api key/i.test(msg))) {
          return { status: 'auth', message: `API anahtarı geçersiz veya yetkisiz (${msg || 'HTTP ' + res.status}). Ayarlardan kontrol edebilirsin.` };
        }
        if (res.status === 400 && disableThinking && /thinking/i.test(msg)) {
          return { status: 'retry_no_thinking' };
        }
        if (res.status === 400 && useJsonMime && /json/i.test(msg)) {
          return { status: 'retry_plain' };
        }
        if (res.status === 404) return { status: 'not_found' };
        if (res.status === 429) {
          return { status: 'quota', message: `Ücretsiz Gemini API kotası geçici olarak doldu (${model}). 1 dakika sonra tekrar dene veya aşağıdan hızlıca seç.` };
        }
        return { status: 'other', message: `Analiz hatası (${model} · HTTP ${res.status}): ${msg.slice(0, 120) || 'Tekrar dene'}` };
      } catch (err) {
        return { status: 'other', message: `İnternet bağlantısı hatası: ${err?.message || 'Ağa erişilemiyor'}` };
      }
    }

    async function runPromptWithFallback(prompt, base64Jpeg, apiKey, preferredModel = 'auto') {
      const cleanKey = (apiKey || '').trim();
      if (!cleanKey) return { ok: false, error: 'Gemini API anahtarı girilmemiş.' };

      const preferSpeed = preferredModel === 'auto';
      const fastList = [];
      if (preferredModel && preferredModel !== 'auto') {
        fastList.push(preferredModel);
      } else {
        const saved = getSavedWorkingModel();
        if (saved) fastList.push(saved);
        fastList.push('gemini-2.5-flash-lite', 'gemini-2.5-flash');
      }

      const tryModel = async (model) => {
        let out = await callSingle(model, cleanKey, prompt, base64Jpeg, { useJsonMime: true, disableThinking: true });
        if (out.status === 'retry_no_thinking') {
          out = await callSingle(model, cleanKey, prompt, base64Jpeg, { useJsonMime: true, disableThinking: false });
        }
        if (out.status === 'retry_plain') {
          out = await callSingle(model, cleanKey, prompt, base64Jpeg, { useJsonMime: false, disableThinking: false });
        }
        return out;
      };

      const tried = new Set();
      let quotaErr = null;
      let realErr = null;

      for (const model of [...new Set(fastList)]) {
        tried.add(model);
        const out = await tryModel(model);
        if (out.status === 'ok') {
          if (preferSpeed) saveWorkingModel(model);
          return { ok: true, result: out.result };
        }
        if (out.status === 'auth') return { ok: false, error: out.message };
        if (out.status === 'quota' && !quotaErr) quotaErr = out.message;
        if (out.status === 'other' && !realErr) realErr = out.message;
      }

      const discovered = await fetchAvailableModels(cleanKey, false, preferSpeed);
      for (const model of discovered.filter((m) => !tried.has(m)).slice(0, 4)) {
        tried.add(model);
        const out = await tryModel(model);
        if (out.status === 'ok') {
          saveWorkingModel(model);
          return { ok: true, result: out.result };
        }
        if (out.status === 'auth') return { ok: false, error: out.message };
        if (out.status === 'quota' && !quotaErr) quotaErr = out.message;
        if (out.status === 'other' && !realErr) realErr = out.message;
      }

      return {
        ok: false,
        error: quotaErr || realErr || `Uygun aktif Gemini modeli bulunamadı (denenen: ${[...tried].join(', ')}).`
      };
    }

    async function analyzePhoto(base64Jpeg, apiKey, preferredModel = 'auto', userNote = '') {
      const noteLine = userNote.trim() ? ` Not: "${userNote.trim()}".` : '';
      const prompt = `Uzman Türk diyetisyensin. Fotoğraftaki yemek/içecek veya paketli ürünü (marka/gramaj dahil) analiz et.${noteLine} SADECE geçerli Türkçe JSON döndür:
{"dishName":"Ad","category":"Ana Yemek|Kahvaltı|Fit & Protein|Fast Food|Çorba & Salata|Tatlı & İçecek","emoji":"🍽️","portionDescription":"1 Porsiyon (g)","portionGrams":250,"calories":450,"protein":25,"carbs":45,"fat":16,"fiber":4,"sugar":5,"sodiumMg":650,"healthScore":7.8,"glycemicIndex":"Düşük|Orta|Yüksek","ingredients":[{"name":"Malzeme","portion":"100 g","calories":200,"protein":15}],"vitaminsAndMinerals":[{"name":"Vitamin","amount":"%30 GD","benefit":"Kısa fayda","emoji":"⚡"}],"nutritionistNote":"2 cümlelik net diyetisyen yorumu.","tips":["Öneri 1","Öneri 2"],"allergens":["Gluten"]}
Yiyecek yoksa dishName:"Yemek Tespit Edilemedi", calories:0. 2-4 malzeme, 3 vitamin yaz.`;

      return runPromptWithFallback(prompt, base64Jpeg, apiKey, preferredModel);
    }

    async function analyzeText(foodText, apiKey, preferredModel = 'auto') {
      const cleanText = (foodText || '').trim();
      if (!cleanText) return { ok: false, error: 'Lütfen bir yemek adı yaz.' };

      const prompt = `Uzman Türk diyetisyensin. Kullanıcının yazdığı şu yemeğin/öğünün besin değerlerini gerçekçi hesapla: "${cleanText}".
Miktar belirtildiyse (ör. 2 dilim, 150 g, yarım tabak, + ayran) tam o miktara göre hesapla; belirtilmediyse standart 1 Türk porsiyonu baz al. SADECE geçerli Türkçe JSON döndür:
{"dishName":"Net Yemek Adı","category":"Ana Yemek|Kahvaltı|Fit & Protein|Fast Food|Çorba & Salata|Tatlı & İçecek","emoji":"🍽️","portionDescription":"1 Porsiyon (g)","portionGrams":250,"calories":450,"protein":25,"carbs":45,"fat":16,"fiber":4,"sugar":5,"sodiumMg":650,"healthScore":7.8,"glycemicIndex":"Düşük|Orta|Yüksek","ingredients":[{"name":"Malzeme","portion":"100 g","calories":200,"protein":15}],"vitaminsAndMinerals":[{"name":"Vitamin","amount":"%30 GD","benefit":"Kısa fayda","emoji":"⚡"}],"nutritionistNote":"2 cümlelik net diyetisyen yorumu.","tips":["Öneri 1","Öneri 2"],"allergens":["Gluten"]}
2-4 malzeme, 3 vitamin yaz.`;

      return runPromptWithFallback(prompt, null, apiKey, preferredModel);
    }

    return { testApiKey, analyzePhoto, analyzeText };
  })();

  return {
    CATEGORIES,
    MEAL_TYPES,
    ACTIVITY_LEVELS,
    GOAL_TYPES,
    FOODS,
    calcExercise,
    scaleResult,
    calculateGoals,
    inspectCanvasColors,
    Gemini
  };
})();
