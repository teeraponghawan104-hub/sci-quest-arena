/* =========================================================
 * Sci-Quest Arena — Smart Thai Answer Grading (v2: Natural Spoken Thai!)
 * ---------------------------------------------------------
 * ออกแบบมาเพื่อให้นักเรียนพิมพ์อธิบายด้วย "ภาษาพูดของตัวเอง" ได้เต็มที่ ไม่ต้องใช้ภาษาทางการ:
 * 1) Normalize ภาษาไทย + คำทับศัพท์/ภาษาพูดวัยรุ่น (เอไอ/แชทจีพีที/กูเกิล/เน็ต/ลิ้งค์/สปอน ฯลฯ)
 *    + ตัดคำลงท้ายสุภาพ/คำสร้อย (ครับ/ค่ะ/จ้า/อ่ะ/หรอก/555) ไม่ให้กระทบคะแนน
 * 2) Concept Keyword Matching ยืดหยุ่นสูง:
 *    - รองรับรูปแบบ 'คำ1+คำ2' (เช่น 'ไม่+เชื่อ' จับได้ทั้ง "ไม่เชื่ออะไรง่ายๆ", "ไม่ควรหลงเชื่อ")
 *    - รองรับคำปฏิเสธที่มีคำแทรก (เช่น "ไม่เคยได้ใช้", "ไม่ได้มีความรู้สึก")
 *    - รองรับการพิมพ์ผิด/ตกหล่นบนมือถือ (Levenshtein ≤ 1 และ Fuzzy Bigram ≥ 0.68)
 * 3) Concept-First Scoring (88% ความเข้าใจแนวคิด + 12% ความคล้ายข้อความ):
 *    จับแนวคิดหลักครบตามเกณฑ์ → ได้ 88–100% ทันที แม้ใช้ภาษาพูดล้วนๆ ไม่เหมือนสำนวนเฉลย!
 *    ยังคงป้องกันการลอกโจทย์ ลอกคำใบ้ การเดาสุ่ม และการตอบแนวคิดตรงข้าม (anti)
 * ========================================================= */
