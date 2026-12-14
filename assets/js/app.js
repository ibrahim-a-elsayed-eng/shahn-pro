(function (global) {
  'use strict';

  const FREE_LIMIT = 10;
  const LICENSE_SALT = 'SHHN_EG_2026_V1_SALT';
  const STORAGE_KEY_LICENSE = 'shahnpro_license_key';
  const STORAGE_KEY_SETTINGS = 'shahnpro_settings_v1';
  const STORAGE_KEY_CONFIRMED = 'shahnpro_confirmed_refs_v1';

  const DEFAULT_WA_TEMPLATE =
    'مرحباً {name}، بنأكد مع حضرتك أوردر ({items}) بقيمة {cod} جنيه على عنوان: {city} - {address}. يرجى الرد بكلمة "تأكيد" لشحن الأوردر فوراً.';

  const DEMO_ORDERS = [
    { fullName: 'أحمد محمود السيد', phone: '1012345678', secondPhone: '', city: 'القاهره', area: 'التجمع الخامس', street: 'شارع التسعين عمارة 14 الدور 3', cod: '450 جنيه', orderRef: 'ORD-1001', items: 'تيشيرت قطن مقاس L', notes: 'الاتصال قبل الوصول' },
    { fullName: 'سارة علي حسن', phone: '+201123456789', secondPhone: '01098765432', city: 'الجيزه', area: '٦ اكتوبر', street: 'الحي السابع فيلا 22', cod: '680 EGP', orderRef: 'ORD-1002', items: 'حذاء رياضي 39', notes: '' },
    { fullName: 'كريم طارق إبراهيم', phone: '٠١٢٣٤٥٦٧٨٩١', secondPhone: '', city: 'اسكندريه', area: 'سموحه', street: 'شارع فوزي معاذ برج السلام', cod: '320', orderRef: 'ORD-1003', items: 'ساعة سمارت', notes: 'قابل للفتح' },
    { fullName: 'منى عادل محمد', phone: '1.05554E+09', secondPhone: '', city: 'المنصوره', area: 'المشاية السفلية', street: 'امام بوابة الجامعة', cod: '510 ج.م', orderRef: 'ORD-1004', items: 'طقم عناية بالبشرة', notes: '' },
    { fullName: 'يوسف جمال فتحي', phone: '015 1234-5678', secondPhone: '', city: 'طنطا', area: '', street: 'شارع البحر عمارة 8', cod: '0', orderRef: 'ORD-1005', items: 'مدفوع مسبقا إنستاباي', notes: 'تسليم شخصي' },
    { fullName: 'نورهان أشرف', phone: '010123', secondPhone: '', city: 'الزقازيق', area: '', street: 'القومية شارع طلبة عويضة', cod: '290', orderRef: 'ORD-1006', items: 'شنطة يد جلد', notes: 'رقم ناقص للتجربة' },
    { fullName: 'محمد سمير علي', phone: '01199887766', secondPhone: '', city: 'القليوبية', area: 'بنها', street: 'شارع فريد ندا', cod: '410', orderRef: 'ORD-1007', items: 'كوتشي أبيض 42', notes: '' },
    { fullName: 'أحمد محمود السيد', phone: '1012345678', secondPhone: '', city: 'cairo', area: 'Nasr City', street: 'شارع عباس العقاد عمارة 5', cod: '250', orderRef: 'ORD-1008', items: 'شاحن سريع', notes: 'تكرار عميل' },
    { fullName: 'هند مصطفى كمال', phone: '00201288776655', secondPhone: '', city: 'اسماعيليه', area: '', street: 'الشيخ زايد شارع 3', cod: '750', orderRef: 'ORD-1009', items: 'عباية سوداء', notes: '' },
    { fullName: 'عمر خالد ربيع', phone: '1066554433', secondPhone: '', city: 'الغردقة', area: '', street: 'الدهار شارع النصر', cod: '890', orderRef: 'ORD-1010', items: 'نظارة شمس', notes: '' },
    { fullName: 'إسلام نبيل', phone: '01211223344', secondPhone: '', city: 'دمياط', area: 'دمياط الجديدة', street: 'المركزية قطعة 40', cod: '360', orderRef: 'ORD-1011', items: 'تيشيرت بولو', notes: '' },
    { fullName: 'دينا مجدي', phone: '01598765432', secondPhone: '', city: 'المنوفيه', area: 'شبين الكوم', street: 'شارع جمال عبد الناصر', cod: '540', orderRef: 'ORD-1012', items: 'بلوزة صيفي', notes: '' },
    { fullName: 'حسام الدين فؤاد', phone: '+2 010 3344 5566', secondPhone: '', city: 'بورسعيد', area: '', street: 'حي الشرق شارع 23 يوليو', cod: '620', orderRef: 'ORD-1013', items: 'سماعة بلوتوث', notes: '' },
    { fullName: 'ريم سامي', phone: '1144556677', secondPhone: '', city: 'الفيوم', area: '', street: 'المسلة عمارة 10', cod: '310', orderRef: 'ORD-1014', items: 'حقيبة لاب توب', notes: '' },
    { fullName: 'وليد أنور', phone: '01277889900', secondPhone: '', city: 'سوهاج', area: '', street: 'شارع 15 امام المحافظة', cod: '480', orderRef: 'ORD-1015', items: 'جاكيت خفيف', notes: '' }
  ];

  // ---------------- Pure-JS Deterministic License Verification ----------------
  function fnv1a32(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function computeChecksum(idPart) {
    const h1 = fnv1a32(idPart + '|' + LICENSE_SALT).toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
    const h2 = fnv1a32(LICENSE_SALT + '|' + idPart + '|PRO').toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
    return h1 + h2;
  }

  function isValidLicenseKey(key) {
    const clean = String(key || '').trim().toUpperCase();
    const match = /^SHHN-PRO-([A-Z0-9]{8})-([0-9A-F]{8})$/.exec(clean);
    if (!match) return false;
    return computeChecksum(match[1]) === match[2];
  }

  // ---------------- State ----------------
  const state = {
    orders: [],
    rawHeaders: [],
    rawRows: [],
    mapping: {},
    filter: 'all',
    isPro: false,
    confirmedMap: {},
    settings: {
      storeName: 'متجر شحن برو',
      storePhone: '',
      waTemplate: DEFAULT_WA_TEMPLATE
    }
  };

  // ---------------- Cleaning & Validation Helpers ----------------
  function toWesternDigits(str) {
    return global.EGYPT_DATA ? global.EGYPT_DATA.toWesternDigits(str) : String(str || '');
  }

  function cleanPhone(raw, isOptional) {
    const original = String(raw == null ? '' : raw).trim();
    if (!original) {
      return isOptional
        ? { value: '', fixed: false, valid: true, sciWarning: false, reason: '' }
        : { value: '', fixed: false, valid: false, sciWarning: false, reason: 'رقم الموبايل فارغ' };
    }

    let working = toWesternDigits(original).trim();
    let sciWarning = false;

    // Handle Excel scientific notation strings like 1.05554E+10
    if (/^\d+(\.\d+)?e[+-]?\d+$/i.test(working)) {
      const num = Number(working);
      if (Number.isFinite(num)) {
        working = Math.round(num).toString();
        sciWarning = true;
      }
    }

    let digits = working.replace(/\D/g, '');
    if (digits.startsWith('0020') && digits.length === 14) {
      digits = digits.slice(3);
    } else if (digits.startsWith('002') && digits.length === 13) {
      digits = digits.slice(2);
    } else if (digits.startsWith('201') && digits.length === 12) {
      digits = digits.slice(1);
    }

    // Add missing leading zero when Excel stripped it from 010/011/012/015
    if (digits.length === 10 && /^(10|11|12|15)/.test(digits)) {
      digits = '0' + digits;
    }

    const valid = /^01[0125]\d{8}$/.test(digits);
    const fixed = valid && digits !== original;
    const reason = valid
      ? (sciWarning ? 'تم التحويل من صيغة علمية (راجع الأرقام الأخيرة)' : '')
      : `رقم غير صالح (${digits.length} أرقام)`;

    return { value: valid ? digits : original, fixed, valid, sciWarning, reason };
  }

  function cleanCod(raw) {
    const str = toWesternDigits(String(raw == null ? '' : raw)).trim();
    if (!str) return '';
    const cleaned = str.replace(/,/g, '');
    const m = cleaned.match(/\d+(\.\d+)?/);
    if (!m) return '';
    const num = Number(m[0]);
    if (!Number.isFinite(num) || num <= 0) return '0';
    return String(Math.round(num * 100) / 100);
  }

  function processRawRecord(rec, idx) {
    const phoneRes = cleanPhone(rec.phone, false);
    const secondRes = cleanPhone(rec.secondPhone, true);
    const loc = global.EGYPT_DATA
      ? global.EGYPT_DATA.resolveLocation(rec.city, rec.area, rec.street)
      : { city: String(rec.city || '').trim(), area: String(rec.area || '').trim(), matched: false, changed: false };
    const cod = cleanCod(rec.cod);
    const orderRef = String(rec.orderRef || '').trim() || `ORD-${1001 + idx}`;

    const errors = [];
    if (!String(rec.fullName || '').trim()) errors.push('الاسم فارغ');
    if (!phoneRes.valid) errors.push(phoneRes.reason || 'موبايل غير صالح');
    if (!secondRes.valid) errors.push('موبايل 2 غير صالح');
    if (!loc.city) errors.push('المحافظة مفقودة');
    else if (!loc.matched && !global.EGYPT_DATA.OFFICIAL_BOSTA_CITIES.includes(loc.city)) {
      errors.push('محافظة غير مطابقة لبوسطة');
    }

    return {
      id: idx + 1,
      orderRef,
      fullName: String(rec.fullName || '').trim(),
      phone: phoneRes.value,
      phoneFixed: phoneRes.fixed,
      phoneValid: phoneRes.valid,
      phoneSciWarning: phoneRes.sciWarning,
      secondPhone: secondRes.value,
      secondPhoneValid: secondRes.valid,
      city: loc.city,
      cityMatched: loc.matched || global.EGYPT_DATA.OFFICIAL_BOSTA_CITIES.includes(loc.city),
      cityFixed: loc.changed,
      area: loc.area,
      street: String(rec.street || '').trim(),
      cod,
      items: String(rec.items || '').trim(),
      notes: String(rec.notes || '').trim(),
      isDuplicate: false,
      errors
    };
  }

  function recomputeDuplicatesAndErrors() {
    const counts = new Map();
    for (const o of state.orders) {
      if (o.phoneValid && o.phone) {
        counts.set(o.phone, (counts.get(o.phone) || 0) + 1);
      }
    }

    for (const o of state.orders) {
      o.isDuplicate = !!(o.phoneValid && o.phone && counts.get(o.phone) > 1);
      const errors = [];
      if (!o.fullName.trim()) errors.push('الاسم فارغ');
      if (!o.phoneValid) errors.push('موبايل غير صالح');
      if (!o.secondPhoneValid) errors.push('موبايل 2 غير صالح');
      if (!o.city.trim()) errors.push('المحافظة مفقودة');
      else if (!o.cityMatched && !global.EGYPT_DATA.OFFICIAL_BOSTA_CITIES.includes(o.city)) {
        errors.push('محافظة غير مطابقة لبوسطة');
      }
      o.errors = errors;
    }
  }

  function loadRecords(records) {
    state.orders = records.map((rec, idx) => processRawRecord(rec, idx));
    recomputeDuplicatesAndErrors();
    state.filter = 'all';
    document.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.filter === 'all'));
    renderAll();
  }

  // ---------------- File & Raw Parsing ----------------
  const FIELD_DEFS = [
    { key: 'fullName', label: 'اسم العميل (Full Name)', patterns: ['full name', 'name', 'customer', 'recipient', 'الاسم', 'اسم العميل', 'المستلم'] },
    { key: 'phone', label: 'الموبايل (Phone)', patterns: ['phone', 'mobile', 'tel', 'الموبايل', 'التليفون', 'الهاتف', 'رقم الهاتف', 'رقم الموبايل'] },
    { key: 'secondPhone', label: 'موبايل 2 (Second Phone)', patterns: ['second phone', 'alt phone', 'phone 2', 'موبايل 2', 'رقم بديل', 'هاتف بديل'] },
    { key: 'city', label: 'المحافظة (City)', patterns: ['city', 'governorate', 'gov', 'المحافظة', 'المحافظه', 'المدينة', 'المدينه'] },
    { key: 'area', label: 'المنطقة / الحي (Area)', patterns: ['area', 'district', 'zone', 'المنطقة', 'المنطقه', 'الحي', 'المركز'] },
    { key: 'street', label: 'العنوان (Street / Address)', patterns: ['street', 'address', 'Street Name', 'العنوان', 'الشارع', 'العنوان بالتفصيل'] },
    { key: 'cod', label: 'المبلغ (COD / Cash Amount)', patterns: ['cash amount', 'cod', 'total', 'amount', 'price', 'السعر', 'المبلغ', 'الاجمالي', 'الإجمالي', 'التحصيل'] },
    { key: 'orderRef', label: 'رقم الأوردر (Order Ref)', patterns: ['order reference', 'order ref', 'order id', 'ref', 'id', 'رقم الاوردر', 'رقم الأوردر', 'رقم الطلب'] },
    { key: 'items', label: 'المنتج / التفاصيل (Package)', patterns: ['package details', 'items', 'product', 'products', 'details', 'المنتج', 'المنتجات', 'التفاصيل', 'المحتوى'] },
    { key: 'notes', label: 'ملاحظات (Notes)', patterns: ['delivery notes', 'notes', 'note', 'comment', 'ملاحظات', 'ملاحظة'] }
  ];

  function autoDetectMapping(headers) {
    const map = {};
    const lowerHeaders = headers.map((h) => String(h || '').toLowerCase().trim());
    for (const def of FIELD_DEFS) {
      let found = '';
      for (const pat of def.patterns) {
        const p = pat.toLowerCase();
        const exactIdx = lowerHeaders.findIndex((h) => h === p);
        if (exactIdx !== -1) {
          found = headers[exactIdx];
          break;
        }
      }
      if (!found) {
        for (const pat of def.patterns) {
          const p = pat.toLowerCase();
          const partIdx = lowerHeaders.findIndex((h) => h.includes(p));
          if (partIdx !== -1) {
            found = headers[partIdx];
            break;
          }
        }
      }
      map[def.key] = found;
    }
    return map;
  }

  function applyMappingAndLoad() {
    const records = state.rawRows.map((row) => {
      const rec = {};
      for (const def of FIELD_DEFS) {
        const colName = state.mapping[def.key];
        rec[def.key] = colName ? row[colName] : '';
      }
      return rec;
    });
    loadRecords(records);
  }

  function renderMappingUI() {
    const sec = document.getElementById('mappingSection');
    const grid = document.getElementById('mappingGrid');
    if (!state.rawHeaders.length) {
      sec.classList.add('hidden');
      return;
    }
    sec.classList.remove('hidden');
    grid.innerHTML = '';

    for (const def of FIELD_DEFS) {
      const div = document.createElement('div');
      div.className = 'field';
      const label = document.createElement('label');
      label.textContent = def.label;
      const sel = document.createElement('select');
      sel.dataset.fieldKey = def.key;

      const emptyOpt = document.createElement('option');
      emptyOpt.value = '';
      emptyOpt.textContent = '— غير موجود —';
      sel.appendChild(emptyOpt);

      for (const h of state.rawHeaders) {
        const opt = document.createElement('option');
        opt.value = h;
        opt.textContent = h;
        if (state.mapping[def.key] === h) opt.selected = true;
        sel.appendChild(opt);
      }

      sel.addEventListener('change', (e) => {
        state.mapping[def.key] = e.target.value;
      });

      div.appendChild(label);
      div.appendChild(sel);
      grid.appendChild(div);
    }
  }

  // Built-in RFC-4180 CSV parser (works offline without SheetJS)
  function parseCsvText(text) {
    const cleanText = text.replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let val = '';
    let inQuotes = false;

    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      const next = cleanText[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          val += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          val += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(val);
          val = '';
        } else if (ch === '\r' && next === '\n') {
          row.push(val);
          rows.push(row);
          row = [];
          val = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          row.push(val);
          rows.push(row);
          row = [];
          val = '';
        } else {
          val += ch;
        }
      }
    }
    if (val.length > 0 || row.length > 0) {
      row.push(val);
      rows.push(row);
    }
    const nonEmpty = rows.filter((r) => r.some((cell) => String(cell).trim() !== ''));
    if (nonEmpty.length < 2) return { headers: [], objects: [] };

    const headers = nonEmpty[0].map((h) => String(h || '').trim());
    const objects = nonEmpty.slice(1).map((r) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = r[idx] !== undefined ? r[idx] : '';
      });
      return obj;
    });
    return { headers, objects };
  }

  function handleUploadedFile(file) {
    if (!file) return;
    const isCsv = /\.csv$/i.test(file.name);

    if (isCsv) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const parsed = parseCsvText(String(e.target.result || ''));
        if (!parsed.objects.length) {
          alert('الملف فارغ أو لا يحتوي على صفوف بيانات صالحة.');
          return;
        }
        state.rawHeaders = parsed.headers;
        state.rawRows = parsed.objects;
        state.mapping = autoDetectMapping(parsed.headers);
        renderMappingUI();
        applyMappingAndLoad();
      };
      reader.readAsText(file, 'UTF-8');
      return;
    }

    if (!global.XLSX) {
      alert('مكتبة قراءة ملفات Excel (.xlsx/.xls) لم تُحمّل بعد (تأكد من الاتصال بالإنترنت أو صدّر الملف كـ CSV).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = global.XLSX.read(e.target.result, { type: 'array' });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        const objects = global.XLSX.utils.sheet_to_json(firstSheet, { defval: '', raw: true });
        if (!objects.length) {
          alert('الشيت فارغ أو لا يحتوي على صفوف بيانات.');
          return;
        }
        state.rawHeaders = Object.keys(objects[0]);
        state.rawRows = objects;
        state.mapping = autoDetectMapping(state.rawHeaders);
        renderMappingUI();
        applyMappingAndLoad();
      } catch (err) {
        alert('تعذّر قراءة ملف الإكسل: ' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function parseRawTextOrders(text) {
    const blocks = String(text || '')
      .split(/\n\s*(?:---+|\*\*\*+)\s*\n|\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);

    if (!blocks.length) {
      alert('من فضلك الصق بيانات أوردر واحد على الأقل.');
      return;
    }

    const records = blocks.map((block, idx) => {
      const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const normalizedBlock = toWesternDigits(block);

      // Extract phone numbers
      const phoneMatches = normalizedBlock.match(/(?:002|\+?2)?0?1[0125][\s\-]*\d{4}[\s\-]*\d{4}/g) || [];
      const phone = phoneMatches[0] || '';
      const secondPhone = phoneMatches[1] || '';

      // Extract COD price from lines not containing a phone
      let cod = '';
      for (const line of lines) {
        const wLine = toWesternDigits(line);
        if (phone && wLine.includes(phone.trim())) continue;
        const priceHit = wLine.match(/(?:السعر|الاجمالي|الإجمالي|المبلغ|سعر|cod|total|egp|جنيه|ج\.م|ج)?\s*[:：]?\s*(\d{2,5})\s*(?:جنيه|ج\.م|ج|egp|le)?/i);
        if (priceHit && !/شارع|عمارة|دور|شقة|رقم|فيلا/.test(wLine)) {
          cod = priceHit[1];
          break;
        }
      }

      // Extract location from full block
      const loc = global.EGYPT_DATA.resolveLocation('', '', block);

      // Guess name from first line after stripping labels
      let fullName = lines[0] ? lines[0].replace(/^(?:الاسم|اسم العميل|العميل|name)\s*[:：]?\s*/i, '').trim() : '';
      if (phone && toWesternDigits(fullName).includes(phone.trim())) {
        fullName = '';
      }

      // Remaining lines become address/items
      const addressLines = lines.slice(1).filter((l) => {
        const wl = toWesternDigits(l);
        if (phone && wl.includes(phone.trim())) return false;
        if (cod && wl === cod) return false;
        return true;
      });

      return {
        fullName,
        phone,
        secondPhone,
        city: loc.city,
        area: loc.area,
        street: addressLines.join(' - '),
        cod,
        orderRef: `ORD-${1001 + idx}`,
        items: '',
        notes: ''
      };
    });

    state.rawHeaders = [];
    document.getElementById('mappingSection').classList.add('hidden');
    loadRecords(records);
  }

  // ---------------- Exports & Printing ----------------
  function checkExportGate(allowFreeSlice) {
    if (state.isPro || state.orders.length <= FREE_LIMIT) {
      return state.orders;
    }
    if (allowFreeSlice) {
      return state.orders.slice(0, FREE_LIMIT);
    }
    openUpgradeModal();
    return null;
  }

  function exportBostaXlsx(allowFreeSlice) {
    const rows = checkExportGate(allowFreeSlice);
    if (!rows || !rows.length) return;

    if (!global.XLSX) {
      alert('تصدير .xlsx يحتاج مكتبة SheetJS (أونلاين). يمكنك التصدير بصيغة CSV حالياً بالضغط على زر تصدير CSV.');
      return;
    }

    const headers = [
      'Full Name', 'Phone', 'Second Phone', 'City', 'Area',
      'Street Name', 'Cash Amount', 'Order Reference', 'Package Details', '#Items', 'Delivery Notes'
    ];

    const aoa = [headers];
    for (const o of rows) {
      aoa.push([
        o.fullName,
        o.phone,
        o.secondPhone,
        o.city,
        o.area,
        o.street,
        o.cod === '' ? '' : Number(o.cod),
        o.orderRef,
        o.items,
        1,
        o.notes
      ]);
    }

    const ws = global.XLSX.utils.aoa_to_sheet(aoa);

    // Force Phone (col 1) and Second Phone (col 2) to strict text cells so Excel never strips leading zeros
    for (let r = 1; r < aoa.length; r++) {
      const p1Ref = global.XLSX.utils.encode_cell({ r, c: 1 });
      const p2Ref = global.XLSX.utils.encode_cell({ r, c: 2 });
      if (ws[p1Ref]) {
        ws[p1Ref].t = 's';
        ws[p1Ref].v = String(aoa[r][1] || '');
        ws[p1Ref].z = '@';
      }
      if (ws[p2Ref]) {
        ws[p2Ref].t = 's';
        ws[p2Ref].v = String(aoa[r][2] || '');
        ws[p2Ref].z = '@';
      }
    }

    const wb = global.XLSX.utils.book_new();
    global.XLSX.utils.book_append_sheet(wb, ws, 'Bosta_Bulk_Orders');
    global.XLSX.writeFile(wb, `Bosta_Clean_Orders_${rows.length}.xlsx`);
  }

  function csvEscape(val) {
    const s = String(val == null ? '' : val);
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function exportCleanCsv(allowFreeSlice) {
    const rows = checkExportGate(allowFreeSlice);
    if (!rows || !rows.length) return;

    const headers = [
      'Order Reference', 'Full Name', 'Phone', 'Second Phone',
      'City', 'Area', 'Street Name', 'Cash Amount (EGP)', 'Package Details', 'Delivery Notes'
    ];

    const lines = [headers.map(csvEscape).join(',')];
    for (const o of rows) {
      lines.push([
        o.orderRef,
        o.fullName,
        o.phone,
        o.secondPhone,
        o.city,
        o.area,
        o.street,
        o.cod,
        o.items,
        o.notes
      ].map(csvEscape).join(','));
    }

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ShahnPro_Clean_Orders_${rows.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function buildBarcodeSvg(codeText) {
    const safe = String(codeText || 'ORD').slice(0, 18);
    let x = 2;
    const bars = [];
    for (let i = 0; i < safe.length; i++) {
      const code = safe.charCodeAt(i);
      for (let b = 0; b < 4; b++) {
        const w = ((code >> b) & 1) ? 3 : 1.5;
        if (b % 2 === 0) {
          bars.push(`<rect x="${x}" y="0" width="${w}" height="28" fill="#000"/>`);
        }
        x += w + 1.5;
      }
    }
    const width = Math.max(120, Math.ceil(x + 4));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="32" viewBox="0 0 ${width} 32">${bars.join('')}</svg>`;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function printA6Labels() {
    const rows = checkExportGate(false);
    if (!rows || !rows.length) return;

    const area = document.getElementById('printLabelsArea');
    const storeName = escapeHtml(state.settings.storeName || 'متجر شحن برو');
    const storePhone = escapeHtml(state.settings.storePhone || '');

    area.innerHTML = rows.map((o) => {
      const codNum = Number(o.cod || 0);
      const codText = codNum > 0 ? `${codNum} EGP` : 'مدفوع مسبقاً (0 EGP)';
      return `
        <div class="a6-label" dir="rtl">
          <div class="a6-head">
            <div class="a6-store">${storeName}</div>
            <div class="a6-ref">${escapeHtml(o.orderRef)}</div>
          </div>
          <div class="a6-barcode">${buildBarcodeSvg(o.orderRef)}</div>
          <div class="a6-recipient">
            <div class="a6-name">${escapeHtml(o.fullName || 'عميل')}</div>
            <div class="a6-phone">${escapeHtml(o.phone)}${o.secondPhone ? ' / ' + escapeHtml(o.secondPhone) : ''}</div>
          </div>
          <div class="a6-address">
            <strong>المحافظة / المنطقة:</strong> ${escapeHtml(o.city)}${o.area ? ' - ' + escapeHtml(o.area) : ''}<br/>
            <strong>العنوان:</strong> ${escapeHtml(o.street || '—')}<br/>
            <strong>المحتوى:</strong> ${escapeHtml(o.items || 'شحنة')}
            ${o.notes ? `<br/><strong>ملاحظات:</strong> ${escapeHtml(o.notes)}` : ''}
          </div>
          <div class="a6-cod-box">
            <div class="a6-cod-label">المبلغ المطلوب تحصيله (COD)</div>
            <div class="a6-cod-amount">${codText}</div>
          </div>
          <div class="a6-footer">
            <span>بوليصة شحن A6 — شحن برو</span>
            <span>${storePhone ? 'دعم المتجر: ' + storePhone : ''}</span>
          </div>
        </div>
      `;
    }).join('');

    global.print();
  }

  // ---------------- WhatsApp Helpers ----------------
  function buildWhatsAppUrl(order) {
    if (!order.phoneValid) return '#';
    const tpl = state.settings.waTemplate || DEFAULT_WA_TEMPLATE;
    const codDisplay = order.cod && Number(order.cod) > 0 ? order.cod : '0 (مدفوع مسبقاً)';
    const msg = tpl
      .replace(/\{name\}/g, order.fullName || 'عميلنا العزيز')
      .replace(/\{items\}/g, order.items || 'الطلب')
      .replace(/\{cod\}/g, codDisplay)
      .replace(/\{city\}/g, order.city || '')
      .replace(/\{address\}/g, [order.area, order.street].filter(Boolean).join(' - '))
      .replace(/\{ref\}/g, order.orderRef || '');
    return `https://wa.me/2${order.phone}?text=${encodeURIComponent(msg)}`;
  }

  // ---------------- Rendering ----------------
  function renderKPIs() {
    const total = state.orders.length;
    const fixedPhones = state.orders.filter((o) => o.phoneFixed).length;
    const fixedCities = state.orders.filter((o) => o.cityFixed).length;
    const errors = state.orders.filter((o) => o.errors.length > 0).length;
    const dups = state.orders.filter((o) => o.isDuplicate).length;
    const totalCod = state.orders.reduce((sum, o) => sum + (Number(o.cod) || 0), 0);

    document.getElementById('kpiTotal').textContent = total;
    document.getElementById('kpiFixedPhones').textContent = fixedPhones;
    document.getElementById('kpiFixedCities').textContent = fixedCities;
    document.getElementById('kpiErrors').textContent = errors;
    document.getElementById('kpiDuplicates').textContent = dups;
    document.getElementById('kpiTotalCod').textContent = totalCod.toLocaleString('en-US') + ' ج.م';

    const gate = document.getElementById('proGateBanner');
    if (!state.isPro && total > FREE_LIMIT) {
      document.getElementById('gateCountText').textContent = total;
      gate.classList.remove('hidden');
    } else {
      gate.classList.add('hidden');
    }
  }

  function getFilteredOrders() {
    switch (state.filter) {
      case 'fixed':
        return state.orders.filter((o) => o.phoneFixed || o.cityFixed);
      case 'errors':
        return state.orders.filter((o) => o.errors.length > 0);
      case 'duplicates':
        return state.orders.filter((o) => o.isDuplicate);
      case 'confirmed':
        return state.orders.filter((o) => !!state.confirmedMap[o.orderRef]);
      default:
        return state.orders;
    }
  }

  function makeEditableInput(value, onCommit, isInvalid, dir) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'cell-input' + (isInvalid ? ' invalid' : '');
    inp.value = value || '';
    if (dir) inp.dir = dir;
    inp.addEventListener('change', (e) => {
      onCommit(e.target.value);
    });
    return inp;
  }

  function renderTable() {
    const tbody = document.getElementById('ordersTbody');
    tbody.innerHTML = '';
    const rows = getFilteredOrders();

    for (const o of rows) {
      const tr = document.createElement('tr');
      const isConfirmed = !!state.confirmedMap[o.orderRef];
      if (o.errors.length > 0) tr.className = 'row-error';
      else if (o.isDuplicate) tr.className = 'row-dup';
      else if (isConfirmed) tr.className = 'row-confirmed';

      // #
      const tdId = document.createElement('td');
      tdId.textContent = o.id;
      tr.appendChild(tdId);

      // Status badges
      const tdStatus = document.createElement('td');
      if (o.errors.length > 0) {
        const b = document.createElement('span');
        b.className = 'badge badge-err';
        b.textContent = o.errors[0];
        b.title = o.errors.join(' | ');
        tdStatus.appendChild(b);
      } else if (o.phoneFixed || o.cityFixed) {
        const b = document.createElement('span');
        b.className = 'badge badge-fix';
        b.textContent = 'تم إصلاحه';
        tdStatus.appendChild(b);
      } else {
        const b = document.createElement('span');
        b.className = 'badge badge-ok';
        b.textContent = 'سليم';
        tdStatus.appendChild(b);
      }
      if (o.isDuplicate) {
        const d = document.createElement('span');
        d.className = 'badge badge-dup';
        d.textContent = 'مكرر';
        tdStatus.appendChild(d);
      }
      if (o.phoneSciWarning) {
        const s = document.createElement('span');
        s.className = 'badge badge-dup';
        s.textContent = 'صيغة علمية';
        s.title = 'تم التحويل من صيغة علمية — تأكد من آخر أرقام الهاتف';
        tdStatus.appendChild(s);
      }
      tr.appendChild(tdStatus);

      // Order Ref
      const tdRef = document.createElement('td');
      tdRef.appendChild(makeEditableInput(o.orderRef, (v) => { o.orderRef = v.trim(); renderAll(); }, false, 'ltr'));
      tr.appendChild(tdRef);

      // Full Name
      const tdName = document.createElement('td');
      tdName.appendChild(makeEditableInput(o.fullName, (v) => {
        o.fullName = v.trim();
        recomputeDuplicatesAndErrors();
        renderAll();
      }, !o.fullName));
      tr.appendChild(tdName);

      // Phone
      const tdPhone = document.createElement('td');
      tdPhone.appendChild(makeEditableInput(o.phone, (v) => {
        const res = cleanPhone(v, false);
        o.phone = res.value;
        o.phoneValid = res.valid;
        o.phoneFixed = res.fixed;
        o.phoneSciWarning = res.sciWarning;
        recomputeDuplicatesAndErrors();
        renderAll();
      }, !o.phoneValid, 'ltr'));
      tr.appendChild(tdPhone);

      // Second Phone
      const tdPhone2 = document.createElement('td');
      tdPhone2.appendChild(makeEditableInput(o.secondPhone, (v) => {
        const res = cleanPhone(v, true);
        o.secondPhone = res.value;
        o.secondPhoneValid = res.valid;
        recomputeDuplicatesAndErrors();
        renderAll();
      }, !o.secondPhoneValid, 'ltr'));
      tr.appendChild(tdPhone2);

      // City (dropdown with official Bosta list + custom fallback)
      const tdCity = document.createElement('td');
      const sel = document.createElement('select');
      sel.className = 'cell-input' + (!o.city || !o.cityMatched ? ' invalid' : '');
      const emptyOpt = document.createElement('option');
      emptyOpt.value = '';
      emptyOpt.textContent = 'اختر المحافظة...';
      sel.appendChild(emptyOpt);

      const official = global.EGYPT_DATA ? global.EGYPT_DATA.OFFICIAL_BOSTA_CITIES : [];
      if (o.city && !official.includes(o.city)) {
        const rawOpt = document.createElement('option');
        rawOpt.value = o.city;
        rawOpt.textContent = o.city + ' (غير مطابق)';
        rawOpt.selected = true;
        sel.appendChild(rawOpt);
      }
      for (const c of official) {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        if (o.city === c) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener('change', (e) => {
        o.city = e.target.value;
        o.cityMatched = official.includes(o.city);
        recomputeDuplicatesAndErrors();
        renderAll();
      });
      tdCity.appendChild(sel);
      tr.appendChild(tdCity);

      // Area
      const tdArea = document.createElement('td');
      tdArea.appendChild(makeEditableInput(o.area, (v) => { o.area = v.trim(); }));
      tr.appendChild(tdArea);

      // Street
      const tdStreet = document.createElement('td');
      tdStreet.appendChild(makeEditableInput(o.street, (v) => { o.street = v.trim(); }));
      tr.appendChild(tdStreet);

      // COD
      const tdCod = document.createElement('td');
      tdCod.appendChild(makeEditableInput(o.cod, (v) => {
        o.cod = cleanCod(v);
        renderKPIs();
      }, false, 'ltr'));
      tr.appendChild(tdCod);

      // Items
      const tdItems = document.createElement('td');
      tdItems.appendChild(makeEditableInput(o.items, (v) => { o.items = v.trim(); }));
      tr.appendChild(tdItems);

      // Notes
      const tdNotes = document.createElement('td');
      tdNotes.appendChild(makeEditableInput(o.notes, (v) => { o.notes = v.trim(); }));
      tr.appendChild(tdNotes);

      // WhatsApp + Confirm
      const tdWa = document.createElement('td');
      tdWa.style.whiteSpace = 'nowrap';
      const waLink = document.createElement('a');
      waLink.className = 'btn btn-primary btn-sm';
      waLink.textContent = 'تأكيد واتساب';
      if (o.phoneValid) {
        waLink.href = buildWhatsAppUrl(o);
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
      } else {
        waLink.style.opacity = '0.45';
        waLink.style.pointerEvents = 'none';
      }

      const chkLabel = document.createElement('label');
      chkLabel.style.display = 'inline-flex';
      chkLabel.style.alignItems = 'center';
      chkLabel.style.gap = '4px';
      chkLabel.style.marginInlineStart = '6px';
      chkLabel.style.fontSize = '12px';
      chkLabel.style.cursor = 'pointer';

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = isConfirmed;
      chk.addEventListener('change', (e) => {
        if (e.target.checked) state.confirmedMap[o.orderRef] = true;
        else delete state.confirmedMap[o.orderRef];
        localStorage.setItem(STORAGE_KEY_CONFIRMED, JSON.stringify(state.confirmedMap));
        renderTable();
      });
      chkLabel.appendChild(chk);
      chkLabel.appendChild(document.createTextNode('مؤكد'));

      tdWa.appendChild(waLink);
      tdWa.appendChild(chkLabel);
      tr.appendChild(tdWa);

      tbody.appendChild(tr);
    }
  }

  function renderAll() {
    const sec = document.getElementById('resultsSection');
    if (state.orders.length > 0) {
      sec.classList.remove('hidden');
      renderKPIs();
      renderTable();
    } else {
      sec.classList.add('hidden');
    }
  }

  // ---------------- Modal & License UI ----------------
  function updateLicenseUI() {
    const badge = document.getElementById('licenseBadge');
    const deactivateBtn = document.getElementById('deactivateKeyBtn');
    const openBtn = document.getElementById('openUpgradeBtn');
    if (state.isPro) {
      badge.className = 'license-pill pro';
      badge.textContent = '✓ النسخة الكاملة Pro مفعّلة (بلا حدود)';
      openBtn.textContent = 'إدارة التفعيل (Pro)';
      deactivateBtn.classList.remove('hidden');
    } else {
      badge.className = 'license-pill free';
      badge.textContent = `النسخة المجانية (حتى ${FREE_LIMIT} أوردرات)`;
      openBtn.textContent = 'تفعيل / ترقية Pro';
      deactivateBtn.classList.add('hidden');
    }
  }

  function openUpgradeModal() {
    document.getElementById('upgradeModal').classList.add('open');
    const msg = document.getElementById('licenseStatusMsg');
    msg.classList.add('hidden');
  }

  function closeUpgradeModal() {
    document.getElementById('upgradeModal').classList.remove('open');
  }

  function showLicenseMessage(text, isOk) {
    const msg = document.getElementById('licenseStatusMsg');
    msg.textContent = text;
    msg.className = 'status-msg ' + (isOk ? 'ok' : 'err');
  }

  // ---------------- Init & Events ----------------
  function init() {
    // Load License
    const savedKey = localStorage.getItem(STORAGE_KEY_LICENSE);
    if (savedKey && isValidLicenseKey(savedKey)) {
      state.isPro = true;
      document.getElementById('licenseKeyInput').value = savedKey;
    }
    updateLicenseUI();

    // Load Confirmed Map
    try {
      state.confirmedMap = JSON.parse(localStorage.getItem(STORAGE_KEY_CONFIRMED) || '{}') || {};
    } catch (_) {
      state.confirmedMap = {};
    }

    // Load Settings
    try {
      const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || '{}');
      state.settings = Object.assign({}, state.settings, savedSettings);
    } catch (_) {}

    document.getElementById('storeNameInput').value = state.settings.storeName || '';
    document.getElementById('storePhoneInput').value = state.settings.storePhone || '';
    document.getElementById('waTemplateInput').value = state.settings.waTemplate || DEFAULT_WA_TEMPLATE;

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
      });
    });

    // Dropzone & File Input
    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    fileInput.addEventListener('change', (e) => handleUploadedFile(e.target.files[0]));
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleUploadedFile(e.dataTransfer.files[0]);
      }
    });

    document.getElementById('reapplyMappingBtn').addEventListener('click', applyMappingAndLoad);

    // Demo & Clear
    document.getElementById('loadDemoBtn').addEventListener('click', () => {
      state.rawHeaders = [];
      document.getElementById('mappingSection').classList.add('hidden');
      loadRecords(DEMO_ORDERS);
    });
    document.getElementById('clearAllBtn').addEventListener('click', () => {
      state.orders = [];
      state.rawHeaders = [];
      state.rawRows = [];
      fileInput.value = '';
      document.getElementById('mappingSection').classList.add('hidden');
      renderAll();
    });

    // Raw text parser
    document.getElementById('parseRawBtn').addEventListener('click', () => {
      parseRawTextOrders(document.getElementById('rawOrdersInput').value);
    });
    document.getElementById('fillRawExampleBtn').addEventListener('click', () => {
      document.getElementById('rawOrdersInput').value =
        'محمد أشرف\n1099887766\nالمنصورة شارع قناة السويس أمام مسجد النور\nتيشيرت بولو أبيض\n390 جنيه\n\n---\n\nفاطمة الزهراء\n+201234567890\nالتجمع الخامس حي النرجس فيلا 12\nعباية كتان\n720 EGP';
    });

    // Settings Save
    document.getElementById('saveSettingsBtn').addEventListener('click', () => {
      state.settings.storeName = document.getElementById('storeNameInput').value.trim() || 'متجر شحن برو';
      state.settings.storePhone = document.getElementById('storePhoneInput').value.trim();
      state.settings.waTemplate = document.getElementById('waTemplateInput').value.trim() || DEFAULT_WA_TEMPLATE;
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(state.settings));
      const okMsg = document.getElementById('settingsSavedMsg');
      okMsg.classList.remove('hidden');
      setTimeout(() => okMsg.classList.add('hidden'), 2000);
      if (state.orders.length) renderTable();
    });

    // Filters
    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        renderTable();
      });
    });

    // Export / Print
    document.getElementById('exportBostaBtn').addEventListener('click', () => exportBostaXlsx(false));
    document.getElementById('exportCleanCsvBtn').addEventListener('click', () => exportCleanCsv(false));
    document.getElementById('exportFree10Btn').addEventListener('click', () => exportBostaXlsx(true));
    document.getElementById('printLabelsBtn').addEventListener('click', printA6Labels);

    // Modal & License
    document.getElementById('openUpgradeBtn').addEventListener('click', openUpgradeModal);
    document.getElementById('bannerUpgradeBtn').addEventListener('click', openUpgradeModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeUpgradeModal);

    document.getElementById('activateKeyBtn').addEventListener('click', () => {
      const key = document.getElementById('licenseKeyInput').value.trim().toUpperCase();
      if (isValidLicenseKey(key)) {
        localStorage.setItem(STORAGE_KEY_LICENSE, key);
        state.isPro = true;
        updateLicenseUI();
        renderAll();
        showLicenseMessage('✓ تم تفعيل النسخة الكاملة Pro بنجاح مدى الحياة! يمكنك الآن التصدير والطباعة بلا حدود.', true);
      } else {
        showLicenseMessage('✗ كود التفعيل غير صحيح. تأكد من كتابته بالكامل كما وصلك على واتساب.', false);
      }
    });

    document.getElementById('deactivateKeyBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY_LICENSE);
      state.isPro = false;
      document.getElementById('licenseKeyInput').value = '';
      updateLicenseUI();
      renderAll();
      showLicenseMessage('تم إلغاء التفعيل والعودة للنسخة المجانية.', true);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
