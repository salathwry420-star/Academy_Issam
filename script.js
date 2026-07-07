
// ملاحظة: إذا لم تتوفر شبكة إنترنت، لن تعمل الرسوم البيانية (تعتمد على مكتبة Chart.js الخارجية)

// ===== PARTICLES BACKGROUND =====
(function(){
  const container = document.getElementById('particles');
  const colors = ['#00D4AA','#F5A623','#B27FFF','#4DA6FF'];
  for(let i=0;i<35;i++){
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random()*3+1;
    p.style.width = size+'px';
    p.style.height = size+'px';
    p.style.left = Math.random()*100+'%';
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDuration = (Math.random()*15+10)+'s';
    p.style.animationDelay = (Math.random()*10)+'s';
    container.appendChild(p);
  }
})();

// ===== SCROLL PROGRESS =====
window.addEventListener('scroll', () => {
  const d = document.documentElement;
  const p = (d.scrollTop / (d.scrollHeight - d.clientHeight)) * 100;
  document.getElementById('prog').style.transform = `scaleX(${Math.min(p/100,1)})`;
});

// ===== TYPING ANIMATION =====
const typingPhrases = ['من الصفر حتى الاحتراف', 'بشرح عربي مفصل', 'بأمثلة Excel حقيقية', 'مع Pivot Table الكامل', 'مع Power Query الذكي'];
let tpIdx = 0, tpChar = 0, tpDeleting = false;
function typeLoop(){
  const el = document.getElementById('typingEl');
  if(!el) return;
  const current = typingPhrases[tpIdx];
  if(!tpDeleting){
    tpChar++;
    el.textContent = current.substring(0, tpChar);
    if(tpChar === current.length){ tpDeleting = true; setTimeout(typeLoop, 1800); return; }
  } else {
    tpChar--;
    el.textContent = current.substring(0, tpChar);
    if(tpChar === 0){ tpDeleting = false; tpIdx = (tpIdx+1)%typingPhrases.length; }
  }
  setTimeout(typeLoop, tpDeleting ? 35 : 65);
}
typeLoop();

// ===== STAT COUNTER ANIMATION =====
function animateStats(){
  document.querySelectorAll('.stat-n').forEach(el => {
    const target = parseInt(el.dataset.target);
    let cur = 0;
    const step = Math.max(1, Math.ceil(target/40));
    const t = setInterval(() => {
      cur += step;
      if(cur >= target){ cur = target; clearInterval(t); }
      el.textContent = cur + (target>=70?'+':'');
    }, 30);
  });
}
setTimeout(animateStats, 400);

// ===== TAB SWITCHING =====
function ST(name){
  document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tb').forEach(b => b.classList.remove('active'));
  document.getElementById('sec-'+name).classList.add('active');
  document.getElementById('tab-'+name).classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'});
  // show/hide quick nav dropdown only on functions tab
  document.getElementById('qnav').style.display = (name==='fn') ? 'block' : 'none';
}

// ===== FUNCTION DATABASE FOR SEARCH =====
const FN_DB = [
  {id:'SUM', cat:'math', name:'SUM', desc:'تجمع كل الأرقام في خلية أو نطاق أو عدة نطاقات معاً — أساس أي تقرير مالي أو مبيعات يومي، وتتجاهل النص والخلايا الفارغة تلقائياً دون أخطاء.'},
  {id:'AVERAGE', cat:'math', name:'AVERAGE', desc:'تحسب المتوسط الحسابي لمجموعة أرقام (المجموع ÷ العدد) — مفيدة لمتوسط المبيعات أو الرواتب، لكن احذر أنها قد تُخفي تبايناً كبيراً بين القيم فيُستحسن مقارنتها بـ MEDIAN عند الشك بقيم شاذة.'},
  {id:'IF', cat:'logic', name:'IF', desc:'الدالة الشرطية الأساسية: تُرجع قيمة إذا تحقق شرط وقيمة أخرى إذا لم يتحقق. يمكن تعشيش عدة IF معاً لكن يُفضّل التحويل لـ IFS عند تجاوز 3 شروط لتفادي التعقيد.'},
  {id:'XLOOKUP', cat:'lookup', name:'XLOOKUP', desc:'الدالة الأحدث والأقوى للبحث في Excel 365 — تبحث يميناً ويساراً، لا تتأثر بإدراج أعمدة جديدة، وتقبل نصاً بديلاً مباشراً عند عدم إيجاد نتيجة بدل ظهور #N/A.'},
  {id:'VLOOKUP', cat:'lookup', name:'VLOOKUP', desc:'البحث الرأسي الكلاسيكي: تبحث عن قيمة في أول عمود من جدول وتُرجع قيمة من عمود آخر بنفس الصف. الوسيط الرابع (0 أو FALSE) يضمن التطابق التام وهو أكثر خطأ شائع عند إغفاله.'},
  {id:'SUMIF', cat:'cond', name:'SUMIF / SUMIFS', desc:'SUMIF تجمع الأرقام بشرط واحد فقط (مثل جمع مبيعات فرع معين)، وSUMIFS تسمح بدمج عدة شروط معاً (فرع + شهر + منتج) في نفس الصيغة — أساسية جداً لأي تقرير تحليلي يومي.'},
  {id:'INDEX', cat:'lookup', name:'INDEX + MATCH', desc:'مزيج احترافي يفصل موضع البحث عن عمود الإرجاع: MATCH تحدد موضع القيمة، وINDEX تجلب النتيجة من ذلك الموضع. يتيح البحث يساراً ولا ينكسر عند إدراج أو حذف أعمدة، بعكس VLOOKUP.'},
  {id:'FILTER', cat:'dyn', name:'FILTER / SORT / UNIQUE', desc:'دوال المصفوفات الديناميكية الحديثة: FILTER تُرجع كل الصفوف المطابقة لشرط أو أكثر وتتحدث تلقائياً، SORT ترتب النتائج، وUNIQUE تستخرج القيم الفريدة بدون تكرار — تُغني عن كثير من الصيغ المعقدة القديمة.'},
  {id:'IFERROR', cat:'error', name:'IFERROR / IFNA', desc:'تلتقط أي خطأ ناتج عن صيغة (مثل #N/A أو #DIV/0!) وتستبدله بقيمة أو نص بديل مفهوم، فتحافظ على شكل احترافي خالٍ من رموز الأخطاء في التقارير النهائية. IFNA أدق لأنها تلتقط #N/A فقط دون إخفاء أخطاء أخرى حقيقية.'},
  {id:'COUNTIF', cat:'cond', name:'COUNTIF / COUNTIFS', desc:'COUNTIF تعدّ عدد الخلايا التي تحقق شرطاً واحداً، وCOUNTIFS تعدّ بعدة شروط مجتمعة معاً — مفيدة جداً لمتابعة عدد الطلبات أو الموظفين ضمن معايير متعددة دفعة واحدة.'},
  {id:'LEFT', cat:'text', name:'LEFT / RIGHT / MID / TRIM', desc:'دوال استخراج النصوص الأساسية: LEFT تأخذ أحرفاً من البداية، RIGHT من النهاية، MID من موضع محدد بطول معين، وTRIM تحذف المسافات الزائدة — تُستخدم يومياً لتنظيف أكواد وأسماء مستوردة من أنظمة خارجية.'},
  {id:'MEDIAN', cat:'stats', name:'MEDIAN / MODE / STDEV', desc:'MEDIAN تُرجع القيمة الوسطى (أقل تأثراً بالقيم الشاذة من AVERAGE)، MODE تُرجع القيمة الأكثر تكراراً، وSTDEV تقيس مدى تشتت البيانات حول المتوسط — ضرورية لأي تحليل إحصائي دقيق.'},
  {id:'TODAY', cat:'date', name:'TODAY / DATEDIF', desc:'TODAY تُرجع تاريخ اليوم وتتحدث تلقائياً كل مرة يُفتح فيها الملف، وDATEDIF تحسب الفرق بين تاريخين بالأيام أو الأشهر أو السنوات — مفيدة لحساب أعمار الموظفين أو مدة العقود.'},
  {id:'ROUND', cat:'round', name:'ROUND / ROUNDUP / ROUNDDOWN', desc:'ROUND تقرّب لأقرب رقم حسب عدد المنازل العشرية المحدد، ROUNDUP تقرّب للأعلى دائماً، وROUNDDOWN للأسفل دائماً — الفرق بينها وبين تنسيق العرض فقط أن ROUND تُغيّر القيمة الفعلية المخزّنة لا الشكل الظاهر فقط.'},
  {id:'FIND', cat:'extract', name:'FIND / SEARCH', desc:'تحدد موضع نص فرعي داخل نص أكبر (مثل موضع "-" في كود منتج)؛ FIND حساسة لحالة الأحرف وSEARCH غير حساسة. غالباً تُدمج مع MID لاستخراج أجزاء متغيرة الطول ديناميكياً من نصوص غير منتظمة.'},
  {id:'CHOOSE', cat:'choice', name:'CHOOSE / SWITCH', desc:'CHOOSE تُرجع قيمة من قائمة بناءً على رقم ترتيبها، وSWITCH تقارن قيمة بعدة حالات محتملة وتُرجع النتيجة المطابقة — بديل أنظف من تعشيش عدة IF عند وجود عدة خيارات محددة مسبقاً.'},
  {id:'ISNUMBER', cat:'check', name:'ISNUMBER / ISTEXT / ISBLANK', desc:'دوال تحقق منطقي تُرجع TRUE أو FALSE حسب نوع محتوى الخلية (رقم، نص، فارغة) — تُستخدم غالباً داخل IF للتحقق من صحة البيانات قبل تطبيق حسابات قد تفشل على النوع الخاطئ.'},
  {id:'NPV', cat:'finance', name:'NPV / IRR / PMT', desc:'دوال مالية أساسية: NPV تحسب صافي القيمة الحالية لتدفقات نقدية مستقبلية بعد خصمها، IRR تحسب معدل العائد الذي يجعل NPV صفراً لتقييم جدوى المشاريع، وPMT تحسب قيمة القسط الدوري الثابت لأي قرض أو تمويل.'},
  {id:'PVFV', cat:'finance', name:'PV / FV', desc:'PV تحسب القيمة الحالية لمبلغ مستقبلي بعد خصمه بمعدل فائدة، وFV تحسب كم سينمو مبلغ حالي في المستقبل بفائدة مركبة — أساسيتان لتحليل الاستثمارات والادخار والقروض.'},
  {id:'SUMPRODUCT', cat:'math', name:'SUMPRODUCT', desc:'تضرب عناصر عدة مصفوفات ببعضها ثم تجمع النواتج في خطوة واحدة (مثل الكمية×السعر لعدة صفوف)، وتُستخدم أيضاً كبديل قوي لحساب شروط متعددة معقدة بدون CTRL+SHIFT+ENTER.'},
  {id:'RANK', cat:'math', name:'RANK.EQ / RANK.AVG', desc:'تحدد ترتيب رقم معين ضمن مجموعة أرقام (تصاعدياً أو تنازلياً) — مفيدة جداً لترتيب أداء الموظفين أو المبيعات من الأعلى للأقل دون فرز الجدول يدوياً.'},
  {id:'TEXTVALUE', cat:'text', name:'TEXT / VALUE', desc:'TEXT تحوّل رقماً أو تاريخاً إلى نص بتنسيق محدد (مثل عرض التاريخ كـ "يناير 2026")، وVALUE تعكس العملية فتحوّل نصاً يمثل رقماً إلى رقم فعلي قابل للحساب.'},
  {id:'SUBTOTAL', cat:'cond', name:'SUBTOTAL', desc:'تحسب مجموعاً أو متوسطاً أو عدّاً مع تجاهل الصفوف المخفية بالفلترة اليدوية — بعكس SUM التي تجمع كل الصفوف حتى المخفية، فتُعطي أرقاماً خاطئة في الجداول المُفلترة.'},
  {id:'NETWORKDAYS', cat:'date', name:'NETWORKDAYS / WORKDAY', desc:'NETWORKDAYS تحسب عدد أيام العمل الفعلية بين تاريخين مع استبعاد عطلات نهاية الأسبوع (وأي إجازات رسمية تُحدَّد يدوياً)، وWORKDAY تُرجع تاريخاً مستقبلياً بعد إضافة عدد أيام عمل محدد.'},
  {id:'LEFT', cat:'text', name:'CONCATENATE / TEXTJOIN / &', desc:'كلها تدمج عدة نصوص في خلية واحدة؛ TEXTJOIN هي الأحدث والأقوى لأنها تقبل فاصلاً واحداً لكل القيم مع خيار تجاهل الخلايا الفارغة تلقائياً، بعكس CONCATENATE أو عامل & اللذين يتطلبان كتابة كل خلية والفاصل يدوياً.'},
];
function doSearch(q){
  const sr = document.getElementById('sr');
  q = q.trim().toLowerCase();
  if(!q){ sr.classList.remove('open'); return; }
  const results = FN_DB.filter(f => f.id.toLowerCase().includes(q) || f.name.toLowerCase().includes(q) || f.desc.includes(q));
  if(results.length === 0){
    sr.innerHTML = '<div style="padding:14px;color:var(--muted);font-size:.83rem;text-align:center;">لا توجد نتائج لـ "'+q+'"</div>';
  } else {
    sr.innerHTML = results.map(f => `
      <div class="sr-item" onmousedown="jumpToFn('${f.id}')">
        <span class="sr-badge">${f.id}</span>
        <div class="sr-info"><div class="sr-name">${f.name}</div><div class="sr-desc">${f.desc}</div></div>
      </div>
    `).join('');
  }
  sr.classList.add('open');
}
function jumpToFn(id){
  document.getElementById('sr').classList.remove('open');
  document.getElementById('srch').value = '';
  // reset category filter to show all
  document.querySelectorAll('.cat').forEach(c=>c.classList.remove('active'));
  document.querySelector('.cat').classList.add('active');
  document.querySelectorAll('.fc').forEach(c => c.style.display = '');
  const el = document.getElementById('fc-'+id);
  if(el){
    el.scrollIntoView({behavior:'smooth', block:'center'});
    el.style.borderColor = 'var(--acc)';
    el.style.boxShadow = '0 0 50px rgba(0,212,170,0.4)';
    setTimeout(()=>{ el.style.borderColor=''; el.style.boxShadow=''; }, 2500);
  }
}

// ===== QUICK NAV DROPDOWN =====
function toggleQN(){
  document.getElementById('qnList').classList.toggle('open');
  if(document.getElementById('qnList').innerHTML === ''){
    document.getElementById('qnList').innerHTML = FN_DB.map(f => `
      <div class="qn-item" onclick="jumpToFn('${f.id}');document.getElementById('qnList').classList.remove('open')">
        <span class="qn-badge">${f.id}</span><span>${f.name} — ${f.desc}</span>
      </div>
    `).join('');
  }
}

// ===== CATEGORY FILTER =====
function filterCat(cat, el){
  document.querySelectorAll('.cat').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.fc').forEach(c => {
    c.style.display = (cat==='all' || c.dataset.cat===cat) ? '' : 'none';
  });
  closeDP();
}

// ===== DETAIL PANEL (close button utility, kept for future expansion) =====
function closeDP(){
  document.getElementById('dp').classList.remove('open');
}

// ===== SOLUTION TOGGLE =====
function toggleSol(btn){
  const body = btn.nextElementSibling;
  const open = body.classList.toggle('open');
  btn.querySelector('span').textContent = open ? '▲ إخفاء الحل' : '▼ أظهر الحل';
}

