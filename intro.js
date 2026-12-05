// 홈 등장 애니메이션. 홈을 열 때마다 재생. transform 대신 translate/rotate/scale 속성을 써서 기존 흔들림과 겹쳐도 어긋나지 않는다.
(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const soft = "cubic-bezier(.2,.7,.2,1)";
  const SPEED = 0.85; // 작을수록 빠름
  function go(el, frames, delay, duration, extra) {
    if (el) el.animate(frames, { delay: delay * SPEED, duration: duration * SPEED, easing: soft, fill: "backwards", ...extra });
  }
  function play() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hidden = { opacity: 0 };
    // 1) 위 탭
    go(q(".top"), [{ opacity: 0, translate: "0 -100%" }, {}], 0, 600);
    qa(".top nav a").forEach((a, i) => go(a, [{ opacity: 0, translate: "0 -14px" }, {}], 350 + i * 120, 500));
    // 2) 제목
    qa(".hero > *").forEach((e, i) => go(e, [{ opacity: 0, translate: "-24px 0" }, {}], 300 + i * 200, 800));
    // 3) 별자리 지구본: 제자리에서 페이드로 등장
    // 안 보이는 상태에서 시작해, 나타나는 동안 곧바로 지구본으로 모인다
    window.gatherStars?.(200 * SPEED, 2800 * SPEED);
    go(q("canvas"), [hidden, {}], 200, 2200, { easing: "ease-in" });
    // 4) 초승달·원·점선: 서서히 나타남
    go(q(".dream .ring"), [hidden, {}], 200, 1800, { easing: "ease-in-out" });
    // 5) 감긴 리본 → 늘어진 리본
    go(q(".dream .deco"), [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], 1300, 900, { easing: "ease-in-out" });
    go(q(".dream .tail"), [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], 1900, 900, { easing: "ease-in-out" });
    // 6) 깃털: 내려와 흔들리다 멈춤
    [1, 2, 3].forEach((n, i) => go(q(".dream .feather" + n),
      [{ opacity: 0, translate: "0 -28px", rotate: "12deg" }, { opacity: 0.65, translate: "0 0", rotate: "-5deg", offset: 0.5 }, { rotate: "2.5deg", offset: 0.75 }, { rotate: "0deg" }],
      2000 + i * 180, 1400, { easing: "ease-in-out" }));
    // 7) 벚꽃: 돌며 핌
    [1, 2, 3].forEach((n, i) => go(q(".dream .flower" + n), [{ opacity: 0, scale: "0", rotate: "-90deg" }, { scale: "1.12", offset: 0.75 }, {}], 2100 + i * 220, 800));
    // 8) 구름, 빛, 바닥
    go(q(".dream .cloud"), [{ opacity: 0, translate: "-60px 0" }, {}], 1700, 1400);
    go(q(".dream .light"), [hidden, {}], 2900, 700);
    go(q(".dream .cloud2"), [{ opacity: 0, translate: "60px 0" }, {}], 2000, 1400);
    go(q("footer"), [hidden, {}], 2400, 700);
  }
  play();
})();
