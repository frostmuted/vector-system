// Vector System: ส่วนเสริมสำหรับ SillyTavern
// ทำ 2 อย่าง: (1) แสดงฟอร์มตั้งต้นในข้อความแรก พอกดเริ่มจะใส่ข้อมูลลงช่องแชทให้ผู้เล่นกดส่งเอง
// (ข้อมูลจึงเป็นข้อความจริงในแชท AI จำได้ตลอด) (2) แสดงบล็อก <SYS> เป็นหน้าต่างลอยของเว็กเตอร์

const MODULE = 'vector_system';
const SETUP_KEY = 'vector_user_setup';    // คีย์ที่เก็บข้อมูลตั้งต้นใน chat metadata
const SETUP_MARKER = '[[VECTOR_SETUP]]';  // ข้อความแรกของการ์ดใส่ตัวนี้ ส่วนเสริมจะแทนด้วยฟอร์ม
const PROMPT_ID = 'vector_user_setup';    // ชื่อช่องแทรกพรอมท์
const FACES = ['normal', 'smile', 'smirk', 'laugh', 'surprised', 'worried', 'serious', 'sad',
    'wink', 'scheming', 'smug', 'thinking', 'bored', 'annoyed', 'angry', 'flustered'];
const FACE_TEXT = { normal: '•_•', smile: '^_^', smirk: '¬‿¬', laugh: '>▽<', surprised: '°o°', worried: '•﹏•', serious: '▬_▬', sad: '╥_╥', wink: '^_~', scheming: '¬▽¬', smug: '￣ω￣', thinking: '-_-?', bored: '=_=', annoyed: '¬_¬', angry: '`Д´', flustered: '//_//' };
const DEFAULTS = { enabled: true, noticeSeconds: 7, faceUrls: {}, pos: null };
const BASE = new URL('.', import.meta.url).href; // โฟลเดอร์ของส่วนเสริมนี้

const FORM_HTML = `<div class="panel" id="bs-form">
<div class="hd">
<div><h2>เตรียมตัวก่อนหลุดเข้าไป</h2><p class="sub">กรอกเท่าที่อยากบอก เว็กเตอร์จะจำให้ตลอดการเล่น</p></div>
<span class="chip"><i></i>ระบบพร้อมเชื่อมต่อ</span>
</div>

<div class="sec">
<div class="st"><b>1</b>เรื่องที่จะเข้าไป</div>
<div class="fd">
<label class="l" for="bs-story">ชื่อเรื่อง</label>
<input type="text" id="bs-story" placeholder="อนิเมะ มังงะ มังฮวา หนัง เกม หรืออื่นๆ" autocomplete="off">
</div>
<div class="fd">
<label class="l" for="bs-when">เริ่มตรงไหนของเนื้อเรื่อง (ไม่บังคับ)</label>
<input type="text" id="bs-when" placeholder="เช่น ก่อนเรื่องเริ่ม หรือช่วงต้นอาร์คแรก" autocomplete="off">
</div>
</div>

<div class="sec">
<div class="st"><b>2</b>คุณคือใคร</div>
<div class="fd">
<label class="l" for="bs-past">ก่อนหน้านี้คุณเป็นใคร</label>
<textarea id="bs-past" placeholder="เช่น นักศึกษาปีสาม นอนดึกเพราะติดซีรีส์กับเกม ขี้เล่นแต่ขี้กลัว"></textarea>
<p class="h">อาชีพ วัยโดยประมาณ นิสัย และสิ่งที่ชอบดูหรือเล่น</p>
</div>
<div class="fd">
<div class="l">รู้เนื้อเรื่องแค่ไหน</div>
<div class="seg">
<label><input type="radio" name="know" value="ไม่รู้เนื้อเรื่องเลย">ไม่รู้เลย</label>
<label><input type="radio" name="know" value="รู้คร่าวๆ" checked>รู้คร่าวๆ</label>
<label><input type="radio" name="know" value="รู้ดี">รู้ดี</label>
<label><input type="radio" name="know" value="รู้ทั้งหมดรวมถึงตอนจบ">รู้ถึงจบ</label>
</div>
</div>
<div class="fd">
<label class="l" for="bs-upto">ดู อ่าน หรือเล่นถึงตรงไหน (ไม่บังคับ)</label>
<input type="text" id="bs-upto" autocomplete="off">
</div>
</div>

<div class="sec">
<div class="st"><b>3</b>เข้าไปแบบไหน</div>
<div class="modes" id="bs-mode">
<label><input type="radio" name="mode" value="self" checked><span class="mk"></span><span><strong>เป็นตัวเอง</strong><small>หลุดเข้าไปทั้งอย่างนี้</small></span></label>
<label><input type="radio" name="mode" value="role"><span class="mk"></span><span><strong>สวมบทตัวละครในเรื่อง</strong><small>ได้ร่างของเขา แต่จิตใจยังเป็นคุณ</small></span></label>
<label><input type="radio" name="mode" value="oc"><span class="mk"></span><span><strong>ตัวละครของฉันเอง (OC)</strong><small>คนใหม่ในโลกนั้น แกนในยังเป็นคุณ</small></span></label>
</div>

<div class="extra" id="bs-x-role">
<p class="et">ตัวละครที่จะสวมบท</p>
<div class="fd"><label class="l" for="bs-role">ชื่อตัวละคร</label><input type="text" id="bs-role" autocomplete="off"></div>
</div>
<div class="extra" id="bs-x-oc">
<p class="et">รายละเอียด OC</p>
<div class="grid">
<div class="fd"><label class="l" for="bs-ocname">ชื่อ</label><input type="text" id="bs-ocname" autocomplete="off"></div>
<div class="fd"><label class="l" for="bs-oclook">หน้าตา</label><input type="text" id="bs-oclook" autocomplete="off"></div>
<div class="fd"><label class="l" for="bs-ocpow">พลังหรือความสามารถ</label><input type="text" id="bs-ocpow" autocomplete="off"></div>
<div class="fd"><label class="l" for="bs-ocorg">ที่มาในโลกนั้น</label><input type="text" id="bs-ocorg" autocomplete="off"></div>
</div>
</div>
</div>

<div class="note"><strong>ก่อนเริ่มเล่น</strong>
<ul>
<li>ช่อง persona ของ SillyTavern ให้เว้นว่างหรือใส่แค่ชื่อ ข้อมูลตัวตนกรอกที่ฟอร์มนี้แทน</li>
<li>ถ้ามีลอบุ๊คของเรื่องที่จะเล่น ให้เปิดใช้ไว้ จะเล่นได้แม่นขึ้น</li>
<li>เว็กเตอร์จะอยู่เป็นหน้าต่างลอยบนจอ ลากย้ายหรือย่อเก็บได้</li>
</ul></div>

<p class="err" id="bs-err" role="alert"></p>
<button class="go" id="bs-go" type="button">เริ่มเล่น</button>
</div>

<div class="panel done" id="bs-done">
<div class="hd"><div><h2>ใส่ลงช่องแชทแล้ว</h2><p class="sub" id="bs-doneMsg">กดส่งข้อความในช่องแชทเพื่อให้ AI จำข้อมูลนี้และเปิดฉากให้</p></div><span class="chip"><i></i>พร้อมส่ง</span></div>
<textarea id="bs-copy" readonly style="display:none;width:100%;min-height:150px;margin:10px 0;padding:10px;box-sizing:border-box;background:#0d0d10;color:inherit;border:1px solid #555;font:inherit"></textarea>
<button class="go" id="bs-again" type="button">ใส่ลงช่องแชทอีกครั้ง</button>
</div>`;

