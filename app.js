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
function renderApps(apps, container) {
  container.replaceChildren();
  for (const app of apps) {
    const head = el("div", "app-head");

    head.append(appIcon(app));

    const info = el("div");
    info.append(el("h1", "", app.name), el("p", "tagline", app.tagline));
    if (app.version) info.append(el("p", "meta", "버전 " + app.version));
    if (app.platform) info.append(el("p", "meta", app.platform));

    const action = el("div", "app-action");
    const btn = el("a", "btn", "다운로드");
if (app.byContact) { btn.href = "contact.html"; btn.textContent = "문의하기"; } // 받는 대신 문의해서 만드는 앱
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
    container.append(wrap);
  }
}

function showMessage(container, text) {
  container.replaceChildren(el("p", "notice", text));
}

// 페이지마다 있는 요소만 처리한다.
const discord = document.getElementById("discord");
if (discord) setLink(discord, DISCORD_URL, "디스코드로 문의하기");

// 앱 목록(apps.html): 앱마다 자기 페이지로 가는 칸
function renderList(apps, container) {
  container.replaceChildren();
  for (const app of apps) {
    const link = el("a", "app card app-link");
    link.href = "app.html?id=" + encodeURIComponent(app.id);
    link.append(appIcon(app), el("h3", "", app.name), el("span", "more", "자세히 보기 →"));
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
      if (listBox) return renderList(apps, listBox);
      const id = new URLSearchParams(location.search).get("id");
      const app = apps.find((a) => a.id === id);
      if (!app) return showMessage(detailBox, "그런 앱이 없어요. 앱 목록에서 골라 주세요.");
      document.title = app.name + " - MIBAN APP";
      renderApps([app], detailBox);
      const help = document.getElementById("help-link");
      if (help) help.href = "install.html#" + app.id.replace("miban-", ""); // install.html의 .guide id
    })
    .catch(() => showMessage(box, "앱 정보를 불러오지 못했어요. 새로고침해 보세요."));
}
