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
    // 드림캐처 전체가 은은하게 스며든다 (조각별 움직임은 그 안에서)
    go(q(".dream"), [hidden, {}], 200, 3800, { easing: "ease-in-out" });
    // 4) 원·점선이 먼저, 이어서 초승달
    go(q(".dream .ring"), [hidden, {}], 200, 1200, { easing: "ease-in-out" });
    go(q(".dream .crescent"), [hidden, {}], 1200, 1100, { easing: "ease-in-out" });
    // 5) 감긴 리본 → 늘어진 리본: 그림이 있는 범위만 벗겨서, 달에서 끝까지 끊김 없이 이어 그린다
    go(q(".dream .deco"), [{ clipPath: "inset(0 80% 0 0)" }, { clipPath: "inset(0 32% 0 0)" }], 2000, 900, { easing: "cubic-bezier(.4,0,1,1)" });
    go(q(".dream .tail"), [{ clipPath: "inset(0 0 62.5% 0)" }, { clipPath: "inset(0 0 1.8% 0)" }], 2900, 1000, { easing: "cubic-bezier(0,0,.4,1)" });
    // 6) 깃털: 하나씩 시작해 리본과 같은 때(3900)에 끝나게, 리본처럼 위에서 아래로 그려진다. [위, 아래]는 그림이 있는 높이(%)
    [[41, 99.6], [41.8, 99.5], [41, 95]].forEach(([top, bottom], i) => go(q(".dream .feather" + (i + 1)),
      [{ clipPath: `inset(0 0 ${100 - top}% 0)` }, { clipPath: `inset(0 0 ${99.5 - bottom}% 0)` }],
      1900 + i * 550, 3900 - (1900 + i * 550), { easing: "ease-in-out" }));
    // 7) 벚꽃: 리본·깃털이 다 그려진(3900) 뒤 마지막으로, 제자리에서 은은하게 핌
    [1, 2, 3].forEach((n, i) => go(q(".dream .flower" + n), [{ opacity: 0, scale: "0.92" }, {}], 4500 + i * 300, 1500, { easing: "ease-in-out" }));
    // 8) 구름도 마지막에. 빛, 바닥
    go(q(".dream .cloud"), [{ opacity: 0, translate: "-60px 0" }, {}], 3900, 1400);
    go(q(".dream .light"), [hidden, {}], 2900, 700);
    go(q(".dream .cloud2"), [{ opacity: 0, translate: "60px 0" }, {}], 4200, 1400);
    go(q("footer"), [hidden, {}], 2400, 700);
  }
  play();
})();