const ctx = () => SillyTavern.getContext();
const log = (...a) => console.log('[Vector System]', ...a);

// ---------- ตั้งค่า ----------

function settings() {
    const store = ctx().extensionSettings;
    store[MODULE] = Object.assign({}, DEFAULTS, store[MODULE]);
    if (!store[MODULE].faceUrls) store[MODULE].faceUrls = {};
    return store[MODULE];
}
const saveSettings = () => ctx().saveSettingsDebounced();

// ---------- regex: ซ่อนบล็อก SYS ในแชท และตัดของเก่าออกจากพรอมท์ ----------

const SYS_PATTERN = '/<SYS>[\\s\\S]*?(?:<\\/SYS>|$)/gi'; // รวมตอนที่ยังสตรีมไม่จบ

function ensureRegex() {
    const store = ctx().extensionSettings;
    if (!Array.isArray(store.regex)) store.regex = [];
    const common = { trimStrings: [], placement: [2], disabled: false, runOnEdit: false, substituteRegex: 0, maxDepth: null, findRegex: SYS_PATTERN, replaceString: '' };
    const wanted = [
        // แสดงผลเท่านั้น: ข้อความจริงยังมีบล็อกอยู่ ส่วนเสริมอ่านจากตรงนั้น
        { ...common, id: 'vector-system-hide-sys', scriptName: 'เว็กเตอร์: ซ่อนบล็อก SYS ในแชท', markdownOnly: true, promptOnly: false, minDepth: null },
        // ส่งเข้าพรอมท์: ตัดบล็อกของข้อความเก่า (ลึกตั้งแต่ 3) เพื่อประหยัดโทเคน
        { ...common, id: 'vector-system-trim-sys', scriptName: 'เว็กเตอร์: ตัดบล็อก SYS เก่าออกจากพรอมท์', markdownOnly: false, promptOnly: true, minDepth: 3 },
    ];
    let changed = false;
    for (const w of wanted) {
        if (!store.regex.some(r => r.id === w.id)) { store.regex.push(w); changed = true; }
    }
    if (changed) saveSettings();
}

// ---------- ส่งข้อมูลตั้งต้นของ {{user}} ให้โมเดลเป็นระยะ ----------

function buildBlock(d) {
    const lines = ['[ข้อมูลตั้งต้นของฉัน ก่อนเริ่มเล่น: AI ต้องจำและใช้ตลอดการเล่น]'];
    if (d.story) lines.push('เรื่องที่เข้าไป: ' + d.story);
    if (d.startPoint) lines.push('เริ่มตรงไหนของเนื้อเรื่อง: ' + d.startPoint);
    if (d.past) lines.push('ตัวตนเดิมก่อนหลุดเข้ามา: ' + d.past);
    // วิธีเข้าเรื่องที่ไม่มีความรู้จากนอกโลก (knows: false) ไม่ส่งบรรทัดนี้
    if (d.knows !== false) {
        let know = 'รู้เนื้อเรื่อง: ' + (d.know || 'ไม่ระบุ');
        if (d.knowUpto) know += ' (ถึงตรงไหน: ' + d.knowUpto + ')';
        lines.push(know);
    }
    if (d.modeText) {
        lines.push('วิธีเข้าเรื่อง: ' + d.modeText + (d.mode === 'role' ? ' ' + (d.roleName || '') : ''));
    } else if (d.mode === 'self') {
        lines.push('วิธีเข้าเรื่อง: เข้าไปเป็นตัวเอง');
    } else if (d.mode === 'role') {
        lines.push('วิธีเข้าเรื่อง: สวมบทตัวละคร ' + (d.roleName || ''));
    } else if (d.mode === 'oc' && d.oc) {
        lines.push('วิธีเข้าเรื่อง: ตัวละครของผู้เล่นเอง (OC)');
        if (d.oc.name) lines.push('  ชื่อ: ' + d.oc.name);
        if (d.oc.look) lines.push('  หน้าตา: ' + d.oc.look);
        if (d.oc.power) lines.push('  พลังหรือความสามารถ: ' + d.oc.power);
        if (d.oc.origin) lines.push('  ที่มาในโลกนั้น: ' + d.oc.origin);
    }
    // ช่องเพิ่มเติมที่การ์ดกำหนดเอง
    (d.extra || []).forEach(x => lines.push(x.label + ': ' + x.value));
    return lines.join('\n');
}

