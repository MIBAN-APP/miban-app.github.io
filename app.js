// 디스코드 서버를 만들면 초대 링크를 여기에 넣는다. 비어 있으면 버튼이 "준비 중"으로 보인다.
const DISCORD_URL = "https://discord.gg/PmRUX46cyu";

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

// 안전한 주소(https)일 때만 링크로 바꾼다.
function setLink(a, url, readyText) {
  if (typeof url === "string" && url.startsWith("https://")) {
    a.href = url;
    if (readyText) a.textContent = readyText;
  } else {
    a.removeAttribute("href");
    a.classList.add("disabled");
    a.setAttribute("aria-disabled", "true");
    a.textContent = "준비 중";
  }
}

// 아이콘이 없거나 깨지면 이름 첫 글자 상자를 보여 준다.
function appIcon(app) {
  const fallback = () => el("div", "icon fallback", app.name.charAt(0));
  if (!app.icon) return fallback();
  const img = el("img", "icon");
  img.src = app.icon;
  img.alt = "";
  img.width = 96;
  img.height = 96;
  img.addEventListener("error", () => img.replaceWith(fallback()));
  return img;
}
// 가장 최근 "바뀐 점"이 14일 안이면 새 버전으로 본다. 날짜가 없거나 잘못되면 표시하지 않는다.
function isNew(app, now = Date.now()) {
  const days = (now - Date.parse(app.changes?.[0]?.date)) / 86400000;
  return days >= -1 && days <= 14; // -1: 시간대 차이로 올린 날이 '내일'이 되는 경우
}

// 접어 두고, 누르면 최신 버전부터 모두 보여 준다.
function changeList(changes) {
  const box = el("details", "changes");
  box.append(el("summary", "", "업데이트 내용 펼쳐 보기"));
  for (const c of changes) {
    const ul = el("ul");
    for (const item of c.items || []) ul.append(el("li", "", item));
    box.append(el("h3", "", [c.version, c.date].filter(Boolean).join(" · ")), ul);
  }
  return box;
}

function renderApps(apps, container) {
  container.replaceChildren();
  for (const app of apps) {
    const head = el("div", "app-head");

    // 앱 탭의 카드를 그대로 보여 준다 (이름은 옆의 제목이 읽히므로 카드는 장식)
    const cover = el("div", "card cover");
    cover.dataset.app = app.id;
    cover.setAttribute("aria-hidden", "true");
    cover.append(appIcon(app), el("span", "cover-name", app.name));
    head.append(cover);

    const info = el("div");
    const title = el("h1", "", app.name);
    if (isNew(app)) title.append(" ", el("span", "new-badge", "Update"));
    info.append(title, el("p", "tagline", app.tagline));
    const date = app.changes?.[0]?.date; // 가장 최근 "바뀐 점"의 날짜
    if (app.version) info.append(el("p", "meta", "버전 " + app.version + (date ? " · " + date.replaceAll("-", ".") + " 업데이트" : "")));
    if (app.platform) info.append(el("p", "meta", app.platform));

    const action = el("div", "app-action");
    const btn = el("a", "btn", "다운로드");
if (app.byContact) { btn.href = "contact.html"; btn.textContent = "문의하기"; } // 받는 대신 문의해서 만드는 앱
    else if (/^[a-z0-9-]+([/][a-z0-9._-]+)*$/i.test(app.open || "") && !app.open.includes("..")) { btn.href = app.open; btn.textContent = "열기"; } // 설치 없이 이 사이트 안에서 바로 쓰는 도구
    else setLink(btn, app.download, "다운로드");
    action.append(btn);
    if (app.note) action.append(el("p", "note", app.note));
    head.append(info, action);

    const wrap = el("article", "app");
    wrap.append(head);
    if (app.description) wrap.append(el("p", "desc", app.description));
    if (Array.isArray(app.screenshots) && app.screenshots.length) {
      const shots = el("div", "shots");
      app.screenshots.forEach((src, i) => {
        const img = el("img");
        img.src = src;
        img.alt = `${app.name} 화면 ${i + 1}`;
        img.loading = "lazy";
        const big = el("a");
        big.href = src;
        big.target = "_blank";
        big.rel = "noopener";
        big.title = "크게 보기";
        big.append(img);
        shots.append(big);
      });
      wrap.append(shots);
    }
    if (app.video) {
      const video = el("video", "video");
      video.src = app.video;
      video.controls = true; // 자동 재생하지 않는다
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", app.name + " 소개 영상");
      if (app.videoPoster) video.poster = app.videoPoster;
      const box = el("section", "video-box");
      box.append(el("h2", "", "소개 영상"), video);
      wrap.append(box);
    }
    if (Array.isArray(app.changes) && app.changes.length) wrap.append(changeList(app.changes));
    container.append(wrap);
  }
}

