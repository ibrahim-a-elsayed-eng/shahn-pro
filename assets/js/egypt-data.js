/*
 * Egypt Governorates, Major Cities & Districts Mapper for Bosta / Aramex Bulk Sheets
 */
(function (global) {
  'use strict';

  const ARABIC_DIGITS = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9'
  };

  function toWesternDigits(str) {
    return String(str || '').replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGITS[ch] || ch);
  }

  function normalizeArabic(str) {
    return toWesternDigits(str)
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // strip harakat & tatweel
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const OFFICIAL_BOSTA_CITIES = [
    'Cairo',
    'Giza',
    'Alexandria',
    'Dakahlia',
    'Sharqia',
    'Gharbia',
    'Qalyubia',
    'Monufia',
    'Beheira',
    'Kafr El Sheikh',
    'Damietta',
    'Port Said',
    'Ismailia',
    'Suez',
    'Faiyum',
    'Beni Suef',
    'Minya',
    'Assiut',
    'Sohag',
    'Qena',
    'Luxor',
    'Aswan',
    'Red Sea',
    'Matrouh',
    'New Valley',
    'North Sinai',
    'South Sinai'
  ];

  // Key: normalized alias -> { city: Official Bosta City, area: Optional district/city }
  const RAW_ALIASES = [
    // Cairo
    ['cairo', 'Cairo', ''],
    ['القاهره', 'Cairo', ''],
    ['قاهره', 'Cairo', ''],
    ['محافظه القاهره', 'Cairo', ''],
    ['القااهرة', 'Cairo', ''],
    ['new cairo', 'Cairo', 'New Cairo'],
    ['القاهره الجديده', 'Cairo', 'New Cairo'],
    ['التجمع', 'Cairo', 'New Cairo'],
    ['التجمع الخامس', 'Cairo', 'Fifth Settlement'],
    ['التجمع الاول', 'Cairo', 'First Settlement'],
    ['التجمع الثالث', 'Cairo', 'Third Settlement'],
    ['tagamoa', 'Cairo', 'New Cairo'],
    ['madinaty', 'Cairo', 'Madinaty'],
    ['مدينتي', 'Cairo', 'Madinaty'],
    ['rehab', 'Cairo', 'Al Rehab'],
    ['الرحاب', 'Cairo', 'Al Rehab'],
    ['maadi', 'Cairo', 'Maadi'],
    ['المعادي', 'Cairo', 'Maadi'],
    ['زهراء المعادي', 'Cairo', 'Maadi'],
    ['nasr city', 'Cairo', 'Nasr City'],
    ['مدينه نصر', 'Cairo', 'Nasr City'],
    ['م نصر', 'Cairo', 'Nasr City'],
    ['heliopolis', 'Cairo', 'Heliopolis'],
    ['مصر الجديده', 'Cairo', 'Heliopolis'],
    ['shubra', 'Cairo', 'Shubra'],
    ['شبرا', 'Cairo', 'Shubra'],
    ['شبرا مصر', 'Cairo', 'Shubra'],
    ['helwan', 'Cairo', 'Helwan'],
    ['حلوان', 'Cairo', 'Helwan'],
    ['ain shams', 'Cairo', 'Ain Shams'],
    ['عين شمس', 'Cairo', 'Ain Shams'],
    ['المقطم', 'Cairo', 'Mokattam'],
    ['mokattam', 'Cairo', 'Mokattam'],
    ['الزمالك', 'Cairo', 'Zamalek'],
    ['zamalek', 'Cairo', 'Zamalek'],
    ['وسط البلد', 'Cairo', 'Downtown'],
    ['المطريه', 'Cairo', 'Matareya'],
    ['الزيتون', 'Cairo', 'Zeitoun'],
    ['حدائق القبه', 'Cairo', 'Hadayek El Kobba'],
    ['العباسيه', 'Cairo', 'Abbasiya'],
    ['المرج', 'Cairo', 'El Marg'],
    ['الشروق', 'Cairo', 'El Shorouk'],
    ['بدر', 'Cairo', 'Badr City'],
    ['العاصمه الاداريه', 'Cairo', 'New Administrative Capital'],

    // Giza
    ['giza', 'Giza', ''],
    ['الجيزه', 'Giza', ''],
    ['جيزه', 'Giza', ''],
    ['محافظه الجيزه', 'Giza', ''],
    ['6th of october', 'Giza', '6th of October'],
    ['6 october', 'Giza', '6th of October'],
    ['6 اكتوبر', 'Giza', '6th of October'],
    ['اكتوبر', 'Giza', '6th of October'],
    ['السادس من اكتوبر', 'Giza', '6th of October'],
    ['sheikh zayed', 'Giza', 'Sheikh Zayed'],
    ['الشيخ زايد', 'Giza', 'Sheikh Zayed'],
    ['زايد', 'Giza', 'Sheikh Zayed'],
    ['المهندسين', 'Giza', 'Mohandessin'],
    ['mohandessin', 'Giza', 'Mohandessin'],
    ['الدقي', 'Giza', 'Dokki'],
    ['dokki', 'Giza', 'Dokki'],
    ['الهرم', 'Giza', 'Haram'],
    ['haram', 'Giza', 'Haram'],
    ['فيصل', 'Giza', 'Faisal'],
    ['faisal', 'Giza', 'Faisal'],
    ['حدائق الاهرام', 'Giza', 'Hadayek Al Ahram'],
    ['العجوزه', 'Giza', 'Agouza'],
    ['امبابه', 'Giza', 'Imbaba'],
    ['الوراق', 'Giza', 'Warraq'],
    ['البدرشين', 'Giza', 'Badrashein'],

    // Alexandria
    ['alexandria', 'Alexandria', ''],
    ['alex', 'Alexandria', ''],
    ['الاسكندريه', 'Alexandria', ''],
    ['اسكندريه', 'Alexandria', ''],
    ['اسكندرية', 'Alexandria', ''],
    ['محافظه الاسكندريه', 'Alexandria', ''],
    ['سموحه', 'Alexandria', 'Smouha'],
    ['smouha', 'Alexandria', 'Smouha'],
    ['سيدي جابر', 'Alexandria', 'Sidi Gaber'],
    ['سيدي بشر', 'Alexandria', 'Sidi Bishr'],
    ['ميرامار', 'Alexandria', 'Miami'],
    ['ميامي', 'Alexandria', 'Miami'],
    ['المنتزه', 'Alexandria', 'Montaza'],
    ['لوران', 'Alexandria', 'Louran'],
    ['العجمي', 'Alexandria', 'Agami'],
    ['برج العرب', 'Alexandria', 'Borg El Arab'],
    ['محرم بك', 'Alexandria', 'Moharam Bek'],

    // Dakahlia
    ['dakahlia', 'Dakahlia', ''],
    ['الدقهليه', 'Dakahlia', ''],
    ['دقهليه', 'Dakahlia', ''],
    ['mansoura', 'Dakahlia', 'Mansoura'],
    ['المنصوره', 'Dakahlia', 'Mansoura'],
    ['منصوره', 'Dakahlia', 'Mansoura'],
    ['طلخا', 'Dakahlia', 'Talkha'],
    ['ميت غمر', 'Dakahlia', 'Mit Ghamr'],
    ['السنبلاوين', 'Dakahlia', 'El Senbellawein'],
    ['بلقاس', 'Dakahlia', 'Belqas'],
    ['دكرنس', 'Dakahlia', 'Dekernes'],

    // Sharqia
    ['sharqia', 'Sharqia', ''],
    ['sharkia', 'Sharqia', ''],
    ['الشرقيه', 'Sharqia', ''],
    ['شرقيه', 'Sharqia', ''],
    ['zagazig', 'Sharqia', 'Zagazig'],
    ['الزقازيق', 'Sharqia', 'Zagazig'],
    ['زقازيق', 'Sharqia', 'Zagazig'],
    ['العاشر من رمضان', 'Sharqia', '10th of Ramadan'],
    ['العاشر', 'Sharqia', '10th of Ramadan'],
    ['10th of ramadan', 'Sharqia', '10th of Ramadan'],
    ['بلبيس', 'Sharqia', 'Belbeis'],
    ['منيا القمح', 'Sharqia', 'Minya El Qamh'],
    ['فاقوس', 'Sharqia', 'Faqus'],

    // Gharbia
    ['gharbia', 'Gharbia', ''],
    ['الغربيه', 'Gharbia', ''],
    ['غربيه', 'Gharbia', ''],
    ['tanta', 'Gharbia', 'Tanta'],
    ['طنطا', 'Gharbia', 'Tanta'],
    ['المحله الكبري', 'Gharbia', 'El Mahalla El Kubra'],
    ['المحله', 'Gharbia', 'El Mahalla El Kubra'],
    ['mahalla', 'Gharbia', 'El Mahalla El Kubra'],
    ['كفر الزيات', 'Gharbia', 'Kafr El Zayat'],
    ['زفتي', 'Gharbia', 'Zefta'],

    // Qalyubia
    ['qalyubia', 'Qalyubia', ''],
    ['kalioubia', 'Qalyubia', ''],
    ['القليوبيه', 'Qalyubia', ''],
    ['قليوبيه', 'Qalyubia', ''],
    ['banha', 'Qalyubia', 'Banha'],
    ['بنها', 'Qalyubia', 'Banha'],
    ['شبرا الخيمه', 'Qalyubia', 'Shubra El Kheima'],
    ['العبور', 'Qalyubia', 'Obour City'],
    ['obour', 'Qalyubia', 'Obour City'],
    ['قليوب', 'Qalyubia', 'Qalyub'],
    ['الخانكه', 'Qalyubia', 'Khanka'],

    // Monufia
    ['monufia', 'Monufia', ''],
    ['menoufia', 'Monufia', ''],
    ['المنوفيه', 'Monufia', ''],
    ['منوفيه', 'Monufia', ''],
    ['shibin el kom', 'Monufia', 'Shibin El Kom'],
    ['شبين الكوم', 'Monufia', 'Shibin El Kom'],
    ['السادات', 'Monufia', 'Sadat City'],
    ['مدينه السادات', 'Monufia', 'Sadat City'],
    ['منوف', 'Monufia', 'Menouf'],
    ['اشمون', 'Monufia', 'Ashmoun'],

    // Beheira
    ['beheira', 'Beheira', ''],
    ['behira', 'Beheira', ''],
    ['البحيره', 'Beheira', ''],
    ['بحيره', 'Beheira', ''],
    ['damanhour', 'Beheira', 'Damanhour'],
    ['دمنهور', 'Beheira', 'Damanhour'],
    ['كفر الدوار', 'Beheira', 'Kafr El Dawwar'],
    ['ايتاي البارود', 'Beheira', 'Itay El Barud'],

    // Kafr El Sheikh
    ['kafr el sheikh', 'Kafr El Sheikh', ''],
    ['kafr elsheikh', 'Kafr El Sheikh', ''],
    ['كفر الشيخ', 'Kafr El Sheikh', ''],
    ['دسوق', 'Kafr El Sheikh', 'Desouk'],
    ['بلطيم', 'Kafr El Sheikh', 'Baltim'],

    // Damietta
    ['damietta', 'Damietta', ''],
    ['دمياط', 'Damietta', ''],
    ['دمياط الجديده', 'Damietta', 'New Damietta'],
    ['راس البر', 'Damietta', 'Ras El Bar'],

    // Port Said
    ['port said', 'Port Said', ''],
    ['portsaid', 'Port Said', ''],
    ['بورسعيد', 'Port Said', ''],
    ['بور سعيد', 'Port Said', ''],
    ['بورفؤاد', 'Port Said', 'Port Fouad'],

    // Ismailia
    ['ismailia', 'Ismailia', ''],
    ['الاسماعيليه', 'Ismailia', ''],
    ['اسماعيليه', 'Ismailia', ''],

    // Suez
    ['suez', 'Suez', ''],
    ['السويس', 'Suez', ''],
    ['سويس', 'Suez', ''],

    // Faiyum
    ['faiyum', 'Faiyum', ''],
    ['fayoum', 'Faiyum', ''],
    ['الفيوم', 'Faiyum', ''],
    ['فيوم', 'Faiyum', ''],

    // Beni Suef
    ['beni suef', 'Beni Suef', ''],
    ['benisuef', 'Beni Suef', ''],
    ['بني سويف', 'Beni Suef', ''],

    // Minya
    ['minya', 'Minya', ''],
    ['el minya', 'Minya', ''],
    ['المنيا', 'Minya', ''],
    ['منيا', 'Minya', ''],
    ['ملوي', 'Minya', 'Mallawi'],

    // Assiut
    ['assiut', 'Assiut', ''],
    ['asyut', 'Assiut', ''],
    ['اسيوط', 'Assiut', ''],

    // Sohag
    ['sohag', 'Sohag', ''],
    ['سوهاج', 'Sohag', ''],
    ['جرجا', 'Sohag', 'Girga'],

    // Qena
    ['qena', 'Qena', ''],
    ['قنا', 'Qena', ''],
    ['نجع حمادي', 'Qena', 'Nag Hammadi'],

    // Luxor
    ['luxor', 'Luxor', ''],
    ['الاقصر', 'Luxor', ''],
    ['اقصر', 'Luxor', ''],

    // Aswan
    ['aswan', 'Aswan', ''],
    ['اسوان', 'Aswan', ''],

    // Red Sea
    ['red sea', 'Red Sea', ''],
    ['البحر الاحمر', 'Red Sea', ''],
    ['hurghada', 'Red Sea', 'Hurghada'],
    ['الغردقه', 'Red Sea', 'Hurghada'],
    ['غردقه', 'Red Sea', 'Hurghada'],
    ['الجونه', 'Red Sea', 'El Gouna'],
    ['سفاجا', 'Red Sea', 'Safaga'],
    ['مرسي علم', 'Red Sea', 'Marsa Alam'],

    // Matrouh
    ['matrouh', 'Matrouh', ''],
    ['marsa matrouh', 'Matrouh', 'Marsa Matrouh'],
    ['مطروح', 'Matrouh', ''],
    ['مرسي مطروح', 'Matrouh', 'Marsa Matrouh'],
    ['الساحل الشمالي', 'Matrouh', 'North Coast'],
    ['العلمين', 'Matrouh', 'El Alamein'],

    // New Valley
    ['new valley', 'New Valley', ''],
    ['الوادي الجديد', 'New Valley', ''],
    ['الخارجه', 'New Valley', 'Kharga'],

    // North Sinai
    ['north sinai', 'North Sinai', ''],
    ['شمال سيناء', 'North Sinai', ''],
    ['العريش', 'North Sinai', 'Arish'],

    // South Sinai
    ['south sinai', 'South Sinai', ''],
    ['جنوب سيناء', 'South Sinai', ''],
    ['sharm el sheikh', 'South Sinai', 'Sharm El Sheikh'],
    ['شرم الشيخ', 'South Sinai', 'Sharm El Sheikh'],
    ['دهب', 'South Sinai', 'Dahab'],
    ['الطور', 'South Sinai', 'El Tor']
  ];

  const ALIAS_MAP = new Map();
  // Sort longest keys first for text-scanning fallback
  const SORTED_KEYS = [];

  for (const [alias, city, area] of RAW_ALIASES) {
    const key = normalizeArabic(alias);
    if (key && !ALIAS_MAP.has(key)) {
      ALIAS_MAP.set(key, { city, area });
      SORTED_KEYS.push(key);
    }
  }
  SORTED_KEYS.sort((a, b) => b.length - a.length);

  function matchTextToLocation(text) {
    const norm = normalizeArabic(text);
    if (!norm) return null;

    if (ALIAS_MAP.has(norm)) {
      return ALIAS_MAP.get(norm);
    }

    // Remove leading "محافظه " or "مدينه "
    const stripped = norm.replace(/^(محافظه|مدينه|مركز)\s+/, '').trim();
    if (ALIAS_MAP.has(stripped)) {
      return ALIAS_MAP.get(stripped);
    }

    // Boundary-safe phrase containment scan (longest alias first)
    const padded = ` ${norm} `;
    for (const key of SORTED_KEYS) {
      if (key.length < 3) continue;
      if (padded.includes(` ${key} `)) {
        return ALIAS_MAP.get(key);
      }
    }
    return null;
  }

  function resolveLocation(rawCity, rawArea, rawAddress) {
    const originalCity = String(rawCity || '').trim();
    const originalArea = String(rawArea || '').trim();

    let hit = matchTextToLocation(originalCity);
    if (!hit && originalArea) {
      hit = matchTextToLocation(originalArea);
    }
    if (!hit && rawAddress) {
      hit = matchTextToLocation(rawAddress);
    }

    if (hit) {
      const resolvedArea = originalArea || hit.area || '';
      return {
        city: hit.city,
        area: resolvedArea,
        matched: true,
        changed: originalCity !== hit.city,
        originalCity
      };
    }

    return {
      city: originalCity,
      area: originalArea,
      matched: false,
      changed: false,
      originalCity
    };
  }

  global.EGYPT_DATA = {
    OFFICIAL_BOSTA_CITIES,
    toWesternDigits,
    normalizeArabic,
    resolveLocation
  };
})(window);