// ใส่ข้อมูลตั้งต้นลงช่องพิมพ์แชท ผู้เล่นกดส่งเองหนึ่งครั้ง ข้อมูลจึงเป็นข้อความจริงในประวัติแชท
// ส่วนเสริมอื่น (เช่น ธีมที่คุมช่องพิมพ์) อาจเขียนทับค่า จึงตรวจซ้ำและแจ้งถ้าใส่ไม่สำเร็จ
function putInChatBox(d, onFail) {
    const box = document.getElementById('send_textarea');
    const text = buildBlock(d);
    if (!box) { onFail(text, 'หาช่องแชท (#send_textarea) ไม่เจอ'); return; }
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    const apply = () => {
        if (setter && setter.set) setter.set.call(box, text); else box.value = text;
        box.dispatchEvent(new Event('input', { bubbles: true }));
    };
    apply();
    box.focus();
    box.scrollIntoView({ block: 'nearest' });
    // ตรวจซ้ำ: ถ้ามีอะไรเขียนทับ ใส่ใหม่หนึ่งครั้ง แล้วถ้ายังไม่ติดให้แสดงข้อความให้คัดลอกเอง
    setTimeout(() => {
        if (box.value === text) return;
        console.warn('[Vector System] ช่องแชทถูกเขียนทับเป็น:', JSON.stringify(box.value));
        apply();
        setTimeout(() => {
            if (box.value !== text) onFail(text, 'มีส่วนเสริมหรือสคริปต์อื่นเขียนทับช่องแชทเป็น "' + box.value.slice(0, 40) + '"');
        }, 600);
    }, 400);
}

// รุ่นก่อนหน้าเคยแทรกข้อมูลเข้าพรอมท์เป็นระยะ ล้างช่องแทรกเก่าทิ้งเพื่อไม่ให้ข้อมูลซ้ำ
function clearOldInjection() {
    try { ctx().setExtensionPrompt(PROMPT_ID, '', 1, 1, false, 0); } catch (e) { /* ไม่มีก็ไม่เป็นไร */ }
}

// ---------- ฟอร์มข้อความแรก ----------

function scanForms() {
    document.querySelectorAll('#chat .mes .mes_text').forEach(box => {
        if (box.querySelector('#bs')) return;
        if (!box.textContent.includes(SETUP_MARKER)) return;
        mountForm(box);
    });
}

// ---------- ฟอร์มเฉพาะการ์ด ----------
// การ์ดกำหนดได้ที่ data.extensions.vector_system.form ถ้าไม่กำหนดจะได้ฟอร์มกลางตามเดิม

function cardExt() {
    const c = ctx();
    const ch = c.characters && c.characters[c.characterId];
    const ext = ch && ch.data && ch.data.extensions;
    return (ext && ext.vector_system) || {};
}
const cardForm = () => cardExt().form || null;
// ธีมหน้าต่างลอยของการ์ด (data.extensions.vector_system.window) การ์ดที่ไม่กำหนดจะได้หน้าตาเดิม
const cardWindow = () => cardExt().window || {};

function applyTheme() {
    let style = document.getElementById('vector-card-theme');
    if (!style) {
        style = el('style');
        style.id = 'vector-card-theme';
        document.head.appendChild(style);
    }
    const css = cardWindow().css || '';
    if (style.textContent !== css) style.textContent = css;
}

const fieldId = (key) => 'bs-f-' + key;

function buildField(f) {
    const wrap = el('div', 'fd');
    const label = el('label', 'l', f.label);
    label.htmlFor = fieldId(f.key);
    let input;
    if (f.type === 'select') {
        input = el('select');
        input.append(new Option(f.placeholder || 'ให้ผู้ดำเนินเรื่องเลือก', ''));
        (f.options || []).forEach(o => input.append(new Option(o, o)));
    } else {
        input = el(f.type === 'textarea' ? 'textarea' : 'input');
        if (input.tagName === 'INPUT') input.type = 'text';
        input.placeholder = f.placeholder || '';
        input.autocomplete = 'off';
    }
    input.id = fieldId(f.key);
    wrap.append(label, input);
    return wrap;
}