const Grader = (() => {
  const SYN = [
    [/ปัญญาประดิษฐ์|เอไอ|a\.i\.|แช[ทต]จีพีที|จีพีที|chat\s*gpt|gpt|เจมินาย|gemini/g, 'ai'],
    [/แช[ทต]บ[อ็]+[ทต]|บ[อ็]+[ทต]/g, 'chatbot'],
    [/เช[็เ]?[กค]/g, 'เชค'],
    [/อินฟลู(?:เอ[็เ]?นเซอร[์]?)?|อินฟู(?:เอ[็เ]?นเซอร[์]?)?|virtual\s*influencer/g, 'อินฟลู'],
    [/เด[ซช]ิเบ[ลนยว]|ดีบี|decibel/g, 'db'],
    [/ดี[พปฟ]เฟ[กค]|deep\s*fake/g, 'deepfake'],
    [/พาสเวิร?[์]?[ดต]|พาสเวิด|password/g, 'รหัสผ่าน'],
    [/กูเกิ[ล้๊]?[ลน]?|google/g, 'กูเกิล'],
    [/อินเทอร?[์]?เน[็เ]?ต|อินเตอร?[์]?เน[็เ]?ต|เน[็เ]?ต|internet/g, 'เน็ต'],
    [/คอมพิวเตอร[์]?|คอมพ[์]?/g, 'คอม'],
    [/ลิง[ก์ค์]+|ลิ้ง[ก์ค์]*/g, 'ลิงก'],
    [/แฮ[ชส]แท[็เ]?[กค]|hashtag/g, 'แฮชแทก'],
    [/แท็[กค]/g, 'แทก'],
    [/สปอนเซอร[์]?|สปอนเซอ|sponsored/g, 'สปอนเซอร'],
    [/โปรโมชั[น่]+|โปรโม[ตท]/g, 'โปรโมท'],
    [/แพ[ทต]เทิร?[์]?[นน์]|pattern/g, 'รูปแบบ'],
    [/อัลกอริ[ทธ]ึม|algorithm/g, 'อัลกอริทึม'],
    [/สุญญากาศ|สูญญากาศ|สุนยากา[ศดส]/g, 'สุญญากาศ'],
    [/ซั[พปบ]เสียง/g, 'ซับเสียง'],
    [/วิ[้ง๊]+|วี[้๊]?[ดต]/g, 'วิ้ง'],
    [/เฟ[กค]นิว[ส์]?|fake\s*news/g, 'ข่าวปลอม'],
    [/เอ[็เ]?คโค[่]?|echolocation|echo/g, 'เอคโค'],
    [/ม่าย/g, 'ไม่'],
    [/บ่(?=ได้|มี|จริง|ใช่|เชื่อ|รู้)/g, 'ไม่'],
    [/มั้ย|มัย|ป่าว|รึเปล่า|หรือเปล่า|หรือปล่าว/g, 'ไหม'],
    [/จิงๆ|จิง/g, 'จริง'],
    [/คุยกะ/g, 'คุยกับ']
  ];

  // คำสร้อย/คำลงท้ายภาษาพูด (ไม่ไปตัดคำวิทยาศาสตร์ปกติ)
  const FILLERS_RE = /นะครับ|นะคะ|นะค่ะ|นะจ๊ะ|นะจ้า|นะคับ|ครับ|คั้บ|ครัช|ค่ะ|จ้า|จ้ะ|เนอะ|เนาะ|เว้ย|ง่ะ|อ่ะ|หรอก|เหอะ|555+/g;
  const NEG_TOKENS = new Set(['ไม', 'อยา', 'หาม']);
  const cache = new Map();
  const cleanCache = new Map();

  function normalize(s) {
    if (cache.has(s)) return cache.get(s);
    let t = String(s || '').toLowerCase();
    for (const [re, rep] of SYN) t = t.replace(re, rep);
    t = t.replace(/[\u0E47-\u0E4E]/g, '')         // ไม้ไต่คู้ วรรณยุกต์ การันต์ ฯลฯ
         .replace(/[ๆฯ]/g, '')
         .replace(/[^\u0E00-\u0E7Fa-z0-9#]/g, '')  // ช่องว่าง/เครื่องหมาย
         .replace(/(.)\1{2,}/g, '$1');            // มากกกก → มาก
    if (cache.size > 2000) cache.clear();
    cache.set(s, t);
    return t;
  }

  function normalizeClean(s) {
    if (cleanCache.has(s)) return cleanCache.get(s);
    let t = String(s || '').toLowerCase().replace(FILLERS_RE, ' ');
    t = normalize(t);
    if (cleanCache.size > 2000) cleanCache.clear();
    cleanCache.set(s, t);
    return t;
  }

  function bigrams(s) {
    const m = new Map();
    if (s.length === 1) { m.set(s, 1); return m; }
    for (let i = 0; i < s.length - 1; i++) { const g = s.substr(i, 2); m.set(g, (m.get(g) || 0) + 1); }
    return m;
  }
  const size = m => { let n = 0; for (const v of m.values()) n += v; return n; };
  function overlap(A, B) { let n = 0; for (const [k, v] of A) if (B.has(k)) n += Math.min(v, B.get(k)); return n; }
  function dice(a, b) {
    const A = bigrams(a), B = bigrams(b), sa = size(A), sb = size(B);
    return sa && sb ? 2 * overlap(A, B) / (sa + sb) : 0;
  }

  // ตรวจพิมพ์ผิด/ตกหล่นไม่เกิน 1 ตัวอักษร (เช่น "ตวจสอบ" ↔ "ตรวจสอบ", "เดซิเบว" ↔ "เดซิเบล")
  function withinOneEdit(a, b) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++;
      else if (lb > la) j++;
      else { i++; j++; }
    }
    if (i < la || j < lb) edits++;
    return edits <= 1;
  }

  function findAllPositions(text, token) {
    const pos = [];
    if (!token) return pos;
    let idx = text.indexOf(token);
    while (idx !== -1) {
      pos.push(idx);
      idx = text.indexOf(token, idx + 1);
    }
    return pos;
  }

  function matchPairNear(text, p1, p2, ordered = false, maxGap = 20) {
    const pos1 = findAllPositions(text, p1);
    if (!pos1.length) return false;
    const pos2 = findAllPositions(text, p2);
    if (!pos2.length) return false;
    for (const i1 of pos1) {
      for (const i2 of pos2) {
        if (ordered) {
          const gap = i2 - (i1 + p1.length);
          if (gap >= 0 && gap <= maxGap) return true;
        } else {
          const gap = i2 >= i1 ? (i2 - (i1 + p1.length)) : (i1 - (i2 + p2.length));
          if (gap >= -2 && gap <= maxGap) return true;
        }
      }
    }
    return false;
  }

  function fuzzySingle(text, kw) {
    if (!kw) return 0;
    if (text.includes(kw)) return 1;

    // รองรับคำปฏิเสธภาษาพูดที่มีคำแทรกตรงกลาง เช่น "ไม่เคยได้ใช้", "ไม่เชื่ออะไรง่ายๆ", "ไม่ได้มีความรู้สึก"
    if (kw.startsWith('ไม') && kw.length >= 4) {
      const rest = kw.slice(2);
      const maxGap = rest.length >= 4 ? 16 : 8;
      if (matchPairNear(text, 'ไม', rest, true, maxGap)) return 1;
      if (rest.length >= 3 && matchPairNear(text, 'อยา', rest, true, maxGap)) return 0.9;
      return 0;
    }

    if (kw.length < 4) return 0;

    // 1) ตรวจพิมพ์ตก/พิมพ์ผิด 1 ตัวอักษรสำหรับคำยาว ≥ 5 ตัวอักษร
    if (kw.length >= 5) {
      for (let len = kw.length - 1; len <= kw.length + 1; len++) {
        for (let i = 0; i + len <= text.length; i++) {
          if (withinOneEdit(text.substr(i, len), kw)) return 0.9;
        }
      }
    }

    // 2) Character Bigram Dice similarity (ยืดหยุ่นต่อการสะกดคลาดเคลื่อนบนมือถือ)
    let best = 0;
    for (let len = kw.length - 1; len <= kw.length + 1; len++) {
      for (let i = 0; i + len <= text.length; i++) {
        const d = dice(text.substr(i, len), kw);
        if (d > best) best = d;
        if (best >= 0.86) return 0.9;
      }
    }
    if (best >= 0.80) return 0.85;
    return best >= 0.68 ? 0.75 : 0;
  }

  function fuzzyContains(text, rawKw, cleanText) {
    if (!rawKw) return 0;
    if (rawKw.includes('+')) {
      const parts = rawKw.split('+').map(normalize).filter(Boolean);
      if (parts.length < 2) return fuzzySingle(text, parts[0] || '');
      const isNeg = NEG_TOKENS.has(parts[0]);
      const gap = isNeg ? (parts[1].length >= 4 ? 20 : 12) : 26;
      if (matchPairNear(text, parts[0], parts[1], isNeg, gap)) return 1;
      if (cleanText && cleanText !== text && matchPairNear(cleanText, parts[0], parts[1], isNeg, gap)) return 1;
      return 0;
    }
    const kw = normalize(rawKw);
    const c1 = fuzzySingle(text, kw);
    if (c1 >= 1 || !cleanText || cleanText === text) return c1;
    return Math.max(c1, fuzzySingle(cleanText, kw));
  }

  const TIERS = [
    { min: 80, mult: 1, key: 'perfect', label: 'แม่นยำมาก!', color: '#16a34a' },
    { min: 50, mult: .7, key: 'close', label: 'ใกล้เคียง!', color: '#2563eb' },
    { min: 25, mult: .4, key: 'partial', label: 'พอมีเค้าโครง', color: '#d97706' },
    { min: 0, mult: 0, key: 'miss', label: 'ยังไม่ใช่ ลองใหม่นะ', color: '#dc2626' }
  ];

  function grade(answer, q) {
    const a = normalize(answer);
    const aClean = normalizeClean(answer);
    const concepts = q.kw.map(syns => ({ label: syns[0], credit: 0 }));
    const out = (score, extra = {}) => {
      const accuracy = Math.max(0, Math.min(100, Math.round(score * 100)));
      const tier = TIERS.find(t => accuracy >= t.min);
      return {
        accuracy, multiplier: tier.mult, tier: tier.key, label: tier.label, color: tier.color,
        concepts, matched: concepts.filter(c => c.credit > 0).map(c => c.label), total: concepts.length, ...extra
      };
    };
    if (aClean.length < 2) return out(0);
    const m = normalize(q.model);
    if (a === m || aClean === m) { concepts.forEach(c => c.credit = 1); return out(1); }

    // (1) Concept keyword matching (ภาษาพูด/คำพ้อง/พิมพ์ผิดเล็กน้อย)
    q.kw.forEach((syns, i) => {
      let best = 0;
      for (const s of syns) {
        const c = fuzzyContains(a, s, aClean);
        if (c > best) best = c;
        if (best >= 1) break;
      }
      concepts[i].credit = best;
    });
    const need = q.need || (q.kw.length >= 4 ? Math.min(3, q.kw.length - 1) : Math.max(1, q.kw.length - (q.kw.length >= 3 ? 1 : 0)));
    const credit = concepts.reduce((s, c) => s + c.credit, 0);
    const kwScore = Math.min(1, credit / need);
    const bonusRatio = q.kw.length > need ? Math.max(0, (credit - need) / (q.kw.length - need)) : 0;

    // (2) Bigram similarity กับเฉลย (น้ำหนักแค่ 12% เพื่อไม่บังคับใช้สำนวนทางการ)
    const A = bigrams(aClean), M = bigrams(m), ov = overlap(A, M);
    const sA = size(A), sM = size(M);
    const recall = sM ? ov / sM : 0;
    const d = (sA + sM) ? 2 * ov / (sA + sM) : 0;
    const textSim = Math.min(1, Math.max(d, recall * .95) * 1.5);

    let score;
    if (credit <= 0) {
      // ไม่ตรงแนวคิดสำคัญเลยแม้แต่ข้อเดียว -> กันคำมั่ว/คำสร้อยผ่านโดยบังเอิญ
      score = Math.min(0.22, textSim * 0.25);
    } else if (kwScore >= 0.999) {
      // จับแนวคิดหลักครบ -> ได้ 88%–100% ทันที แม้ใช้ภาษาพูดล้วนๆ!
      score = Math.min(1, 0.88 + 0.12 * Math.max(textSim, bonusRatio));
    } else {
      score = 0.88 * kwScore + 0.12 * textSim;
    }

    // (3) บทลงโทษการลอกโจทย์ / ลอกคำใบ้ / ตอบตรงข้ามกับความจริง
    let penalty = '';
    if (dice(a, normalize(q.q)) > .75) { score *= .3; penalty = 'copy'; }
    if (q.hint && dice(a, normalize(q.hint)) > .72) { score *= .3; penalty = 'copy_hint'; }
    if (q.anti && q.anti.some(x => a.includes(normalize(x)) || aClean.includes(normalize(x)))) { score *= .35; penalty = 'anti'; }

    return out(score, { kwScore, textSim, penalty });
  }

  return { grade, normalize, dice, TIERS };
})();
if (typeof module !== 'undefined') module.exports = Grader;
