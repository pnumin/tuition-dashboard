"use strict";
const byId = id => document.getElementById(id);
const raw = JSON.parse(byId("tuition-data").textContent);
const normalize = value => value.replace(/\s+/gu, "").toLocaleLowerCase("ko");
const isClosed = record => record.status === "폐교" || /\(폐교\)$/u.test(normalize(record.name));
const comparable = record => record && record.fee > 0 && !isClosed(record);
const schoolNames = new Map();
for (const year of [2025, 2026]) {
  for (const [name, type, region, status, fee] of raw[year]) {
    const key = normalize(name);
    const entry = schoolNames.get(key) || {};
    entry[year] = {name, type, region, status, fee};
    schoolNames.set(key, entry);
  }
}
const records = [...schoolNames.values()];
const types = [...new Set(Object.values(raw).flat().map(row => row[1]))].sort((a,b) => a.localeCompare(b,"ko"));
const regions = [...new Set(Object.values(raw).flat().map(row => row[2]))].sort((a,b) => a.localeCompare(b,"ko"));
const typeFilter = byId("school-type");
const regionFilter = byId("region");
const search = byId("search");
const sort = byId("sort");
const REPORT = "@report";
const PAGE_SIZE = 10;
let page = 0;
let visibleRows = [];
const decimal = new Intl.NumberFormat("ko-KR",{minimumFractionDigits:1,maximumFractionDigits:1});
const percent = new Intl.NumberFormat("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:"exceptZero"});
const integer = new Intl.NumberFormat("ko-KR");
const money = amount => decimal.format(amount / 10000);
const formatting = value => percent.format(value) + "%";
function options(select, pairs) {
  select.replaceChildren(...pairs.map(([value,label]) => new Option(label,value)));
}
options(typeFilter, [[REPORT,"대학교·교육대학 (보고서 기준)"],["","전체 학교 종류"],...types.map(value => [value,value])]);
options(regionFilter, [["","전체 지역"],...regions.map(value => [value,value])]);

function match(record) {
  if (!record || (regionFilter.value && record.region !== regionFilter.value)) return false;
  if (typeFilter.value === REPORT) return ["대학교","교육대학"].includes(record.type) && comparable(record);
  return !typeFilter.value || record.type === typeFilter.value;
}
function selectRows() {
  return records.flatMap(entry => {
    const old = match(entry[2025]) ? entry[2025] : null;
    const now = match(entry[2026]) ? entry[2026] : null;
    if (!old && !now) return [];
    const main = now || old;
    const paired = Boolean(comparable(old) && comparable(now));
    const diff = paired ? now.fee - old.fee : null;
    const rate = paired ? diff / old.fee * 100 : null;
    return [{old, now, main, paired, diff, rate}];
  });
}
function aggregate(rows) {
  const paired = rows.filter(row => row.paired);
  const count = paired.length;
  const mean = prop => count ? paired.reduce((a,b) => a+b[prop].fee,0) / count : null;
  const before = mean("old");
  const after = mean("now");
  const diff = count ? after - before : null;
  const rate = count ? diff / before * 100 : null;
  const up = paired.filter(x => x.diff > 0).length;
  const down = paired.filter(x => x.diff < 0).length;
  return {count,before,after,diff,rate,up,down,flat:count-up-down};
}
function write(id, text) { byId(id).textContent = text; }
function paintOverview(rows) {
  const m = aggregate(rows);
  const selectedType = typeFilter.selectedOptions[0].text;
  const selectedRegion = regionFilter.selectedOptions[0].text;
  const unpaired = rows.length - m.count;
  const unpairedMessage = unpaired ? ` · 비교 조건을 충족하지 않는 ${integer.format(unpaired)}곳은 표에만 표시` : "";
  write("scope", `${selectedType} · ${selectedRegion} · 비교 가능 ${integer.format(m.count)}곳${unpairedMessage}`);
  write("mean25", m.count ? money(m.before) : "—");
  write("mean26", m.count ? money(m.after) : "—");
  write("change", m.count ? formatting(m.rate) : "—");
  write("change-value", m.count ? `${m.diff > 0 ? "+" : ""}${money(m.diff)}만 원` : "비교 가능한 등록금 없음");
  write("pair-count", integer.format(m.count));
  const maximum = m.count ? Math.ceil(Math.max(m.before,m.after)/1000000)*1000000 : 0;
  for (const [year,value] of [[25,m.before],[26,m.after]]) {
    byId(`bar${year}`).style.width = maximum ? `${value/maximum*100}%` : "0%";
    write(`label${year}`, m.count ? money(value) : "—");
  }
  write("axis-max", maximum ? `${integer.format(maximum/10000)}만 원` : "");
  byId("mean-chart").setAttribute("aria-label",m.count ? `2025년 ${money(m.before)}만 원, 2026년 ${money(m.after)}만 원` : "비교 가능한 등록금 없음");
  for (const [id,n] of [["rise-count",m.up],["flat-count",m.flat],["fall-count",m.down]]) {
    write(id,`${integer.format(n)}곳`);
  }
  const riseShare = m.count ? m.up/m.count*100 : 0;
  const flatEnd = m.count ? (m.up+m.flat)/m.count*100 : 0;
  write("rise-rate", m.count ? `${decimal.format(riseShare)}%` : "—");
  const donut = byId("donut");
  donut.style.background = m.count ? `conic-gradient(var(--pink) 0 ${riseShare}%, var(--sky) ${riseShare}% ${flatEnd}%, var(--lime) ${flatEnd}% 100%)` : "var(--line)";
  donut.setAttribute("aria-label", m.count ? `상승 ${m.up}곳, 같음 ${m.flat}곳, 하락 ${m.down}곳` : "비교 가능한 등록금 없음");
}
function textCell(row, value, className="") {
  const el = row.insertCell();
  el.textContent = value;
  if (className) el.className = className;
  return el;
}
function compareAttendance(a,b) {
  const mode = sort.value;
  if (mode === "name") return a.main.name.localeCompare(b.main.name,"ko");
  const key = mode === "25" ? "old" : "now";
  const value = item => mode === "increase" || mode === "decrease" ? item.rate : item[key]?.fee;
  const x = value(a), y = value(b);
  if (x == null && y != null) return 1;
  if (y == null && x != null) return -1;
  const direction = mode === "decrease" ? 1 : -1;
  return ((x ?? 0)-(y ?? 0))*direction || a.main.name.localeCompare(b.main.name,"ko");
}
function renderTable() {
  const keyword = normalize(search.value);
  const filtered = visibleRows.filter(x => normalize(x.main.name).includes(keyword)).sort(compareAttendance);
  const pages = Math.max(1, Math.ceil(filtered.length/PAGE_SIZE));
  page = Math.min(page,pages-1);
  const body = byId("rows");
  body.replaceChildren();
  if (!filtered.length) {
    textCell(body.insertRow(),"조건에 맞는 학교가 없습니다.","empty").colSpan = 6;
  }
  for (const row of filtered.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)) {
    const tr = body.insertRow();
    const title = textCell(tr,row.main.name,"school-name");
    let detail = "";
    if ((row.old && isClosed(row.old)) || (row.now && isClosed(row.now))) detail = "폐교 표기";
    else if (!row.old || !row.now) detail = "선택한 범위에서 한 해 자료만 있음";
    else if (!row.paired) detail = "0원 또는 금액 누락";
    if (detail) {
      const note = document.createElement("span");
      note.className = "school-status";
      note.textContent = detail;
      title.append(note);
    }
    textCell(tr,row.main.type);
    textCell(tr,row.main.region);
    for (const value of [row.old?.fee,row.now?.fee]) textCell(tr,value == null ? "—" : money(value),value == null ? "missing" : "");
    textCell(tr,row.rate == null ? "—" : formatting(row.rate),row.rate == null ? "missing" : row.rate > 0 ? "positive" : row.rate < 0 ? "negative" : "");
  }
  write("table-count", filtered.length ? `총 ${integer.format(filtered.length)}곳 · ${page*PAGE_SIZE+1}–${Math.min(filtered.length,(page+1)*PAGE_SIZE)}` : "표시할 자료 없음");
  write("page-display",`${page+1} / ${pages}`);
  byId("prev").disabled = page === 0;
  byId("next").disabled = page >= pages-1;
}
function update() {
  page = 0;
  visibleRows = selectRows();
  paintOverview(visibleRows);
  renderTable();
}
function resetTable() { page = 0; renderTable(); }
typeFilter.addEventListener("change",update);
regionFilter.addEventListener("change",update);
search.addEventListener("input",resetTable);
sort.addEventListener("change",resetTable);
byId("filters").addEventListener("submit",event => event.preventDefault());
byId("reset").addEventListener("click",() => {
  typeFilter.value = REPORT;
  regionFilter.value = "";
  search.value = "";
  sort.value = "26";
  update();
});
byId("prev").addEventListener("click",() => { page--; renderTable(); });
byId("next").addEventListener("click",() => { page++; renderTable(); });
update();

const reportPages = [
  "./assets/report-pages/01.jpg", "./assets/report-pages/02.jpg", "./assets/report-pages/03.jpg",
  "./assets/report-pages/04.jpg", "./assets/report-pages/05.jpg"
];
let pdfIndex = 0;
function displayPdfPage() {
  const img = byId("pdf-page");
  img.src = reportPages[pdfIndex];
  img.alt = `시각화 분석 보고서 ${pdfIndex+1}쪽 / ${reportPages.length}쪽`;
  img.parentElement.scrollTop = 0;
  write("pdf-count",`${pdfIndex+1} / ${reportPages.length}`);
  byId("pdf-prev").disabled = pdfIndex === 0;
  byId("pdf-next").disabled = pdfIndex >= reportPages.length-1;
}
byId("pdf-prev").addEventListener("click",() => { pdfIndex--; displayPdfPage(); });
byId("pdf-next").addEventListener("click",() => { pdfIndex++; displayPdfPage(); });
displayPdfPage();