function customizeForm(box, cfg) {
    const root = box.querySelector('#bs');
    const q = (s) => root.querySelector(s);
    const form = q('#bs-form');
    const sections = form.querySelectorAll('.sec');
    if (cfg.title) q('#bs-form h2').textContent = cfg.title;
    if (cfg.subtitle) q('#bs-form .sub').textContent = cfg.subtitle;

    // ชื่อเรื่องตายตัว: ซ่อนช่อง
    if (cfg.story) {
        q('#bs-story').value = cfg.story;
        q('#bs-story').closest('.fd').style.display = 'none';
    }
    // จุดเริ่มเป็นตัวเลือก
    if (cfg.startOptions) {
        q('#bs-when').closest('.fd').replaceWith(buildField({ key: 'start', label: 'จุดเริ่ม', type: 'select', options: cfg.startOptions }));
        q('#' + fieldId('start')).id = 'bs-when';
        sections[0].querySelector('label[for="' + fieldId('start') + '"]').htmlFor = 'bs-when';
        sections[0].querySelector('.st').lastChild.textContent = 'จุดเริ่มเรื่อง';
    }
    // วิธีเข้าเรื่องตามที่การ์ดกำหนด
    if (cfg.modes) {
        const list = q('#bs-mode');
        list.replaceChildren(...cfg.modes.map((m, i) => {
            const label = el('label');
            const radio = el('input');
            Object.assign(radio, { type: 'radio', name: 'mode', value: m.value, checked: i === 0 });
            const text = el('span');
            text.append(el('strong', '', m.label), el('small', '', m.hint || ''));
            label.append(radio, el('span', 'mk'), text);
            return label;
        }));
    }
    if (cfg.ocFields === false) q('#bs-x-oc').remove();
    // ช่องเพิ่มเติม
    if (cfg.fields && cfg.fields.length) {
        const sec = el('div', 'sec');
        const st = el('div', 'st');
        st.append(el('b', '', String(sections.length + 1)), cfg.fieldsTitle || 'รายละเอียดเพิ่มเติม');
        sec.append(st, ...cfg.fields.map(buildField));
        sections[sections.length - 1].after(sec);
    }
    const note = q('.note ul');
    if (cfg.notes && note) note.replaceChildren(...cfg.notes.map(n => el('li', '', n)));
    if (cfg.css) root.prepend(el('style', '', cfg.css));
    // เนื้อหาแนะนำโลก (HTML จากการ์ด) ต้องผ่าน DOMPurify ของ SillyTavern ก่อนเสมอ
    const purify = SillyTavern.libs && SillyTavern.libs.DOMPurify;
    if (cfg.introHtml && purify) {
        const intro = el('div', 'intro');
        intro.innerHTML = purify.sanitize(cfg.introHtml, { FORCE_BODY: true });
        root.prepend(intro);
    }
}

function mountForm(box) {
    box.innerHTML = '<div id="bs">' + FORM_HTML + '</div>';
    const cfg = cardForm() || {};
    customizeForm(box, cfg);
    const q = (id) => box.querySelector('#' + id);
    const modeCfg = () => (cfg.modes || []).find(m => m.value === checked('mode')) || {};
    const val = (id) => q(id).value.trim();
    const checked = (name) => { const e = box.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; };
    const pick = (name, value) => { const e = box.querySelector('input[name="' + name + '"][value="' + value + '"]'); if (e) e.checked = true; };

    const syncMode = () => {
        const m = checked('mode');
        q('bs-x-role').classList.toggle('on', m === 'role');
        if (q('bs-x-oc')) q('bs-x-oc').classList.toggle('on', m === 'oc');
        // ซ่อนช่องตัวตนเดิมและความรู้เนื้อเรื่อง เมื่อวิธีเข้าเรื่องนั้นไม่มีความรู้จากนอกโลก
        const hide = modeCfg().knows === false;
        [q('bs-past').closest('.fd'), q('bs-upto').closest('.fd'), box.querySelector('input[name="know"]').closest('.fd')]
            .forEach(e => { e.style.display = hide ? 'none' : ''; });
    };
    q('bs-mode').addEventListener('change', syncMode);

    // ถ้าเคยบันทึกแล้ว เติมข้อมูลเดิมกลับเข้าฟอร์ม ใช้แก้ไขภายหลังได้
    const saved = ctx().chatMetadata && ctx().chatMetadata[SETUP_KEY];
    if (saved) {
        q('bs-story').value = saved.story || '';
        q('bs-past').value = saved.past || '';
        q('bs-upto').value = saved.knowUpto || '';
        q('bs-when').value = saved.startPoint || '';
        pick('know', saved.know);
        pick('mode', saved.mode);
        q('bs-role').value = saved.roleName || '';
        (saved.extra || []).forEach(x => { if (q(fieldId(x.key))) q(fieldId(x.key)).value = x.value; });
        if (saved.oc && q('bs-ocname')) {
            q('bs-ocname').value = saved.oc.name || '';
            q('bs-oclook').value = saved.oc.look || '';
            q('bs-ocpow').value = saved.oc.power || '';
            q('bs-ocorg').value = saved.oc.origin || '';
        }
        q('bs-go').textContent = 'บันทึกการแก้ไข';
    }
    syncMode();

    function collect() {
        const m = checked('mode');
        const d = { story: val('bs-story'), past: val('bs-past'), know: checked('know'), knowUpto: val('bs-upto'), mode: m, startPoint: val('bs-when') };
        if (m === 'role') d.roleName = val('bs-role');
        if (m === 'oc' && q('bs-ocname')) d.oc = { name: val('bs-ocname'), look: val('bs-oclook'), power: val('bs-ocpow'), origin: val('bs-ocorg') };
        const mc = modeCfg();
        if (mc.text) d.modeText = mc.text;
        if (mc.knows === false) Object.assign(d, { knows: false, past: '', know: '', knowUpto: '' });
        if (cfg.fields) {
            d.extra = cfg.fields.map(f => ({ key: f.key, label: f.label, value: val(fieldId(f.key)) })).filter(x => x.value);
        }
        return d;
    }
    function check(d) {
        if (!d.story) return 'ใส่ชื่อเรื่องที่จะเข้าไปก่อน';
        if (d.mode === 'role' && !d.roleName) return 'ใส่ชื่อตัวละครที่จะสวมบท';
        if (d.mode === 'oc' && d.oc && !d.oc.name) return 'ใส่ชื่อ OC ก่อน';
        return '';
    }

    // ใส่ลงช่องแชทไม่สำเร็จ: แสดงข้อความในกล่องให้คัดลอกไปวางเอง
    const showFallback = (text, why) => {
        console.error('[Vector System]', why);
        q('bs-form').style.display = 'none';
        q('bs-done').classList.add('on');
        q('bs-doneMsg').textContent = why + ' คัดลอกข้อความด้านล่างไปวางในช่องแชทแล้วกดส่งได้เลย';
        const ta = q('bs-copy');
        ta.value = text;
        ta.style.display = 'block';
        ta.onclick = () => { ta.select(); try { navigator.clipboard.writeText(text); } catch (e) { /* เลือกข้อความไว้ให้คัดลอกเอง */ } };
    };

    q('bs-go').addEventListener('click', async () => {
        const err0 = q('bs-err');
        err0.style.color = '';
        try {
            const d = collect(), err = check(d);
            err0.textContent = err;
            if (err) return;
            const c = ctx();
            // เก็บไว้กับแชทเพื่อเติมกลับเข้าฟอร์มภายหลัง (ไม่ได้ส่งให้โมเดลเอง)
            try {
                c.chatMetadata[SETUP_KEY] = d;
                await (c.saveMetadata || c.saveMetadataDebounced)();
            } catch (e) { console.error('[Vector System] บันทึกไม่ได้', e); }
            q('bs-form').style.display = 'none';
            q('bs-done').classList.add('on');
            putInChatBox(d, showFallback);
        } catch (e) {
            console.error('[Vector System] กดเริ่มเล่นแล้วผิดพลาด', e);
            err0.textContent = 'เกิดข้อผิดพลาด: ' + (e && e.message ? e.message : e);
        }
    });
    q('bs-again').addEventListener('click', () => {
        try { putInChatBox(collect(), showFallback); } catch (e) { q('bs-doneMsg').textContent = 'เกิดข้อผิดพลาด: ' + e.message; }
    });
}

