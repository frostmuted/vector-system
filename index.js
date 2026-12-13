// Vector System: ส่วนเสริมสำหรับ SillyTavern
// ทำ 2 อย่าง: (1) แสดงฟอร์มตั้งต้นในข้อความแรก พอกดเริ่มจะใส่ข้อมูลลงช่องแชทให้ผู้เล่นกดส่งเอง
// (ข้อมูลจึงเป็นข้อความจริงในแชท AI จำได้ตลอด) (2) แสดงบล็อก <NOTICE> ท้ายข้อความของ AI เป็นป๊อปอัปแจ้งเตือนเล็กๆ
// คำพูดและท่าทางของเว็กเตอร์อยู่ในข้อความแชทปกติ ส่วนเสริมไม่ได้แสดงเป็นหน้าต่างหรือรูปอีกแล้ว (ตั้งแต่ 0.6.0)

const MODULE = 'vector_system';
const SETUP_KEY = 'vector_user_setup';    // คีย์ที่เก็บข้อมูลตั้งต้นใน chat metadata
const SETUP_MARKER = '[[VECTOR_SETUP]]';  // ข้อความแรกของการ์ดใส่ตัวนี้ ส่วนเสริมจะแทนด้วยฟอร์ม
const PROMPT_ID = 'vector_user_setup';    // ชื่อช่องแทรกพรอมท์ (รุ่นเก่าเคยใช้ ตอนนี้ใช้ล้างของเก่าเท่านั้น)
const DEFAULTS = { enabled: true, noticeSeconds: 7 };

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
<li>เว็กเตอร์จะพูดและทำท่าทางในแชทปกติ มีแต่คุณที่เห็นและได้ยินเขา</li>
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

// ---------- แจ้งเตือน ----------
// ข้อความของ AI ลงท้ายด้วยบล็อก <SYS><NOTICE>...</NOTICE></SYS> ได้ (regex ด้านบนซ่อนบล็อกนี้จากแชท)
// ส่วนเสริมอ่านบล็อกจากข้อความจริง แล้วแสดงแต่ละ NOTICE เป็นป๊อปอัปเล็กที่หายเอง

let layer = null;

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}

function parseNotices(text) {
    const block = /<SYS>([\s\S]*?)<\/SYS>/i.exec(text || '');
    if (!block) return [];
    const out = [];
    const item = /<NOTICE[^>]*>([\s\S]*?)<\/NOTICE>/gi;
    let m;
    while ((m = item.exec(block[1]))) {
        const body = m[1].trim();
        if (body) out.push(body);
    }
    return out;
}

function ensureLayer() {
    if (layer && document.body.contains(layer)) return layer;
    layer = document.createElement('div');
    layer.id = 'vector-layer';
    layer.setAttribute('popover', 'manual'); // อยู่ top layer ของเบราว์เซอร์ ทับทุกอย่างไม่ว่าธีมตั้ง z-index เท่าไร
    document.body.appendChild(layer);
    applyPos();
    return layer;
}

// ยกชั้นแจ้งเตือนขึ้น top layer (เรียกซ้ำเพื่อให้อยู่เหนือป๊อปอัปที่เพิ่งเปิด) ถ้าเบราว์เซอร์ไม่รองรับจะใช้ z-index เดิม
function raiseLayer() {
    if (!layer || typeof layer.showPopover !== 'function') return;
    try {
        if (layer.matches(':popover-open')) layer.hidePopover();
        layer.showPopover();
    } catch (e) { /* ใช้ z-index สำรอง */ }
}

// ตำแหน่ง: วางเหนือแถบพิมพ์แชทพอดี จะไม่บังช่องพิมพ์หรือปุ่มส่ง (คำนวณจากความสูงจริงของแถบ)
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
    const b = dockBottom();
    layer.style.bottom = b != null ? b + 'px' : '';
}

// แจ้งเตือน: แถบทองเส้นบางหดลงตามเวลาที่จะหายไป
function buildNotice(text, seconds) {
    const w = el('div', 'win notice');
    w.innerHTML = '<div class="fr"><div class="in"><span></span><i class="bar"></i></div></div>';
    w.querySelector('span').textContent = text;
    w.querySelector('.bar').style.animationDuration = seconds + 's';
    return w;
}

// quiet = ไม่เด้งแจ้งเตือนซ้ำตอนโหลดแชท
function showNotices(text, quiet) {
    if (quiet || !settings().enabled) return;
    const notes = parseNotices(text);
    if (!notes.length) return;
    ensureLayer();
    applyTheme();
    raiseLayer();
    const secs = Math.max(1, Number(settings().noticeSeconds) || 7);
    notes.forEach(n => {
        const t = buildNotice(n, secs);
        layer.append(t);
        setTimeout(() => t.remove(), secs * 1000);
    });
}

function showMessage(id, quiet) {
    const m = ctx().chat[id];
    if (!m || m.is_user || m.is_system) return;
    showNotices(m.mes, quiet);
}

// ---------- หน้าตั้งค่า ----------

function mountSettings() {
    const s = settings();
    const html = `
<div class="vector-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header"><b>Vector System</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
    <div class="inline-drawer-content">
      <label class="checkbox_label"><input type="checkbox" id="vector_enabled"><span>เปิดใช้งาน (ป๊อปอัปแจ้งเตือน)</span></label>
      <label class="vector-row"><span>แจ้งเตือนหายเองใน (วินาที)</span><input type="number" class="text_pole" id="vector_notice" min="1" max="60"></label>
    </div>
  </div>
</div>`;
    $('#extensions_settings2').append(html);
    $('#vector_enabled').prop('checked', s.enabled).on('change', function () { settings().enabled = this.checked; saveSettings(); });
    $('#vector_notice').val(s.noticeSeconds).on('input', function () { settings().noticeSeconds = Number(this.value) || 7; saveSettings(); });
}

// ---------- เริ่มทำงาน ----------

function onRendered(id) {
    if (Number(id) !== ctx().chat.length - 1) return;
    showMessage(Number(id), false);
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
        // แจ้งเตือนเด้งเฉพาะข้อความใหม่หรือสลับ swipe (แก้ข้อความหรือโหลดแชทไม่เด้งซ้ำ)
        c.eventSource.on(ev.CHARACTER_MESSAGE_RENDERED, onRendered);
        c.eventSource.on(ev.MESSAGE_SWIPED, onRendered);
        c.eventSource.on(ev.CHAT_CHANGED, () => { if (layer) layer.replaceChildren(); setTimeout(scanForms, 300); });
        // แถบพิมพ์เปลี่ยนความสูง (พิมพ์หลายบรรทัด เปิดคีย์บอร์ด) ให้ป๊อปอัปขยับตาม
        window.addEventListener('resize', applyPos);
        if (window.ResizeObserver) {
            const ro = new ResizeObserver(applyPos);
            ['send_form', 'form_sheld'].forEach(id => { const e = document.getElementById(id); if (e) ro.observe(e); });
        }
        new MutationObserver(scheduleScan).observe(document.getElementById('chat'), { childList: true, subtree: true });
        scanForms();
        log('พร้อมใช้งาน');
    } catch (e) {
        console.error('[Vector System] เริ่มทำงานไม่สำเร็จ', e);
    }
});