function showMessage(container, text) {
  container.replaceChildren(el("p", "notice", text));
}

// 목록 카드가 나타날 자리에 빛줄기를 한 번 비춘다. (offset 값은 카드가 도는 중에도 제자리를 알려 준다)
function lightBeams() {
  const pageWidth = document.documentElement.clientWidth;
  document.querySelectorAll(".cards .app.card, #apps .app.card").forEach((card, i) => {
    if (!card.offsetParent) return; // 숨겨진 카드
    let x = card.offsetWidth / 2, y = 0;
    for (let e = card; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const beam = el("span", "beam"), width = Math.min(card.offsetWidth * 1.9, Math.min(x, pageWidth - x) * 2 / 1.3); // 1.3: 번짐이 끝에 벌어지는 배율, 화면 밖으로 안 나가게
    beam.setAttribute("aria-hidden", "true");
    Object.assign(beam.style, { left: x - width / 2 + "px", top: y - 4 + "px", width: width + "px", height: card.offsetHeight + 8 + "px", animationDelay: Math.min(i, 2) * 0.12 + "s" });
    document.body.append(beam);
    setTimeout(() => beam.remove(), 1600);
  });
}

// 페이지마다 있는 요소만 처리한다.
const discord = document.getElementById("discord");
if (discord) setLink(discord, DISCORD_URL);

// 앱 목록(apps.html): 앱마다 자기 페이지로 가는 칸
function renderList(apps, container) {
  container.replaceChildren();
  for (const app of apps) {
    const link = el("a", "app card app-link");
    link.dataset.app = app.id;
    link.href = "app.html?id=" + encodeURIComponent(app.id);
    link.append(appIcon(app), el("h3", "", app.name));
    if (isNew(app)) { link.classList.add("updated"); link.setAttribute("aria-label", app.name + ", 업데이트됨"); } // 이름이 빛난다
    container.append(link);
  }
}

const listBox = document.getElementById("apps");
const detailBox = document.getElementById("app-detail");
const box = listBox || detailBox;
if (box) {
  fetch("apps.json")
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then((apps) => {
      if (!Array.isArray(apps) || apps.length === 0) return showMessage(box, "아직 올라온 앱이 없어요.");
      if (listBox) { renderList(apps, listBox); return lightBeams(); }
      const id = new URLSearchParams(location.search).get("id");
      const app = apps.find((a) => a.id === id);
      if (!app) return showMessage(detailBox, "그런 앱이 없어요. 앱 목록에서 골라 주세요.");
      document.title = app.name + " - MIBAN APP";
      renderApps([app], detailBox);
      const help = document.getElementById("help-link");
      if (help && app.open) help.parentElement.firstChild.textContent = "잘 안 되나요? "; // 설치하지 않는 도구
      if (help) help.href = "install.html#" + app.id.replace("miban-", ""); // install.html의 .guide id
    })
    .catch(() => showMessage(box, "앱 정보를 불러오지 못했어요. 새로고침해 보세요."));
}
if (!listBox) lightBeams(); // 문제 해결·문의는 카드가 처음부터 있다