// ---------- หน้าต่างลอยของเว็กเตอร์ ----------

let layer = null;
const faceCache = {}; // ผลตรวจรูปแต่ละสีหน้า: URL หรือ null
const EYE = '#f0b64a', GOLD = '#e9d8a6';

// หน้าตาของรูปจำลอง ใช้ตอนที่ยังไม่มีรูปจริง (b = คิ้ว, e = ตา, m = ปาก)
const FACE_PARTS = {
    normal: { b: ['', ''], e: 'r', m: '<path d="M54 78h12"/>' },
    smile: { b: ['', ''], e: 'r', m: '<path d="M52 75q8 8 16 0"/>' },
    smirk: { b: ['M42 50h12', 'M66 45l12-3'], e: 'r', m: '<path d="M53 78q8 1 14-4"/>' },
    laugh: { b: ['', ''], e: 'a', m: '<path d="M50 74h20q-2 11-10 11t-10-11z" fill="#7a2d3a"/>' },
    surprised: { b: ['M43 43h10', 'M67 43h10'], e: 'o', m: '<ellipse cx="60" cy="79" rx="4" ry="5" fill="#7a2d3a"/>' },
    worried: { b: ['M42 52L54 46', 'M66 46L78 52'], e: 'r', m: '<path d="M52 80q4-4 8 0t8 0"/>' },
    serious: { b: ['M42 47L54 52', 'M66 52L78 47'], e: 'r', m: '<path d="M52 79h16"/>' },
    sad: { b: ['M42 53L54 47', 'M66 47L78 53'], e: 'r', m: '<path d="M52 82q8-8 16 0"/>' },
    wink: { b: ['', ''], e: 'a', m: '<path d="M52 76q8 7 18-2"/>' },
    scheming: { b: ['M42 47L54 52', 'M66 50L78 43'], e: 'r', m: '<path d="M48 74q12 12 26-2z" fill="#7a2d3a"/>' },
    smug: { b: ['M42 49h12', 'M66 46h12'], e: 'a', m: '<path d="M52 77q10 4 17-4"/>' },
    thinking: { b: ['M42 50h12', 'M66 44l12-2'], e: 'r', m: '<path d="M56 79h10"/>' },
    bored: { b: ['M42 51h12', 'M66 51h12'], e: 'r', m: '<path d="M53 80h14"/>' },
    annoyed: { b: ['M42 49L54 52', 'M66 52h12'], e: 'r', m: '<path d="M52 81q6-4 14-1"/>' },
    angry: { b: ['M42 44L55 54', 'M65 54L78 44'], e: 'r', m: '<path d="M50 82q10-9 20 0z" fill="#7a2d3a"/>' },
    flustered: { b: ['M42 48L54 45', 'M66 45L78 48'], e: 'o', m: '<path d="M51 79q3-4 6 0t6 0t6 0"/>' },
};

// แยกบล็อก <SYS> เป็นรายการแต่ละชนิด
function parseSys(text) {
    const block = /<SYS>([\s\S]*?)<\/SYS>/i.exec(text || '');
    if (!block) return null;
    const out = { vector: [], info: [], notice: [], alert: [] };
    const item = /<(VECTOR|INFO|NOTICE|ALERT)([^>]*)>([\s\S]*?)<\/\1>/gi;
    let m;
    while ((m = item.exec(block[1]))) {
        const kind = m[1].toLowerCase(), attrs = m[2], body = m[3].trim();
        if (kind === 'vector') {
            const face = (/face\s*=\s*"?(\w+)/i.exec(attrs) || [])[1] || 'normal';
            out.vector.push({ face: face.toLowerCase(), text: body });
        } else if (kind === 'info') {
            const title = (/title\s*=\s*"?([^">]+)/i.exec(attrs) || [])[1] || 'ข้อมูล';
            out.info.push({ title: title.trim(), text: body });
        } else {
            out[kind].push({ text: body });
        }
    }
    return out;
}

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