// ===== EXCEL RIBBON TAB SWITCH (Functions section taskbar) =====
const ribbonContent = {
  home: {hint:'💡 أدوات التنسيق الأساسية: نسخ، لصق، خط، محاذاة، تنسيق الأرقام، الجمع التلقائي', btns:[['📋','لصق'],['✂️','قص'],['<b>B</b>','عريض'],['<i>I</i>','مائل'],['🎨','تظليل'],['≡','محاذاة'],['💲','عملة'],['Σ','جمع تلقائي'],['↕️','فرز'],['🔍','بحث'],['🌈','شرطي']]},
  insert: {hint:'💡 إدراج: PivotTable، الرسوم البيانية، الصور، الأشكال، الجداول، Slicer', btns:[['📊','PivotTable'],['📈','مخطط'],['🖼️','صورة'],['🔷','أشكال'],['📐','جدول'],['🎛️','Slicer'],['🔗','ارتباط']]},
  formulas: {hint:'💡 الصيغ: مكتبة الدوال، إدارة الأسماء، تتبع الصيغ، خيارات الحساب', btns:[['fx','إدراج دالة'],['Σ','رياضية'],['🔀','منطقية'],['🔍','بحث ومرجع'],['📝','نص'],['📅','تاريخ ووقت'],['🔧','حساب']]},
  data: {hint:'💡 البيانات: استيراد من مصادر متعددة، Power Query، فرز وتصفية، التحقق من الصحة', btns:[['📥','الحصول على البيانات'],['🔄','Power Query'],['↕️','فرز'],['🔽','تصفية'],['✅','التحقق'],['🔗','دمج البيانات'],['📊','تحليل ماذا لو']]},
  view: {hint:'💡 العرض: تجميد الأجزاء، الشبكة، التكبير، عرض الصفحات', btns:[['🔒','تجميد الأجزاء'],['#','عناوين الشبكة'],['🔍','تكبير'],['📄','تخطيط الصفحة'],['🖥️','عرض عادي']]}
};
function switchRibbon(tab, el){
  document.querySelectorAll('.xl-ribbon-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const data = ribbonContent[tab];
  document.getElementById('ribbonBody').innerHTML = data.btns.map(b => `<div class="xl-btn-group"><div class="icon">${b[0]}</div><div class="lbl">${b[1]}</div></div>`).join('');
  document.getElementById('ribbonHint').textContent = data.hint;
}

// ===== PQ RIBBON TAB SWITCH =====
const pqRibbonContent = {
  home: {hint:'💡 Home: الإغلاق والتحميل، تحديث البيانات، دمج وإلحاق الاستعلامات، إدارة الصفوف', btns:[['📤','Close & Load'],['🔄','Refresh Preview'],['⚙️','Properties'],['🔗','Merge Queries'],['📎','Append Queries'],['🗑️','Remove Rows'],['↕️','Sort'],['🔽','Filter']]},
  transform: {hint:'💡 Transform: تقسيم الأعمدة، تغيير الأنواع، Pivot/Unpivot، التجميع', btns:[['✂️','Split Column'],['🔤','Data Type'],['🔄','Pivot Column'],['↔️','Unpivot'],['📊','Group By'],['🧹','Trim'],['🔁','Replace Values'],['🔠','Format']]},
  add: {hint:'💡 Add Column: إضافة أعمدة محسوبة ومخصصة وشرطية', btns:[['➕','Custom Column'],['🔀','Conditional Column'],['📇','Index Column'],['🧮','Standard'],['📝','Format'],['🔢','From Examples']]},
  view: {hint:'💡 View: إظهار الأعمدة، شريط الصيغة، التخطيط', btns:[['📋','Formula Bar'],['👁️','Column Quality'],['📊','Column Distribution'],['🎯','Column Profile']]}
};
function switchPQTab(tab, el){
  document.querySelectorAll('.pq-ribbon-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const data = pqRibbonContent[tab];
  document.getElementById('pqRibbon').innerHTML = data.btns.map(b => `<div class="pq-rbtn"><span class="ic">${b[0]}</span>${b[1]}</div>`).join('');
  document.getElementById('pqRibbonHint').textContent = data.hint;
}

// ===== PIVOT SEARCH ENGINE =====
const PV_DB = [
  {t:'ما هو Pivot Table', d:'أداة تحليل بيانات تُلخّص آلاف الصفوف في ثوانٍ بدون معادلات. اسحب وأفلت الحقول للحصول على تقارير فورية.', kw:'تعريف ما هو جدول محوري'},
  {t:'خطوات إنشاء Pivot Table', d:'1) حدد البيانات أو حوّلها لـ Table بـ Ctrl+T. 2) Insert → PivotTable. 3) اختر New Worksheet. 4) اسحب الحقول للمناطق الأربع.', kw:'خطوات انشاء كيف أنشئ'},
  {t:'ROWS - منطقة الصفوف', d:'تحدد من أو ماذا تحلل (الموظفون، الفروع، المنتجات). كل قيمة فريدة تظهر كصف منفصل في التقرير.', kw:'صفوف rows'},
  {t:'COLUMNS - منطقة الأعمدة', d:'للمقارنة الأفقية بين الفئات (الأشهر، المناطق). يُفضّل حقل بقيم محدودة لتجنب جدول واسع جداً.', kw:'أعمدة columns'},
  {t:'VALUES - منطقة القيم', d:'الأرقام التي تُحلَّل فعلياً (المبيعات، الكميات). يمكن تغيير نوع الحساب من Sum إلى Average أو Count أو Max من Value Field Settings.', kw:'قيم values حساب'},
  {t:'FILTERS - منطقة الفلاتر', d:'فلتر عام يؤثر على كامل التقرير، يظهر فوق الجدول مباشرة. مثالي لفلترة السنة أو المدينة أو الفئة.', kw:'فلاتر filters تصفية'},
  {t:'Slicer - السلايسر', d:'أزرار تصفية بصرية تفاعلية أجمل من القوائم المنسدلة. PivotTable Analyze → Insert Slicer. اضغط Ctrl للاختيار المتعدد.', kw:'slicer سلايسر فلتر بصري ازرار'},
  {t:'Calculated Field - حقل محسوب', d:'أضف عموداً جديداً محسوباً داخل Pivot (مثل هامش الربح%) دون تعديل البيانات الأصلية. PivotTable Analyze → Fields → Calculated Field.', kw:'calculated field حقل محسوب معادلة'},
  {t:'Refresh - تحديث البيانات', d:'عند تغيير البيانات الأصلية اضغط Alt+F5 لتحديث Pivot واحد، أو Ctrl+Alt+F5 لتحديث الكل دفعة واحدة.', kw:'تحديث refresh alt f5'},
  {t:'PivotChart - رسم بياني محوري', d:'رسم بياني مرتبط مباشرة بالـ Pivot، يتحدث تلقائياً مع أي فلتر أو Slicer. PivotTable Analyze → PivotChart.', kw:'رسم بياني chart مخطط'},
  {t:'Timeline - الجدول الزمني', d:'فلتر زمني تفاعلي بصري — اسحب لاختيار فترة زمنية بدلاً من كتابة تواريخ يدوياً.', kw:'timeline جدول زمني تاريخ'},
  {t:'Group By في Pivot - التجميع', d:'انقر يميناً على تواريخ في الصفوف → Group → اختر شهر أو ربع سنة أو سنة لتجميع البيانات الزمنية تلقائياً.', kw:'group تجميع شهر سنة'},
  {t:'مثال كامل: تقرير مبيعات بالفروع خلال دقيقتين', d:'لديك جدول به 3000 صف: (الفرع، المندوب، المنتج، التاريخ، المبلغ). لمعرفة أداء كل فرع شهرياً: 1) حوّل الجدول لـ Excel Table بـ Ctrl+T. 2) أدرج Pivot Table. 3) اسحب "الفرع" إلى Rows، و"التاريخ" إلى Columns ثم Group إلى أشهر، و"المبلغ" إلى Values (تأكد أنها Sum لا Count). النتيجة: مصفوفة كاملة تقارن كل فرع بكل شهر في ثوانٍ بلا صيغة واحدة مكتوبة يدوياً.', kw:'مثال تطبيقي فروع مبيعات كامل تقرير'},
  {t:'مثال: حساب نسبة مساهمة كل منتج من الإجمالي', d:'بعد وضع "المنتج" في Rows و"المبلغ" في Values، انقر يميناً على أي رقم داخل Values → Show Values As → % of Grand Total. النتيجة: تتحول كل قيمة تلقائياً لنسبة مئوية من الإجمالي الكلي دون كتابة أي صيغة قسمة يدوياً — مفيد جداً لعرض "أهم 5 منتجات تمثل كم% من المبيعات".', kw:'نسبة مساهمة من الاجمالي مثال percent total'},
  {t:'مثال: مقارنة أداء نفس الشهر بين سنتين', d:'ضع "الشهر" في Rows و"السنة" في Columns و"المبيعات" في Values. ستحصل تلقائياً على جدول مقارنة (يناير 2025 مقابل يناير 2026، فبراير 2025 مقابل فبراير 2026...) في نفس المحور — طريقة سريعة جداً لرصد النمو أو التراجع الموسمي دون بناء جدولين منفصلين ومقارنتهما يدوياً.', kw:'مقارنة سنوات مثال شهر مقابل شهر'},
  {t:'Value Field Settings - إعدادات حقل القيمة', d:'انقر يميناً على أي حقل داخل منطقة Values ثم اختر Value Field Settings لتغيير طريقة التلخيص (Sum, Count, Average, Max, Min, Product) أو تغيير اسم العنوان الظاهر أو تنسيق الأرقام (عملة، فواصل عشرية) دون المساس بالبيانات الأصلية.', kw:'value field settings اعدادات حقل تلخيص'},
  {t:'Grand Totals و Subtotals - المجاميع الكلية والفرعية', d:'من Design → Grand Totals يمكن إظهار أو إخفاء صف/عمود الإجمالي الكلي في أسفل ويمين الجدول، ومن Subtotals يمكن التحكم في ظهور المجاميع الفرعية لكل مجموعة — مفيد لتبسيط التقرير عند عرضه لعميل لا يحتاج كل التفاصيل.', kw:'مجموع كلي فرعي subtotal grand total'},
  {t:'Report Layout - تخطيط التقرير (Compact/Outline/Tabular)', d:'من Design → Report Layout يمكن التبديل بين ثلاثة أشكال: Compact (مضغوط بعمود واحد للتصنيفات)، Outline (كل مستوى بعمود منفصل مع تفريغ)، وTabular (شكل جدول تقليدي بعناوين متكررة) — Tabular هو الأنسب عادة عند تصدير البيانات لاستخدامها في تحليل آخر.', kw:'تخطيط report layout compact tabular outline'},
  {t:'Drill Down - التنقيب داخل الرقم', d:'بالنقر المزدوج على أي رقم إجمالي داخل Pivot Table، يفتح Excel تلقائياً ورقة جديدة تعرض كل الصفوف الأصلية التي كوّنت هذا الرقم بالضبط — طريقة سريعة جداً للتحقق من مصدر رقم مريب أو غريب دون البحث يدوياً في البيانات الخام.', kw:'drill down تنقيب تفاصيل مصدر الرقم'},
  {t:'Pivot Table من Data Model - عدة جداول مترابطة', d:'عند اختيار "Add this data to the Data Model" أثناء إنشاء Pivot من عدة جداول مرتبطة بعلاقات (Relationships)، يمكن بناء تقرير واحد يجمع بيانات من جداول متعددة (مثل جدول المبيعات وجدول العملاء) دون الحاجة لدمجها يدوياً بـ VLOOKUP أو Power Query أولاً.', kw:'data model علاقات relationships عدة جداول'},
  {t:'لماذا تظهر (blank) كفئة في Pivot Table أحياناً؟', d:'تظهر (blank) عندما يحتوي عمود المصدر على خلايا فارغة فعلياً ضمن نطاق البيانات. الحل: تأكد من عدم وجود فراغات في العمود المصدر قبل بناء الـ Pivot، أو استخدم Power Query لملء الفراغات (Fill Down) أولاً، ثم أعد التحديث.', kw:'blank فارغ فئة غريبة مشكلة'},
];
function pvSearch(q){
  const r = document.getElementById('pvRes');
  q = q.trim().toLowerCase();
  if(!q){ r.classList.remove('open'); return; }
  const results = PV_DB.filter(x => x.t.toLowerCase().includes(q) || x.d.includes(q) || x.kw.includes(q));
  if(results.length===0){
    r.innerHTML = '<div style="padding:14px;color:var(--muted);font-size:.83rem;text-align:center;">لا توجد نتائج لـ "'+q+'"</div>';
  } else {
    r.innerHTML = results.map((x,i) => `<div class="pv-ri" onmousedown="showPVDetail(${PV_DB.indexOf(x)})"><div class="pv-ri-t">${x.t}</div><div class="pv-ri-d">${x.d}</div></div>`).join('');
  }
  r.classList.add('open');
}
function showPVDetail(idx){
  const item = PV_DB[idx];
  const d = document.getElementById('pvDetail');
  d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:.6rem;"><div style="font-size:1.05rem;font-weight:700;color:var(--acc4);">📊 ${item.t}</div><button class="dp-close" onclick="document.getElementById('pvDetail').style.display='none'">✕ إغلاق</button></div><div style="color:var(--muted);font-size:.88rem;line-height:1.9;">${item.d}</div>`;
  d.style.display = 'block';
  document.getElementById('pvRes').classList.remove('open');
  document.getElementById('pvSrch').value = '';
  d.scrollIntoView({behavior:'smooth', block:'center'});
}

// ===== POWER QUERY SEARCH ENGINE =====
const PQ_DB = [
  {t:'ما هو Power Query', d:'محرك ETL (استخراج، تحويل، تحميل) مدمج في Excel. ينظف ويحوّل البيانات من مصادر متعددة بنقرات، وكل خطوة تُسجَّل تلقائياً في Applied Steps.', kw:'تعريف ما هو power query'},
  {t:'فتح Power Query', d:'من جدول موجود: Data → From Table/Range. من ملف: Data → Get Data → From File. من الويب: Data → Get Data → From Web.', kw:'فتح open استيراد'},
  {t:'Merge Queries - دمج الجداول', d:'يربط جدولين بعمود مشترك مثل VLOOKUP لكن أقوى. Home → Merge Queries. اختر نوع الدمج: Left Outer / Inner / Full Outer.', kw:'merge دمج ربط جداول'},
  {t:'Append Queries - إلحاق الجداول', d:'يجمع جداول فوق بعضها (Union) - مثالي لدمج تقارير شهرية منفصلة في جدول واحد. Home → Append Queries.', kw:'append الحاق union دمج فوق'},
  {t:'Remove Duplicates - حذف التكرار', d:'Home → Remove Rows → Remove Duplicates. يحذف السجلات المكررة بناءً على الأعمدة المحددة.', kw:'تكرار duplicates حذف'},
  {t:'Split Column - تقسيم عمود', d:'Transform → Split Column → By Delimiter. يقسم عموداً مثل "الاسم الأول الأخير" إلى عمودين منفصلين.', kw:'تقسيم split عمود'},
  {t:'Change Type - تغيير نوع البيانات', d:'انقر على أيقونة نوع البيانات بجانب اسم العمود واختر النوع الصحيح: نص، رقم، تاريخ.', kw:'نوع type تغيير بيانات'},
  {t:'Trim & Clean - التنظيف', d:'Transform → Format → Trim يحذف المسافات الزائدة. Clean يحذف الأحرف غير المرئية من البيانات المستوردة.', kw:'trim clean تنظيف مسافات'},
  {t:'Conditional Column - عمود شرطي', d:'Add Column → Conditional Column. يُضيف عموداً جديداً بقيم بناءً على شروط IF بدون كتابة كود.', kw:'شرطي conditional عمود'},
  {t:'Group By - التجميع', d:'Home → Group By. يُجمّع البيانات مثل SUMIFS أو COUNTIFS لكن بواجهة مرئية بدون معادلات.', kw:'group تجميع'},
  {t:'Unpivot Columns - إلغاء التحويل', d:'حدد الأعمدة → Transform → Unpivot Columns. يحوّل بيانات أفقية (أعمدة لكل شهر) إلى عمودية (صف لكل شهر) — أساسي لتحضير بيانات Pivot.', kw:'unpivot الغاء تحويل'},
  {t:'Close & Load - إغلاق وتحميل', d:'Home → Close & Load يحمّل النتيجة النهائية كجدول Excel. Close & Load To يعطيك تحكماً في وجهة التحميل (جدول، Pivot، اتصال فقط).', kw:'close load تحميل اغلاق'},
  {t:'Refresh - التحديث التلقائي', d:'Ctrl+Alt+F5 يحدث كل الاستعلامات دفعة واحدة. يمكن أيضاً ضبط تحديث دوري من Data → Properties.', kw:'refresh تحديث تلقائي'},
  {t:'From Folder - استيراد مجلد كامل', d:'Data → Get Data → From File → From Folder. يستورد عدة ملفات CSV/Excel من مجلد ويجمعها تلقائياً — مثالي للتقارير الشهرية المتكررة.', kw:'folder مجلد استيراد ملفات متعددة'},
  {t:'مثال كامل: دمج جدول العملاء مع جدول الطلبات', d:'لديك جدول "عملاء" (رقم_العميل، الاسم، المدينة) وجدول "طلبات" (رقم_الطلب، رقم_العميل، المبلغ). الخطوات: 1) من جدول الطلبات: Home → Merge Queries. 2) اختر جدول العملاء وحدد عمود "رقم_العميل" في الجدولين كمفتاح الربط. 3) اختر Left Outer (يبقي كل الطلبات حتى لو العميل غير موجود). 4) وسّع العمود الناتج لاختيار "الاسم" و"المدينة" فقط. النتيجة: جدول طلبات كامل بأسماء العملاء دون كتابة VLOOKUP واحدة، ويتحدث تلقائياً عند تغيّر أي من الجدولين.', kw:'مثال دمج عملاء طلبات merge كامل'},
  {t:'مثال: تجميع 12 ملف مبيعات شهرية في تقرير سنوي واحد', d:'لديك 12 ملف Excel منفصل (شهر1.xlsx ... شهر12.xlsx) بنفس الأعمدة بالضبط. بدل فتحها ونسخها يدوياً: Data → Get Data → From File → From Folder → اختر المجلد الذي يحوي الملفات الاثني عشر → Combine & Transform. تدمجهم Power Query تلقائياً في استعلام واحد (هذا استخدام عملي مباشر لـ Append)، وفي الشهر القادم يكفي إضافة ملف شهر13 للمجلد والضغط على Refresh فقط.', kw:'مثال تجميع ملفات شهرية سنوي append'},
  {t:'مثال: تقسيم عمود "الاسم الكامل" إلى اسم أول وعائلة', d:'لديك عمود "الاسم_الكامل" بقيم مثل "محمد العتيبي". حدد العمود → Transform → Split Column → By Delimiter → اختر المسافة كفاصل. النتيجة الفورية: عمودان منفصلان "الاسم_الكامل.1" و"الاسم_الكامل.2"، يمكن إعادة تسميتهما إلى "الاسم الأول" و"اسم العائلة" — بديل أسرع وأكثر أماناً من صيغ LEFT/FIND المعقدة عند التعامل مع آلاف الأسماء.', kw:'مثال تقسيم اسم كامل split delimiter'},
  {t:'Custom Column - عمود مخصص بصيغة', d:'Add Column → Custom Column يسمح بكتابة معادلة بلغة M (لغة Power Query) لإنشاء عمود جديد بناءً على أعمدة أخرى، مثل [الكمية] * [السعر] لحساب الإجمالي — أقوى وأكثر مرونة من Conditional Column عند الحاجة لعمليات حسابية معقدة.', kw:'custom column عمود مخصص صيغة M'},
  {t:'Replace Values - استبدال القيم', d:'Home → Replace Values يستبدل قيمة معينة بأخرى في عمود كامل دفعة واحدة (مثل استبدال "غير محدد" بـ null أو تصحيح خطأ إملائي متكرر في اسم مدينة عبر آلاف الصفوف).', kw:'replace استبدال قيم تصحيح'},
  {t:'Filter Rows - تصفية الصفوف', d:'من سهم رأس العمود يمكن تصفية الصفوف حسب شرط (أكبر من، يحتوي على، ضمن قائمة معينة...)، تماماً مثل الفلتر التقليدي في Excel لكن كخطوة مسجَّلة في Applied Steps تُعاد تلقائياً عند أي تحديث.', kw:'filter rows تصفية صفوف شرط'},
  {t:'Pivot Column و Unpivot - التحويل بين الشكلين', d:'Transform → Pivot Column يحوّل عموداً طويلاً (قيم متكررة) إلى أعمدة منفصلة (عكس Unpivot تماماً) — مفيد أحياناً لإعادة تشكيل بيانات جاءت بصف واحد لكل قياس إلى تنسيق عريض يناسب عرضاً معيناً.', kw:'pivot column تحويل عمود عكس unpivot'},
  {t:'Query Dependencies - خريطة الاستعلامات', d:'View → Query Dependencies يعرض مخططاً بصرياً يوضح كيف ترتبط الاستعلامات ببعضها (أيها يعتمد على أيها) — مفيد جداً في الملفات الكبيرة التي تحتوي عشرات الاستعلامات المتداخلة لفهم تسلسل المعالجة بسرعة.', kw:'dependencies خريطة استعلامات ترابط'},
  {t:'خطأ شائع: البيانات لا تتحدث بعد Refresh', d:'الأسباب الشائعة: 1) مسار الملف المصدر تغيّر أو حُذف. 2) الاستعلام مضبوط على Connection Only ولم يُحمَّل كجدول. 3) صلاحيات الوصول للملف/المجلد تغيّرت. الحل: تحقق من Data → Queries & Connections → Properties لمراجعة مصدر كل استعلام والتأكد من صحته.', kw:'خطأ لا يتحدث refresh مشكلة مصدر'},
];
function pqSearch(q){
  const r = document.getElementById('pqSRes');
  q = q.trim().toLowerCase();
  if(!q){ r.classList.remove('open'); return; }
  const results = PQ_DB.filter(x => x.t.toLowerCase().includes(q) || x.d.includes(q) || x.kw.includes(q));
  if(results.length===0){
    r.innerHTML = '<div style="padding:14px;color:var(--muted);font-size:.83rem;text-align:center;">لا توجد نتائج لـ "'+q+'"</div>';
  } else {
    r.innerHTML = results.map((x) => `<div class="pq-sri" onmousedown="showPQDetail(${PQ_DB.indexOf(x)})"><div class="pq-sri-t">${x.t}</div><div class="pq-sri-d">${x.d}</div></div>`).join('');
  }
  r.classList.add('open');
}
function showPQDetail(idx){
  const item = PQ_DB[idx];
  const d = document.getElementById('pqDetail');
  d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:.6rem;"><div style="font-size:1.05rem;font-weight:700;color:var(--acc4);">🔄 ${item.t}</div><button class="dp-close" onclick="document.getElementById('pqDetail').style.display='none'">✕ إغلاق</button></div><div style="color:var(--muted);font-size:.88rem;line-height:1.9;">${item.d}</div>`;
  d.style.display = 'block';
  document.getElementById('pqSRes').classList.remove('open');
  document.getElementById('pqSrch').value = '';
  d.scrollIntoView({behavior:'smooth', block:'center'});
}


// ===== QUIZ ENGINE (بنك 300 سؤال - اختيار وترتيب عشوائي ديناميكي في كل زيارة) =====
const QUIZ_BANK = [{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["23","11","18","57"],"ans":2,"tip":"SUM(45,12,6)=63 وMAX=45، إذن 63-45=18","code":"=SUM(45,12,6) - MAX(45,12,6)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["105","59","100","93"],"ans":2,"tip":"SUM(52,11,48)=111 وMIN=11، إذن 111-11=100","code":"=SUM(52,11,48) - MIN(52,11,48)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["37","30","28","42"],"ans":0,"tip":"SUM(10,18,19)=47 وMIN=10، إذن 47-10=37","code":"=SUM(10,18,19) - MIN(10,18,19)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["75","57","45","52"],"ans":3,"tip":"SUM(19,33,42)=94 وMAX=42، إذن 94-42=52","code":"=SUM(19,33,42) - MAX(19,33,42)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["41","53","48","36"],"ans":2,"tip":"SUM(26,22,14)=62 وMIN=14، إذن 62-14=48","code":"=SUM(26,22,14) - MIN(26,22,14)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["67","56","38","43"],"ans":2,"tip":"SUM(29,11,27)=67 وMAX=29، إذن 67-29=38","code":"=SUM(29,11,27) - MAX(29,11,27)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["68","80","61","41"],"ans":0,"tip":"SUM(39,12,29)=80 وMIN=12، إذن 80-12=68","code":"=SUM(39,12,29) - MIN(39,12,29)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["96","108","58","91"],"ans":3,"tip":"SUM(41,17,50)=108 وMIN=17، إذن 108-17=91","code":"=SUM(41,17,50) - MIN(41,17,50)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["70","82","33","77"],"ans":3,"tip":"SUM(54,23,10)=87 وMIN=10، إذن 87-10=77","code":"=SUM(54,23,10) - MIN(54,23,10)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["79","137","84","72"],"ans":0,"tip":"SUM(34,45,58)=137 وMAX=58، إذن 137-58=79","code":"=SUM(34,45,58) - MAX(34,45,58)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["62","69","74","40"],"ans":1,"tip":"SUM(18,47,22)=87 وMIN=18، إذن 87-18=69","code":"=SUM(18,47,22) - MIN(18,47,22)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["44","78","37","49"],"ans":0,"tip":"SUM(15,34,29)=78 وMAX=34، إذن 78-34=44","code":"=SUM(15,34,29) - MAX(15,34,29)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["108","117","112","105"],"ans":2,"tip":"SUM(58,54,54)=166 وMIN=54، إذن 166-54=112","code":"=SUM(58,54,54) - MIN(58,54,54)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["61","57","52","45"],"ans":2,"tip":"SUM(30,22,9)=61 وMIN=9، إذن 61-9=52","code":"=SUM(30,22,9) - MIN(30,22,9)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["64","85","80","73"],"ans":2,"tip":"SUM(30,46,34)=110 وMIN=30، إذن 110-30=80","code":"=SUM(30,46,34) - MIN(30,46,34)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["79","72","131","92"],"ans":0,"tip":"SUM(52,40,39)=131 وMAX=52، إذن 131-52=79","code":"=SUM(52,40,39) - MAX(52,40,39)"},{"cat":"logic","q":"لديك 8 قيمة في B2:B9: [29, 18, 66, 64, 12, 97, 7, 15]. كم قيمة تحقق الشرط >=29؟","opts":["4","8","3","5"],"ans":0,"tip":"=COUNTIF(B2:B9,\">=29\") تُرجع 4 من أصل 8 قيمة","code":"=COUNTIF(B2:B9,\">=29\")"},{"cat":"logic","q":"لديك 10 قيمة في B2:B11: [9, 50, 49, 77, 60, 68, 33, 71, 2, 88]. كم قيمة تحقق الشرط >66؟","opts":["4","5","10","3"],"ans":0,"tip":"=COUNTIF(B2:B11,\">66\") تُرجع 4 من أصل 10 قيمة","code":"=COUNTIF(B2:B11,\">66\")"},{"cat":"logic","q":"لديك 6 قيمة في B2:B7: [38, 56, 21, 59, 1, 93]. كم قيمة تحقق الشرط >=76؟","opts":["6","1","0","2"],"ans":1,"tip":"=COUNTIF(B2:B7,\">=76\") تُرجع 1 من أصل 6 قيمة","code":"=COUNTIF(B2:B7,\">=76\")"},{"cat":"logic","q":"لديك 10 قيمة في B2:B11: [14, 81, 39, 82, 65, 78, 26, 20, 48, 98]. كم قيمة تحقق الشرط >=30؟","opts":["10","6","8","7"],"ans":3,"tip":"=COUNTIF(B2:B11,\">=30\") تُرجع 7 من أصل 10 قيمة","code":"=COUNTIF(B2:B11,\">=30\")"},{"cat":"logic","q":"لديك 9 قيمة في B2:B10: [3, 15, 47, 40, 31, 8, 31, 73, 11]. كم قيمة تحقق الشرط >=25؟","opts":["6","4","5","9"],"ans":2,"tip":"=COUNTIF(B2:B10,\">=25\") تُرجع 5 من أصل 9 قيمة","code":"=COUNTIF(B2:B10,\">=25\")"},{"cat":"logic","q":"لديك 7 قيمة في B2:B8: [85, 61, 71, 22, 34, 68, 78]. كم قيمة تحقق الشرط >47؟","opts":["5","7","4","6"],"ans":0,"tip":"=COUNTIF(B2:B8,\">47\") تُرجع 5 من أصل 7 قيمة","code":"=COUNTIF(B2:B8,\">47\")"},{"cat":"logic","q":"لديك 9 قيمة في B2:B10: [86, 84, 48, 57, 67, 58, 16, 32, 29]. كم قيمة تحقق الشرط <24؟","opts":["2","0","9","1"],"ans":3,"tip":"=COUNTIF(B2:B10,\"<24\") تُرجع 1 من أصل 9 قيمة","code":"=COUNTIF(B2:B10,\"<24\")"},{"cat":"logic","q":"لديك 10 قيمة في B2:B11: [29, 1, 10, 91, 81, 8, 30, 9, 5, 43]. كم قيمة تحقق الشرط >=24؟","opts":["5","4","10","6"],"ans":0,"tip":"=COUNTIF(B2:B11,\">=24\") تُرجع 5 من أصل 10 قيمة","code":"=COUNTIF(B2:B11,\">=24\")"},{"cat":"logic","q":"لديك 7 قيمة في B2:B8: [70, 17, 93, 74, 74, 61, 32]. كم قيمة تحقق الشرط <70؟","opts":["4","2","3","7"],"ans":2,"tip":"=COUNTIF(B2:B8,\"<70\") تُرجع 3 من أصل 7 قيمة","code":"=COUNTIF(B2:B8,\"<70\")"},{"cat":"logic","q":"لديك 6 قيمة في B2:B7: [85, 56, 46, 55, 53, 60]. كم قيمة تحقق الشرط >=75؟","opts":["6","0","2","1"],"ans":3,"tip":"=COUNTIF(B2:B7,\">=75\") تُرجع 1 من أصل 6 قيمة","code":"=COUNTIF(B2:B7,\">=75\")"},{"cat":"logic","q":"لديك 6 قيمة في B2:B7: [52, 94, 44, 14, 32, 25]. كم قيمة تحقق الشرط >=32؟","opts":["6","5","4","3"],"ans":2,"tip":"=COUNTIF(B2:B7,\">=32\") تُرجع 4 من أصل 6 قيمة","code":"=COUNTIF(B2:B7,\">=32\")"},{"cat":"logic","q":"لديك 7 قيمة في B2:B8: [36, 60, 32, 10, 57, 71, 13]. كم قيمة تحقق الشرط >=23؟","opts":["6","4","7","5"],"ans":3,"tip":"=COUNTIF(B2:B8,\">=23\") تُرجع 5 من أصل 7 قيمة","code":"=COUNTIF(B2:B8,\">=23\")"},{"cat":"logic","q":"لديك 7 قيمة في B2:B8: [53, 63, 62, 28, 52, 8, 22]. كم قيمة تحقق الشرط >44؟","opts":["4","3","5","7"],"ans":0,"tip":"=COUNTIF(B2:B8,\">44\") تُرجع 4 من أصل 7 قيمة","code":"=COUNTIF(B2:B8,\">44\")"},{"cat":"logic","q":"لديك 8 قيمة في B2:B9: [55, 90, 94, 72, 85, 92, 63, 20]. كم قيمة تحقق الشرط <32؟","opts":["0","8","1","2"],"ans":2,"tip":"=COUNTIF(B2:B9,\"<32\") تُرجع 1 من أصل 8 قيمة","code":"=COUNTIF(B2:B9,\"<32\")"},{"cat":"logic","q":"لديك 11 قيمة في B2:B12: [41, 8, 7, 75, 62, 65, 68, 21, 8, 66, 11]. كم قيمة تحقق الشرط >74؟","opts":["11","0","2","1"],"ans":3,"tip":"=COUNTIF(B2:B12,\">74\") تُرجع 1 من أصل 11 قيمة","code":"=COUNTIF(B2:B12,\">74\")"},{"cat":"logic","q":"لديك 11 قيمة في B2:B12: [31, 52, 16, 73, 32, 75, 77, 6, 80, 11, 54]. كم قيمة تحقق الشرط >=62؟","opts":["3","4","5","11"],"ans":1,"tip":"=COUNTIF(B2:B12,\">=62\") تُرجع 4 من أصل 11 قيمة","code":"=COUNTIF(B2:B12,\">=62\")"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:2955، IT:4242، تسويق:6502، IT:4745، IT:8610، مبيعات:1076. ما مجموع مبيعات \"مالية\" فقط؟","opts":["500","28130","736","0"],"ans":3,"tip":"=SUMIF(A:A,\"مالية\",B:B) يجمع فقط صفوف مالية = 0","code":"=SUMIF(A:A,\"مالية\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:2085، IT:8216، مبيعات:8202، تسويق:4027، IT:2292، مالية:7830. ما مجموع مبيعات \"موارد بشرية\" فقط؟","opts":["500","0","820","32652"],"ans":1,"tip":"=SUMIF(A:A,\"موارد بشرية\",B:B) يجمع فقط صفوف موارد بشرية = 0","code":"=SUMIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: موارد بشرية:3452، مبيعات:8691، تسويق:3166، مبيعات:8288، مبيعات:7081، موارد بشرية:2273. ما مجموع مبيعات \"IT\" فقط؟","opts":["0","388","500","32951"],"ans":0,"tip":"=SUMIF(A:A,\"IT\",B:B) يجمع فقط صفوف IT = 0","code":"=SUMIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:5140، مالية:3057، مبيعات:1756، مالية:7794. ما مجموع مبيعات \"IT\" فقط؟","opts":["5640","4840","17747","5140"],"ans":3,"tip":"=SUMIF(A:A,\"IT\",B:B) يجمع فقط صفوف IT = 5140","code":"=SUMIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:2323، مالية:5519، مالية:5594، مبيعات:1916. ما مجموع مبيعات \"مبيعات\" فقط؟","opts":["1616","1916","2416","15352"],"ans":1,"tip":"=SUMIF(A:A,\"مبيعات\",B:B) يجمع فقط صفوف مبيعات = 1916","code":"=SUMIF(A:A,\"مبيعات\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: موارد بشرية:5526، تسويق:4520، تسويق:1342، IT:3987، مبيعات:8363. ما مجموع مبيعات \"IT\" فقط؟","opts":["23738","3987","4487","3687"],"ans":1,"tip":"=SUMIF(A:A,\"IT\",B:B) يجمع فقط صفوف IT = 3987","code":"=SUMIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: مبيعات:3897، موارد بشرية:8242، مالية:8977، موارد بشرية:7139، تسويق:8583، تسويق:8082. ما مجموع مبيعات \"تسويق\" فقط؟","opts":["16365","16665","44920","17165"],"ans":1,"tip":"=SUMIF(A:A,\"تسويق\",B:B) يجمع فقط صفوف تسويق = 16665","code":"=SUMIF(A:A,\"تسويق\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:7409، مالية:7571، تسويق:3185، تسويق:7450. ما مجموع مبيعات \"مبيعات\" فقط؟","opts":["500","491","25615","0"],"ans":3,"tip":"=SUMIF(A:A,\"مبيعات\",B:B) يجمع فقط صفوف مبيعات = 0","code":"=SUMIF(A:A,\"مبيعات\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: مالية:3864، IT:7721، تسويق:2826، مبيعات:6406. ما مجموع مبيعات \"تسويق\" فقط؟","opts":["2826","20817","2526","3326"],"ans":0,"tip":"=SUMIF(A:A,\"تسويق\",B:B) يجمع فقط صفوف تسويق = 2826","code":"=SUMIF(A:A,\"تسويق\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:3876، موارد بشرية:4274، موارد بشرية:3712، مبيعات:1944. ما مجموع مبيعات \"IT\" فقط؟","opts":["3876","3576","13806","4376"],"ans":0,"tip":"=SUMIF(A:A,\"IT\",B:B) يجمع فقط صفوف IT = 3876","code":"=SUMIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: مبيعات:5887، مالية:3831، IT:4574، موارد بشرية:5189. ما مجموع مبيعات \"مبيعات\" فقط؟","opts":["5587","5887","6387","19481"],"ans":1,"tip":"=SUMIF(A:A,\"مبيعات\",B:B) يجمع فقط صفوف مبيعات = 5887","code":"=SUMIF(A:A,\"مبيعات\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: مبيعات:6806، مالية:1013، موارد بشرية:8582، موارد بشرية:6626، تسويق:3983. ما مجموع مبيعات \"مالية\" فقط؟","opts":["713","27010","1513","1013"],"ans":3,"tip":"=SUMIF(A:A,\"مالية\",B:B) يجمع فقط صفوف مالية = 1013","code":"=SUMIF(A:A,\"مالية\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:6434، مبيعات:6896، IT:5154، IT:6463، مالية:3672، مالية:6711. ما مجموع مبيعات \"IT\" فقط؟","opts":["17751","18551","18051","35330"],"ans":2,"tip":"=SUMIF(A:A,\"IT\",B:B) يجمع فقط صفوف IT = 18051","code":"=SUMIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: مالية:6548، تسويق:6042، موارد بشرية:3465، مالية:5488، مبيعات:3489، IT:2721. ما مجموع مبيعات \"مالية\" فقط؟","opts":["12036","11736","12536","27753"],"ans":0,"tip":"=SUMIF(A:A,\"مالية\",B:B) يجمع فقط صفوف مالية = 12036","code":"=SUMIF(A:A,\"مالية\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: تسويق:5187، مالية:7502، تسويق:6397، مبيعات:3324، موارد بشرية:6438. ما مجموع مبيعات \"موارد بشرية\" فقط؟","opts":["28848","6138","6438","6938"],"ans":2,"tip":"=SUMIF(A:A,\"موارد بشرية\",B:B) يجمع فقط صفوف موارد بشرية = 6438","code":"=SUMIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"القسم في A والمبيعات في B. البيانات: IT:2840، تسويق:2207، مبيعات:1378، تسويق:4892، موارد بشرية:7961، مبيعات:4730. ما مجموع مبيعات \"مالية\" فقط؟","opts":["0","744","24008","500"],"ans":0,"tip":"=SUMIF(A:A,\"مالية\",B:B) يجمع فقط صفوف مالية = 0","code":"=SUMIF(A:A,\"مالية\",B:B)"},{"cat":"text","q":"النص \"KW-509-2024\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2024","KW","251","509"],"ans":3,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"509\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"EG-280-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2026","151","280","EG"],"ans":2,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"280\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"EG-920-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["920","783","EG","2026"],"ans":0,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"920\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"QA-556-2024\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["556","2024","QA","861"],"ans":0,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"556\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"EG-960-2025\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["EG","960","2025","884"],"ans":1,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"960\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"AE-550-2023\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["830","AE","550","2023"],"ans":2,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"550\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"AE-427-2023\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2023","241","427","AE"],"ans":2,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"427\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"EG-823-2024\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["823","2024","EG","165"],"ans":0,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"823\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"QA-577-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["577","2026","163","QA"],"ans":0,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"577\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"QA-812-2023\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2023","812","QA","977"],"ans":1,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"812\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"AE-405-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["AE","405","2026","973"],"ans":1,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"405\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"KW-324-2025\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2025","KW","324","546"],"ans":2,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"324\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"AE-784-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2026","784","841","AE"],"ans":1,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"784\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"QA-646-2023\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["2023","QA","503","646"],"ans":3,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"646\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"EG-987-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["286","2026","EG","987"],"ans":3,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"987\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"AE-316-2026\" موجود في الخلية A1. ما نتيجة هذه الصيغة؟","opts":["316","434","AE","2026"],"ans":0,"tip":"MID يبدأ من الموضع 4 ويأخذ 3 أحرف = \"316\"","code":"=MID(A1,4,3)"},{"cat":"text","q":"النص \"SALES-REPORT-Q433\" في A1. ما نتيجة هذه الصيغة؟","opts":["SALES-R","SALES","T-Q433","SALES-"],"ans":3,"tip":"LEFT تأخذ 6 أحرف من بداية النص = \"SALES-\"","code":"=LEFT(A1,6)"},{"cat":"text","q":"النص \"CODE-ANALYST-9929\" في A1. ما نتيجة هذه الصيغة؟","opts":["CODE","929","CO","COD"],"ans":3,"tip":"LEFT تأخذ 3 أحرف من بداية النص = \"COD\"","code":"=LEFT(A1,3)"},{"cat":"text","q":"النص \"INVOICE-2026-VIP80\" في A1. ما نتيجة هذه الصيغة؟","opts":["IP80","INVO","INV","INVOI"],"ans":1,"tip":"LEFT تأخذ 4 أحرف من بداية النص = \"INVO\"","code":"=LEFT(A1,4)"},{"cat":"text","q":"النص \"DATA-CLEAN-OK28\" في A1. ما نتيجة هذه الصيغة؟","opts":["N-OK28","DATA","-OK28","DATA-"],"ans":2,"tip":"RIGHT تأخذ 5 أحرف من نهاية النص = \"-OK28\"","code":"=RIGHT(A1,5)"},{"cat":"text","q":"النص \"PROD-EXCEL-PRO40\" في A1. ما نتيجة هذه الصيغة؟","opts":["PRO","PROD","PR","O40"],"ans":0,"tip":"LEFT تأخذ 3 أحرف من بداية النص = \"PRO\"","code":"=LEFT(A1,3)"},{"cat":"text","q":"النص \"SALES-REPORT-Q492\" في A1. ما نتيجة هذه الصيغة؟","opts":["492","SA","SAL","SALE"],"ans":2,"tip":"LEFT تأخذ 3 أحرف من بداية النص = \"SAL\"","code":"=LEFT(A1,3)"},{"cat":"text","q":"النص \"DATA-CLEAN-OK16\" في A1. ما نتيجة هذه الصيغة؟","opts":["DATA-","DATA-C","-OK16","DATA"],"ans":0,"tip":"LEFT تأخذ 5 أحرف من بداية النص = \"DATA-\"","code":"=LEFT(A1,5)"},{"cat":"text","q":"النص \"INVOICE-2026-VIP65\" في A1. ما نتيجة هذه الصيغة؟","opts":["INV","P65","IP65","IN"],"ans":1,"tip":"RIGHT تأخذ 3 أحرف من نهاية النص = \"P65\"","code":"=RIGHT(A1,3)"},{"cat":"text","q":"النص \"SALES-REPORT-Q447\" في A1. ما نتيجة هذه الصيغة؟","opts":["SALE","-Q447","Q447","SAL"],"ans":2,"tip":"RIGHT تأخذ 4 أحرف من نهاية النص = \"Q447\"","code":"=RIGHT(A1,4)"},{"cat":"text","q":"النص \"DATA-CLEAN-OK69\" في A1. ما نتيجة هذه الصيغة؟","opts":["N-OK69","AN-OK69","DATA-C","DATA-"],"ans":0,"tip":"RIGHT تأخذ 6 أحرف من نهاية النص = \"N-OK69\"","code":"=RIGHT(A1,6)"},{"cat":"text","q":"النص \"CODE-ANALYST-9932\" في A1. ما نتيجة هذه الصيغة؟","opts":["-9932","CODE-A","CODE-","CODE"],"ans":2,"tip":"LEFT تأخذ 5 أحرف من بداية النص = \"CODE-\"","code":"=LEFT(A1,5)"},{"cat":"text","q":"النص \"DATA-CLEAN-OK79\" في A1. ما نتيجة هذه الصيغة؟","opts":["DATA","DATA-","N-OK79","-OK79"],"ans":3,"tip":"RIGHT تأخذ 5 أحرف من نهاية النص = \"-OK79\"","code":"=RIGHT(A1,5)"},{"cat":"text","q":"النص \"PROD-EXCEL-PRO63\" في A1. ما نتيجة هذه الصيغة؟","opts":["PROD-","PROD","PROD-E","PRO63"],"ans":0,"tip":"LEFT تأخذ 5 أحرف من بداية النص = \"PROD-\"","code":"=LEFT(A1,5)"},{"cat":"text","q":"النص \"DATA-CLEAN-OK90\" في A1. ما نتيجة هذه الصيغة؟","opts":["DA","DAT","K90","OK90"],"ans":2,"tip":"RIGHT تأخذ 3 أحرف من نهاية النص = \"K90\"","code":"=RIGHT(A1,3)"},{"cat":"text","q":"النص \"SALES-REPORT-Q463\" في A1. ما نتيجة هذه الصيغة؟","opts":["T-Q463","SALES-","SALES-R","SALES"],"ans":1,"tip":"LEFT تأخذ 6 أحرف من بداية النص = \"SALES-\"","code":"=LEFT(A1,6)"},{"cat":"text","q":"النص \"INVOICE-2026-VIP38\" في A1. ما نتيجة هذه الصيغة؟","opts":["INVOIC","-VIP38","INVOI","INVOICE"],"ans":0,"tip":"LEFT تأخذ 6 أحرف من بداية النص = \"INVOIC\"","code":"=LEFT(A1,6)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 80؟","opts":["جيد جداً","مقبول","ممتاز","جيد"],"ans":0,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و80 يقع في فئة \"جيد جداً\"","code":"=IFS(80>=90,\"ممتاز\",80>=80,\"جيد جداً\",80>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 72؟","opts":["جيد","جيد جداً","ممتاز","مقبول"],"ans":0,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و72 يقع في فئة \"جيد\"","code":"=IFS(72>=90,\"ممتاز\",72>=80,\"جيد جداً\",72>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 66؟","opts":["جيد","جيد جداً","مقبول","ممتاز"],"ans":2,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و66 يقع في فئة \"مقبول\"","code":"=IFS(66>=90,\"ممتاز\",66>=80,\"جيد جداً\",66>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 70؟","opts":["ممتاز","مقبول","جيد جداً","جيد"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و70 يقع في فئة \"جيد\"","code":"=IFS(70>=90,\"ممتاز\",70>=80,\"جيد جداً\",70>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 62؟","opts":["مقبول","جيد","جيد جداً","ممتاز"],"ans":0,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و62 يقع في فئة \"مقبول\"","code":"=IFS(62>=90,\"ممتاز\",62>=80,\"جيد جداً\",62>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 67؟","opts":["ممتاز","جيد","مقبول","جيد جداً"],"ans":2,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و67 يقع في فئة \"مقبول\"","code":"=IFS(67>=90,\"ممتاز\",67>=80,\"جيد جداً\",67>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 68؟","opts":["جيد جداً","مقبول","جيد","ممتاز"],"ans":1,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و68 يقع في فئة \"مقبول\"","code":"=IFS(68>=90,\"ممتاز\",68>=80,\"جيد جداً\",68>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 69؟","opts":["ممتاز","جيد","جيد جداً","مقبول"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و69 يقع في فئة \"مقبول\"","code":"=IFS(69>=90,\"ممتاز\",69>=80,\"جيد جداً\",69>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 94؟","opts":["ممتاز","مقبول","جيد","جيد جداً"],"ans":0,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و94 يقع في فئة \"ممتاز\"","code":"=IFS(94>=90,\"ممتاز\",94>=80,\"جيد جداً\",94>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 56؟","opts":["جيد","ممتاز","جيد جداً","مقبول"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و56 يقع في فئة \"مقبول\"","code":"=IFS(56>=90,\"ممتاز\",56>=80,\"جيد جداً\",56>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 61؟","opts":["جيد","جيد جداً","ممتاز","مقبول"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و61 يقع في فئة \"مقبول\"","code":"=IFS(61>=90,\"ممتاز\",61>=80,\"جيد جداً\",61>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 57؟","opts":["جيد","جيد جداً","ممتاز","مقبول"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و57 يقع في فئة \"مقبول\"","code":"=IFS(57>=90,\"ممتاز\",57>=80,\"جيد جداً\",57>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 54؟","opts":["ممتاز","جيد جداً","جيد","مقبول"],"ans":3,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و54 يقع في فئة \"مقبول\"","code":"=IFS(54>=90,\"ممتاز\",54>=80,\"جيد جداً\",54>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت الدرجة 86؟","opts":["ممتاز","مقبول","جيد جداً","جيد"],"ans":2,"tip":"IFS يفحص الشروط بالترتيب من الأعلى، و86 يقع في فئة \"جيد جداً\"","code":"=IFS(86>=90,\"ممتاز\",86>=80,\"جيد جداً\",86>=70,\"جيد\",TRUE,\"مقبول\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["FALSE","#VALUE!","TRUE","0"],"ans":0,"tip":"4=17 = False، و18=13 = False، وAND تُعطي FALSE","code":"=AND(4=17, 18=13)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["0","FALSE","#VALUE!","TRUE"],"ans":1,"tip":"19=20 = False، و14=4 = False، وAND تُعطي FALSE","code":"=AND(19=20, 14=4)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["TRUE","#VALUE!","FALSE","0"],"ans":0,"tip":"9>6 = True، و3>1 = True، وAND تُعطي TRUE","code":"=AND(9>6, 3>1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["#VALUE!","TRUE","0","FALSE"],"ans":1,"tip":"10<15 = True، و2=3 = False، وOR تُعطي TRUE","code":"=OR(10<15, 2=3)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["TRUE","#VALUE!","0","FALSE"],"ans":3,"tip":"14>9 = True، و4=5 = False، وAND تُعطي FALSE","code":"=AND(14>9, 4=5)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["FALSE","#VALUE!","TRUE","0"],"ans":0,"tip":"10<15 = True، و20<10 = False، وAND تُعطي FALSE","code":"=AND(10<15, 20<10)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["FALSE","#VALUE!","0","TRUE"],"ans":3,"tip":"15>20 = False، و3<9 = True، وOR تُعطي TRUE","code":"=OR(15>20, 3<9)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["#VALUE!","FALSE","TRUE","0"],"ans":1,"tip":"19=6 = False، و19<16 = False، وAND تُعطي FALSE","code":"=AND(19=6, 19<16)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["FALSE","TRUE","0","#VALUE!"],"ans":1,"tip":"19>14 = True، و14<11 = False، وOR تُعطي TRUE","code":"=OR(19>14, 14<11)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["#VALUE!","0","FALSE","TRUE"],"ans":3,"tip":"6=13 = False، و11<18 = True، وOR تُعطي TRUE","code":"=OR(6=13, 11<18)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["TRUE","#VALUE!","FALSE","0"],"ans":2,"tip":"11>18 = False، و9<15 = True، وAND تُعطي FALSE","code":"=AND(11>18, 9<15)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["TRUE","FALSE","0","#VALUE!"],"ans":1,"tip":"17<2 = False، و12=7 = False، وOR تُعطي FALSE","code":"=OR(17<2, 12=7)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["0","FALSE","#VALUE!","TRUE"],"ans":3,"tip":"10>6 = True، و15>10 = True، وAND تُعطي TRUE","code":"=AND(10>6, 15>10)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["FALSE","0","TRUE","#VALUE!"],"ans":0,"tip":"3<16 = True، و8>10 = False، وAND تُعطي FALSE","code":"=AND(3<16, 8>10)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["#VALUE!","0","FALSE","TRUE"],"ans":2,"tip":"16=7 = False، و8>20 = False، وOR تُعطي FALSE","code":"=OR(16=7, 8>20)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["#VALUE!","TRUE","FALSE","0"],"ans":2,"tip":"14<10 = False، و11>19 = False، وOR تُعطي FALSE","code":"=OR(14<10, 11>19)"},{"cat":"logic","q":"القيم في A1:A6 هي: [78, 71, 54, 52, 80, 79]. ما نتيجة هذه الصيغة؟","opts":["80","52","71","72"],"ans":2,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 71","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [83, 59, 39, 62, 15, 50]. ما نتيجة هذه الصيغة؟","opts":["60","59","83","15"],"ans":1,"tip":"SMALL تُرجع الترتيب رقم 4 من الأصغر = 59","code":"=SMALL(A1:A6,4)"},{"cat":"logic","q":"القيم في A1:A6 هي: [73, 14, 26, 74, 85, 52]. ما نتيجة هذه الصيغة؟","opts":["14","27","85","26"],"ans":3,"tip":"SMALL تُرجع الترتيب رقم 2 من الأصغر = 26","code":"=SMALL(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [11, 28, 62, 93, 29, 19]. ما نتيجة هذه الصيغة؟","opts":["28","29","93","11"],"ans":0,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 28","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [93, 20, 52, 96, 78, 58]. ما نتيجة هذه الصيغة؟","opts":["96","20","59","58"],"ans":3,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 58","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [40, 90, 97, 46, 39, 21]. ما نتيجة هذه الصيغة؟","opts":["21","47","97","46"],"ans":3,"tip":"LARGE تُرجع الترتيب رقم 3 من الأكبر = 46","code":"=LARGE(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [98, 48, 13, 15, 51, 17]. ما نتيجة هذه الصيغة؟","opts":["13","17","98","18"],"ans":1,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 17","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [41, 77, 62, 82, 97, 33]. ما نتيجة هذه الصيغة؟","opts":["33","97","83","82"],"ans":3,"tip":"LARGE تُرجع الترتيب رقم 2 من الأكبر = 82","code":"=LARGE(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [89, 97, 40, 73, 84, 28]. ما نتيجة هذه الصيغة؟","opts":["40","41","97","28"],"ans":0,"tip":"SMALL تُرجع الترتيب رقم 2 من الأصغر = 40","code":"=SMALL(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [95, 11, 69, 46, 96, 79]. ما نتيجة هذه الصيغة؟","opts":["95","96","100","11"],"ans":0,"tip":"LARGE تُرجع الترتيب رقم 2 من الأكبر = 95","code":"=LARGE(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [91, 64, 98, 42, 68, 48]. ما نتيجة هذه الصيغة؟","opts":["49","98","48","42"],"ans":2,"tip":"SMALL تُرجع الترتيب رقم 2 من الأصغر = 48","code":"=SMALL(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [58, 83, 55, 47, 12, 94]. ما نتيجة هذه الصيغة؟","opts":["56","94","12","55"],"ans":3,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 55","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [87, 73, 46, 39, 55, 38]. ما نتيجة هذه الصيغة؟","opts":["47","46","87","38"],"ans":1,"tip":"LARGE تُرجع الترتيب رقم 4 من الأكبر = 46","code":"=LARGE(A1:A6,4)"},{"cat":"logic","q":"القيم في A1:A6 هي: [90, 22, 92, 15, 49, 66]. ما نتيجة هذه الصيغة؟","opts":["23","15","22","92"],"ans":2,"tip":"SMALL تُرجع الترتيب رقم 2 من الأصغر = 22","code":"=SMALL(A1:A6,2)"},{"cat":"logic","q":"القيم في A1:A6 هي: [51, 63, 32, 35, 26, 79]. ما نتيجة هذه الصيغة؟","opts":["35","36","79","26"],"ans":0,"tip":"SMALL تُرجع الترتيب رقم 3 من الأصغر = 35","code":"=SMALL(A1:A6,3)"},{"cat":"logic","q":"القيم في A1:A6 هي: [47, 53, 24, 69, 19, 28]. ما نتيجة هذه الصيغة؟","opts":["69","25","24","19"],"ans":2,"tip":"SMALL تُرجع الترتيب رقم 2 من الأصغر = 24","code":"=SMALL(A1:A6,2)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["24","25","26","26"],"ans":0,"tip":"ROUNDUP إلى 0 منزلة عشرية للعدد 23.7655 = 24","code":"=ROUNDUP(23.7655,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["588.6","588.1","588.6","589.1"],"ans":1,"tip":"ROUND إلى 1 منزلة عشرية للعدد 588.1299 = 588.1","code":"=ROUND(588.1299,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["623.2","622.7","623.2","623.7"],"ans":1,"tip":"ROUNDDOWN إلى 1 منزلة عشرية للعدد 622.7319 = 622.7","code":"=ROUNDDOWN(622.7319,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["638.41","639.42","638.42","638.92"],"ans":2,"tip":"ROUNDUP إلى 2 منزلة عشرية للعدد 638.414 = 638.42","code":"=ROUNDUP(638.414,2)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["55.9","55.4","55.4","54.9"],"ans":3,"tip":"ROUNDUP إلى 1 منزلة عشرية للعدد 54.85 = 54.9","code":"=ROUNDUP(54.85,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["887.5","888.5","888.0","888.0"],"ans":0,"tip":"ROUNDUP إلى 1 منزلة عشرية للعدد 887.5 = 887.5","code":"=ROUNDUP(887.5,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["593","593","592","591"],"ans":3,"tip":"ROUNDUP إلى 0 منزلة عشرية للعدد 590.8796 = 591","code":"=ROUNDUP(590.8796,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["940","939","938","940"],"ans":2,"tip":"ROUNDDOWN إلى 0 منزلة عشرية للعدد 938.723 = 938","code":"=ROUNDDOWN(938.723,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["449.8","450.8","450.3","450.3"],"ans":0,"tip":"ROUND إلى 1 منزلة عشرية للعدد 449.8 = 449.8","code":"=ROUND(449.8,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["71","72","70","72"],"ans":2,"tip":"ROUND إلى 0 منزلة عشرية للعدد 69.884 = 70","code":"=ROUND(69.884,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["646","647","645","647"],"ans":2,"tip":"ROUND إلى 0 منزلة عشرية للعدد 644.6457 = 645","code":"=ROUND(644.6457,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["790","788","790","789"],"ans":1,"tip":"ROUNDDOWN إلى 0 منزلة عشرية للعدد 788.32 = 788","code":"=ROUNDDOWN(788.32,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["814.6","814.6","815.1","814.1"],"ans":3,"tip":"ROUND إلى 1 منزلة عشرية للعدد 814.11 = 814.1","code":"=ROUND(814.11,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["987.7","987.2","987.2","986.7"],"ans":3,"tip":"ROUND إلى 1 منزلة عشرية للعدد 986.6645 = 986.7","code":"=ROUND(986.6645,1)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["141","142","140","142"],"ans":2,"tip":"ROUNDDOWN إلى 0 منزلة عشرية للعدد 140.353 = 140","code":"=ROUNDDOWN(140.353,0)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة؟","opts":["273.45","272.95","272.95","272.45"],"ans":3,"tip":"ROUNDUP إلى 2 منزلة عشرية للعدد 272.45 = 272.45","code":"=ROUNDUP(272.45,2)"},{"cat":"logic","q":"القسم/القيمة: مالية/38، مالية/88، IT/15، موارد بشرية/76، موارد بشرية/48، مبيعات/68، مالية/13، موارد بشرية/17. كم عدد صفوف \"مالية\" التي قيمتها أكبر من 55؟","opts":["3","1","2","0"],"ans":1,"tip":"=COUNTIFS(A:A,\"مالية\",B:B,\">55\") تُرجع 1","code":"=COUNTIFS(A:A,\"مالية\",B:B,\">55\")"},{"cat":"logic","q":"القسم/القيمة: مالية/26، مالية/45، مبيعات/89، مبيعات/84، IT/80، موارد بشرية/51، تسويق/58، مبيعات/86. كم عدد صفوف \"موارد بشرية\" التي قيمتها أكبر من 48؟","opts":["2","0","1","4"],"ans":2,"tip":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">48\") تُرجع 1","code":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">48\")"},{"cat":"logic","q":"القسم/القيمة: موارد بشرية/61، تسويق/63، مالية/22، مالية/50، تسويق/64، مالية/50، IT/42، مالية/57. كم عدد صفوف \"تسويق\" التي قيمتها أكبر من 60؟","opts":["1","3","4","2"],"ans":3,"tip":"=COUNTIFS(A:A,\"تسويق\",B:B,\">60\") تُرجع 2","code":"=COUNTIFS(A:A,\"تسويق\",B:B,\">60\")"},{"cat":"logic","q":"القسم/القيمة: مالية/81، مبيعات/52، IT/25، تسويق/62، موارد بشرية/55، مبيعات/64، موارد بشرية/16، موارد بشرية/46. كم عدد صفوف \"موارد بشرية\" التي قيمتها أكبر من 49؟","opts":["3","0","1","2"],"ans":2,"tip":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">49\") تُرجع 1","code":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">49\")"},{"cat":"logic","q":"القسم/القيمة: تسويق/45، مالية/83، تسويق/38، مبيعات/64، IT/81، موارد بشرية/89، IT/88، مبيعات/81. كم عدد صفوف \"مبيعات\" التي قيمتها أكبر من 68؟","opts":["2","5","1","0"],"ans":2,"tip":"=COUNTIFS(A:A,\"مبيعات\",B:B,\">68\") تُرجع 1","code":"=COUNTIFS(A:A,\"مبيعات\",B:B,\">68\")"},{"cat":"logic","q":"القسم/القيمة: IT/61، IT/18، IT/28، IT/13، مبيعات/21، تسويق/77، تسويق/37، موارد بشرية/58. كم عدد صفوف \"مالية\" التي قيمتها أكبر من 59؟","opts":["0","2","1","3"],"ans":0,"tip":"=COUNTIFS(A:A,\"مالية\",B:B,\">59\") تُرجع 0","code":"=COUNTIFS(A:A,\"مالية\",B:B,\">59\")"},{"cat":"logic","q":"القسم/القيمة: موارد بشرية/20، موارد بشرية/44، مبيعات/66، مبيعات/64، تسويق/72، تسويق/87، موارد بشرية/66، مبيعات/63. كم عدد صفوف \"IT\" التي قيمتها أكبر من 43؟","opts":["2","0","1","4"],"ans":1,"tip":"=COUNTIFS(A:A,\"IT\",B:B,\">43\") تُرجع 0","code":"=COUNTIFS(A:A,\"IT\",B:B,\">43\")"},{"cat":"logic","q":"القسم/القيمة: IT/86، موارد بشرية/17، مالية/10، موارد بشرية/36، IT/48، مبيعات/37، تسويق/27، مالية/42. كم عدد صفوف \"IT\" التي قيمتها أكبر من 50؟","opts":["3","0","2","1"],"ans":3,"tip":"=COUNTIFS(A:A,\"IT\",B:B,\">50\") تُرجع 1","code":"=COUNTIFS(A:A,\"IT\",B:B,\">50\")"},{"cat":"logic","q":"القسم/القيمة: تسويق/19، تسويق/60، مالية/15، موارد بشرية/65، تسويق/12، موارد بشرية/68، موارد بشرية/19، IT/50. كم عدد صفوف \"موارد بشرية\" التي قيمتها أكبر من 57؟","opts":["2","1","3","6"],"ans":0,"tip":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">57\") تُرجع 2","code":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">57\")"},{"cat":"logic","q":"القسم/القيمة: IT/56، مبيعات/21، مالية/65، مبيعات/23، IT/41، تسويق/65، موارد بشرية/85، مالية/61. كم عدد صفوف \"موارد بشرية\" التي قيمتها أكبر من 35؟","opts":["1","2","4","0"],"ans":0,"tip":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">35\") تُرجع 1","code":"=COUNTIFS(A:A,\"موارد بشرية\",B:B,\">35\")"},{"cat":"logic","q":"القسم/القيمة: تسويق/34، IT/54، تسويق/54، مبيعات/28، موارد بشرية/40، مبيعات/23، موارد بشرية/28، موارد بشرية/42. كم عدد صفوف \"تسويق\" التي قيمتها أكبر من 41؟","opts":["5","1","0","2"],"ans":1,"tip":"=COUNTIFS(A:A,\"تسويق\",B:B,\">41\") تُرجع 1","code":"=COUNTIFS(A:A,\"تسويق\",B:B,\">41\")"},{"cat":"logic","q":"القسم/القيمة: تسويق/51، مالية/90، مالية/50، موارد بشرية/29، موارد بشرية/66، مالية/18، موارد بشرية/70، موارد بشرية/66. كم عدد صفوف \"IT\" التي قيمتها أكبر من 47؟","opts":["1","0","2","4"],"ans":1,"tip":"=COUNTIFS(A:A,\"IT\",B:B,\">47\") تُرجع 0","code":"=COUNTIFS(A:A,\"IT\",B:B,\">47\")"},{"cat":"logic","q":"القسم/القيمة: IT/21، مالية/88، مالية/86، مبيعات/74، مبيعات/59، IT/69، IT/84، مبيعات/80. كم عدد صفوف \"مبيعات\" التي قيمتها أكبر من 58؟","opts":["3","2","7","4"],"ans":0,"tip":"=COUNTIFS(A:A,\"مبيعات\",B:B,\">58\") تُرجع 3","code":"=COUNTIFS(A:A,\"مبيعات\",B:B,\">58\")"},{"cat":"logic","q":"القسم/القيمة: موارد بشرية/32، تسويق/15، مبيعات/41، مالية/66، مبيعات/66، IT/77، مبيعات/76، موارد بشرية/88. كم عدد صفوف \"تسويق\" التي قيمتها أكبر من 53؟","opts":["0","3","1","3"],"ans":0,"tip":"=COUNTIFS(A:A,\"تسويق\",B:B,\">53\") تُرجع 0","code":"=COUNTIFS(A:A,\"تسويق\",B:B,\">53\")"},{"cat":"logic","q":"البيانات: موارد بشرية:2428، IT:2539، IT:2774، موارد بشرية:7557، مالية:4327، IT:7928. ما متوسط رواتب \"موارد بشرية\" فقط؟","opts":["4592","4992","5192","4842"],"ans":1,"tip":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B) ≈ 4992","code":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"البيانات: موارد بشرية:7436، تسويق:4865، IT:7374، مالية:3056، موارد بشرية:7806، مبيعات:4536. ما متوسط رواتب \"موارد بشرية\" فقط؟","opts":["7621","7471","5846","7821"],"ans":0,"tip":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B) ≈ 7621","code":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"البيانات: تسويق:7489، موارد بشرية:2765، مالية:6165، IT:2149، IT:4530، تسويق:3754. ما متوسط رواتب \"IT\" فقط؟","opts":["3540","3190","3340","4475"],"ans":2,"tip":"=AVERAGEIF(A:A,\"IT\",B:B) ≈ 3340","code":"=AVERAGEIF(A:A,\"IT\",B:B)"},{"cat":"logic","q":"البيانات: تسويق:3269، مبيعات:4423، مبيعات:6158، موارد بشرية:8841، موارد بشرية:2309، IT:8277. ما متوسط رواتب \"موارد بشرية\" فقط؟","opts":["5575","5425","5546","5775"],"ans":0,"tip":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B) ≈ 5575","code":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"البيانات: تسويق:3329، تسويق:8810، موارد بشرية:8627، تسويق:7907، مالية:2357، مالية:4984. ما متوسط رواتب \"تسويق\" فقط؟","opts":["6682","6532","6882","6002"],"ans":0,"tip":"=AVERAGEIF(A:A,\"تسويق\",B:B) ≈ 6682","code":"=AVERAGEIF(A:A,\"تسويق\",B:B)"},{"cat":"logic","q":"البيانات: مالية:3916، موارد بشرية:3959، IT:8624، مالية:8841، تسويق:5013، موارد بشرية:5609. ما متوسط رواتب \"مالية\" فقط؟","opts":["6378","6228","5994","6578"],"ans":0,"tip":"=AVERAGEIF(A:A,\"مالية\",B:B) ≈ 6378","code":"=AVERAGEIF(A:A,\"مالية\",B:B)"},{"cat":"logic","q":"البيانات: تسويق:8691، تسويق:8563، موارد بشرية:3133، IT:2427، مالية:5040، موارد بشرية:2840. ما متوسط رواتب \"موارد بشرية\" فقط؟","opts":["3186","2836","5116","2986"],"ans":3,"tip":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B) ≈ 2986","code":"=AVERAGEIF(A:A,\"موارد بشرية\",B:B)"},{"cat":"logic","q":"البيانات: تسويق:4234، مالية:6205، تسويق:8807، مالية:2751، تسويق:8690، مالية:4863. ما متوسط رواتب \"مبيعات\" فقط؟","opts":["4434","4084","4234","5925"],"ans":2,"tip":"=AVERAGEIF(A:A,\"مبيعات\",B:B) ≈ 4234","code":"=AVERAGEIF(A:A,\"مبيعات\",B:B)"},{"cat":"logic","q":"البيانات: موارد بشرية:5063، تسويق:5163، مبيعات:5071، تسويق:2230، IT:2811، IT:8482. ما متوسط رواتب \"تسويق\" فقط؟","opts":["4803","3896","3696","3546"],"ans":2,"tip":"=AVERAGEIF(A:A,\"تسويق\",B:B) ≈ 3696","code":"=AVERAGEIF(A:A,\"تسويق\",B:B)"},{"cat":"logic","q":"البيانات: مالية:7702، تسويق:8216، مالية:5674، موارد بشرية:2043، مبيعات:2155، IT:3766. ما متوسط رواتب \"تسويق\" فقط؟","opts":["8416","8066","8216","4926"],"ans":2,"tip":"=AVERAGEIF(A:A,\"تسويق\",B:B) ≈ 8216","code":"=AVERAGEIF(A:A,\"تسويق\",B:B)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: نور, محمد, أحمد. ما نتيجة هذه الصيغة؟","opts":["نور-محمد-أحمد","نور محمد أحمد","أحمد-محمد-نور","نور,محمد,أحمد"],"ans":0,"tip":"TEXTJOIN تدمج النصوص بفاصل \"-\" بين كل قيمتين = \"نور-محمد-أحمد\"","code":"=TEXTJOIN(\"-\",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: سارة, أحمد, نور. ما نتيجة هذه الصيغة؟","opts":["سارة,أحمد,نور","نور, أحمد, سارة","سارة أحمد نور","سارة, أحمد, نور"],"ans":3,"tip":"TEXTJOIN تدمج النصوص بفاصل \", \" بين كل قيمتين = \"سارة, أحمد, نور\"","code":"=TEXTJOIN(\", \",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: محمد, هند, نور. ما نتيجة هذه الصيغة؟","opts":["نور-هند-محمد","محمد,هند,نور","محمد-هند-نور","محمد هند نور"],"ans":2,"tip":"TEXTJOIN تدمج النصوص بفاصل \"-\" بين كل قيمتين = \"محمد-هند-نور\"","code":"=TEXTJOIN(\"-\",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: محمد, ليلى, خالد. ما نتيجة هذه الصيغة؟","opts":["محمد,ليلى,خالد","خالد-ليلى-محمد","محمد-ليلى-خالد","محمد ليلى خالد"],"ans":2,"tip":"TEXTJOIN تدمج النصوص بفاصل \"-\" بين كل قيمتين = \"محمد-ليلى-خالد\"","code":"=TEXTJOIN(\"-\",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: خالد, هند, نور. ما نتيجة هذه الصيغة؟","opts":["خالد-هند-نور","خالد هند نور","خالد,هند,نور","نور-هند-خالد"],"ans":0,"tip":"TEXTJOIN تدمج النصوص بفاصل \"-\" بين كل قيمتين = \"خالد-هند-نور\"","code":"=TEXTJOIN(\"-\",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: أحمد, محمد, هند. ما نتيجة هذه الصيغة؟","opts":["هند | محمد | أحمد","أحمد | محمد | هند","أحمد محمد هند","أحمد,محمد,هند"],"ans":1,"tip":"TEXTJOIN تدمج النصوص بفاصل \" | \" بين كل قيمتين = \"أحمد | محمد | هند\"","code":"=TEXTJOIN(\" | \",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: ليلى, سارة, أحمد. ما نتيجة هذه الصيغة؟","opts":["ليلى,سارة,أحمد","ليلى | سارة | أحمد","أحمد | سارة | ليلى","ليلى سارة أحمد"],"ans":1,"tip":"TEXTJOIN تدمج النصوص بفاصل \" | \" بين كل قيمتين = \"ليلى | سارة | أحمد\"","code":"=TEXTJOIN(\" | \",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: هند, ليلى, نور. ما نتيجة هذه الصيغة؟","opts":["نور, ليلى, هند","هند ليلى نور","هند, ليلى, نور","هند,ليلى,نور"],"ans":2,"tip":"TEXTJOIN تدمج النصوص بفاصل \", \" بين كل قيمتين = \"هند, ليلى, نور\"","code":"=TEXTJOIN(\", \",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: هند, أحمد, محمد. ما نتيجة هذه الصيغة؟","opts":["هند,أحمد,محمد","هند أحمد محمد","محمد-أحمد-هند","هند-أحمد-محمد"],"ans":3,"tip":"TEXTJOIN تدمج النصوص بفاصل \"-\" بين كل قيمتين = \"هند-أحمد-محمد\"","code":"=TEXTJOIN(\"-\",TRUE,A1:A3)"},{"cat":"text","q":"الخلايا A1:A3 تحتوي: ليلى, محمد, علي. ما نتيجة هذه الصيغة؟","opts":["ليلى محمد علي","ليلى | محمد | علي","ليلى,محمد,علي","علي | محمد | ليلى"],"ans":1,"tip":"TEXTJOIN تدمج النصوص بفاصل \" | \" بين كل قيمتين = \"ليلى | محمد | علي\"","code":"=TEXTJOIN(\" | \",TRUE,A1:A3)"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 97؟","opts":["0","نجح","رسب","خطأ"],"ans":1,"tip":"بما أن 97 >= 42، فالنتيجة \"نجح\"","code":"=IF(97>=42,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 84؟","opts":["0","رسب","نجح","خطأ"],"ans":2,"tip":"بما أن 84 >= 51، فالنتيجة \"نجح\"","code":"=IF(84>=51,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 56؟","opts":["نجح","خطأ","رسب","0"],"ans":0,"tip":"بما أن 56 >= 55، فالنتيجة \"نجح\"","code":"=IF(56>=55,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 24؟","opts":["رسب","خطأ","نجح","0"],"ans":0,"tip":"بما أن 24 < 61، فالنتيجة \"رسب\"","code":"=IF(24>=61,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 11؟","opts":["خطأ","0","نجح","رسب"],"ans":3,"tip":"بما أن 11 < 57، فالنتيجة \"رسب\"","code":"=IF(11>=57,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 70؟","opts":["رسب","0","نجح","خطأ"],"ans":2,"tip":"بما أن 70 >= 48، فالنتيجة \"نجح\"","code":"=IF(70>=48,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 42؟","opts":["رسب","0","نجح","خطأ"],"ans":0,"tip":"بما أن 42 < 48، فالنتيجة \"رسب\"","code":"=IF(42>=48,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 22؟","opts":["0","رسب","نجح","خطأ"],"ans":1,"tip":"بما أن 22 < 58، فالنتيجة \"رسب\"","code":"=IF(22>=58,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 94؟","opts":["خطأ","نجح","رسب","0"],"ans":1,"tip":"بما أن 94 >= 52، فالنتيجة \"نجح\"","code":"=IF(94>=52,\"نجح\",\"رسب\")"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 10؟","opts":["خطأ","رسب","نجح","0"],"ans":1,"tip":"بما أن 10 < 70، فالنتيجة \"رسب\"","code":"=IF(10>=70,\"نجح\",\"رسب\")"},{"cat":"lookup","q":"جدول الموظفين: أحمد:5101، محمد:7866، هند:16755، فهد:14570، سارة:10001 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["16755","10001","7866","5101"],"ans":0,"tip":"تبحث عن \"هند\" وتُرجع الراتب المقابل = 16755","code":"=VLOOKUP(\"هند\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: هند:10521، سارة:9150، محمد:14642، علي:8566، فهد:8089 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["9150","8566","8089","10521"],"ans":3,"tip":"تبحث عن \"هند\" وتُرجع الراتب المقابل = 10521","code":"=XLOOKUP(\"هند\",A:A,B:B)"},{"cat":"lookup","q":"جدول الموظفين: هند:7279، نور:6009، علي:6223، ليلى:17972، ريم:5213 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["6223","17972","6009","5213"],"ans":1,"tip":"تبحث عن \"ليلى\" وتُرجع الراتب المقابل = 17972","code":"=XLOOKUP(\"ليلى\",A:A,B:B)"},{"cat":"lookup","q":"جدول الموظفين: ريم:15662، فهد:15625، علي:19193، محمد:15472، سارة:14448 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["14448","15472","15625","15662"],"ans":2,"tip":"تبحث عن \"فهد\" وتُرجع الراتب المقابل = 15625","code":"=VLOOKUP(\"فهد\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: أحمد:6126، ليلى:14026، ريم:18487، نور:5412، علي:5077 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["14026","18487","5412","5077"],"ans":1,"tip":"تبحث عن \"ريم\" وتُرجع الراتب المقابل = 18487","code":"=VLOOKUP(\"ريم\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: محمد:15142، ليلى:12476، سارة:9644، نور:6102، خالد:18384 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["6102","15142","9644","18384"],"ans":3,"tip":"تبحث عن \"خالد\" وتُرجع الراتب المقابل = 18384","code":"=INDEX(B:B,MATCH(\"خالد\",A:A,0))"},{"cat":"lookup","q":"جدول الموظفين: علي:7694، محمد:9669، ريم:19523، هند:19415، ليلى:12501 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["19523","12501","9669","19415"],"ans":0,"tip":"تبحث عن \"ريم\" وتُرجع الراتب المقابل = 19523","code":"=XLOOKUP(\"ريم\",A:A,B:B)"},{"cat":"lookup","q":"جدول الموظفين: فهد:6762، ريم:13696، سارة:19427، علي:13513، ليلى:6526 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["6762","13513","6526","13696"],"ans":3,"tip":"تبحث عن \"ريم\" وتُرجع الراتب المقابل = 13696","code":"=INDEX(B:B,MATCH(\"ريم\",A:A,0))"},{"cat":"lookup","q":"جدول الموظفين: فهد:10825، علي:14127، نور:14469، خالد:4496، ريم:12159 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["12159","4496","14127","10825"],"ans":0,"tip":"تبحث عن \"ريم\" وتُرجع الراتب المقابل = 12159","code":"=VLOOKUP(\"ريم\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: سارة:11933، أحمد:11609، محمد:7342، نور:9573، خالد:13939 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["9573","13939","11609","7342"],"ans":2,"tip":"تبحث عن \"أحمد\" وتُرجع الراتب المقابل = 11609","code":"=VLOOKUP(\"أحمد\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: ريم:11642، فهد:6007، سارة:8382، محمد:11366، هند:8061 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["11366","8382","6007","8061"],"ans":2,"tip":"تبحث عن \"فهد\" وتُرجع الراتب المقابل = 6007","code":"=XLOOKUP(\"فهد\",A:A,B:B)"},{"cat":"lookup","q":"جدول الموظفين: ليلى:12163، فهد:12433، نور:11648، خالد:12171، سارة:18402 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["12163","18402","11648","12171"],"ans":2,"tip":"تبحث عن \"نور\" وتُرجع الراتب المقابل = 11648","code":"=VLOOKUP(\"نور\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: فهد:12108، ليلى:13789، أحمد:18456، هند:17809، محمد:14719 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["17809","12108","14719","13789"],"ans":0,"tip":"تبحث عن \"هند\" وتُرجع الراتب المقابل = 17809","code":"=VLOOKUP(\"هند\",A:B,2,0)"},{"cat":"lookup","q":"جدول الموظفين: خالد:13343، ليلى:13204، أحمد:7189، نور:9939، هند:13064 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["13064","7189","13204","9939"],"ans":1,"tip":"تبحث عن \"أحمد\" وتُرجع الراتب المقابل = 7189","code":"=XLOOKUP(\"أحمد\",A:A,B:B)"},{"cat":"lookup","q":"جدول الموظفين: محمد:13139، سارة:19383، خالد:9990، فهد:16369، هند:6363 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["13139","16369","6363","19383"],"ans":3,"tip":"تبحث عن \"سارة\" وتُرجع الراتب المقابل = 19383","code":"=INDEX(B:B,MATCH(\"سارة\",A:A,0))"},{"cat":"lookup","q":"جدول الموظفين: ليلى:18633، هند:12446، ريم:6290، سارة:9373، علي:19259 (الاسم في A، الراتب في B). ما ناتج هذه الصيغة؟","opts":["19259","18633","12446","9373"],"ans":0,"tip":"تبحث عن \"علي\" وتُرجع الراتب المقابل = 19259","code":"=VLOOKUP(\"علي\",A:B,2,0)"},{"cat":"lookup","q":"ما الفرق الجوهري بين VLOOKUP وHLOOKUP؟","opts":["VLOOKUP يعمل فقط مع الأرقام","VLOOKUP للبحث العمودي وHLOOKUP للبحث الأفقي","لا يوجد فرق بينهما","HLOOKUP أسرع دائماً"],"ans":1,"tip":"VLOOKUP تبحث عمودياً (V=Vertical) وHLOOKUP تبحث أفقياً (H=Horizontal) عبر صفوف الجدول."},{"cat":"lookup","q":"لماذا يُفضّل XLOOKUP على VLOOKUP في المشاريع الحديثة؟","opts":["لا فرق حقيقي بينهما","XLOOKUP يبحث يميناً ويساراً ولا يتأثر بإدراج أعمدة جديدة","XLOOKUP أقدم من VLOOKUP","VLOOKUP يدعم عدة نتائج"],"ans":1,"tip":"XLOOKUP لا يشترط ترتيب الأعمدة ويستمر بالعمل حتى لو أُضيف عمود جديد، بعكس VLOOKUP الذي يعتمد على رقم العمود الثابت."},{"cat":"lookup","q":"ما وظيفة الوسيط الرابع (اختياري) في VLOOKUP؟","opts":["تحديد التطابق التام (FALSE/0) أو التقريبي (TRUE/1)","تحديد لون الخلية","تحديد عدد الأعمدة","لا وجود لوسيط رابع"],"ans":0,"tip":"الوسيط الرابع يحدد نوع المطابقة: 0 أو FALSE لتطابق تام، و1 أو TRUE (أو حذفه) لتطابق تقريبي وهو مصدر شائع للأخطاء."},{"cat":"lookup","q":"ما الميزة الفريدة لدالة INDEX & MATCH مقارنة بـ VLOOKUP؟","opts":["لا تحتاج نطاق بيانات","أسرع 10 أضعاف دائماً","تعمل فقط في Excel 365","تسمح بالبحث لليسار وتتحمل إدراج أعمدة دون كسر الصيغة"],"ans":3,"tip":"INDEX & MATCH تفصل موضع البحث عن عمود الإرجاع، فتستطيع البحث يساراً ولا تتأثر بإدراج أو حذف أعمدة بينهما."},{"cat":"lookup","q":"ماذا يحدث إذا نسيت وضع علامة $ (تثبيت) في نطاق VLOOKUP عند سحب الصيغة لأسفل؟","opts":["لا شيء، الصيغة تعمل بشكل طبيعي دائماً","سيتحرك النطاق مع كل صف فينتج أخطاء أو نتائج خاطئة","ستتحول الصيغة إلى نص","ستظهر رسالة تحذير تلقائية من Excel"],"ans":1,"tip":"بدون $ فإن النطاق نسبي ويتحرك مع كل صف عند السحب، مما يُخرج النتائج عن الجدول الأصلي ويسبب أخطاء #N/A أو قيماً خاطئة."},{"cat":"lookup","q":"دالة MATCH تُرجع ماذا بالضبط؟","opts":["صح أو خطأ فقط","قيمة الخلية المطابقة","اسم العمود","الموضع (الترتيب) الرقمي للعنصر داخل النطاق وليس القيمة نفسها"],"ans":3,"tip":"MATCH تبحث عن قيمة وتُرجع موضعها الرقمي (مثلاً 3) داخل النطاق، وهذا الموضع يُستخدم كمدخل لدالة INDEX."},{"cat":"lookup","q":"ما البديل الحديث في Excel 365 الذي يُعيد مصفوفة كاملة تطابق شروطاً متعددة؟","opts":["FILTER","TRIM","COUNTA","VLOOKUP"],"ans":0,"tip":"دالة FILTER من دوال المصفوفات الديناميكية، تُرجع كل الصفوف المطابقة لشرط أو أكثر وتتحدث تلقائياً."},{"cat":"lookup","q":"في XLOOKUP، ما فائدة الوسيط الرابع (if_not_found)؟","opts":["تسريع الحساب","تحديد نص بديل يظهر بدلاً من #N/A عند عدم وجود تطابق","تحديد لون الخط","تحديد نوع البيانات"],"ans":1,"tip":"هذا الوسيط يسمح بإرجاع قيمة بديلة (مثل \"غير موجود\") مباشرة دون الحاجة لدالة IFERROR إضافية."},{"cat":"logic","q":"لماذا تُعد IFS أوضح من تداخل عدة دوال IF متتالية؟","opts":["IFS أسرع في المعالجة","لا فرق بينهما إطلاقاً","IFS تدعم شروطاً غير محدودة فقط في Excel 2010","تكتب كل شرط ونتيجته كزوج متتابع دون أقواس متداخلة معقدة"],"ans":3,"tip":"IFS تكتب الشروط والنتائج كأزواج متتالية بلا حاجة لتعشيش الأقواس، مما يقلل الأخطاء ويسهل القراءة والصيانة."},{"cat":"logic","q":"ما وظيفة الشرط TRUE في نهاية دالة IFS عادة؟","opts":["يُرجع قيمة فارغة دائماً","لا وظيفة له","يعمل كحالة افتراضية (else) عند عدم تحقق أي شرط سابق","يوقف الصيغة عن العمل"],"ans":2,"tip":"وضع TRUE كآخر شرط يضمن وجود نتيجة افتراضية تُعاد إذا لم تتحقق أي من الشروط السابقة، فتتجنب ظهور #N/A."},{"cat":"logic","q":"ما الفرق بين SUMIF وSUMIFS؟","opts":["SUMIF تعمل فقط مع النصوص","SUMIF لشرط واحد فقط، وSUMIFS تدعم عدة شروط معاً","لا فرق، الاسمان لنفس الدالة","SUMIFS أقدم من SUMIF"],"ans":1,"tip":"SUMIF مصممة لشرط واحد، بينما SUMIFS تسمح بإضافة عدة أزواج (نطاق شرط + شرط) في نفس الصيغة."},{"cat":"logic","q":"لماذا يجب الانتباه لترتيب الوسائط عند الانتقال من SUMIF إلى SUMIFS؟","opts":["لا يوجد اختلاف في الترتيب إطلاقاً","لأن SUMIF تضع نطاق الجمع أخيراً بينما SUMIFS تضعه أولاً","لأن SUMIFS لا تحتاج نطاق شرط","لأن SUMIF تحتاج نطاقاً واحداً فقط بلا شروط"],"ans":1,"tip":"في SUMIF: (نطاق_الشرط، الشرط، نطاق_الجمع) بينما في SUMIFS: (نطاق_الجمع أولاً، ثم أزواج الشرط) — خطأ شائع جداً."},{"cat":"logic","q":"ما فائدة دالة IFERROR في التقارير الاحترافية؟","opts":["تستبدل رسائل الخطأ مثل #N/A أو #DIV/0! بقيمة أو نص بديل مفهوم","تحذف الصفوف التي بها خطأ نهائياً","تُصلح الصيغة الأصلية تلقائياً","تعمل فقط مع القسمة"],"ans":0,"tip":"IFERROR تلتقط أي نوع خطأ ناتج عن الصيغة الأولى وتستبدله بقيمة بديلة، فتحافظ على شكل احترافي بدلاً من رموز الأخطاء."},{"cat":"logic","q":"متى تُفضّل استخدام SUBTOTAL بدلاً من SUM في جدول به فلتر؟","opts":["عندما تريد جمع كل الصفوف بلا استثناء","SUBTOTAL دالة نصية فقط","عندما لا يوجد فلتر إطلاقاً","عندما تريد تجاهل الصفوف المخفية بالفلتر وجمع المرئي فقط"],"ans":3,"tip":"SUBTOTAL برقم دالة 9 تتجاهل الصفوف المخفية بالفلترة اليدوية وتحسب فقط الصفوف الظاهرة، بعكس SUM التي تجمع كل شيء."},{"cat":"logic","q":"ما وظيفة دالة COUNTA مقارنة بـ COUNT؟","opts":["COUNTA تعد أي خلية غير فارغة (نص أو رقم)، وCOUNT تعد الأرقام فقط","COUNTA تعمل فقط مع النصوص","لا فرق بينهما","COUNTA تعد الأرقام فقط"],"ans":0,"tip":"COUNT تحسب فقط الخلايا التي تحتوي أرقاماً، بينما COUNTA تحسب أي خلية غير فارغة سواء كانت نصاً أو رقماً أو تاريخاً."},{"cat":"logic","q":"لماذا تُعتبر NOT مفيدة عند الجمع مع IF؟","opts":["تعكس نتيجة منطقية (تحوّل TRUE إلى FALSE والعكس) لتبسيط شروط الاستبعاد","تجمع الأرقام السالبة","تحذف الخلايا الفارغة","لا علاقة لها بالمنطق"],"ans":0,"tip":"NOT تعكس القيمة المنطقية، فتُستخدم بسهولة لصياغة شروط الاستبعاد مثل \"إذا لم يكن القسم كذا\"."},{"cat":"text","q":"ما الفرق بين TRIM وCLEAN؟","opts":["TRIM تعمل فقط مع الأرقام","لا فرق، دالتان لنفس الغرض","TRIM تحذف المسافات الزائدة، وCLEAN تحذف الأحرف غير المرئية (مثل فواصل الأسطر المخفية)","CLEAN تحذف الأرقام فقط"],"ans":2,"tip":"TRIM تُبقي مسافة واحدة بين الكلمات وتحذف الزائد من البداية والنهاية، بينما CLEAN تُزيل رموزاً غير قابلة للطباعة تأتي غالباً من أنظمة خارجية."},{"cat":"text","q":"ما فائدة CONCATENATE أو عامل & مقارنة بـ TEXTJOIN؟","opts":["TEXTJOIN تسمح بإضافة فاصل تلقائي بين كل القيم وتجاهل الفارغة بسهولة أكبر","CONCATENATE أحدث من TEXTJOIN","& لا يعمل مع النصوص","لا فرق بينهما إطلاقاً"],"ans":0,"tip":"TEXTJOIN تقبل نطاقاً كاملاً مع فاصل واحد وخيار تجاهل الخلايا الفارغة، بينما CONCATENATE و& تتطلب كتابة كل خلية والفاصل يدوياً."},{"cat":"text","q":"متى تستخدم دالة LEN؟","opts":["لمعرفة عدد الأحرف في نص، مفيدة للتحقق من صحة أكواد أو أرقام هواتف","لجمع الأرقام في نص","لتحويل النص لأرقام","لحذف المسافات"],"ans":0,"tip":"LEN تُرجع عدد الأحرف في الخلية، وتُستخدم كثيراً للتحقق من طول كود معين مثل رقم هوية أو هاتف قبل معالجته."},{"cat":"text","q":"ما وظيفة دالة SUBSTITUTE؟","opts":["تحويل النص إلى أحرف كبيرة","دمج عدة خلايا","استبدال جزء محدد من نص بنص آخر، حتى لو تكرر عدة مرات","حذف كل الأرقام من النص"],"ans":2,"tip":"SUBSTITUTE تبحث عن نص فرعي معين داخل الخلية وتستبدله بنص آخر، ويمكن تحديد أي تكرار تحديداً عبر وسيط اختياري."},{"cat":"text","q":"الفرق بين UPPER وPROPER؟","opts":["UPPER تعمل فقط بالعربية","لا فرق بينهما","UPPER تحوّل كل الأحرف لكبيرة، وPROPER تجعل أول حرف من كل كلمة كبيراً فقط","PROPER تحذف الأرقام"],"ans":2,"tip":"UPPER تحوّل النص بالكامل لأحرف كبيرة (CAPS)، بينما PROPER تجعل أول حرف من كل كلمة كبيراً بأسلوب العناوين."},{"cat":"text","q":"كيف تدمج FIND مع MID لاستخراج جزء متغير الطول من نص؟","opts":["FIND تحسب طول النص فقط","FIND تحدد موضع رمز فاصل، وMID يستخدم هذا الموضع لاستخراج الجزء المطلوب ديناميكياً","لا يمكن دمجهما إطلاقاً","MID تعمل فقط بدون FIND"],"ans":1,"tip":"عند اختلاف طول الأجزاء بين الصفوف، تُستخدم FIND لتحديد موضع فاصل مثل \"-\" ديناميكياً، ثم يُستخدم هذا الموضع داخل MID لاستخراج الجزء الصحيح تلقائياً."},{"cat":"fin","q":"ما الفكرة الأساسية لدالة NPV (صافي القيمة الحالية)؟","opts":["تحسب القيمة الحالية لسلسلة تدفقات نقدية مستقبلية بعد خصمها بمعدل فائدة معين","تُستخدم لحساب الضرائب فقط","تحسب فقط مجموع الأرباح دون خصم","تحتاج معدل فائدة صفر دائماً"],"ans":0,"tip":"NPV تخصم كل تدفق نقدي مستقبلي إلى قيمته الحالية باستخدام معدل خصم، ثم تجمعها؛ فإذا كانت النتيجة موجبة يُعتبر المشروع مجدياً غالباً."},{"cat":"fin","q":"ما الذي تحسبه دالة IRR بالضبط؟","opts":["معدل العائد الذي يجعل صافي القيمة الحالية (NPV) للمشروع يساوي صفراً","معدل الفائدة البنكي الثابت","متوسط التدفقات النقدية فقط","نسبة الضريبة على الأرباح"],"ans":0,"tip":"IRR (معدل العائد الداخلي) هو معدل الخصم الذي يجعل NPV = صفر، ويُقارن عادة بتكلفة رأس المال لتقييم جدوى المشروع."},{"cat":"fin","q":"لماذا يجب أن يتضمن نطاق NPV القيمة الأولية (الاستثمار) بشكل منفصل عادة؟","opts":["لأن NPV تحسب الاستثمار تلقائياً بدون إدخال","لأن NPV لا تقبل أي قيم سالبة إطلاقاً","لأن NPV تفترض أن أول تدفق يحدث بعد فترة واحدة، فيُطرح الاستثمار الأولي خارج الدالة","لأن الاستثمار الأولي غير مهم في الحساب"],"ans":2,"tip":"دالة NPV تفترض أن أول قيمة في النطاق تحدث في نهاية الفترة الأولى، لذا يُطرح الاستثمار الأولي (في الفترة صفر) خارج الدالة ثم يُضاف للناتج."},{"cat":"fin","q":"ما العلاقة بين IRR ومعدل العائد المطلوب (Hurdle Rate) عند اتخاذ قرار الاستثمار؟","opts":["لا علاقة بينهما إطلاقاً","إذا كان IRR أكبر من معدل العائد المطلوب فالمشروع يُعتبر مجدياً اقتصادياً","العلاقة عكسية دائماً بلا استثناء","IRR يجب أن يساوي صفراً دائماً"],"ans":1,"tip":"عند مقارنة IRR بمعدل العائد المطلوب (تكلفة رأس المال)، فإن تجاوز IRR لهذا المعدل يشير إلى أن المشروع يحقق عائداً أعلى من الحد الأدنى المطلوب."},{"cat":"fin","q":"ما الفرق بين PV وFV في التحليل المالي؟","opts":["FV تتجاهل معدل الفائدة","لا فرق بينهما","PV تحسب القيمة الحالية لمبلغ مستقبلي، وFV تحسب القيمة المستقبلية لمبلغ حالي","PV تُستخدم فقط للقروض"],"ans":2,"tip":"PV (Present Value) تخصم مبلغاً مستقبلياً لمعرفة قيمته اليوم، بينما FV (Future Value) تحسب كم سينمو مبلغ حالي في المستقبل بفائدة معينة."},{"cat":"fin","q":"متى تُستخدم دالة PMT عادة؟","opts":["لتنسيق الخلايا المالية","لحساب عدد الموظفين","لحساب الضريبة السنوية","لحساب قيمة القسط الدوري الثابت لقرض أو تمويل معين"],"ans":3,"tip":"PMT تحسب قيمة الدفعة الدورية الثابتة (شهرية أو سنوية) المطلوبة لسداد قرض بمعدل فائدة ومدة معينين."},{"cat":"pq","q":"ما الفرق الجوهري بين Merge وAppend في Power Query؟","opts":["Merge تربط جدولين جنباً إلى جنب بعمود مشترك، وAppend تضيف صفوف جدول تحت آخر","لا فرق بينهما","Merge تعمل فقط مع ملفات CSV","Append تحذف الأعمدة المكررة فقط"],"ans":0,"tip":"Merge تشبه JOIN في قواعد البيانات (تدمج الأعمدة أفقياً حسب مفتاح مشترك)، بينما Append تشبه UNION (تُكدّس الصفوف عمودياً فوق بعض)."},{"cat":"pq","q":"لماذا تُعتبر خطوة Change Type مهمة قبل التحليل؟","opts":["لحذف الصفوف الفارغة تلقائياً","لتغيير اسم الملف","لضمان أن Excel يتعامل مع البيانات كأرقام أو تواريخ صحيحة بدلاً من نص، فتعمل الحسابات بشكل صحيح","لتغيير لون الجدول فقط"],"ans":2,"tip":"إذا بقيت الأعمدة الرقمية أو التاريخية بنوع بيانات نصي (Text)، فستفشل عمليات الجمع والفرز والتصفية بشكل صحيح."},{"cat":"pq","q":"ما وظيفة Remove Duplicates في Power Query؟","opts":["دمج الصفوف المتشابهة جزئياً","حذف الأعمدة الفارغة","حذف الصفوف المتطابقة تماماً بناءً على الأعمدة المحددة والإبقاء على نسخة واحدة فقط","تلوين الصفوف المكررة فقط"],"ans":2,"tip":"تحذف هذه الأداة كل الصفوف المكررة تماماً حسب الأعمدة التي تحددها، وتترك نسخة واحدة فقط من كل قيمة فريدة."},{"cat":"pq","q":"ما هو Applied Steps في نافذة Power Query Editor؟","opts":["اسم قاعدة البيانات","إعدادات الطباعة","سجل مرئي لكل خطوة تحويل تم تطبيقها بالترتيب، ويمكن تعديل أو حذف أي خطوة لاحقاً","قائمة بأسماء الملفات المستوردة فقط"],"ans":2,"tip":"Applied Steps تعرض كل عملية تحويل قمت بها (تصفية، دمج، تقسيم..) كخطوة منفصلة قابلة للتعديل، مما يجعل العملية بالكامل قابلة للتوثيق والتكرار."},{"cat":"pq","q":"ما ميزة Unpivot Columns في تحضير البيانات لـ Pivot Table؟","opts":["تُستخدم فقط مع النصوص","تحوّل بيانات موزعة أفقياً (عمود لكل شهر مثلاً) إلى تنسيق عمودي طويل يناسب التحليل","تحذف الأعمدة الفارغة فقط","تدمج الأعمدة في عمود واحد بلا تفكيك"],"ans":1,"tip":"غالباً تأتي البيانات بعمود منفصل لكل شهر أو منتج؛ Unpivot تحوّلها لصفوف (سمة/قيمة) وهو الشكل المثالي لبناء Pivot Table صحيح."},{"cat":"pq","q":"ماذا يعني ترك خيار Close & Load To كـ Connection Only؟","opts":["يحول الاستعلام لـ Pivot تلقائياً","يحذف الاستعلام نهائياً","يمنع أي تحديث للبيانات مستقبلاً","يبقي الاستعلام كمصدر بيانات مرتبط دون تحميله كجدول في الشيت، مفيد كخطوة وسيطة قبل الدمج"],"ans":3,"tip":"Connection Only يحتفظ بالاستعلام كاتصال بيانات بدون عرضه كجدول، وهذا مفيد للاستعلامات الوسيطة التي تُستخدم لاحقاً في Merge أو Append أخرى."},{"cat":"pq","q":"لماذا تُفضّل معالجة البيانات في Power Query بدلاً من صيغ Excel التقليدية عند التعامل مع ملفات كبيرة؟","opts":["لأن الخطوات تُحفظ وتُطبّق تلقائياً عند أي تحديث للبيانات دون إعادة كتابة الصيغ يدوياً","لأن Power Query أبطأ لكنه أدق","لا يوجد فرق حقيقي في الأداء أو الصيانة","لأن الصيغ التقليدية تدعم ملفات أكبر"],"ans":0,"tip":"بمجرد بناء خطوات التحويل مرة واحدة في Power Query، يمكن الضغط على Refresh فقط عند وصول بيانات جديدة، دون الحاجة لإعادة نسخ الصيغ يدوياً كما في الطرق التقليدية."},{"cat":"pq","q":"ما الفائدة من ميزة Parameters في Power Query؟","opts":["تُستخدم فقط لتغيير الألوان","لا علاقة لها بالاستعلامات","تحذف الأعمدة تلقائياً","تسمح بتغيير قيمة معينة (كمسار ملف أو تاريخ) مركزياً دون تعديل كل خطوة يدوياً"],"ans":3,"tip":"Parameters تسمح بتعريف قيمة (مثل مسار مجلد أو سنة التقرير) مرة واحدة، واستخدامها داخل عدة استعلامات، فتُحدَّث القيمة من مكان واحد فقط."},{"cat":"pq","q":"ما وظيفة Fill Down في Power Query؟","opts":["حذف الصفوف الفارغة","تحويل النص إلى أرقام","دمج عمودين في عمود واحد","ملء الخلايا الفارغة بالقيمة الموجودة في أقرب خلية أعلاها ضمن نفس العمود"],"ans":3,"tip":"تُستخدم Fill Down كثيراً مع تقارير تحتوي عناوين مدمجة بصرياً في Excel لكنها فارغة فعلياً في الخلايا التالية، فتُكرر القيمة الأخيرة لأسفل."},{"cat":"dax","q":"ما الفرق بين Calculated Column وMeasure في DAX؟","opts":["العمود المحسوب يُخزَّن قيمة لكل صف في الجدول، بينما القياس (Measure) يُحسب ديناميكياً حسب سياق التصفية عند العرض","لا فرق بينهما إطلاقاً","Measure تعمل فقط مع النصوص","العمود المحسوب أسرع دائماً من Measure"],"ans":0,"tip":"Calculated Column يُحسب مرة ويُخزَّن فعلياً في الجدول ويستهلك ذاكرة، بينما Measure يُحسب لحظياً عند كل استعلام حسب سياق الفلترة الحالي في Pivot أو التقرير."},{"cat":"dax","q":"ما وظيفة دالة CALCULATE في DAX، وهي من أهم الدوال؟","opts":["تجمع الأرقام فقط بدون شروط","تُعدّل سياق التصفية (Filter Context) لحساب معين قبل تنفيذه","تُستخدم فقط للنصوص","تحذف الصفوف المكررة"],"ans":1,"tip":"CALCULATE هي الدالة الأهم في DAX لأنها تسمح بتغيير سياق الفلترة الحالي (مثلاً حساب مبيعات سنة معينة فقط داخل تقرير يعرض كل السنوات)."},{"cat":"dax","q":"ما الفرق بين SUM وSUMX في DAX؟","opts":["SUM تجمع عموداً كاملاً مباشرة، وSUMX تكرر تعبيراً حسابياً على كل صف قبل الجمع","SUM أبطأ من SUMX دائماً","لا فرق بينهما","SUMX تعمل فقط مع جداول فارغة"],"ans":0,"tip":"SUM بسيطة وتجمع قيم عمود واحد مباشرة، بينما SUMX هي دالة تكرارية (Iterator) تحسب تعبيراً مخصصاً لكل صف (مثل الكمية×السعر) ثم تجمع النتائج."},{"cat":"dax","q":"ما مفهوم Row Context في DAX؟","opts":["لون الصف في الجدول","عدد الصفوف الكلي في الجدول","اسم الجدول النشط فقط","السياق الذي يمثل الصف الحالي أثناء معالجة العمود المحسوب أو دالة تكرارية مثل SUMX"],"ans":3,"tip":"Row Context هو \"الصف الحالي\" الذي تُقيَّم الصيغة بناءً عليه أثناء التنقل صفاً بصف، ويظهر بوضوح في الأعمدة المحسوبة ودوال X مثل SUMX وFILTER."},{"cat":"dax","q":"ما وظيفة دالة RELATED في DAX؟","opts":["تُستخدم فقط للتواريخ","تحذف العلاقات بين الجداول","تجمع كل الجداول في جدول واحد","تجلب قيمة من جدول آخر مرتبط عبر علاقة (Relationship) معرَّفة مسبقاً في نموذج البيانات"],"ans":3,"tip":"RELATED تعمل مثل VLOOKUP لكن عبر العلاقات المعرَّفة في Power Pivot / Data Model، فتجلب قيمة من الجدول الآخر (الأب) بناءً على العلاقة الموجودة."},{"cat":"dax","q":"لماذا تُستخدم Time Intelligence Functions مثل TOTALYTD وSAMEPERIODLASTYEAR؟","opts":["لحذف الأعمدة القديمة","لا علاقة لها بالتحليل الزمني رغم الاسم","لحساب مقارنات زمنية مثل الأداء التراكمي من بداية السنة أو مقارنة الفترة الحالية بنفس الفترة العام الماضي بسهولة","لتغيير تنسيق التاريخ فقط"],"ans":2,"tip":"هذه الدوال مصممة خصيصاً للتحليل الزمني في جداول Pivot/DAX، وتسهّل حساب مقاييس مثل المجموع التراكمي (YTD) أو المقارنة بالفترة المقابلة العام الماضي دون معادلات معقدة."},{"cat":"dax","q":"ما شرط عمل دوال Time Intelligence بشكل صحيح في نموذج البيانات؟","opts":["حذف كل الأعمدة النصية","تفعيل الوضع المظلم في Excel","وجود جدول تقويم (Date Table) متصل بعلاقة صحيحة ومحدد كجدول تاريخ رسمي","استخدام Power Query فقط بدون DAX"],"ans":2,"tip":"دوال التحليل الزمني تعتمد على وجود جدول تواريخ متصل (Date Table) معرّف بشكل صحيح ومتصل بعلاقة نشطة مع جداول البيانات، وإلا ستُرجع نتائج خاطئة أو أخطاء."},{"cat":"pivot","q":"ما الفرق بين منطقة Rows ومنطقة Values في Pivot Table؟","opts":["Values تستخدم فقط للنصوص","لا فرق بينهما","Rows تحسب المجاميع فقط","Rows تحدد كيفية تصنيف البيانات (فئات)، وValues تحدد الأرقام التي سيتم تجميعها (جمع، متوسط..)"],"ans":3,"tip":"منطقة Rows تحدد الفئات التي ستظهر كصفوف (مثل الأقسام أو المنتجات)، بينما Values تحدد القيم الرقمية التي سيتم تلخيصها (مجموع، متوسط، عدد...) لكل فئة."},{"cat":"pivot","q":"كيف تُغيّر طريقة تلخيص القيم في Pivot Table من Sum إلى Average؟","opts":["بتغيير اسم الحقل يدوياً","لا يمكن تغيير طريقة التلخيص إطلاقاً","بحذف الحقل وإعادة إضافته فقط","بالنقر على السهم بجانب الحقل في Values ثم Value Field Settings واختيار Average"],"ans":3,"tip":"من خلال Value Field Settings (بالنقر يميناً على الحقل داخل منطقة Values) يمكن اختيار طريقة التلخيص المطلوبة: Sum, Average, Count, Max, Min وغيرها."},{"cat":"pivot","q":"ما فائدة إضافة Slicer إلى Pivot Table؟","opts":["توفير عناصر تصفية مرئية سهلة الاستخدام يمكن ربطها بعدة جداول Pivot دفعة واحدة","تغيير ألوان الجدول فقط","حذف الصفوف الفارغة تلقائياً","تسريع فتح الملف فقط"],"ans":0,"tip":"Slicer يوفر أزراراً تفاعلية للتصفية بدل القوائم المنسدلة التقليدية، ويمكن ربط شريحة واحدة بعدة Pivot Tables في نفس الملف للتحكم بها معاً."},{"cat":"pivot","q":"ما وظيفة Calculated Field داخل Pivot Table التقليدي؟","opts":["إنشاء حقل جديد بمعادلة مخصصة تعتمد على حقول موجودة داخل الجدول المحوري نفسه","تصدير البيانات لملف نصي","تغيير اسم الجدول","حذف حقل موجود"],"ans":0,"tip":"Calculated Field يسمح بإنشاء عمود حسابي جديد (مثل هامش الربح = المبيعات - التكلفة) يُستخدم مباشرة داخل الـ Pivot دون الحاجة لتعديل البيانات المصدر."},{"cat":"pivot","q":"لماذا يُنصح بتحويل نطاق البيانات المصدر إلى Excel Table (Ctrl+T) قبل إنشاء Pivot Table؟","opts":["لأنه يُغيّر ألوان الـ Pivot فقط","لأنه يقلل حجم الملف بشكل كبير","لأن الجدول يتوسع تلقائياً مع أي بيانات جديدة، فيلتقطها الـ Pivot عند التحديث دون تعديل النطاق يدوياً","لأن Pivot Table لا يعمل بدون جدول Excel إطلاقاً"],"ans":2,"tip":"عند استخدام Table كمصدر، فإن أي صفوف جديدة تُضاف تلقائياً لنطاق البيانات، وبالتالي يكفي عمل Refresh للـ Pivot دون الحاجة لتوسيع النطاق يدوياً كل مرة."},{"cat":"pivot","q":"ما الفرق بين Group By التاريخ في Pivot Table (شهر/ربع/سنة) وتحديد كل تاريخ منفرداً؟","opts":["التجميع يعمل فقط مع الأرقام","لا فرق في النتيجة النهائية إطلاقاً","التجميع يلخص البيانات في فئات زمنية أوسع تسهل قراءة الاتجاهات العامة بدل مئات الصفوف اليومية","التجميع يحذف التواريخ القديمة"],"ans":2,"tip":"تجميع التواريخ إلى شهور أو أرباع أو سنوات يحوّل مئات أو آلاف الصفوف اليومية إلى ملخص مقروء يُظهر الاتجاه العام بسهولة أكبر من عرض كل يوم منفرداً."},{"cat":"shortcut","q":"ما اختصار فتح مربع حوار 'الانتقال إلى Go To Special'؟","opts":["Ctrl+F فقط","Ctrl+G ثم Special، أو F5 ثم Special","Alt+F4","Ctrl+H"],"ans":1,"tip":"F5 أو Ctrl+G يفتحان مربع Go To، ومن ثم زر Special يتيح تحديد أنواع خاصة من الخلايا مثل الفارغة أو التي بها صيغ فقط."},{"cat":"shortcut","q":"ما اختصار تكرار آخر أمر تم تنفيذه في Excel؟","opts":["Alt+Enter","Ctrl+R","Ctrl+D","F4"],"ans":3,"tip":"F4 يكرر آخر إجراء تم تنفيذه (مثل تنسيق معين أو إدراج صف)، وهو من أكثر الاختصارات توفيراً للوقت عند تكرار مهمة على عدة خلايا."},{"cat":"shortcut","q":"ما اختصار تجميد الصف الأول أو عمود معين (Freeze Panes) بسرعة؟","opts":["Ctrl+F","لا يوجد اختصار افتراضي، لكنه يوجد ضمن View → Freeze Panes","Alt+F1","Ctrl+1"],"ans":1,"tip":"تجميد الأجزاء ليس له اختصار لوحة مفاتيح افتراضي في أغلب الإصدارات، ويتم تفعيله من تبويب View → Freeze Panes مباشرة."},{"cat":"shortcut","q":"ما اختصار فتح مربع تنسيق الخلايا (Format Cells)؟","opts":["Ctrl+1","Alt+1","Ctrl+F1","Ctrl+2"],"ans":0,"tip":"Ctrl+1 يفتح فوراً نافذة Format Cells الكاملة بكل خيارات الأرقام والحدود والتعبئة والخطوط."},{"cat":"shortcut","q":"ما اختصار تحديد المنطقة الحالية بالكامل (الجدول المتصل ببيانات) دفعة واحدة؟","opts":["Ctrl+Shift+8 (أو Ctrl+*)","Ctrl+A فقط دائماً","Ctrl+Space","Shift+F5"],"ans":0,"tip":"Ctrl+Shift+8 (أو Ctrl+* في بعض التخطيطات) يحدد تلقائياً المنطقة المتصلة الحالية للبيانات حول الخلية النشطة دون الحاجة للسحب اليدوي."},{"cat":"shortcut","q":"ما اختصار إدراج تاريخ اليوم الثابت في خلية؟","opts":["Ctrl+D","Ctrl+Shift+;","Ctrl+T","Ctrl+; (فاصلة منقوطة)"],"ans":3,"tip":"Ctrl+; يُدرج تاريخ اليوم كقيمة ثابتة (لا تتغير لاحقاً)، بينما Ctrl+Shift+; يُدرج الوقت الحالي الثابت."},{"cat":"shortcut","q":"ما اختصار تعبئة نفس القيمة أو الصيغة من الخلية العلوية نزولاً لعدة خلايا محددة؟","opts":["Ctrl+F","Ctrl+E","Ctrl+D","Ctrl+R"],"ans":2,"tip":"بعد تحديد نطاق يبدأ بخلية تحتوي القيمة أو الصيغة، يقوم Ctrl+D بنسخها لأسفل على كل الخلايا المحددة دفعة واحدة."},{"cat":"shortcut","q":"ما وظيفة اختصار Ctrl+E الشهير في التحليل الحديث؟","opts":["نسخ التنسيق فقط","فتح محرر Visual Basic","تفعيل Flash Fill الذي يتعرف على نمط في البيانات ويكمل باقي الصفوف تلقائياً","حذف الصف الحالي"],"ans":2,"tip":"Ctrl+E يُفعّل Flash Fill، وهي ميزة ذكية تتعرف على النمط الذي بدأته يدوياً (مثل استخراج الاسم الأول من نص) وتكمل بقية الأعمدة تلقائياً دون كتابة صيغة."},{"cat":"shortcut","q":"ما اختصار تنقّل سريع بين أوراق العمل (Sheets) المختلفة في نفس الملف؟","opts":["Ctrl+Shift+Tab فقط","Ctrl+Page Up / Ctrl+Page Down","Ctrl+Tab","Alt+Tab"],"ans":1,"tip":"Ctrl+Page Down ينتقل للورقة التالية وCtrl+Page Up ينتقل للورقة السابقة، وهو أسرع من النقر بالماوس عند التنقل بين عدة أوراق."},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 57؟","opts":["ممتاز","متوسط","غير معروف","ضعيف"],"ans":1,"tip":"بما أن 57 مقارنة بـ 62 و54، فالنتيجة \"متوسط\"","code":"=IF(57>=62,\"ممتاز\",IF(57>=54,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 33؟","opts":["ممتاز","غير معروف","متوسط","ضعيف"],"ans":3,"tip":"بما أن 33 مقارنة بـ 66 و50، فالنتيجة \"ضعيف\"","code":"=IF(33>=66,\"ممتاز\",IF(33>=50,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 59؟","opts":["ممتاز","متوسط","ضعيف","غير معروف"],"ans":0,"tip":"بما أن 59 مقارنة بـ 59 و40، فالنتيجة \"ممتاز\"","code":"=IF(59>=59,\"ممتاز\",IF(59>=40,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 88؟","opts":["متوسط","ممتاز","غير معروف","ضعيف"],"ans":1,"tip":"بما أن 88 مقارنة بـ 57 و35، فالنتيجة \"ممتاز\"","code":"=IF(88>=57,\"ممتاز\",IF(88>=35,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 28؟","opts":["ضعيف","متوسط","غير معروف","ممتاز"],"ans":0,"tip":"بما أن 28 مقارنة بـ 81 و37، فالنتيجة \"ضعيف\"","code":"=IF(28>=81,\"ممتاز\",IF(28>=37,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 53؟","opts":["غير معروف","متوسط","ضعيف","ممتاز"],"ans":2,"tip":"بما أن 53 مقارنة بـ 88 و80، فالنتيجة \"ضعيف\"","code":"=IF(53>=88,\"ممتاز\",IF(53>=80,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 67؟","opts":["ممتاز","غير معروف","ضعيف","متوسط"],"ans":2,"tip":"بما أن 67 مقارنة بـ 87 و77، فالنتيجة \"ضعيف\"","code":"=IF(67>=87,\"ممتاز\",IF(67>=77,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 7؟","opts":["متوسط","غير معروف","ضعيف","ممتاز"],"ans":2,"tip":"بما أن 7 مقارنة بـ 84 و45، فالنتيجة \"ضعيف\"","code":"=IF(7>=84,\"ممتاز\",IF(7>=45,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 66؟","opts":["متوسط","غير معروف","ضعيف","ممتاز"],"ans":0,"tip":"بما أن 66 مقارنة بـ 76 و34، فالنتيجة \"متوسط\"","code":"=IF(66>=76,\"ممتاز\",IF(66>=34,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 11؟","opts":["متوسط","غير معروف","ممتاز","ضعيف"],"ans":3,"tip":"بما أن 11 مقارنة بـ 85 و77، فالنتيجة \"ضعيف\"","code":"=IF(11>=85,\"ممتاز\",IF(11>=77,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 65؟","opts":["غير معروف","ممتاز","متوسط","ضعيف"],"ans":3,"tip":"بما أن 65 مقارنة بـ 78 و73، فالنتيجة \"ضعيف\"","code":"=IF(65>=78,\"ممتاز\",IF(65>=73,\"متوسط\",\"ضعيف\"))"},{"cat":"logic","q":"ما نتيجة هذه المعادلة إذا كانت القيمة 86؟","opts":["ضعيف","ممتاز","متوسط","غير معروف"],"ans":1,"tip":"بما أن 86 مقارنة بـ 59 و22، فالنتيجة \"ممتاز\"","code":"=IF(86>=59,\"ممتاز\",IF(86>=22,\"متوسط\",\"ضعيف\"))"},{"cat":"text","q":"A1=\"سارة\" وB1=\"الشمري\". ما نتيجة هذه الصيغة؟","opts":["سارةالشمري","الشمري سارة","سارة-الشمري","سارة الشمري"],"ans":3,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"سارة الشمري\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"محمد\" وB1=\"العلي\". ما نتيجة هذه الصيغة؟","opts":["محمدالعلي","العلي محمد","محمد-العلي","محمد العلي"],"ans":3,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"محمد العلي\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"أحمد\" وB1=\"الزهراني\". ما نتيجة هذه الصيغة؟","opts":["الزهراني أحمد","أحمدالزهراني","أحمد الزهراني","أحمد-الزهراني"],"ans":2,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"أحمد الزهراني\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"ليلى\" وB1=\"الزهراني\". ما نتيجة هذه الصيغة؟","opts":["ليلى الزهراني","ليلىالزهراني","الزهراني ليلى","ليلى-الزهراني"],"ans":0,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"ليلى الزهراني\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"ليلى\" وB1=\"العلي\". ما نتيجة هذه الصيغة؟","opts":["ليلى العلي","ليلى-العلي","ليلىالعلي","العلي ليلى"],"ans":0,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"ليلى العلي\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"أحمد\" وB1=\"الحربي\". ما نتيجة هذه الصيغة؟","opts":["الحربي أحمد","أحمد الحربي","أحمدالحربي","أحمد-الحربي"],"ans":1,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"أحمد الحربي\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"سارة\" وB1=\"العلي\". ما نتيجة هذه الصيغة؟","opts":["سارة-العلي","سارةالعلي","العلي سارة","سارة العلي"],"ans":3,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"سارة العلي\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"خالد\" وB1=\"القحطاني\". ما نتيجة هذه الصيغة؟","opts":["القحطاني خالد","خالدالقحطاني","خالد القحطاني","خالد-القحطاني"],"ans":2,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"خالد القحطاني\"","code":"=A1&\" \"&B1"},{"cat":"text","q":"A1=\"أحمد\" وB1=\"العلي\". ما نتيجة هذه الصيغة؟","opts":["العلي أحمد","أحمد العلي","أحمدالعلي","أحمد-العلي"],"ans":1,"tip":"عامل & يدمج A1 ثم مسافة ثم B1 = \"أحمد العلي\"","code":"=A1&\" \"&B1"},{"cat":"logic","q":"عمود يحتوي 11 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["9","11","3","2"],"ans":3,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 15 خلية، منها 1 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["2","1","15","14"],"ans":1,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 1"},{"cat":"logic","q":"عمود يحتوي 14 خلية، منها 4 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["5","4","14","10"],"ans":1,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 4"},{"cat":"logic","q":"عمود يحتوي 8 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["3","6","2","8"],"ans":2,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 13 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["11","3","2","13"],"ans":2,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 14 خلية، منها 3 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["11","4","3","14"],"ans":2,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 3"},{"cat":"logic","q":"عمود يحتوي 14 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["12","14","2","3"],"ans":2,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 12 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["12","10","2","3"],"ans":2,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 11 خلية، منها 3 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["4","11","8","3"],"ans":3,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 3"},{"cat":"logic","q":"عمود يحتوي 9 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["3","9","7","2"],"ans":3,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"عمود يحتوي 8 خلية، منها 1 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["2","1","8","7"],"ans":1,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 1"},{"cat":"logic","q":"عمود يحتوي 15 خلية، منها 2 خلية فارغة. ما نتيجة =COUNTBLANK(النطاق)؟","opts":["3","2","13","15"],"ans":1,"tip":"COUNTBLANK تعد الخلايا الفارغة فقط = 2"},{"cat":"logic","q":"انخفضت مبيعات فرع معين 20% الشهر الماضي مقارنة بالمتوسط. ما أول أداة تحليلية منطقية للتحقق من السبب؟","opts":["تجاهل الانخفاض لأنه طبيعي دائماً","Pivot Table لمقارنة المبيعات حسب المنتج والفرع والفترة الزمنية معاً","تغيير لون الخلايا فقط","حذف بيانات الفرع من الملف"],"ans":1,"tip":"Pivot Table يتيح تفكيك الرقم الإجمالي حسب أبعاد متعددة (منتج/فترة/فرع) لتحديد أين ومتى بدأ الانخفاض بالضبط قبل استنتاج السبب."},{"cat":"pq","q":"استلمت ملف مبيعات به أعمدة تواريخ مكتوبة كنص وأرقام مكتوبة بفواصل كنص أيضاً. ما أفضل تسلسل معالجة في Power Query؟","opts":["تجاهل المشكلة لأن Excel يصححها تلقائياً دائماً","حذف الأعمدة المشكلة مباشرة","تحويل نوع عمود التاريخ إلى Date ونوع عمود الأرقام إلى Number ثم متابعة التحويلات الأخرى","تحويل كل الأعمدة إلى نص لتوحيد الشكل"],"ans":2,"tip":"أول خطوة أساسية في تنظيف البيانات هي ضبط أنواع البيانات (Data Types) الصحيحة، لأن أي حساب أو فرز لاحق سيفشل أو يُعطي نتائج خاطئة طالما الأعمدة الرقمية والتاريخية معرَّفة كنص."},{"cat":"logic","q":"لديك تقرير شهري متكرر يتطلب نفس خطوات التنظيف والدمج كل شهر يدوياً. ما الحل الأنسب لتوفير الوقت؟","opts":["بناء استعلام Power Query مرة واحدة والاكتفاء بالضغط على Refresh كل شهر","الاعتماد على الذاكرة لتذكر الخطوات","إعادة كتابة كل الصيغ يدوياً كل مرة","نسخ الملف القديم فقط دون تحديث"],"ans":0,"tip":"بعد بناء خطوات Power Query مرة واحدة، تُصبح كل عملية (استيراد، تنظيف، دمج) قابلة لإعادة التنفيذ تلقائياً بضغطة Refresh عند وصول بيانات الشهر الجديد."},{"cat":"pivot","q":"تريد معرفة أداء كل مندوب مبيعات عبر الأرباع الأربعة في نفس الجدول المحوري. أين تضع حقل 'الربع' وحقل 'المندوب'؟","opts":["المندوب في Rows والربع في Columns، مع المبيعات في Values","المندوب في Values والربع في Rows","كلاهما في Filters فقط","كلاهما في Values"],"ans":0,"tip":"وضع المندوب في Rows والربع في Columns يُنشئ مصفوفة مقارنة واضحة تُظهر أداء كل مندوب عبر كل ربع في خلايا منفصلة بسهولة قراءة عالية."},{"cat":"dax","q":"تحتاج لحساب نسبة مساهمة كل منتج من إجمالي المبيعات الكلي داخل Pivot مبني على DAX. أي دالة أساسية تحتاجها لإزالة فلتر المنتج مؤقتاً؟","opts":["ALL داخل CALCULATE لحساب الإجمالي الكلي بغض النظر عن فلتر المنتج الحالي","SUM فقط بدون أي تعديل","RELATED فقط","COUNTROWS فقط"],"ans":0,"tip":"لحساب النسبة المئوية، تحتاج لحساب الإجمالي الكلي متجاهلاً فلتر المنتج الحالي، وهذا يتم عبر CALCULATE(SUM(...), ALL(الجدول[المنتج])) ثم قسمة قيمة الصف عليه."},{"cat":"text","q":"استلمت أسماء عملاء بها مسافات إضافية غير منتظمة (بعضها مسافتين أو أكثر بين الكلمات) قبل عملية الدمج مع جدول آخر. ما الخطوة الأولى الصحيحة؟","opts":["حذف العمود بالكامل","تجاهل المسافات لأنها لا تؤثر على المطابقة","تطبيق TRIM على العمود لتوحيد المسافات قبل أي عملية مطابقة أو دمج","تحويل النص إلى أرقام"],"ans":2,"tip":"المسافات الزائدة غير المرئية سبب شائع جداً لفشل عمليات المطابقة (VLOOKUP/Merge)، لذا يجب تطبيق TRIM أولاً لضمان تطابق النصوص بدقة."}];
const QZ_SIZE = 50;
const QZ_CAT_LABEL = {lookup:'🔍 دوال البحث',logic:'🧮 المنطق والتقارير',text:'✍️ دوال النصوص',fin:'💰 الدوال المالية',pq:'🔄 Power Query',dax:'📊 DAX',pivot:'📌 Pivot Table',shortcut:'⌨️ اختصارات'};

// ══ نظام المستويات الثلاثة (مبتدئ / متوسط / محترف) ══
const LEVELS = {
  beginner:     {label:'مستوى مبتدئ',  icon:'🌱', start:0,   end:100},
  intermediate: {label:'مستوى متوسط',  icon:'📈', start:100, end:200},
  pro:          {label:'مستوى محترف',  icon:'🏆', start:200, end:300}
};
let currentLevel = null; // 'beginner' | 'intermediate' | 'pro' | null

let qzSession = [];
let qzIdx = 0;
let qzScore = 0;
let qzStreak = 0;
let qzXP = 0;
let qzBadges = 0;

function qzShuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function qzEscape(s){ const d=document.createElement('div'); d.textContent = s; return d.innerHTML; }

// يبدأ اختباراً مخصصاً لمستوى معين (مبتدئ/متوسط/محترف) بأخذ 50 سؤالاً عشوائياً من نطاق ذلك المستوى فقط
function startQuizLevel(levelKey){
  const lv = LEVELS[levelKey];
  if(!lv) return;
  currentLevel = levelKey;
  const pool = QUIZ_BANK.slice(lv.start, lv.end);
  qzSession = qzShuffle(pool).slice(0, Math.min(QZ_SIZE, pool.length));
  qzIdx = 0; qzScore = 0; qzStreak = 0;
  document.getElementById('levelPicker').style.display = 'none';
  document.getElementById('scoreCard').classList.remove('show');
  document.getElementById('qzContainer').style.display = 'block';
  renderQuestion();
  document.querySelector('.quiz-wrap').scrollIntoView({behavior:'smooth',block:'start'});
}

// إبقاء الدالة القديمة startQuiz() تعمل (تُستخدم كبديل شامل يخلط كل الأسئلة، مفيدة لو استُدعيت من مكان آخر)
function startQuiz(){
  currentLevel = null;
  qzSession = qzShuffle(QUIZ_BANK).slice(0, QZ_SIZE);
  qzIdx = 0; qzScore = 0; qzStreak = 0;
  document.getElementById('levelPicker').style.display = 'none';
  document.getElementById('scoreCard').classList.remove('show');
  document.getElementById('qzContainer').style.display = 'block';
  renderQuestion();
}

function backToLevelPicker(){
  currentLevel = null;
  document.getElementById('scoreCard').classList.remove('show');
  document.getElementById('qzContainer').style.display = 'none';
  document.getElementById('qzContainer').innerHTML = '';
  document.getElementById('levelPicker').style.display = 'grid';
  document.getElementById('qzProg').style.width = '5%';
  document.querySelector('.quiz-wrap').scrollIntoView({behavior:'smooth',block:'start'});
}

function renderQuestion(){
  const total = qzSession.length;
  const item = qzSession[qzIdx];
  const letters = ['أ','ب','ج','د'];
  const optsHtml = item.opts.map((o,i)=>`<div class="qz-opt" data-i="${i}"><span class="ol">${letters[i]}</span>${qzEscape(o)}</div>`).join('');
  const codeHtml = item.code ? `<div class="qz-code">${qzEscape(item.code)}</div>` : '';
  const catBadge = QZ_CAT_LABEL[item.cat] || '';
  document.getElementById('qzContainer').innerHTML = `
    <div class="qz-card active">
      <div class="qz-num">سؤال ${qzIdx+1} من ${total} &nbsp;·&nbsp; <span style="color:var(--acc4);font-size:.72rem;">${catBadge}</span></div>
      <div class="qz-q">${qzEscape(item.q)}</div>
      ${codeHtml}
      <div class="qz-opts">${optsHtml}</div>
      <div class="qz-fb" id="qzFb"></div>
      <div class="qz-nav">
        <button class="qz-btn sec" id="qzPrev" ${qzIdx===0?'disabled':''}>السابق</button>
        <button class="qz-btn" id="qzNext" disabled>${qzIdx===total-1?'🏆 النتيجة':'التالي ←'}</button>
      </div>
    </div>`;
  document.getElementById('qzProg').style.width = ((qzIdx/total)*100)+'%';
  document.getElementById('qzPrev').onclick = ()=>{ if(qzIdx>0){ qzIdx--; renderQuestion(); document.querySelector('.quiz-wrap').scrollIntoView({behavior:'smooth',block:'start'});} };
  document.getElementById('qzNext').onclick = ()=>{ if(qzIdx<total-1){ qzIdx++; renderQuestion(); document.querySelector('.quiz-wrap').scrollIntoView({behavior:'smooth',block:'start'});} else { showScore(); } };
  document.querySelectorAll('#qzContainer .qz-opt').forEach(el=>{
    el.addEventListener('click', ()=>qzAnswer(parseInt(el.dataset.i)));
  });
}

const QZ_MOTIVATION_CORRECT = ['🔥 رائع! استمر بهذا الأداء','✅ إجابة دقيقة جداً','💪 أنت في الطريق الصحيح','🎯 تركيز ممتاز!','⚡ سريع وصحيح!','🌟 هكذا يفكر المحلل المحترف'];
const QZ_MOTIVATION_WRONG = ['📚 لا بأس، هذه فرصة للتعلم','🔎 راجع الشرح جيداً وستتقنها','💡 خطوة طبيعية في التعلم، تابع','🧠 حلّل السبب وتذكّره للمرة القادمة'];

function qzAnswer(selected){
  const item = qzSession[qzIdx];
  const opts = document.querySelectorAll('#qzContainer .qz-opt');
  if(opts[0].classList.contains('disabled')) return;
  opts.forEach(o=>o.classList.add('disabled'));
  const isCorrect = selected === item.ans;
  opts[selected].classList.add(isCorrect?'correct':'wrong');
  if(!isCorrect) opts[item.ans].classList.add('correct');
  const fb = document.getElementById('qzFb');
  if(isCorrect){
    qzScore++; qzStreak++; qzXP += 10;
    if(qzStreak>0 && qzStreak%5===0){ qzXP += 15; qzBadges++; }
    const msg = QZ_MOTIVATION_CORRECT[Math.floor(Math.random()*QZ_MOTIVATION_CORRECT.length)];
    fb.innerHTML = `✅ ${msg}<br>${qzEscape(item.tip)}`;
    fb.className = 'qz-fb show c';
  } else {
    qzStreak = 0;
    const msg = QZ_MOTIVATION_WRONG[Math.floor(Math.random()*QZ_MOTIVATION_WRONG.length)];
    fb.innerHTML = `❌ ${msg}<br><strong>التفسير:</strong> ${qzEscape(item.tip)}`;
    fb.className = 'qz-fb show w';
  }
  document.getElementById('qzNext').disabled = false;
  updateXpBar();
  document.getElementById('qzProg').style.width = (((qzIdx+1)/qzSession.length)*100)+'%';
}

function updateXpBar(){
  const xpEl = document.getElementById('xpVal');
  const bEl = document.getElementById('badgeVal');
  if(xpEl) xpEl.textContent = qzXP;
  if(bEl) bEl.textContent = qzBadges;
}

function showScore(){
  document.getElementById('qzContainer').innerHTML = '';
  document.getElementById('scoreCard').classList.add('show');
  const total = qzSession.length;
  const pct = Math.round((qzScore/total)*100);
  document.getElementById('sC').textContent = qzScore;
  document.getElementById('sW').textContent = total-qzScore;
  document.getElementById('sP').textContent = pct+'%';
  const c = document.getElementById('scoreCircle');
  c.textContent = pct+'%';
  let cls,title,msg;
  if(pct>=90){cls='sg';title='🏆 أنت خبير Excel حقيقي!';msg='نتيجة استثنائية تضعك في مصاف المحللين المحترفين. أعد الاختبار لتجربة أسئلة جديدة من بنك الـ300 سؤال!'; qzBadges++;}
  else if(pct>=75){cls='sg';title='⭐ مستوى محترف!';msg='أداء قوي جداً. راجع الأسئلة التي أخطأت فيها وطبّقها عملياً في بيئة المحاكاة.';}
  else if(pct>=50){cls='so';title='👍 مستوى جيد، وتحتاج مزيداً من التمرين';msg='قاعدة لا بأس بها. عُد لقسم الدوال وراجع النقاط التي أخطأت فيها ثم أعد الاختبار.';}
  else{cls='sr2';title='📚 ابدأ من الأساسيات';msg='لا تقلق، كل خبير كان مبتدئاً. راجع قسم الدوال والمحاكاة جيداً وطبّق كل مثال بنفسك ثم أعد المحاولة.';}
  c.className = 'score-circle '+cls;
  document.getElementById('scoreTitle').textContent = title;
  document.getElementById('scoreMsg').textContent = msg;
  document.getElementById('qzProg').style.width = '100%';
  updateXpBar();
  document.querySelector('.quiz-wrap').scrollIntoView({behavior:'smooth',block:'start'});
}

function resetQ(){ if(currentLevel){ startQuizLevel(currentLevel); } else { startQuiz(); } }

// ══════════════════════ CERTIFICATE SYSTEM (نظام الشهادات) ══════════════════════
function openCertModal(){
  document.getElementById('certModalOverlay').classList.add('show');
  document.getElementById('certFormStep').style.display = 'block';
  document.getElementById('certViewStep').style.display = 'none';
  document.getElementById('certNameInput').value = '';
  setTimeout(()=>document.getElementById('certNameInput').focus(), 100);
}

function closeCertModal(){
  document.getElementById('certModalOverlay').classList.remove('show');
}

function generateCertificate(){
  const name = document.getElementById('certNameInput').value.trim();
  if(!name){ document.getElementById('certNameInput').focus(); document.getElementById('certNameInput').style.borderColor = 'var(--acc3)'; return; }
  const lv = currentLevel ? LEVELS[currentLevel] : {label:'عام', icon:'📘'};
  const total = qzSession.length || 1;
  const pct = Math.round((qzScore/total)*100);
  const today = new Date();
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const dateStr = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

  document.getElementById('certName').textContent = name;
  document.getElementById('certLevel').textContent = lv.icon+' '+lv.label;
  document.getElementById('certScore').textContent = pct+'% ('+qzScore+' من '+total+')';
  document.getElementById('certDate').textContent = dateStr;

  document.getElementById('certFormStep').style.display = 'none';
  document.getElementById('certViewStep').style.display = 'block';
}

function printCertificate(){
  window.print();
}

// ══════════════════════ FINANCIAL DASHBOARD ══════════════════════
const DASH_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
let dashMode = 'mock';
let dashData = null;
let chartRevCostInst = null, chartProfitInst = null;

function genMockDashData(){
  const baseRev = 420, baseCost = 260;
  const revenue = [], cost = [];
  for(let i=0;i<12;i++){
    const seasonal = 1 + 0.12*Math.sin((i/12)*2*Math.PI);
    const growth = 1 + i*0.025;
    revenue.push(Math.round(baseRev*seasonal*growth));
    cost.push(Math.round(baseCost*(1+i*0.012)));
  }
  return {months: DASH_MONTHS, revenue, cost};
}
function dashNPV(rate, cashflows){
  let total = cashflows[0];
  for(let t=1;t<cashflows.length;t++) total += cashflows[t] / Math.pow(1+rate, t);
  return total;
}
function dashIRR(cashflows){
  let lo=-0.9, hi=5;
  let fLo = dashNPV(lo,cashflows), fHi = dashNPV(hi,cashflows);
  if (fLo*fHi > 0) return null;
  for(let i=0;i<200;i++){
    const mid=(lo+hi)/2, fMid=dashNPV(mid,cashflows);
    if (Math.abs(fMid) < 1e-6) return mid;
    if (fLo*fMid < 0){ hi=mid; fHi=fMid; } else { lo=mid; fLo=fMid; }
  }
  return (lo+hi)/2;
}
function dashLinReg(y){
  const n=y.length, x=[...Array(n).keys()];
  const sx=x.reduce((a,b)=>a+b,0), sy=y.reduce((a,b)=>a+b,0);
  const sxy=x.reduce((a,xi,i)=>a+xi*y[i],0), sxx=x.reduce((a,xi)=>a+xi*xi,0);
  const slope=(n*sxy-sx*sy)/(n*sxx-sx*sx);
  const intercept=(sy-slope*sx)/n;
  return {slope, intercept, next: slope*n+intercept};
}
function dashCompute(data){
  const netProfit = data.revenue.map((r,i)=>r-data.cost[i]);
  const totalRevenue = data.revenue.reduce((a,b)=>a+b,0);
  const totalCost = data.cost.reduce((a,b)=>a+b,0);
  const totalProfit = netProfit.reduce((a,b)=>a+b,0);
  const margin = totalRevenue>0 ? (totalProfit/totalRevenue*100) : 0;
  const initialInvestment = -Math.round(totalRevenue*0.37);
  const cashflows = [initialInvestment, ...netProfit];
  const npvVal = dashNPV(0.10/12, cashflows);
  const irrMonthly = dashIRR(cashflows);
  const irrAnnual = irrMonthly!==null ? (Math.pow(1+irrMonthly,12)-1)*100 : null;
  const lr = dashLinReg(data.revenue);
  const lastRev = data.revenue[data.revenue.length-1];
  const growthPct = lastRev ? ((lr.next/lastRev - 1) * 100) : 0;
  return {netProfit, totalRevenue, totalCost, totalProfit, margin, npvVal, irrAnnual, forecastNext: lr.next, growthPct};
}

function fmtNum(n){ return new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(n)); }

function renderKPIs(data, stats){
  const up = (v)=> v>=0 ? 'kpi-up' : 'kpi-down';
  const arrow = (v)=> v>=0 ? '▲' : '▼';
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">إجمالي الإيرادات (سنوي، بالآلاف)</div><div class="kpi-val" style="color:var(--acc);">${fmtNum(stats.totalRevenue)}</div><div class="kpi-sub kpi-up">▲ بيانات ${data.revenue.length} شهراً</div></div>
    <div class="kpi-card"><div class="kpi-label">صافي الربح (سنوي)</div><div class="kpi-val" style="color:var(--acc2);">${fmtNum(stats.totalProfit)}</div><div class="kpi-sub ${up(stats.totalProfit)}">${arrow(stats.totalProfit)} من إجمالي التكاليف ${fmtNum(stats.totalCost)}</div></div>
    <div class="kpi-card"><div class="kpi-label">هامش الربح</div><div class="kpi-val" style="color:var(--acc4);">${stats.margin.toFixed(1)}%</div><div class="kpi-sub" style="color:var(--muted);">صافي الربح ÷ الإيرادات</div></div>
    <div class="kpi-card"><div class="kpi-label">توقع نمو الشهر القادم</div><div class="kpi-val ${up(stats.growthPct)}">${stats.growthPct>=0?'+':''}${stats.growthPct.toFixed(1)}%</div><div class="kpi-sub" style="color:var(--muted);">إيراد متوقع ≈ ${fmtNum(stats.forecastNext)}</div></div>
    <div class="kpi-card"><div class="kpi-label">NPV @ خصم 10% سنوياً</div><div class="kpi-val ${up(stats.npvVal)}">${fmtNum(stats.npvVal)}</div><div class="kpi-sub" style="color:var(--muted);">بعد خصم استثمار أولي مفترض</div></div>
    <div class="kpi-card"><div class="kpi-label">IRR (معدل العائد الداخلي)</div><div class="kpi-val" style="color:${stats.irrAnnual===null?'var(--acc3)':'var(--acc)'};">${stats.irrAnnual===null?'غير محسوب':stats.irrAnnual.toFixed(1)+'%'}</div><div class="kpi-sub" style="color:var(--muted);">سنوي مكافئ عبر التنصيف الثنائي</div></div>`;
}

function renderCharts(data){
  if(typeof Chart === 'undefined'){
    // لا يوجد اتصال بالإنترنت لتحميل Chart.js — نعرض رسالة واضحة بدل ترك المخطط فارغاً بصمت
    const msg = '⚠️ تعذّر تحميل مكتبة الرسوم البيانية (Chart.js).<br>تحقق من اتصالك بالإنترنت ثم أعد تحميل الصفحة.<br><span style="color:var(--muted);font-size:.72rem;">(الأرقام في بطاقات KPI أعلاه محدّثة وصحيحة رغم ذلك)</span>';
    [['chartRevCost'],['chartProfit']].forEach(([id])=>{
      const canvas = document.getElementById(id);
      if(!canvas) return;
      let errBox = canvas.parentElement.querySelector('.chart-err-msg');
      if(!errBox){
        errBox = document.createElement('div');
        errBox.className = 'chart-err-msg';
        errBox.style.cssText = 'display:flex;align-items:center;justify-content:center;height:100%;color:var(--acc3);font-size:.8rem;text-align:center;padding:1rem;';
        canvas.parentElement.appendChild(errBox);
      }
      canvas.style.display = 'none';
      errBox.innerHTML = msg;
    });
    return;
  }
  const ctx1 = document.getElementById('chartRevCost').getContext('2d');
  const ctx2 = document.getElementById('chartProfit').getContext('2d');
  if(chartRevCostInst) chartRevCostInst.destroy();
  if(chartProfitInst) chartProfitInst.destroy();
  const gridColor = 'rgba(255,255,255,0.06)';
  const txtColor = '#8892B0';
  chartRevCostInst = new Chart(ctx1, {
    type:'line',
    data:{ labels:data.months, datasets:[
      {label:'الإيراد', data:data.revenue, borderColor:'#00D4AA', backgroundColor:'rgba(0,212,170,0.12)', tension:.35, fill:true},
      {label:'التكلفة', data:data.cost, borderColor:'#E85D75', backgroundColor:'rgba(232,93,117,0.08)', tension:.35, fill:true}
    ]},
    options:{ responsive:true, maintainAspectRatio:false,
      plugins:{legend:{labels:{color:txtColor}}},
      scales:{ x:{ticks:{color:txtColor},grid:{color:gridColor}}, y:{ticks:{color:txtColor},grid:{color:gridColor}} } }
  });
  const netProfit = data.revenue.map((r,i)=>r-data.cost[i]);
  chartProfitInst = new Chart(ctx2, {
    type:'bar',
    data:{ labels:data.months, datasets:[{label:'صافي الربح', data:netProfit,
      backgroundColor: netProfit.map(v=>v>=0?'rgba(0,212,170,0.65)':'rgba(232,93,117,0.65)')}] },
    options:{ responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{ x:{ticks:{color:txtColor},grid:{color:gridColor}}, y:{ticks:{color:txtColor},grid:{color:gridColor}} } }
  });
}

function buildCustomDataTable(data){
  const tbody = document.getElementById('customDataBody');
  tbody.innerHTML = data.months.map((m,i)=>`
    <tr>
      <td>${m}</td>
      <td><input type="number" class="custom-rev" data-i="${i}" value="${data.revenue[i]}"></td>
      <td><input type="number" class="custom-cost" data-i="${i}" value="${data.cost[i]}"></td>
    </tr>`).join('');
  // تحديث حي (Live): بمجرد ما المستخدم يكتب رقماً جديداً في أي خلية، تتحدث
  // كل بطاقات KPI (صافي الربح، هامش الربح، NPV..) والمخططات فوراً تلقائياً،
  // دون الحاجة لانتظار ضغط زر "تحديث لوحة التحكم" (الزر يبقى متاحاً أيضاً لمن يفضّله).
  let dashLiveTimer = null;
  tbody.querySelectorAll('.custom-rev, .custom-cost').forEach(inp=>{
    inp.addEventListener('input', ()=>{
      clearTimeout(dashLiveTimer);
      dashLiveTimer = setTimeout(dashRecalc, 250);
    });
  });
}

function dashSetMode(mode){
  dashMode = mode;
  document.getElementById('dashBtnMock').classList.toggle('active', mode==='mock');
  document.getElementById('dashBtnCustom').classList.toggle('active', mode==='custom');
  document.getElementById('customDataBox').style.display = mode==='custom' ? 'block' : 'none';
  if(mode==='mock'){
    dashData = genMockDashData();
    renderKPIs(dashData, dashCompute(dashData));
    renderCharts(dashData);
  } else {
    if(!dashData || dashData._isMockOnly!==false){
      dashData = genMockDashData(); // نبدأ من نفس الأرقام كقاعدة يعدّلها المستخدم
    }
    buildCustomDataTable(dashData);
    renderKPIs(dashData, dashCompute(dashData));
    renderCharts(dashData);
  }
}

function dashRecalc(){
  const revInputs = document.querySelectorAll('.custom-rev');
  const costInputs = document.querySelectorAll('.custom-cost');
  const revenue = Array.from(revInputs).map(i=>parseFloat(i.value)||0);
  const cost = Array.from(costInputs).map(i=>parseFloat(i.value)||0);
  dashData = {months: DASH_MONTHS, revenue, cost, _isMockOnly:false};
  renderKPIs(dashData, dashCompute(dashData));
  renderCharts(dashData);
}

// تصدير حقيقي لبيانات لوحة التحكم الحالية (سواء كانت افتراضية أو بيانات المستخدم) كملف
// Excel فعلي (.xlsx) قابل للفتح مباشرة في Microsoft Excel، باستخدام مكتبة SheetJS.
function dashExportExcel(){
  if(typeof XLSX === 'undefined'){
    alert('تعذّر تحميل مكتبة التصدير. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.');
    return;
  }
  if(!dashData){ alert('لا توجد بيانات لتصديرها بعد.'); return; }
  const stats = dashCompute(dashData);
  const rows = dashData.months.map((m,i)=>({
    'الشهر': m,
    'الإيراد': dashData.revenue[i],
    'التكلفة': dashData.cost[i],
    'صافي الربح': stats.netProfit[i]
  }));
  rows.push({});
  rows.push({'الشهر':'الإجمالي/الملخص','الإيراد':stats.totalRevenue,'التكلفة':stats.totalCost,'صافي الربح':stats.totalProfit});
  rows.push({'الشهر':'هامش الربح %','الإيراد':'', 'التكلفة':'', 'صافي الربح': stats.margin.toFixed(1)+'%'});
  rows.push({'الشهر':'NPV (خصم 10% سنوياً)','الإيراد':'', 'التكلفة':'', 'صافي الربح': Math.round(stats.npvVal)});
  rows.push({'الشهر':'IRR السنوي','الإيراد':'', 'التكلفة':'', 'صافي الربح': stats.irrAnnual===null?'غير محسوب':stats.irrAnnual.toFixed(1)+'%'});
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'لوحة التحكم');
  XLSX.writeFile(wb, 'اكاديمية_عصام_لوحة_التحكم.xlsx');
}

function initDashboard(){
  dashData = genMockDashData();
  renderKPIs(dashData, dashCompute(dashData));
  renderCharts(dashData);
}

// ══════════════════════════════════════════════════════════════════════════
// نظام "تمارين وتحقق" — 200 سؤال (20 نمط × 10 نسخ عشوائية)، جدول بيانات تفاعلي
// حقيقي (تحديد نطاق بالماوس يُدرج المرجع تلقائياً)، وإكمال تلقائي للدوال (Autocomplete)
// مع تلميحات معاملات (Tooltips) عند اختيار دالة والضغط Tab
// ══════════════════════════════════════════════════════════════════════════

// ---------- قاعدة بيانات الدوال الكاملة للإكمال التلقائي (تُطبَّق على كل الدوال) ----------
const AUTOCOMPLETE_FUNCS = [
  {name:'SUM', params:'number1, [number2], ...', desc:'جمع الأرقام'},
  {name:'SUMIF', params:'range, criteria, [sum_range]', desc:'جمع بشرط واحد'},
  {name:'SUMIFS', params:'sum_range, criteria_range1, criteria1, ...', desc:'جمع بعدة شروط'},
  {name:'AVERAGE', params:'number1, [number2], ...', desc:'حساب المتوسط'},
  {name:'AVERAGEIF', params:'range, criteria, [average_range]', desc:'متوسط بشرط'},
  {name:'AVERAGEIFS', params:'average_range, criteria_range1, criteria1, ...', desc:'متوسط بعدة شروط'},
  {name:'COUNT', params:'value1, [value2], ...', desc:'عدّ الخلايا الرقمية'},
  {name:'COUNTA', params:'value1, [value2], ...', desc:'عدّ الخلايا غير الفارغة'},
  {name:'COUNTBLANK', params:'range', desc:'عدّ الخلايا الفارغة'},
  {name:'COUNTIF', params:'range, criteria', desc:'عدّ بشرط واحد'},
  {name:'COUNTIFS', params:'criteria_range1, criteria1, ...', desc:'عدّ بعدة شروط'},
  {name:'MAX', params:'number1, [number2], ...', desc:'أعلى قيمة'},
  {name:'MIN', params:'number1, [number2], ...', desc:'أقل قيمة'},
  {name:'MAXIFS', params:'max_range, criteria_range1, criteria1, ...', desc:'أعلى قيمة بشرط'},
  {name:'MINIFS', params:'min_range, criteria_range1, criteria1, ...', desc:'أقل قيمة بشرط'},
  {name:'LARGE', params:'array, k', desc:'الترتيب k من الأكبر'},
  {name:'SMALL', params:'array, k', desc:'الترتيب k من الأصغر'},
  {name:'ROUND', params:'number, num_digits', desc:'تقريب لأقرب قيمة'},
  {name:'ROUNDUP', params:'number, num_digits', desc:'تقريب للأعلى'},
  {name:'ROUNDDOWN', params:'number, num_digits', desc:'تقريب للأسفل'},
  {name:'CEILING', params:'number, significance', desc:'تقريب للأعلى لأقرب مضاعف'},
  {name:'FLOOR', params:'number, significance', desc:'تقريب للأسفل لأقرب مضاعف'},
  {name:'IF', params:'logical_test, value_if_true, [value_if_false]', desc:'اختبار شرطي'},
  {name:'IFS', params:'logical_test1, value1, ...', desc:'شروط متعددة متتالية'},
  {name:'IFERROR', params:'value, value_if_error', desc:'معالجة الأخطاء'},
  {name:'IFNA', params:'value, value_if_na', desc:'معالجة خطأ #N/A'},
  {name:'AND', params:'logical1, [logical2], ...', desc:'تحقق كل الشروط معاً'},
  {name:'OR', params:'logical1, [logical2], ...', desc:'تحقق أي شرط'},
  {name:'NOT', params:'logical', desc:'عكس القيمة المنطقية'},
  {name:'VLOOKUP', params:'lookup_value, table_array, col_index_num, [range_lookup]', desc:'بحث رأسي'},
  {name:'HLOOKUP', params:'lookup_value, table_array, row_index_num, [range_lookup]', desc:'بحث أفقي'},
  {name:'XLOOKUP', params:'lookup_value, lookup_array, return_array, [if_not_found]', desc:'بحث حديث مرن'},
  {name:'INDEX', params:'array, row_num, [column_num]', desc:'إرجاع قيمة بموضع محدد'},
  {name:'MATCH', params:'lookup_value, lookup_array, [match_type]', desc:'إيجاد موضع قيمة'},
  {name:'FILTER', params:'array, include, [if_empty]', desc:'تصفية ديناميكية'},
  {name:'SORT', params:'array, [sort_index], [sort_order]', desc:'فرز ديناميكي'},
  {name:'UNIQUE', params:'array, [by_col], [exactly_once]', desc:'استخراج القيم الفريدة'},
  {name:'LEFT', params:'text, [num_chars]', desc:'استخراج من بداية النص'},
  {name:'RIGHT', params:'text, [num_chars]', desc:'استخراج من نهاية النص'},
  {name:'MID', params:'text, start_num, num_chars', desc:'استخراج من منتصف النص'},
  {name:'LEN', params:'text', desc:'عدد أحرف النص'},
  {name:'TRIM', params:'text', desc:'حذف المسافات الزائدة'},
  {name:'CONCATENATE', params:'text1, [text2], ...', desc:'دمج النصوص'},
  {name:'TEXTJOIN', params:'delimiter, ignore_empty, text1, ...', desc:'دمج بفاصل'},
  {name:'UPPER', params:'text', desc:'تحويل لأحرف كبيرة'},
  {name:'LOWER', params:'text', desc:'تحويل لأحرف صغيرة'},
  {name:'PROPER', params:'text', desc:'أول حرف كبير من كل كلمة'},
  {name:'SUBSTITUTE', params:'text, old_text, new_text, [instance_num]', desc:'استبدال جزء من النص'},
  {name:'FIND', params:'find_text, within_text, [start_num]', desc:'إيجاد موضع نص (حساس لحالة الأحرف)'},
  {name:'SEARCH', params:'find_text, within_text, [start_num]', desc:'إيجاد موضع نص (غير حساس)'},
  {name:'TODAY', params:'()', desc:'تاريخ اليوم'},
  {name:'NOW', params:'()', desc:'التاريخ والوقت الآن'},
  {name:'DATEDIF', params:'start_date, end_date, unit', desc:'الفرق بين تاريخين'},
  {name:'MEDIAN', params:'number1, [number2], ...', desc:'الوسيط'},
  {name:'MODE', params:'number1, [number2], ...', desc:'القيمة الأكثر تكراراً'},
  {name:'STDEV', params:'number1, [number2], ...', desc:'الانحراف المعياري'},
  {name:'NPV', params:'rate, value1, [value2], ...', desc:'صافي القيمة الحالية'},
  {name:'IRR', params:'values, [guess]', desc:'معدل العائد الداخلي'},
  {name:'PMT', params:'rate, nper, pv, [fv], [type]', desc:'قيمة القسط الدوري'},
  {name:'CHOOSE', params:'index_num, value1, [value2], ...', desc:'اختيار من قائمة قيم'},
  {name:'ISNUMBER', params:'value', desc:'تحقق أن القيمة رقم'},
  {name:'ISTEXT', params:'value', desc:'تحقق أن القيمة نص'},
  {name:'ISBLANK', params:'value', desc:'تحقق أن الخلية فارغة'},
  {name:'SUBTOTAL', params:'function_num, ref1, ...', desc:'إجمالي فرعي يتجاهل الصفوف المخفية'},
];

function pracRandInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function pracPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function pracRandList(n,min,max){ const a=[]; for(let i=0;i<n;i++) a.push(pracRandInt(min,max)); return a; }
const PRAC_NAMES = ['أحمد','محمد','سارة','ليلى','خالد','هند','نور','فهد','ريم','علي'];
const PRAC_DEPTS = ['A','B','C'];

// ---------- 20 نمط سؤال × 10 نسخ عشوائية = 200 سؤال، كل سؤال بجدول بيانات واضح ----------
const PRAC_CITIES = ['الرياض','جدة','الدمام','مكة المكرمة','المدينة المنورة','أبها','تبوك','حائل','الخبر','القصيم'];
function pracRandPhone(){ return '05'+pracRandInt(1,9)+String(pracRandInt(1000000,9999999)); }
function pracRandDate(){ return `2026-${String(pracRandInt(1,12)).padStart(2,'0')}-${String(pracRandInt(1,28)).padStart(2,'0')}`; }
// يضيف أعمدة واقعية إضافية (رقم الجوال / المدينة / التاريخ) لتكبير الجدول لخمسة أعمدة على الأقل
// بشكل احترافي يحاكي بيانات عميل حقيقية، دون التأثير على عمود القيمة المستخدم في الصيغة
function pracEnrichTable(headers, rows){
  const n = rows.length;
  const phones=[], cities=[], dates=[];
  for(let i=0;i<n;i++){ phones.push(pracRandPhone()); cities.push(pracPick(PRAC_CITIES)); dates.push(pracRandDate()); }
  return { headers: headers.concat(['رقم الجوال','المدينة','تاريخ العملية']),
    rows: rows.map((r,i)=> r.concat([phones[i], cities[i], dates[i]])) };
}

const PRAC_GENERATORS = [
// 1) SUM
()=>{ const vals = pracRandList(5,10,99); const names=['أحمد','سارة','خالد','ليلى','فهد','نور','علي','ريم'];
  return { cat:'SUM', q:'اكتب الصيغة التي تحسب إجمالي عمود "قيمة الفاتورة".',
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=SUM(B2:B${1+vals.length})`,
    steps:[`حدّد نطاق عمود قيمة الفاتورة: B2:B${1+vals.length}`,`استخدم SUM: =SUM(B2:B${1+vals.length})`,`الناتج = ${vals.reduce((a,b)=>a+b,0)}`]}; },
// 2) AVERAGE
()=>{ const vals = pracRandList(5,10,90); const names=['محمد','هند','عمر','منى','سعد','لطيفة'];
  return { cat:'AVERAGE', q:'اكتب الصيغة التي تحسب متوسط عمود "قيمة الفاتورة".',
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=AVERAGE(B2:B${1+vals.length})`,
    steps:[`نطاق قيمة الفاتورة: B2:B${1+vals.length}`,`الصيغة: =AVERAGE(B2:B${1+vals.length})`,`الناتج = ${(+(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(2))}`]}; },
// 3) MAX
()=>{ const vals = pracRandList(6,20,300); const names=['أحمد','سارة','خالد','ليلى','فهد','نور','علي','ريم'];
  return { cat:'MAX', q:'اكتب الصيغة التي تُظهر أعلى قيمة فاتورة.',
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=MAX(B2:B${1+vals.length})`,
    steps:[`نطاق قيمة الفاتورة: B2:B${1+vals.length}`,`الصيغة: =MAX(B2:B${1+vals.length})`,`الناتج = ${Math.max(...vals)}`]}; },
// 4) MIN
()=>{ const vals = pracRandList(6,20,300); const names=['محمد','هند','عمر','منى','سعد','لطيفة'];
  return { cat:'MIN', q:'اكتب الصيغة التي تُظهر أقل قيمة فاتورة.',
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=MIN(B2:B${1+vals.length})`,
    steps:[`نطاق قيمة الفاتورة: B2:B${1+vals.length}`,`الصيغة: =MIN(B2:B${1+vals.length})`,`الناتج = ${Math.min(...vals)}`]}; },
// 5) IF
()=>{ const val = pracRandInt(0,100); const th = pracRandInt(30,70); const ans = val>=th?'نجح':'رسب';
  return { cat:'IF', q:`مبيعات الخلية B2 = ${val}. اكتب صيغة تُظهر "نجح" إذا كانت أكبر أو تساوي ${th}، وإلا "رسب".`,
    table:{headers:['البند','القيمة'], rows:[['B2', String(val)]]},
    ans:`=IF(B2>=${th},"نجح","رسب")`,
    steps:[`الشرط: B2>=${th}`,`الصيغة: =IF(B2>=${th},"نجح","رسب")`,`بما أن ${val} ${val>=th?'أكبر أو تساوي':'أصغر من'} ${th}، فالنتيجة "${ans}"`]}; },
// 6) COUNTIF
()=>{ const vals = pracRandList(7,1,100); const th = pracRandInt(20,80); const ans = vals.filter(v=>v>th).length;
  const names=['أحمد','سارة','خالد','ليلى','فهد','نور','علي'];
  return { cat:'COUNTIF', q:`اكتب صيغة تعدّ كم قيمة في عمود "قيمة الفاتورة" أكبر من ${th}.`,
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=COUNTIF(B2:B${1+vals.length},">${th}")`,
    steps:[`نطاق قيمة الفاتورة: B2:B${1+vals.length}`,`الصيغة: =COUNTIF(B2:B${1+vals.length},">${th}")`,`القيم الأكبر من ${th} عددها = ${ans}`]}; },
// 7) SUMIF
()=>{ const n=6; const depts=[], vals=[]; const names=['أحمد','سارة','خالد','ليلى','فهد','نور'];
  for(let i=0;i<n;i++){ depts.push(pracPick(PRAC_DEPTS)); vals.push(pracRandInt(500,9000)); }
  const target = pracPick(PRAC_DEPTS); let sum=0; for(let i=0;i<n;i++) if(depts[i]===target) sum+=vals[i];
  return { cat:'SUMIF', q:`اكتب صيغة تحسب إجمالي مبيعات القسم "${target}" فقط.`,
    table: pracEnrichTable(['اسم الموظف','القسم','المبيعات'], depts.map((d,i)=>[names[i],d,String(vals[i])])),
    ans:`=SUMIF(B2:B${1+n},"${target}",C2:C${1+n})`,
    steps:[`نطاق الشرط (القسم): B2:B${1+n}، نطاق الجمع (المبيعات): C2:C${1+n}`,`الصيغة: =SUMIF(B2:B${1+n},"${target}",C2:C${1+n})`,`مجموع صفوف القسم "${target}" فقط = ${sum}`]}; },
// 8) ROUND
()=>{ const num = +(pracRandInt(1000,99999)/100).toFixed(4); const digits = pracRandInt(0,2); const ans = +num.toFixed(digits);
  return { cat:'ROUND', q:`القيمة في الخلية A1 = ${num}. اكتب صيغة تقرّبها إلى ${digits} منزلة عشرية.`,
    table:{headers:['الخلية','القيمة'], rows:[['A1', String(num)]]},
    ans:`=ROUND(A1,${digits})`,
    steps:[`الصيغة: =ROUND(A1,${digits})`,'ROUND تقرّب لأقرب قيمة',`الناتج = ${ans}`]}; },
// 9) ROUNDUP/ROUNDDOWN
()=>{ const num = +(pracRandInt(1000,99999)/100).toFixed(4); const digits = pracRandInt(0,2); const mode = pracPick(['ROUNDUP','ROUNDDOWN']);
  const f = Math.pow(10,digits); const ans = mode==='ROUNDUP' ? Math.ceil(num*f)/f : Math.floor(num*f)/f;
  return { cat:mode, q:`القيمة في الخلية A1 = ${num}. اكتب صيغة ${mode==='ROUNDUP'?'تقرّبها للأعلى دائماً':'تقرّبها للأسفل دائماً'} إلى ${digits} منزلة عشرية.`,
    table:{headers:['الخلية','القيمة'], rows:[['A1', String(num)]]},
    ans:`=${mode}(A1,${digits})`,
    steps:[`الصيغة: =${mode}(A1,${digits})`,mode==='ROUNDUP'?'ROUNDUP تقرّب للأعلى دائماً بغض النظر عن الكسر':'ROUNDDOWN تقرّب للأسفل دائماً بغض النظر عن الكسر',`الناتج = ${ans}`]}; },
// 10) COUNT/COUNTA/COUNTBLANK
()=>{ const total = pracRandInt(6,10); const blanks = pracRandInt(1,3); const mode = pracPick(['COUNTBLANK','COUNTA','COUNT']);
  const ans = mode==='COUNTBLANK' ? blanks : (total-blanks);
  const names=['أحمد','سارة','خالد','ليلى','فهد','نور','علي','ريم','منى','عمر'];
  const rows = []; for(let i=0;i<total;i++){ rows.push([names[i%names.length], i<blanks?'':String(pracRandInt(1,9))]); }
  return { cat:mode, q:`اكتب صيغة ${mode==='COUNTBLANK'?'تعدّ الخلايا الفارغة فقط':(mode==='COUNTA'?'تعدّ كل خلية غير فارغة':'تعدّ الخلايا الرقمية فقط')} في عمود "ساعات العمل".`,
    table: pracEnrichTable(['اسم الموظف','ساعات العمل'], rows),
    ans:`=${mode}(B2:B${1+total})`,
    steps:[`نطاق البيانات: B2:B${1+total}`,`الصيغة: =${mode}(B2:B${1+total})`,`الناتج = ${ans}`]}; },
// 11) LARGE/SMALL
()=>{ const vals = pracRandList(6,10,99); const k = pracRandInt(2,3); const mode = pracPick(['LARGE','SMALL']);
  const sorted = mode==='LARGE' ? [...vals].sort((a,b)=>b-a) : [...vals].sort((a,b)=>a-b); const ans = sorted[k-1];
  const names=['أحمد','سارة','خالد','ليلى','فهد','نور'];
  return { cat:mode, q:`اكتب صيغة تُظهر ${mode==='LARGE'?'الترتيب رقم '+k+' من الأكبر':'الترتيب رقم '+k+' من الأصغر'} في عمود "قيمة الفاتورة".`,
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=${mode}(B2:B${1+vals.length},${k})`,
    steps:[`نطاق قيمة الفاتورة: B2:B${1+vals.length}`,`الصيغة: =${mode}(B2:B${1+vals.length},${k})`,`الناتج = ${ans}`]}; },
// 12) AND/OR
()=>{ const a1=pracRandInt(1,50), b1=pracRandInt(1,50), a2=pracRandInt(1,50), b2=pracRandInt(1,50); const mode=pracPick(['AND','OR']);
  const c1 = a1>b1, c2 = a2>b2; const ans = mode==='AND' ? (c1&&c2) : (c1||c2);
  return { cat:mode, q:`القيم: A1=${a1}, B1=${b1}, A2=${a2}, B2=${b2}. اكتب صيغة ${mode} للتحقق من الشرطين معاً.`,
    table:{headers:['الخلية','القيمة'], rows:[['A1',String(a1)],['B1',String(b1)],['A2',String(a2)],['B2',String(b2)]]},
    ans:`=${mode}(A1>B1,A2>B2)`,
    steps:[`الشرط الأول: A1>B1 = ${c1}`,`الشرط الثاني: A2>B2 = ${c2}`,`الصيغة: =${mode}(A1>B1,A2>B2)`,`الناتج = ${ans?'TRUE':'FALSE'}`]}; },
// 13) LEFT/RIGHT
()=>{ const code = pracPick(['SALES','INVOICE','DATA','CODE','PROD'])+'-'+pracRandInt(100,999); const n = pracRandInt(2,5); const mode = pracPick(['LEFT','RIGHT']);
  const ans = mode==='LEFT' ? code.slice(0,n) : code.slice(-n);
  return { cat:mode, q:`النص "${code}" في الخلية A1. اكتب صيغة تستخرج ${mode==='LEFT'?'أول':'آخر'} ${n} أحرف.`,
    table:{headers:['الخلية','النص'], rows:[['A1',code]]},
    ans:`=${mode}(A1,${n})`,
    steps:[`الصيغة: =${mode}(A1,${n})`,mode==='LEFT'?`أول ${n} أحرف من البداية`:`آخر ${n} أحرف من النهاية`,`الناتج = ${ans}`]}; },
// 14) MID
()=>{ const code = pracPick(['KW','EG','AE','QA'])+'-'+pracRandInt(100,999)+'-2026'; const ans = code.slice(3,6);
  return { cat:'MID', q:'النص في الخلية A1. اكتب صيغة تستخرج 3 أحرف بدءاً من الموضع الرابع.',
    table:{headers:['الخلية','النص'], rows:[['A1',code]]},
    ans:'=MID(A1,4,3)',
    steps:['الصيغة: =MID(A1,4,3)','تبدأ من الموضع 4 وتأخذ 3 أحرف بعده',`الناتج = ${ans}`]}; },
// 15) دمج نصوص &
()=>{ const n1 = pracPick(PRAC_NAMES), n2 = pracPick(['العلي','الزهراني','القحطاني','الحربي','الشمري']); const ans = `${n1} ${n2}`;
  return { cat:'CONCAT', q:'اكتب صيغة تدمج الاسم الأول والعائلة مع مسافة بينهما.',
    table:{headers:['الخلية','القيمة'], rows:[['A1',n1],['B1',n2]]},
    ans:'=A1&" "&B1',
    steps:['الصيغة: =A1&" "&B1','العامل & يدمج القيمتين مع مسافة بينهما',`الناتج = ${ans}`]}; },
// 16) TEXTJOIN
()=>{ const names = [pracPick(PRAC_NAMES),pracPick(PRAC_NAMES),pracPick(PRAC_NAMES)]; const sep = pracPick(['-',', ']); const ans = names.join(sep);
  return { cat:'TEXTJOIN', q:`اكتب صيغة تدمج الأسماء الثلاثة بفاصل "${sep}" بينها.`,
    table:{headers:['الخلية','الاسم'], rows:[['A1',names[0]],['A2',names[1]],['A3',names[2]]]},
    ans:`=TEXTJOIN("${sep}",TRUE,A1:A3)`,
    steps:[`الصيغة: =TEXTJOIN("${sep}",TRUE,A1:A3)`,'يضع الفاصل بين كل قيمتين متتاليتين فقط',`الناتج = ${ans}`]}; },
// 17) AVERAGEIF
()=>{ const n=6; const depts=[], vals=[]; const names=['محمد','هند','عمر','منى','سعد','لطيفة'];
  for(let i=0;i<n;i++){ depts.push(pracPick(PRAC_DEPTS)); vals.push(pracRandInt(2000,9000)); }
  const target = pracPick(PRAC_DEPTS); const matched = vals.filter((v,i)=>depts[i]===target);
  const ans = matched.length ? Math.round(matched.reduce((a,b)=>a+b,0)/matched.length) : 0;
  return { cat:'AVERAGEIF', q:`اكتب صيغة تحسب متوسط رواتب القسم "${target}" فقط (تقريب لأقرب رقم صحيح).`,
    table: pracEnrichTable(['اسم الموظف','القسم','الراتب'], depts.map((d,i)=>[names[i],d,String(vals[i])])),
    ans:`=AVERAGEIF(B2:B${1+n},"${target}",C2:C${1+n})`,
    steps:[`نطاق الشرط (القسم): B2:B${1+n}، نطاق المتوسط (الراتب): C2:C${1+n}`,`الصيغة: =AVERAGEIF(B2:B${1+n},"${target}",C2:C${1+n})`,`الناتج = ${ans}`]}; },
// 18) SUM - MAX (منطق مركب)
()=>{ const vals = pracRandList(4,10,60); const names=['أحمد','سارة','خالد','ليلى'];
  return { cat:'SUM/MAX', q:'اكتب صيغة تحسب مجموع قيم الفواتير مطروحاً منها أعلى فاتورة.',
    table: pracEnrichTable(['اسم العميل','قيمة الفاتورة'], vals.map((v,i)=>[names[i%names.length],String(v)])),
    ans:`=SUM(B2:B${1+vals.length})-MAX(B2:B${1+vals.length})`,
    steps:[`الصيغة: =SUM(B2:B${1+vals.length})-MAX(B2:B${1+vals.length})`,'احسب المجموع أولاً ثم اطرح أعلى قيمة',`الناتج = ${vals.reduce((a,b)=>a+b,0)-Math.max(...vals)}`]}; },
// 19) COUNTIFS
()=>{ const n=7; const depts=[], vals=[]; const names=['أحمد','سارة','خالد','ليلى','فهد','نور','علي'];
  for(let i=0;i<n;i++){ depts.push(pracPick(PRAC_DEPTS)); vals.push(pracRandInt(10,90)); }
  const target = pracPick(PRAC_DEPTS); const th = pracRandInt(20,70);
  const ans = depts.filter((d,i)=> d===target && vals[i]>th).length;
  return { cat:'COUNTIFS', q:`اكتب صيغة تعدّ صفوف القسم "${target}" التي قيمتها أكبر من ${th} معاً.`,
    table: pracEnrichTable(['اسم الموظف','القسم','القيمة'], depts.map((d,i)=>[names[i],d,String(vals[i])])),
    ans:`=COUNTIFS(B2:B${1+n},"${target}",C2:C${1+n},">${th}")`,
    steps:[`الشرطان: القسم="${target}" والقيمة>${th}`,`الصيغة: =COUNTIFS(B2:B${1+n},"${target}",C2:C${1+n},">${th}")`,`الناتج = ${ans}`]}; },
// 20) VLOOKUP
()=>{ const n=5; const names=[]; const vals=[]; const used=new Set();
  while(names.length<n){ const nm = pracPick(PRAC_NAMES); if(!used.has(nm)){ used.add(nm); names.push(nm); vals.push(pracRandInt(4000,15000)); } }
  const idx = pracRandInt(0,n-1);
  return { cat:'VLOOKUP', q:`اكتب صيغة تبحث عن راتب "${names[idx]}" في الجدول وتُرجعه.`,
    table: pracEnrichTable(['اسم الموظف','الراتب'], names.map((nm,i)=>[nm,String(vals[i])])),
    ans:`=VLOOKUP("${names[idx]}",A2:B${1+n},2,0)`,
    steps:[`نطاق الجدول: A2:B${1+n}`,`الصيغة: =VLOOKUP("${names[idx]}",A2:B${1+n},2,0)`,`الرقم 2 = عمود الإرجاع، و0 = تطابق تام`,`الناتج = ${vals[idx]}`]}; },
];

let PRAC_BANK = [];
function pracBuildBank(){
  PRAC_BANK = [];
  PRAC_GENERATORS.forEach(gen=>{ for(let i=0;i<10;i++) PRAC_BANK.push(gen()); });
  for(let i=PRAC_BANK.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [PRAC_BANK[i],PRAC_BANK[j]]=[PRAC_BANK[j],PRAC_BANK[i]]; }
}

let pracIdx = 0, pracScore = 0, pracAttempts = 0, pracChecked = false;

function pracNormalize(v){
  return String(v).trim().replace(/\s+/g,'').replace(/^=/,'').toUpperCase();
}
function pracIsMatch(user, expected){
  const nu = pracNormalize(user), ne = pracNormalize(expected);
  if(nu === ne) return true;
  if(/^-?\d+(\.\d+)?$/.test(nu) && /^-?\d+(\.\d+)?$/.test(ne)){
    return Math.abs(parseFloat(nu) - parseFloat(ne)) < 0.01;
  }
  return false;
}

// ---------- بناء جدول بيانات تفاعلي (Mini Spreadsheet) بإحداثيات حقيقية A1، B2... ----------
function pracBuildSheet(item){
  if(!item.table) return '';
  const t = item.table;
  const colLetters = t.headers.map((_,i)=>String.fromCharCode(65+i));
  let html = '<div class="xl-sheet prac-sheet" id="pracSheet">';
  html += '<div class="xl-col-headers"><div class="xl-row-col"></div>' + colLetters.map(c=>`<div class="xl-col-h">${c}</div>`).join('') + '</div>';
  html += '<div class="xl-row"><div class="xl-row-num">1</div>' + t.headers.map((h,ci)=>`<div class="xl-cell hdr sel-cell" data-ref="${colLetters[ci]}1">${h}</div>`).join('') + '</div>';
  t.rows.forEach((r,ri)=>{
    const rowNum = ri+2;
    html += `<div class="xl-row"><div class="xl-row-num">${rowNum}</div>` + r.map((c,ci)=>`<div class="xl-cell sel-cell" data-ref="${colLetters[ci]}${rowNum}">${c===''?'<i style="color:var(--muted);">فارغة</i>':c}</div>`).join('') + '</div>';
  });
  html += '</div><p style="color:var(--muted);font-size:.72rem;margin-top:.4rem;">💡 اسحب بالماوس فوق الخلايا لإدراج نطاقها تلقائياً في مكان المؤشر داخل مربع الإجابة.</p>';
  return html;
}

// ---------- تحديد نطاق بالماوس وإدراج الإحداثيات (A1:B6) تلقائياً ----------
let selStartRef=null, selEndRef=null, isSelectingCells=false;
function cellRefParts(ref){ const m = ref.match(/^([A-Z]+)(\d+)$/); return {col:m[1], row:parseInt(m[2])}; }
function colToNum(col){ return col.charCodeAt(0)-64; }
function numToCol(n){ return String.fromCharCode(64+n); }
function highlightRange(r1, r2){
  const p1=cellRefParts(r1), p2=cellRefParts(r2);
  const c1=Math.min(colToNum(p1.col),colToNum(p2.col)), c2=Math.max(colToNum(p1.col),colToNum(p2.col));
  const row1=Math.min(p1.row,p2.row), row2=Math.max(p1.row,p2.row);
  document.querySelectorAll('#pracSheet .sel-cell').forEach(cell=>{
    const p = cellRefParts(cell.dataset.ref);
    const cn = colToNum(p.col);
    cell.classList.toggle('range-sel', cn>=c1 && cn<=c2 && p.row>=row1 && p.row<=row2);
  });
}
function buildRangeRef(r1,r2){
  if(r1===r2) return r1;
  const p1=cellRefParts(r1), p2=cellRefParts(r2);
  const c1=Math.min(colToNum(p1.col),colToNum(p2.col)), c2=Math.max(colToNum(p1.col),colToNum(p2.col));
  const row1=Math.min(p1.row,p2.row), row2=Math.max(p1.row,p2.row);
  return `${numToCol(c1)}${row1}:${numToCol(c2)}${row2}`;
}
function insertRefIntoInput(ref){
  const input = document.getElementById('pracInput');
  const start = input.selectionStart != null ? input.selectionStart : input.value.length;
  const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
  const val = input.value;
  input.value = val.slice(0,start) + ref + val.slice(end);
  const newPos = start + ref.length;
  input.focus();
  input.setSelectionRange(newPos, newPos);
  pracLiveCheck();
}
document.addEventListener('mousedown', function(e){
  const cell = e.target.closest('#pracSheet .sel-cell');
  if(!cell) return;
  isSelectingCells = true; selStartRef = cell.dataset.ref; selEndRef = cell.dataset.ref;
  highlightRange(selStartRef, selEndRef);
  e.preventDefault();
});
document.addEventListener('mouseover', function(e){
  if(!isSelectingCells) return;
  const cell = e.target.closest('#pracSheet .sel-cell');
  if(!cell) return;
  selEndRef = cell.dataset.ref;
  highlightRange(selStartRef, selEndRef);
});
document.addEventListener('mouseup', function(e){
  if(!isSelectingCells) return;
  isSelectingCells = false;
  if(selStartRef && selEndRef) insertRefIntoInput(buildRangeRef(selStartRef, selEndRef));
});

// ---------- الإكمال التلقائي للدوال (Formula AutoComplete) + تلميحات المعاملات ----------
let acMatches = [], acIndex = -1;
function handleAutocomplete(){
  const input = document.getElementById('pracInput');
  const val = input.value;
  const ac = document.getElementById('pracAC');
  const m = val.match(/[=(,]\s*([A-Za-z]+)$/);
  if(!m || !val.trim().startsWith('=')){ ac.style.display='none'; acMatches=[]; return; }
  const prefix = m[1].toUpperCase();
  acMatches = AUTOCOMPLETE_FUNCS.filter(f=>f.name.startsWith(prefix));
  if(acMatches.length===0){ ac.style.display='none'; return; }
  acIndex = 0;
  renderAC();
}
function renderAC(){
  const ac = document.getElementById('pracAC');
  ac.innerHTML = acMatches.map((f,i)=>`<div class="ac-item ${i===acIndex?'hl':''}" onmousedown="event.preventDefault();selectACItem(${i})"><b>${f.name}</b><span>${f.desc}</span></div>`).join('');
  ac.style.display = 'block';
}
function selectACItem(i){
  const input = document.getElementById('pracInput');
  const f = acMatches[i];
  input.value = input.value.replace(/[A-Za-z]+$/, f.name + '(');
  document.getElementById('pracAC').style.display='none';
  acMatches = [];
  showParamTip(f);
  input.focus();
  pracLiveCheck();
}
function showParamTip(f){
  const tip = document.getElementById('pracParamTip');
  tip.innerHTML = `<b>${f.name}</b>(<span style="color:var(--acc2)">${f.params}</span>) <span style="direction:rtl;color:var(--muted);font-family:'Cairo',sans-serif;">— ${f.desc}</span>`;
  tip.style.display='block';
}
function pracInputKeydown(e){
  const ac = document.getElementById('pracAC');
  if(ac.style.display==='block' && acMatches.length){
    if(e.key==='ArrowDown'){ e.preventDefault(); acIndex=(acIndex+1)%acMatches.length; renderAC(); return; }
    if(e.key==='ArrowUp'){ e.preventDefault(); acIndex=(acIndex-1+acMatches.length)%acMatches.length; renderAC(); return; }
    if(e.key==='Tab' || e.key==='Enter'){ e.preventDefault(); selectACItem(acIndex); return; }
    if(e.key==='Escape'){ ac.style.display='none'; return; }
  }
  if(e.key==='Enter'){ e.preventDefault(); pracCheck(); }
}

function pracRenderQuestion(){
  const item = PRAC_BANK[pracIdx];
  document.getElementById('pracCatBadge').textContent = '📌 ' + item.cat;
  document.getElementById('pracQ').innerHTML = `<strong>سؤال ${pracIdx+1}:</strong> ${item.q}`;
  document.getElementById('pracSheetWrap').innerHTML = pracBuildSheet(item);
  document.getElementById('pracFormulaBar').style.display = 'none';
  document.getElementById('pracInput').value = '';
  document.getElementById('pracLiveIcon').textContent = '';
  document.getElementById('pracAC').style.display = 'none';
  document.getElementById('pracParamTip').style.display = 'none';
  document.getElementById('pracFb').className = 'practice-fb';
  document.getElementById('pracFb').innerHTML = '';
  const helpBox = document.getElementById('pracHelpBox');
  helpBox.className = 'practice-help'; helpBox.innerHTML = '';
  document.getElementById('pracIdxLbl').textContent = pracIdx+1;
  document.getElementById('pracTotalLbl').textContent = PRAC_BANK.length;
  document.getElementById('pracScoreLbl').textContent = pracScore;
  document.getElementById('pracAttemptLbl').textContent = pracAttempts;
  document.getElementById('pracProgFill').style.width = ((pracIdx/PRAC_BANK.length)*100)+'%';
  document.getElementById('pracPrevBtn').disabled = pracIdx===0;
  pracChecked = false;
  document.getElementById('pracInput').focus();
}

function pracLiveCheck(){
  const val = document.getElementById('pracInput').value.trim();
  const icon = document.getElementById('pracLiveIcon');
  if(!val){ icon.textContent=''; return; }
  const item = PRAC_BANK[pracIdx];
  icon.textContent = pracIsMatch(val, item.ans) ? '✅' : '❌';
}

function pracCheck(){
  const item = PRAC_BANK[pracIdx];
  const val = document.getElementById('pracInput').value.trim();
  const fb = document.getElementById('pracFb');
  const icon = document.getElementById('pracLiveIcon');
  if(!val){ fb.className='practice-fb show w'; fb.textContent='الرجاء كتابة إجابة أولاً.'; icon.textContent=''; return; }
  const correct = pracIsMatch(val, item.ans);
  if(!pracChecked){
    pracAttempts = pracAttempts + 1;
    pracChecked = true;
    if(correct) pracScore = pracScore + 1;
  }
  icon.textContent = correct ? '✅' : '❌';
  if(correct){
    fb.className = 'practice-fb show c';
    fb.innerHTML = `✅ الكود صحيح! الإجابة: <code>${item.ans}</code>`;
  } else {
    fb.className = 'practice-fb show w';
    // زر "شاهد الحل" مدمج مباشرة داخل صندوق الخطأ نفسه (وليس فقط زراً منفصلاً بالأسفل)
    // حتى يكون واضحاً 100% للمستخدم أين يضغط لرؤية الحل، مهما كان حجم شاشته.
    fb.innerHTML = `❌ الكود غير صحيح. إجابتك: <code>${val}</code> — الصحيحة: <code>${item.ans}</code><br>
      <button class="qz-btn sec" style="margin-top:.6rem;" onclick="pracHelp()">🆘 اضغط هنا لرؤية الحل خطوة بخطوة</button>`;
  }
  document.getElementById('pracScoreLbl').textContent = pracScore;
  document.getElementById('pracAttemptLbl').textContent = pracAttempts;
}

// النقر على أيقونة ✅/❌ الظاهرة بجانب مربع الإدخال:
// - لو كانت ❌ (إجابة خاطئة): يمسح المربع فوراً حتى يعيد المستخدم الكتابة من الصفر بسهولة.
// - لو كانت ✅: لا شيء (الإجابة أصلاً صحيحة).
function pracIconClick(){
  const icon = document.getElementById('pracLiveIcon');
  if(icon.textContent === '❌'){
    const input = document.getElementById('pracInput');
    input.value = '';
    icon.textContent = '';
    input.focus();
  }
}

function pracHelp(){
  const item = PRAC_BANK[pracIdx];
  const helpBox = document.getElementById('pracHelpBox');
  helpBox.className = 'practice-help show';
  helpBox.innerHTML = `<strong>🆘 طريقة الحل خطوة بخطوة:</strong><ol>${item.steps.map(s=>`<li>${s}</li>`).join('')}</ol><div style="margin-top:.5rem;">✅ الإجابة النهائية: <code>${item.ans}</code></div>`;
}

function pracNext(){
  if(pracIdx < PRAC_BANK.length-1){ pracIdx++; } else { pracIdx = 0; }
  pracRenderQuestion();
}
function pracPrev(){
  if(pracIdx > 0){ pracIdx--; pracRenderQuestion(); }
}

function initPractice(){
  pracBuildBank();
  pracIdx = 0; pracScore = 0; pracAttempts = 0;
  const input = document.getElementById('pracInput');
  input.addEventListener('input', function(){ pracLiveCheck(); handleAutocomplete(); });
  input.addEventListener('keydown', pracInputKeydown);
  pracRenderQuestion();
}

// ══════════════════════ ANALYST'S MINDSET SIDEBAR LOGIC ══════════════════════
function asTab(name, el){
  document.querySelectorAll('.as-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.as-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('as-'+name).classList.add('active');
  el.classList.add('active');
}

const AS_CONTEXT_TIPS = {
  math: 'دوال الجمع والمتوسط تبدو بسيطة، لكن المحلل المحترف يسأل أولاً: هل هذا المتوسط يخفي تبايناً كبيراً بين الفروع؟ رقم واحد قد يُخفي مشكلة حقيقية في فرع بعينه. <br><br>💼 <b>خبرة عملية:</b> قبل تسليم أي رقم إجمالي لمديرك، اعمل تفكيكاً سريعاً له حسب أهم بُعد (فرع/منتج/فترة) عبر Pivot Table في دقيقتين — هذا يكشف 80% من "المفاجآت" قبل أن يكتشفها العميل بنفسه ويحرجك.',
  logic: 'كل شرط IF تكتبه هو في الحقيقة "قاعدة عمل" (Business Rule). قبل كتابة الصيغة، تأكد أنك تفهم القاعدة كما يطبّقها العميل فعلياً في الواقع، لا كما تتخيلها أنت. <br><br>💼 <b>خبرة عملية:</b> إذا تجاوز عدد شروط IF المتداخلة ثلاثة، توقف وحوّلها إلى IFS أو جدول قرار منفصل (Lookup Table) — الصيغة المتشعبة جداً يصعب على أي شخص آخر (وحتى أنت بعد شهر) فهمها أو تصحيح خطأ فيها.',
  lookup: 'أخطر خطأ في دوال البحث (XLOOKUP/VLOOKUP/INDEX-MATCH) ليس في الصيغة نفسها، بل في افتراض أن مفتاح المطابقة (مثل الاسم أو الكود) نظيف ومتطابق 100% بين الجدولين. تحقق من التنسيق والمسافات الزائدة أولاً، وإلا ستحصل على تقرير "دقيق شكلاً، خاطئ مضموناً". <br><br>💼 <b>خبرة عملية:</b> اجعل عادة ثابتة: بعد أي VLOOKUP أو XLOOKUP، لفّها بـ IFERROR وأضف عمود تحقق يعدّ كم نتيجة رجعت #N/A. رقم غير صفري هناك يعني أن جزءاً من بياناتك ضاع بصمت، وهذا أخطر من ظهور الخطأ نفسه على الشاشة.',
  text: 'دوال تنظيف النصوص (TRIM, LEFT, MID) هي العمل الخفي غير المُقدَّر الذي يستهلك 60-80% من وقت أي تحليل حقيقي. أتقن هذه الدوال جيداً، فجودة التنظيف تحدد مصداقية كل رقم يُبنى فوقها. <br><br>💼 <b>خبرة عملية:</b> لا تعتمد على العين لاكتشاف المسافات أو الأحرف الخفية؛ استخدم =LEN() على عينة من الخلايا وقارن الطول الظاهر بالمتوقع — فرق بسيط في الطول يكشف مشكلة تنظيف يصعب رؤيتها بصرياً.',
  date: 'عند التعامل مع التواريخ، اسأل: هل "الشهر" هنا يعني شهراً تقويمياً أم شهراً مالياً (Fiscal)؟ فرق بسيط في التعريف يمكن أن يقلب استنتاج تقرير كامل حول الأداء الموسمي. <br><br>💼 <b>خبرة عملية:</b> عند استيراد تواريخ من نظام خارجي (خصوصاً ملفات محاسبية)، تحقق أولاً هل التاريخ نص (Text) أم قيمة تاريخ حقيقية؛ فرز أو طرح تاريخين بصيغة نصية يعطي نتائج خاطئة بصمت دون أي رسالة خطأ تنبّهك.',
  cond: 'SUMIFS وCOUNTIFS تحوّل سؤال العمل مباشرة إلى رقم. الاستخدام الاحترافي هو أن تربط كل شرط تكتبه بسؤال عمل واضح مسبقاً — لا تُضِف شروطاً "لمجرد أنها متاحة". <br><br>💼 <b>خبرة عملية:</b> ثبّت نطاقات الشروط بعلامة $ دائماً قبل السحب لأسفل أو لليمين؛ نسيان $ في SUMIFS/COUNTIFS من أكثر الأخطاء شيوعاً ويُنتج أرقاماً مختلفة في كل صف دون أن ينتبه أحد للفرق مباشرة.',
  dyn: 'الدوال الديناميكية الحديثة مثل FILTER وUNIQIE تجعل تقاريرك تتحدث تلقائياً مع البيانات الجديدة. فكّر بها كاستثمار: وقت إضافي بسيط الآن يوفر ساعات إعادة بناء التقرير كل شهر. <br><br>💼 <b>خبرة عملية:</b> اربط دالة FILTER بخلية إدخال (Slicer يدوي) بدل تثبيت الشرط داخل الصيغة نفسها — هذا يحوّل تقريرك الثابت إلى لوحة تحكم مصغرة يتحكم بها العميل بنفسه دون أن يلمس الصيغة إطلاقاً.',
  stats: 'المتوسط وحده مضلِّل غالباً. المحلل المحترف يرفق دائماً مقياس تشتت (مثل الانحراف المعياري) عند عرض أي متوسط لعميل، لأن قراراً مبنياً على متوسط دون معرفة التشتت قرار ناقص. <br><br>💼 <b>خبرة عملية:</b> عند الشك بوجود قيم شاذة (Outliers) تُشوّه المتوسط، احسب الوسيط (MEDIAN) بجانبه؛ فرق كبير بين الاثنين هو أوضح إشارة على أن بياناتك تحتوي قيماً متطرفة تحتاج تفسيراً منفصلاً قبل أي استنتاج.',
  error: 'رسالة الخطأ في الخلية ليست إزعاجاً يجب إخفاؤه بـ IFERROR فقط — بل مؤشر على مشكلة حقيقية في مصدر البيانات. عالج السبب الجذري أولاً، ثم استخدم IFERROR لتجميل العرض النهائي فقط بعد أن تفهم لماذا حدث الخطأ. <br><br>💼 <b>خبرة عملية:</b> لا تستخدم IFERROR لإرجاع نص فارغ "" بشكل عشوائي في كل مكان؛ حدّد قيمة بديلة ذات معنى (مثل 0 أو "غير متوفر") تناسب سياق كل عمود، وإلا ستُخفي مشاكل حسابية حقيقية عن نفسك وعن العميل.',
  round: 'قرار "كيف تقرّب الرقم" ليس تفصيلاً تقنياً بل قرار عمل: تقريب فاتورة عميل للأعلى دائماً مقصود تجارياً، بينما تقريب تكلفة داخلية للأسفل قد يُخفي عجزاً حقيقياً. اسأل دائماً: هل التقريب هنا محايد إحصائياً أم يخدم مصلحة طرف معين؟ <br><br>💼 <b>خبرة عملية:</b> انتبه للفرق بين تقريب "العرض" (Format Cells) وتقريب "القيمة الفعلية" (ROUND). تقريب العرض فقط يُبقي الرقم الحقيقي كاملاً خلف الكواليس، فتظهر فروق تراكمية غريبة (مثل 100.01 بدل 100) عند جمع أعمدة كاملة.',
  extract: 'كل مرة تستخرج جزءاً من نص (كود، اسم، رقم هاتف)، اسأل: هل هذا النمط ثابت الطول في كل صفوف الجدول؟ إن لم يكن كذلك، اعتمد على FIND لتحديد الموضع ديناميكياً بدل رقم ثابت، وإلا ستكسر الصيغة عند أول استثناء. <br><br>💼 <b>خبرة عملية:</b> قبل نشر صيغة استخراج على آلاف الصفوف، جرّبها أولاً على 20-30 صفاً متنوعاً من أطراف الجدول (البداية والنهاية وصفوف عشوائية)، فالأنماط الاستثنائية غالباً تختبئ في تفاصيل بعيدة عن أول صف تراه.',
  choice: 'دوال الاختيار (CHOOSE/SWITCH) تُترجم "قواعد تصنيف العمل" مباشرة لصيغة. قبل كتابتها، تأكد أنك حصلت على قائمة التصنيفات الكاملة من العميل — نسيان فئة واحدة يعني أرقاماً تختفي بصمت من التقرير النهائي. <br><br>💼 <b>خبرة عملية:</b> أضف دائماً حالة افتراضية (Default/Else) واضحة داخل SWITCH لأي قيمة غير متوقعة، بدل تركها تُنتج #N/A؛ هذا يحميك من انهيار تقرير كامل بسبب قيمة واحدة جديدة ظهرت في البيانات لم تكن ضمن القائمة الأصلية.',
  check: 'دوال التحقق (IS...) هي خط الدفاع الأول ضد "قرار مبني على بيانات فاسدة". عادة احترافية: أضف عمود تحقق (Sanity Check) بجانب أي عمود حرج قبل بناء أي تحليل فوقه، لا بعده. <br><br>💼 <b>خبرة عملية:</b> اجمع نتائج أعمدة التحقق (ISBLANK/ISNUMBER/ISERROR) في خلية واحدة إجمالية أعلى الجدول (مثل عدّاد "عدد المشاكل المكتشفة")؛ هذا يعطيك مؤشراً سريعاً على جاهزية الملف للتحليل دون الحاجة لفحص كل صف يدوياً.',
  finance: 'أي رقم مالي (NPV، هامش ربح، توقع نمو) بلا افتراضات معلنة رقم مضلِّل. دائماً اذكر بجانب النتيجة: أي معدل خصم استخدمت؟ وأي فترة زمنية؟ فالعميل يحتاج أن يعرف حدود الرقم ليثق به. <br><br>💼 <b>خبرة عملية:</b> اعرض دائماً تحليل حساسية بسيط (Sensitivity) بجانب أي رقم مالي محوري — مثلاً NPV عند معدل خصم 8% و10% و12% في نفس الجدول — لأن القرار النهائي غالباً يعتمد على "نطاق" النتيجة لا رقم واحد جامد.',
  default: 'تصفّح أي دالة من القائمة، وستظهر هنا نصيحة تحليلية مباشرة مرتبطة بكيفية استخدامها في مشاريع حقيقية.'
};

function asUpdateContext(cat, label){
  const box = document.getElementById('asContext');
  if(!box) return;
  const tip = AS_CONTEXT_TIPS[cat] || AS_CONTEXT_TIPS.default;
  box.innerHTML = `<b>💡 أنت الآن تتصفح: ${label}</b><br>${tip}`;
}

function initAnalystSidebar(){
  const cards = document.querySelectorAll('#sec-fn .fc');
  if(!cards.length || typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver((entries)=>{
    // اختر أكثر بطاقة ظاهرة في منتصف الشاشة تقريباً
    let best = null, bestRatio = 0;
    entries.forEach(e=>{
      if(e.isIntersecting && e.intersectionRatio > bestRatio){
        bestRatio = e.intersectionRatio;
        best = e.target;
      }
    });
    if(best){
      const cat = best.dataset.cat;
      const title = best.querySelector('.fc-title h3');
      asUpdateContext(cat, title ? title.textContent.trim() : cat);
    }
  }, { threshold: [0.3, 0.5, 0.7], rootMargin: '-15% 0px -45% 0px' });
  cards.forEach(c => observer.observe(c));
}

// ══════════════════════ GENERIC MODAL HELPERS ══════════════════════
function openModal(html){
  document.getElementById('genericModalContent').innerHTML = html;
  document.getElementById('genericModal').classList.add('open');
}
function closeModal(){
  document.getElementById('genericModal').classList.remove('open');
}

// ══════════════════════ ROUND / CEILING / FLOOR MODAL ══════════════════════
function openRoundModal(){
  openModal(`
    <h3>🔢 حاسبة دوال التقريب</h3>
    <label>أدخل رقماً لتجربة الدوال عليه فوراً</label>
    <input type="number" id="rmNum" value="123.4567" step="any" oninput="rmCalc()">
    <label>عدد المنازل العشرية (لـ ROUND / ROUNDUP / ROUNDDOWN)</label>
    <input type="number" id="rmDigits" value="2" min="0" max="6" oninput="rmCalc()">
    <div class="modal-result" id="rmResult"></div>
    <p style="color:var(--muted);font-size:.74rem;margin-top:.8rem;">💡 <b>ROUND</b> يقرّب لأقرب قيمة، <b>ROUNDUP</b> يقرّب للأعلى دائماً، <b>ROUNDDOWN</b> يقرّب للأسفل دائماً، أما <b>CEILING/FLOOR</b> فيقرّبان للعدد الصحيح الأقرب للأعلى/الأسفل.</p>
  `);
  rmCalc();
}
function rmCalc(){
  const num = parseFloat(document.getElementById('rmNum').value) || 0;
  const digits = parseInt(document.getElementById('rmDigits').value) || 0;
  const f = Math.pow(10, digits);
  const r = {
    ROUND: Math.round(num*f)/f,
    ROUNDUP: Math.ceil(num*f)/f,
    ROUNDDOWN: Math.floor(num*f)/f,
    CEILING: Math.ceil(num),
    FLOOR: Math.floor(num)
  };
  document.getElementById('rmResult').innerHTML = `
    <div>=ROUND(${num},${digits}) → <b>${r.ROUND}</b></div>
    <div>=ROUNDUP(${num},${digits}) → <b>${r.ROUNDUP}</b></div>
    <div>=ROUNDDOWN(${num},${digits}) → <b>${r.ROUNDDOWN}</b></div>
    <div>=CEILING(${num},1) → <b>${r.CEILING}</b></div>
    <div>=FLOOR(${num},1) → <b>${r.FLOOR}</b></div>`;
}

// ══════════════════════ COUNT / COUNTA / COUNTBLANK MODAL ══════════════════════
function openCountModal(){
  openModal(`
    <h3>🔢 حاسبة دوال العدّ</h3>
    <label>اكتب قائمة قيم مفصولة بفاصلة (اترك مسافة فارغة بين فاصلتين لتمثيل خلية فارغة)</label>
    <input type="text" id="cmList" value="10, , 25, نص, 40, " dir="ltr" oninput="cmCalc()">
    <div class="modal-result" id="cmResult"></div>
    <p style="color:var(--muted);font-size:.74rem;margin-top:.8rem;">💡 <b>COUNT</b> يعدّ الأرقام فقط، <b>COUNTA</b> يعدّ كل خلية غير فارغة (أرقام ونصوص)، <b>COUNTBLANK</b> يعدّ الخلايا الفارغة فقط.</p>
  `);
  cmCalc();
}
function cmCalc(){
  const raw = document.getElementById('cmList').value.split(',');
  const items = raw.map(v=>v.trim());
  const total = items.length;
  const blanks = items.filter(v=>v==='').length;
  const numeric = items.filter(v=>v!=='' && !isNaN(parseFloat(v)) && isFinite(v)).length;
  const nonBlank = total - blanks;
  document.getElementById('cmResult').innerHTML = `
    <div>=COUNT(النطاق) → <b>${numeric}</b> <span style="color:var(--muted);font-size:.72rem;">(الخلايا الرقمية فقط)</span></div>
    <div>=COUNTA(النطاق) → <b>${nonBlank}</b> <span style="color:var(--muted);font-size:.72rem;">(كل خلية غير فارغة)</span></div>
    <div>=COUNTBLANK(النطاق) → <b>${blanks}</b> <span style="color:var(--muted);font-size:.72rem;">(الخلايا الفارغة فقط)</span></div>`;
}

// ══════════════════════ MAX / MIN MODAL ══════════════════════
function openMaxMinModal(){
  openModal(`
    <h3>📈 حاسبة أعلى وأقل قيمة</h3>
    <label>اكتب قائمة أرقام مفصولة بفاصلة</label>
    <input type="text" id="mmList" value="120, 80, 200, 150, 300" dir="ltr" oninput="mmCalc()">
    <div class="modal-result" id="mmResult"></div>
    <p style="color:var(--muted);font-size:.74rem;margin-top:.8rem;">💡 <b>MAX</b> يُظهر أكبر رقم، <b>MIN</b> يُظهر أصغر رقم، <b>LARGE(النطاق,2)</b> يُظهر ثاني أكبر قيمة، <b>SMALL(النطاق,2)</b> يُظهر ثاني أصغر قيمة.</p>
  `);
  mmCalc();
}
function mmCalc(){
  const vals = document.getElementById('mmList').value.split(',').map(v=>parseFloat(v.trim())).filter(v=>!isNaN(v));
  if(vals.length===0){ document.getElementById('mmResult').innerHTML = '<div style="color:var(--acc3);">أدخل أرقاماً صحيحة أولاً.</div>'; return; }
  const sortedDesc = [...vals].sort((a,b)=>b-a);
  const sortedAsc = [...vals].sort((a,b)=>a-b);
  document.getElementById('mmResult').innerHTML = `
    <div>=MAX(النطاق) → <b>${Math.max(...vals)}</b></div>
    <div>=MIN(النطاق) → <b>${Math.min(...vals)}</b></div>
    <div>=LARGE(النطاق,2) → <b>${sortedDesc[1] !== undefined ? sortedDesc[1] : '—'}</b> <span style="color:var(--muted);font-size:.72rem;">(ثاني أكبر قيمة)</span></div>
    <div>=SMALL(النطاق,2) → <b>${sortedAsc[1] !== undefined ? sortedAsc[1] : '—'}</b> <span style="color:var(--muted);font-size:.72rem;">(ثاني أصغر قيمة)</span></div>`;
}

// ══════════════════════ FINANCIAL CALCULATOR MODAL ══════════════════════
function openFinanceModal(){
  openModal(`
    <h3>💰 الحاسبة المالية السريعة</h3>
    <label>نوع الحساب</label>
    <select id="fmMode" onchange="fmCalc()">
      <option value="margin">هامش الربح (Profit Margin)</option>
      <option value="discount">نسبة الخصم (Discount)</option>
    </select>
    <div id="fmInputs"></div>
    <div class="modal-result" id="fmResult"></div>
    <p style="color:var(--muted);font-size:.74rem;margin-top:.8rem;">📊 لمؤشرات مالية أشمل (NPV، IRR، توقع النمو) على بيانات شهرية كاملة، جرّب تبويب <b>📈 لوحة التحكم المالية</b> من القائمة العلوية.</p>
  `);
  fmRenderInputs();
}
function fmRenderInputs(){
  const mode = document.getElementById('fmMode').value;
  const box = document.getElementById('fmInputs');
  if(mode==='margin'){
    box.innerHTML = `
      <label>سعر البيع</label><input type="number" id="fmSell" value="150" oninput="fmCalc()">
      <label>التكلفة</label><input type="number" id="fmCost" value="100" oninput="fmCalc()">`;
  } else {
    box.innerHTML = `
      <label>السعر الأصلي</label><input type="number" id="fmPrice" value="200" oninput="fmCalc()">
      <label>نسبة الخصم %</label><input type="number" id="fmPct" value="15" oninput="fmCalc()">`;
  }
  fmCalc();
}
function fmCalc(){
  const mode = document.getElementById('fmMode').value;
  const res = document.getElementById('fmResult');
  if(mode==='margin'){
    const sell = parseFloat(document.getElementById('fmSell').value) || 0;
    const cost = parseFloat(document.getElementById('fmCost').value) || 0;
    const margin = sell ? ((sell-cost)/sell*100) : 0;
    const markup = cost ? ((sell-cost)/cost*100) : 0;
    res.innerHTML = `هامش الربح (Margin) = <b>${margin.toFixed(1)}%</b><br>نسبة الماركب (Markup) = <b>${markup.toFixed(1)}%</b><br><span style="color:var(--muted);font-size:.75rem;">الصيغة: =(B2-C2)/B2 لهامش الربح، =(B2-C2)/C2 للماركب</span>`;
  } else {
    const price = parseFloat(document.getElementById('fmPrice').value) || 0;
    const pct = parseFloat(document.getElementById('fmPct').value) || 0;
    const amount = price*pct/100;
    const final = price-amount;
    res.innerHTML = `قيمة الخصم = <b>${amount.toFixed(2)}</b><br>السعر بعد الخصم = <b>${final.toFixed(2)}</b><br><span style="color:var(--muted);font-size:.75rem;">الصيغة: =B2*(1-C2) حيث C2 نسبة الخصم كعدد عشري</span>`;
  }
}
document.addEventListener('change', (e)=>{ if(e.target && e.target.id==='fmMode') fmRenderInputs(); });

// ══════════════════════ DATA QUALITY / ERROR CHECK MODAL ══════════════════════
function checkDataQuality(data){
  const issues = [];
  const {months, revenue, cost} = data;
  for(let i=0;i<months.length;i++){
    if(revenue[i] < 0) issues.push({level:'bad', msg:`إيراد سالب في شهر ${months[i]} (${revenue[i]}) — قيمة غير منطقية تحتاج مراجعة فورية.`});
    if(cost[i] < 0) issues.push({level:'bad', msg:`تكلفة سالبة في شهر ${months[i]} (${cost[i]}) — على الأرجح خطأ إدخال.`});
    if(cost[i] > revenue[i]) issues.push({level:'warn', msg:`شهر ${months[i]}: التكلفة (${cost[i]}) تتجاوز الإيراد (${revenue[i]}) — خسارة تشغيلية تستحق التحقيق.`});
    if(i>0){
      const change = revenue[i-1]!==0 ? ((revenue[i]-revenue[i-1])/revenue[i-1])*100 : 0;
      if(Math.abs(change) > 25) issues.push({level:'warn', msg:`تقلب حاد في الإيراد بين ${months[i-1]} و${months[i]} (${change.toFixed(1)}%) — تحقق من صحة الإدخال أو من حدث استثنائي فعلي.`});
    }
  }
  if(issues.length===0) issues.push({level:'ok', msg:'لم يتم رصد أي قيم شاذة أو سالبة في البيانات الحالية — جودة البيانات جيدة ظاهرياً.'});
  return issues;
}
function openErrorCheckModal(){
  const data = (typeof dashData !== 'undefined' && dashData) ? dashData : genMockDashData();
  const issues = checkDataQuality(data);
  const icon = {ok:'✅', warn:'⚠️', bad:'❌'};
  const cls = {ok:'qc-ok', warn:'qc-warn', bad:'qc-bad'};
  openModal(`
    <h3>🔎 تقرير فحص جودة البيانات</h3>
    <p style="color:var(--muted);font-size:.8rem;margin-bottom:.8rem;">تم فحص البيانات المالية الحالية (${data.months.length} شهراً) آلياً بحثاً عن قيم سالبة، خسائر تشغيلية، وتقلبات حادة.</p>
    ${issues.map(it=>`<div class="qc-report-item"><span class="${cls[it.level]}">${icon[it.level]}</span><span>${it.msg}</span></div>`).join('')}
    <p style="color:var(--muted);font-size:.72rem;margin-top:1rem;">💡 هذا فحص حقيقي يعمل على البيانات الفعلية المعروضة حالياً في لوحة التحكم — إن غيّرت البيانات هناك وأعدت فتح هذه النافذة، سيتغيّر التقرير تبعاً لذلك.</p>
  `);
}

// ══════════════════════════════════════════════════════════════════════════
// آلة حاسبة علمية تفاعلية — كل زر مربوط بوظيفة حقيقية (وليس شكلياً فقط):
// جمع/طرح/ضرب/قسمة، أقواس، جذر تربيعي، أس (x^y)، لوغاريتم عشري وطبيعي،
// دوال مثلثية (بوضعي درجات DEG أو راديان RAD)، مضروب (!)، مقلوب (1/x)، π وe،
// نسبة مئوية (%)، حذف آخر رمز (⌫)، مسح كامل (AC)، سالب/موجب (±).
// ══════════════════════════════════════════════════════════════════════════
let sciExpr = '';           // التعبير كما يكتبه المستخدم (يُعرض في المعاينة العلوية)
let sciAngleMode = 'deg';   // 'deg' أو 'rad' — يتحكم بحساب sin/cos/tan
let sciJustEvaluated = false;

function sciFactorialOf(n){
  n = Math.round(n);
  if(n < 0) return NaN;
  if(n > 170) return Infinity; // يتجاوز حدود الدقة العددية لـ JavaScript
  let r = 1;
  for(let i = 2; i <= n; i++) r *= i;
  return r;
}

// يبني دالة تقييم آمنة للتعبير الرياضي: يحوّل الرموز الرياضية العربية/الخاصة
// (π, e, √, log, ln, ^, !) إلى مكافئاتها في JavaScript قبل التنفيذ الفعلي.
function sciEvaluate(expr){
  if(!expr || !expr.trim()) return 0;
  let e = expr;
  // معالجة المضروب أولاً: أي عدد أو مجموعة بين أقواس متبوعة بـ ! تُستبدل بدالة مضروب
  let guard = 0;
  while(/(\d+(\.\d+)?|\([^()]*\))!/.test(e) && guard < 30){
    e = e.replace(/(\d+(\.\d+)?|\([^()]*\))!/, (m, g1) => `__FACT(${g1})`);
    guard++;
  }
  e = e
    .replace(/\^/g, '**')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/(?<![a-zA-Z0-9_])e(?![a-zA-Z0-9_])/g, 'Math.E')
    .replace(/sqrt\(/g, '__SQRT(')
    .replace(/log\(/g, '__LOG10(')
    .replace(/ln\(/g, '__LN(')
    .replace(/sin\(/g, '__SIN(')
    .replace(/cos\(/g, '__COS(')
    .replace(/tan\(/g, '__TAN(')
    .replace(/%/g, '/100');

  const __SQRT = (x)=> Math.sqrt(x);
  const __LOG10 = (x)=> Math.log10(x);
  const __LN = (x)=> Math.log(x);
  const __FACT = (x)=> sciFactorialOf(x);
  const toRad = (x)=> sciAngleMode==='deg' ? (x*Math.PI/180) : x;
  const __SIN = (x)=> Math.sin(toRad(x));
  const __COS = (x)=> Math.cos(toRad(x));
  const __TAN = (x)=> Math.tan(toRad(x));

  // eslint-disable-next-line no-new-func
  const fn = new Function('__SQRT','__LOG10','__LN','__FACT','__SIN','__COS','__TAN',
    `"use strict"; return (${e});`);
  return fn(__SQRT, __LOG10, __LN, __FACT, __SIN, __COS, __TAN);
}

function sciRefresh(){
  document.getElementById('sciExprPreview').textContent = sciExpr.replace(/\*/g,'×').replace(/\//g,'÷');
  document.getElementById('sciModeLabel').textContent = sciAngleMode.toUpperCase();
  document.getElementById('sciModeBtn').textContent = sciAngleMode;
}

function sciAppend(token){
  const display = document.getElementById('sciDisplay');
  if(sciJustEvaluated){
    // لو كانت آخر عملية "=", والمستخدم كتب رقماً جديداً، نبدأ تعبيراً جديداً؛
    // ولو كتب عملية حسابية (+ - × ÷) نكمل من النتيجة السابقة كحاسبة حقيقية
    if(/^[0-9.]$/.test(token)){ sciExpr = ''; }
    sciJustEvaluated = false;
  }
  sciExpr += token;
  display.textContent = sciExpr || '0';
  sciRefresh();
}

function sciTrig(name){ sciAppend(name+'('); }

function sciToggleMode(){
  sciAngleMode = (sciAngleMode==='deg') ? 'rad' : 'deg';
  sciRefresh();
}

function sciToggle2nd(){
  // وضع 2nd الحقيقي: يبدّل الدوال المثلثية إلى معكوسها (الدوال العكسية)
  const btn = document.getElementById('sci2ndBtn');
  const isOn = btn.classList.toggle('sk-orange');
  const buttons = document.querySelectorAll('.sci-grid .sk-fn');
  buttons.forEach(b=>{
    if(b.textContent==='sin'){ b.textContent = isOn?'asin':'sin'; b.setAttribute('onclick', isOn?"sciTrig('asin')":"sciTrig('sin')"); }
    if(b.textContent==='cos'){ b.textContent = isOn?'acos':'cos'; b.setAttribute('onclick', isOn?"sciTrig('acos')":"sciTrig('cos')"); }
    if(b.textContent==='tan'){ b.textContent = isOn?'atan':'tan'; b.setAttribute('onclick', isOn?"sciTrig('atan')":"sciTrig('tan')"); }
  });
  // إضافة دعم asin/acos/atan داخل المُقيّم عبر تخزينها في sciExpr مباشرة كدوال JS رياضية
  window.__sci2nd = isOn;
}

function sciClearAll(){
  sciExpr = '';
  sciJustEvaluated = false;
  document.getElementById('sciDisplay').textContent = '0';
  sciRefresh();
}

function sciBackspace(){
  sciExpr = sciExpr.slice(0, -1);
  document.getElementById('sciDisplay').textContent = sciExpr || '0';
  sciRefresh();
}

function sciPercent(){
  try{
    const val = sciEvaluate(sciExpr || '0');
    sciExpr = String(val/100);
    document.getElementById('sciDisplay').textContent = sciExpr;
    sciRefresh();
  }catch(e){ sciShowError(); }
}

function sciFactorial(){ sciAppend('!'); }
function sciReciprocal(){
  if(!sciExpr){ return; }
  sciExpr = `1/(${sciExpr})`;
  document.getElementById('sciDisplay').textContent = sciExpr;
  sciRefresh();
}
function sciNegate(){
  if(!sciExpr){ sciExpr='-'; }
  else if(sciExpr.startsWith('-(') && sciExpr.endsWith(')')){ sciExpr = sciExpr.slice(2,-1); }
  else { sciExpr = `-(${sciExpr})`; }
  document.getElementById('sciDisplay').textContent = sciExpr;
  sciRefresh();
}

function sciShowError(){
  document.getElementById('sciDisplay').textContent = 'خطأ';
  sciJustEvaluated = true;
}

function sciEquals(){
  // دعم الدوال العكسية asin/acos/atan إن كان وضع 2nd مفعّلاً
  let expr = sciExpr
    .replace(/asin\(/g,'(180/Math.PI*Math.asin)(')
    .replace(/acos\(/g,'(180/Math.PI*Math.acos)(')
    .replace(/atan\(/g,'(180/Math.PI*Math.atan)(');
  try{
    let result;
    if(window.__sci2nd && /Math\.(asin|acos|atan)/.test(expr)){
      // للدوال العكسية: نحسبها مباشرة بلا مرور على مُقيّم الدرجات العام
      // eslint-disable-next-line no-new-func
      const fn = new Function(`"use strict"; return (${expr.replace(/\^/g,'**').replace(/pi/g,'Math.PI')});`);
      result = fn();
    } else {
      result = sciEvaluate(sciExpr);
    }
    if(result === Infinity || result === -Infinity || Number.isNaN(result)){
      sciShowError();
      return;
    }
    result = Math.round(result*1e10)/1e10; // تقليم أخطاء الفاصلة العائمة الدقيقة
    document.getElementById('sciDisplay').textContent = result.toString();
    sciExpr = result.toString();
    sciJustEvaluated = true;
    sciRefresh();
  }catch(e){
    sciShowError();
  }
}

function initCalc(){
  sciExpr = '';
  sciAngleMode = 'deg';
  window.__sci2nd = false;
  const d = document.getElementById('sciDisplay');
  if(d){ d.textContent = '0'; sciRefresh(); }
}

// إطلاق أول جلسة عشوائية عند تحميل الصفحة (ترتيب وأسئلة مختلفة في كل زيارة)
initPractice();// تظهر واجهة اختيار المستوى (مبتدئ/متوسط/محترف) افتراضياً عند تحميل الصفحة بدل بدء اختبار مختلط مباشرة
updateXpBar();
initDashboard();
initAnalystSidebar();
initCalc();
// init
document.getElementById('qnav').style.display = 'none';