// หารูปสีหน้า: ลิงก์ที่ตั้งไว้ในหน้าตั้งค่า ถ้าไม่มีใช้ assets/faces/<ชื่อ>.png ถ้าไม่มีเลยใช้รูปจำลอง
// โหลดพลาด (เน็ตมือถือสะดุด) จะลองซ้ำอีกครั้ง และจำว่าพลาดแค่ 10 วินาที ไม่ใช่ตลอดไป
const facePending = {}, faceFailAt = {};
function resolveFace(face) {
    if (faceCache[face]) return Promise.resolve(faceCache[face]);
    if (facePending[face]) return facePending[face];
    if (faceFailAt[face] && Date.now() - faceFailAt[face] < 10000) return Promise.resolve(null);
    const url = settings().faceUrls[face] || BASE + 'assets/faces/' + face + '.png';
    const tryLoad = () => new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
    });
    facePending[face] = tryLoad()
        .then(ok => ok || new Promise(r => setTimeout(r, 1000)).then(tryLoad))
        .then(ok => {
            delete facePending[face];
            if (ok) { faceCache[face] = url; delete faceFailAt[face]; return url; }
            faceFailAt[face] = Date.now();
            console.warn('[Vector System] โหลดรูปสีหน้าไม่ได้:', url);
            return null;
        });
    return facePending[face];
}

function eyesSvg(kind) {
    if (kind === 'a') return '<path d="M43 64q5-9 10 0M67 64q5-9 10 0" stroke="' + EYE + '" stroke-width="3" fill="none"/>';
    if (kind === 'o') return '<circle cx="48" cy="62" r="6" fill="' + EYE + '"/><circle cx="72" cy="62" r="6" fill="' + EYE + '"/><circle cx="50" cy="60" r="2" fill="#fff"/><circle cx="74" cy="60" r="2" fill="#fff"/>';
    return '<rect x="43" y="55" width="10" height="14" rx="2" fill="' + EYE + '"/><rect x="67" y="55" width="10" height="14" rx="2" fill="' + EYE + '"/><rect x="46" y="57" width="3" height="3" fill="#fff"/><rect x="70" y="57" width="3" height="3" fill="#fff"/>';
}

function placeholderSvg(face) {
    const f = FACE_PARTS[face] || FACE_PARTS.normal;
    const brows = (f.b[0] ? '<path d="' + f.b[0] + '"/>' : '') + (f.b[1] ? '<path d="' + f.b[1] + '"/>' : '');
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<path d="M14 120c2-26 18-36 46-36s44 10 46 36z" fill="#1b1820"/>' +
        '<path d="M40 88q20 14 40 0" stroke="#8f2435" stroke-width="5" fill="none"/>' +
        '<polygon points="60,100 66,103 66,110 60,113 54,110 54,103" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' +
        '<circle cx="60" cy="62" r="32" fill="#f3dfd6"/>' +
        '<path d="M26 62C24 30 46 22 60 22s36 8 34 40c-6-14-14-22-34-22S32 48 26 62z" fill="#2a2433"/>' +
        '<polygon points="44,6 44,24 49,20 52,28 55,27 52,19 58,19" fill="#2a2433" stroke="#7b5ca8" stroke-width="1"/>' +
        '<ellipse cx="62" cy="12" rx="22" ry="5" fill="none" stroke="' + GOLD + '" stroke-width="2.5"/>' +
        eyesSvg(f.e) +
        '<g stroke="#4b5d78" stroke-width="2.5" stroke-linecap="round" fill="none">' + brows + f.m + '</g></svg>';
}

// ใส่รูปสีหน้าลงทั้งตัวใหญ่และตราตอนย่อ: ใส่รูปจำลองก่อน แล้วสลับเป็นรูปจริงถ้ามี
function setFace(cp, mini, face) {
    const key = FACE_PARTS[face] ? face : 'normal';
    cp.dataset.face = key;
    const fallback = placeholderSvg(key);
    cp.innerHTML = fallback;
    mini.innerHTML = fallback;
    resolveFace(key).then(url => {
        if (!url || cp.dataset.face !== key) return;
        const html = '<img alt="" src="' + escAttr(url) + '">';
        cp.innerHTML = html;
        mini.innerHTML = html;
    });
}

const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// พิมพ์ข้อความทีละตัว ข้อความยาวจะพิมพ์ทีละหลายตัวเพื่อไม่ให้รอนาน
function typeInto(box, text) {
    clearInterval(box._t);
    box._full = text;
    if (reduceMotion()) { box.textContent = text; box.classList.remove('typing'); return; }
    const step = Math.max(1, Math.ceil(text.length / 100));
    let i = 0;
    box.textContent = '';
    box.classList.add('typing');
    box._t = setInterval(() => {
        i += step;
        box.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(box._t); box.classList.remove('typing'); }
    }, 26);
}

function ensureLayer() {
    if (layer && document.body.contains(layer)) return layer;
    layer = document.createElement('div');
    layer.id = 'vector-layer';
    layer.setAttribute('popover', 'manual'); // อยู่ top layer ของเบราว์เซอร์ ทับทุกอย่างไม่ว่าธีมตั้ง z-index เท่าไร
    document.body.appendChild(layer);
    applyPos();
    raiseLayer();
    return layer;
}

// ยก/เปิดชั้นหน้าต่างขึ้น top layer (เรียกซ้ำเพื่อให้อยู่เหนือป๊อปอัปที่เพิ่งเปิด) ถ้าเบราว์เซอร์ไม่รองรับจะใช้ z-index เดิม
function raiseLayer() {
    if (!layer || typeof layer.showPopover !== 'function') return;
    try {
        if (layer.matches(':popover-open')) layer.hidePopover();
        layer.showPopover();
    } catch (e) { /* ใช้ z-index สำรอง */ }
}

// ตำแหน่งตั้งต้น: วางเหนือแถบพิมพ์แชทพอดี จะไม่บังช่องพิมพ์หรือปุ่มส่ง (คำนวณจากความสูงจริงของแถบ)
function dockBottom() {
    const tops = ['send_form', 'form_sheld']
        .map(id => document.getElementById(id))
        .filter(Boolean)
        .map(e => e.getBoundingClientRect())
        .filter(r => r.height > 0 && r.top > window.innerHeight * 0.3)
        .map(r => r.top);
    if (!tops.length) return null;
    return Math.max(10, Math.round(window.innerHeight - Math.min(...tops) + 10));
}

function applyPos() {
    if (!layer) return;
    const pos = settings().pos;
    layer.style.left = pos ? pos.left + 'px' : '';
    layer.style.top = pos ? pos.top + 'px' : '';
    layer.style.right = pos ? 'auto' : '';
    if (pos) { layer.style.bottom = 'auto'; return; }
    const b = dockBottom();
    layer.style.bottom = b != null ? b + 'px' : '';
}

// หน้าต่างเว็กเตอร์: ตัวใหญ่โผล่เหนือกรอบ พูดได้หลายช่วง กดถัดไปเพื่อเปลี่ยนสีหน้าและข้อความ
function buildVector(lines) {
    let page = 0;
    const w = el('div', 'win vector boot');
    w.innerHTML =
        '<div class="cp"></div><div class="pts"></div>' +
        '<div class="chip" title="ขยาย"><div class="mini"></div><i class="dot"></i></div>' +
        '<div class="fr"><div class="in">' +
        '<div class="hd"><span class="ttl"><span class="nm">เว็กเตอร์</span><span class="sub">SYSTEM ASSISTANT</span></span><span class="sp"></span><span class="no">No. 001</span><button class="mnb" aria-label="ย่อหน้าต่าง">–</button></div>' +
        '<div class="bd"><div class="tx"></div></div>' +
        '<div class="ft"><span class="pgs"></span><button class="go">ถัดไป</button></div>' +
        '</div></div>';
    const q = (s) => w.querySelector(s);
    if (cardWindow().name) q('.nm').textContent = cardWindow().name;
    if (cardWindow().sub) q('.sub').textContent = cardWindow().sub;
    const cp = q('.cp'), mini = q('.mini'), tx = q('.tx'), pgs = q('.pgs'), next = q('.go'), ft = q('.ft'), hd = q('.hd'), pts = q('.pts');

    // ผงทองลอยขึ้นรอบตัว
    for (let k = 0; k < 6; k++) {
        const p = el('i', 'pt');
        p.style.left = (16 + Math.random() * 80) + 'px';
        p.style.animationDelay = (Math.random() * 4.2) + 's';
        p.style.setProperty('--dx', (Math.random() * 14 - 7) + 'px');
        pts.append(p);
    }

    // โหลดรูปของทุกหน้าไว้ล่วงหน้า ตอนกดถัดไปจะได้ขึ้นทันที
    lines.forEach(l => resolveFace(FACE_PARTS[l.face] ? l.face : 'normal'));

    function draw(animate) {
        setFace(cp, mini, lines[page].face);
        if (animate) { cp.classList.remove('glitch'); void cp.offsetWidth; cp.classList.add('glitch'); }
        typeInto(tx, lines[page].text);
        pgs.textContent = lines.map((_, k) => (k === page ? '◆' : '◇')).join(' ');
        next.disabled = page >= lines.length - 1;
        ft.style.display = lines.length > 1 ? '' : 'none';
    }
    next.onclick = () => { if (page < lines.length - 1) { page++; draw(true); } };
    tx.onclick = () => { clearInterval(tx._t); tx.textContent = tx._full; tx.classList.remove('typing'); };
    q('.mnb').onclick = () => w.classList.add('min');
    q('.chip').onclick = () => w.classList.remove('min');

    // ลากย้ายทั้งกลุ่มหน้าต่างจากแถบหัว แล้วจำตำแหน่งไว้
    hd.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('button')) return;
        const r = layer.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
        const move = (e) => {
            const left = Math.min(Math.max(0, e.clientX - dx), window.innerWidth - 60);
            const top = Math.min(Math.max(0, e.clientY - dy), window.innerHeight - 40);
            settings().pos = { left, top };
            applyPos();
        };
        const up = () => {
            document.removeEventListener('pointermove', move);
            document.removeEventListener('pointerup', up);
            saveSettings();
        };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
    });

    draw(false);
    return w;
}

// การ์ดข้อมูล (info) และเตือนอันตราย (alert)
function buildCard(kind, title, sub, text) {
    const w = el('div', 'win card ' + kind);
    w.innerHTML =
        '<div class="fr"><div class="in">' +
        '<div class="hd"><span class="ttl"><span class="nm"></span><span class="sub"></span></span><span class="sp"></span><button class="cls">ปิด</button></div>' +
        '<div class="bd"><div class="tx"></div></div></div></div>';
    w.querySelector('.nm').textContent = title;
    w.querySelector('.sub').textContent = sub;
    w.querySelector('.tx').textContent = text;
    w.querySelector('.cls').onclick = () => w.remove();
    return w;
}

// แจ้งเตือนทั่วไป: แถบทองเส้นบางหดลงตามเวลาที่จะหายไป
function buildNotice(text, seconds) {
    const w = el('div', 'win notice');
    w.innerHTML = '<div class="fr"><div class="in"><span></span><i class="bar"></i></div></div>';
    w.querySelector('span').textContent = text;
    w.querySelector('.bar').style.animationDuration = seconds + 's';
    return w;
}

// quiet = ไม่เด้งแจ้งเตือนซ้ำตอนโหลดแชท
function render(data, quiet) {
    ensureLayer();
    applyTheme();
    layer.replaceChildren();
    if (!data || !settings().enabled) return;
    // column-reverse: ตัวที่ใส่ก่อนอยู่ล่างสุด จึงใส่เว็กเตอร์ก่อน
    if (data.vector.length) layer.append(buildVector(data.vector));
    data.info.forEach(i => layer.append(buildCard('info', i.title, cardWindow().infoSub || 'WORLD NOTE', i.text)));
    data.alert.forEach(a => layer.append(buildCard('alert', 'เตือนอันตราย', cardWindow().alertSub || 'DANGER', a.text)));
    raiseLayer();
    if (!quiet) {
        const secs = Math.max(1, Number(settings().noticeSeconds) || 7);
        data.notice.forEach(n => {
            const t = buildNotice(n.text, secs);
            layer.append(t);
            setTimeout(() => t.remove(), secs * 1000);
        });
    }
}

function showMessage(id, quiet) {
    const m = ctx().chat[id];
    if (!m || m.is_user || m.is_system) return;
    render(parseSys(m.mes), quiet);
}

// ---------- หน้าตั้งค่า ----------

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function mountSettings() {
    const s = settings();
    const faceRows = FACES.map(f =>
        '<label class="vector-row"><span>' + f + '</span><input type="text" class="text_pole vector-face-url" data-face="' + f +
        '" placeholder="ว่างไว้ = assets/faces/' + f + '.png" value="' + escAttr(s.faceUrls[f] || '') + '"></label>').join('');
    const html = `
<div class="vector-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header"><b>Vector System</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
    <div class="inline-drawer-content">
      <label class="checkbox_label"><input type="checkbox" id="vector_enabled"><span>เปิดใช้งาน (หน้าต่างเว็กเตอร์)</span></label>
      <label class="vector-row"><span>แจ้งเตือนทั่วไปหายเองใน (วินาที)</span><input type="number" class="text_pole" id="vector_notice" min="1" max="60"></label>
      <div class="vector-sub">รูปสีหน้าของเว็กเตอร์ (ลิงก์ หรือวางไฟล์ไว้ในโฟลเดอร์ assets/faces)</div>
      ${faceRows}
      <div class="menu_button" id="vector_reset_pos">รีเซ็ตตำแหน่งหน้าต่าง</div>
    </div>
  </div>
</div>`;
    $('#extensions_settings2').append(html);

    $('#vector_enabled').prop('checked', s.enabled).on('change', function () { settings().enabled = this.checked; saveSettings(); showLast(true); });
    $('#vector_notice').val(s.noticeSeconds).on('input', function () { settings().noticeSeconds = Number(this.value) || 7; saveSettings(); });
    $('.vector-face-url').on('input', function () {
        settings().faceUrls[this.dataset.face] = this.value.trim();
        Object.keys(faceCache).forEach(k => delete faceCache[k]);
        Object.keys(faceFailAt).forEach(k => delete faceFailAt[k]);
        saveSettings();
    });
    $('#vector_reset_pos').on('click', () => { settings().pos = null; saveSettings(); applyPos(); });
}

// ---------- เริ่มทำงาน ----------

function showLast(quiet) {
    const id = ctx().chat.length - 1;
    if (id >= 0) showMessage(id, quiet); else if (layer) layer.replaceChildren();
}

function onRendered(id) {
    if (Number(id) !== ctx().chat.length - 1) return;
    showMessage(Number(id), false);
}

// แก้ไขข้อความเสร็จ: วาดหน้าต่างใหม่จากข้อความที่แก้ (ไม่เด้งแจ้งเตือนซ้ำ)
function onEdited(id) {
    if (Number(id) !== ctx().chat.length - 1) return;
    showMessage(Number(id), true);
}

let scanQueued = false;
function scheduleScan() {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(() => { scanQueued = false; scanForms(); });
}

jQuery(async () => {
    try {
        const c = ctx();
        const ev = c.eventTypes || c.event_types;
        ensureRegex();
        mountSettings();
        clearOldInjection();
        c.eventSource.on(ev.CHARACTER_MESSAGE_RENDERED, onRendered);
        c.eventSource.on(ev.MESSAGE_SWIPED, onRendered);
        if (ev.MESSAGE_EDITED) c.eventSource.on(ev.MESSAGE_EDITED, onEdited);
        if (ev.MESSAGE_UPDATED) c.eventSource.on(ev.MESSAGE_UPDATED, onEdited);
        c.eventSource.on(ev.CHAT_CHANGED, () => { if (layer) layer.replaceChildren(); setTimeout(() => { scanForms(); showLast(true); }, 300); });
        // แถบพิมพ์เปลี่ยนความสูง (พิมพ์หลายบรรทัด เปิดคีย์บอร์ด) ให้หน้าต่างขยับตาม
        window.addEventListener('resize', applyPos);
        if (window.ResizeObserver) {
            const ro = new ResizeObserver(applyPos);
            ['send_form', 'form_sheld'].forEach(id => { const e = document.getElementById(id); if (e) ro.observe(e); });
        }
        new MutationObserver(scheduleScan).observe(document.getElementById('chat'), { childList: true, subtree: true });
        scanForms();
        showLast(true);
        log('พร้อมใช้งาน');
    } catch (e) {
        console.error('[Vector System] เริ่มทำงานไม่สำเร็จ', e);
    }
});
