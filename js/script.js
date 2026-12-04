const bg = document.getElementById("floating-bg");

const random = (min, max) => Math.random() * (max - min) + min;

// 数値を滑らかに補間する関数
const lerp = (min, max, z) => min + (max - min) * z;

// ===== 全体設定 =====

const count = 11;

// 基本移動速度
const baseSpeed = 0.025;

// 回転角度
const rotation = 15;

// 上下の揺れ幅
const sway = 0.008;

// 奥行き移動の周期（秒）
const depthPeriod = 25;

// 遠景と近景の設定
const far = {
  size: 8,
  opacity: 0.25,
  blur: 2.5,
  speed: 0.5,
};

const near = {
  size: 30,
  opacity: 1,
  blur: 0,
  speed: 2,
};

// ===== キャラクター生成 =====

const objects = Array.from({ length: count }, (_, i) => {
  const img = document.createElement("img");

  img.src = `images/chara${i + 1}.png`;
  img.className = "floating-chara";
  img.alt = "";
  img.draggable = false;

  bg.appendChild(img);

  return {
    element: img,

    // 初期位置
    x: random(0.15, 0.85),
    y: random(0.15, 0.85),

    // 移動方向
    angle: random(0, Math.PI * 2),

    // 動きの個体差
    phase: random(0, Math.PI * 2),
    frequency: random(0.5, 1.2),
    turn: random(0.3, 0.8),
    speed: random(0.8, 1.2),

    // 奥行きの個体差
    depthPhase: random(0, Math.PI * 2),
    depthSpeed: random(0.7, 1.3),
  };
});

// ===== アニメーション =====

let lastTime = null;
let elapsed = 0;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function animate(now) {
  const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);

  lastTime = now;

  const step = reducedMotion.matches ? 0 : dt;
  elapsed += step;

  const width = bg.clientWidth;
  const height = bg.clientHeight;
  const unit = Math.min(width, height);

  if (!width || !height) {
    requestAnimationFrame(animate);
    return;
  }

  objects.forEach((obj) => {
    const img = obj.element;

    // 奥行き（0〜1）
    const z = (Math.sin(elapsed * ((Math.PI * 2) / depthPeriod) * obj.depthSpeed + obj.depthPhase) + 1) / 2;

    // ===== 奥行きに応じた変化 =====

    const size = lerp(far.size, near.size, z);

    const opacity = lerp(far.opacity, near.opacity, z);

    const blur = lerp(far.blur, near.blur, z);

    const speed = baseSpeed * lerp(far.speed, near.speed, z) * obj.speed;

    img.style.width = `${size}%`;
    img.style.opacity = opacity;
    img.style.filter = `blur(${blur}px)`;
    img.style.zIndex = Math.round(z * 100);

    // ===== 上下左右の移動 =====

    obj.angle += Math.sin(elapsed * obj.frequency + obj.phase) * obj.turn * step;

    obj.x += (Math.cos(obj.angle) * speed * step * unit) / width;

    obj.y += (Math.sin(obj.angle) * speed * step * unit) / height;

    // ===== 画面端での方向転換 =====

    const halfW = Math.min(0.5, img.offsetWidth / width / 2);

    const halfH = Math.min(0.5, img.offsetHeight / height / 2);

    if (obj.x < halfW) {
      obj.x = halfW;

      if (Math.cos(obj.angle) < 0) {
        obj.angle = Math.PI - obj.angle;
      }
    }

    if (obj.x > 1 - halfW) {
      obj.x = 1 - halfW;

      if (Math.cos(obj.angle) > 0) {
        obj.angle = Math.PI - obj.angle;
      }
    }

    if (obj.y < halfH) {
      obj.y = halfH;

      if (Math.sin(obj.angle) < 0) {
        obj.angle = -obj.angle;
      }
    }

    if (obj.y > 1 - halfH) {
      obj.y = 1 - halfH;

      if (Math.sin(obj.angle) > 0) {
        obj.angle = -obj.angle;
      }
    }

    // ===== 揺れと回転 =====

    const rotate = Math.sin(elapsed * obj.frequency + obj.phase) * rotation;

    const floatY = Math.sin(elapsed * 1.2 + obj.phase) * unit * sway;

    // ===== 描画 =====

    const x = obj.x * width - img.offsetWidth / 2;

    const y = obj.y * height - img.offsetHeight / 2 + floatY;

    img.style.transform = `
      translate3d(${x}px, ${y}px, 0)
      rotate(${rotate}deg)
    `;
  });

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

const menuBtn = document.querySelector(".menu-btn");
const headerMenu = document.querySelector(".header-menu");
const menuLinks = headerMenu.querySelectorAll("a");

function toggleMenu(force) {
  const isOpen = typeof force === "boolean" ? force : !headerMenu.classList.contains("open");

  menuBtn.classList.toggle("active", isOpen);
  headerMenu.classList.toggle("open", isOpen);

  menuBtn.setAttribute("aria-expanded", String(isOpen));
  menuBtn.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");

  headerMenu.inert = !isOpen;
}

// ボタンを押したとき
menuBtn.addEventListener("click", () => {
  toggleMenu();
});

// メニュー内のリンクを押したとき
menuLinks.forEach((link) => {
  link.addEventListener("click", () => {
    toggleMenu(false);
  });
});

document.addEventListener("DOMContentLoaded", () => {
  // 図鑑データ
  const dicData = [
    {
      name: "矢印マン",
      caption: "",
      text: "テキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキスト",
    },
    {
      name: "ガブガブ",
      caption: "( ガブガシックスユー 通称：がぶがーぶ )",
      text: "Biosisのプロトタイプとして作られた\n最初の個体。\n好奇心旺盛で活発に動き、実験中に他の\nBiosisによくイタズラをしていた。\n愛称は「ガブちゃん」",
    },
    {
      name: "ミュルモ",
      caption: "",
      text: "水槽の中をゆったりと漂う。感情の表れが乏しく、何を考えているのか読み取ることは難しい。身の危険を感じると体の一部が変色し、腕を上げて体を大きく見せようとする。",
    },
    {
      name: "ステラ",
      caption: "( 学名_Clionce Geminastella )",
      text: "三つのコアを宿し、半透明な双翼で泳ぐ双子のクリオネ。感情に応じてコアの色が変化する特性を持つ。餌を摂取する際は、二体が一つに融合し、頭部の皮膚を開いてコアへ直接餌を取り込む。",
    },
    {
      name: "クルシェル",
      caption: "",
      text: "ヤドカリに似た姿と性質を持ち、気に入った貝や岩に住み続ける。額の目のようなものはほんのり明るく視界を照らし、感情で変色する。本来少しなら泳げるが、背中の甲羅が重くて泳げない。",
    },
    {
      name: "ウミタツノコ",
      caption: "( Infant sea dragon )",
      text: "ウミウシが進化をした姿。ゆっくりとした動きで海底を歩いている。呑気な性格で何をしても滅多に怒ることはないが、怒らせるとかなり怖いとされている。有毒そうな見た目をしているが無毒である。",
    },
    {
      name: "ぺたん",
      caption: "",
      text: "ペンギンのような姿と、花びらのような大きなヒレを持つ。花びらは手のように自由に動き、嬉しいときには大きく広げて感情を表現する。季節によって花の種類や色が変化し、四季折々の姿を見せる。",
    },
    {
      name: "エイリィ",
      caption: "",
      text: "テキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキスト",
    },
    {
      name: "ルミィ",
      caption: "",
      text: "テキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキスト",
    },
    {
      name: "メタエモル",
      caption: "",
      text: "テキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキストテキスト",
    },
    {
      name: "タソガレサクラ",
      caption: "( tasogare-sakura )",
      text: "3Dのビオシス発売記念で生み出された。\n巫女のような見た目らしく、たまにおみくじで占ってくれるがいい結果しか出ない。がっかりさせたくないので、こっそり引き直しているのだ。",
    },
  ];

  // 要素取得
  const popup = document.getElementById("dic-popup");
  const popupImg = popup.querySelector(".dic-popup-img");
  const popupName = popup.querySelector(".dic-popup-name");
  const popupCaption = popup.querySelector(".dic-popup-caption");
  const popupTxt = popup.querySelector(".dic-popup-txt");

  const closeBtn = popup.querySelector(".dic-popup-close");
  const prevBtn = popup.querySelector(".dic-popup-prev");
  const nextBtn = popup.querySelector(".dic-popup-next");

  const icons = document.querySelectorAll(".dic-table .dic-td");

  let currentIndex = 0;

  // POPUP内容更新
  function updatePopup(index) {
    currentIndex = (index + dicData.length) % dicData.length;

    const data = dicData[currentIndex];

    // 既存アイコンの背景画像を取得
    const iconImg = icons[currentIndex].firstElementChild;

    const bgImage = getComputedStyle(iconImg).backgroundImage;

    popupImg.style.backgroundImage = bgImage;

    // 名前と説明
    popupName.textContent = data.name;
    popupCaption.textContent = data.caption || "";
    popupTxt.textContent = data.text;
  }

  // POPUPを開く
  function openPopup(index) {
    updatePopup(index);

    popup.classList.add("active");
    popup.setAttribute("aria-hidden", "false");
  }

  // POPUPを閉じる
  function closePopup() {
    popup.classList.remove("active");
    popup.setAttribute("aria-hidden", "true");
  }

  // アイコンクリック
  icons.forEach((icon, index) => {
    icon.addEventListener("click", () => {
      openPopup(index);
    });
  });

  // 前へ
  prevBtn.addEventListener("click", () => {
    updatePopup(currentIndex - 1);
  });

  // 次へ
  nextBtn.addEventListener("click", () => {
    updatePopup(currentIndex + 1);
  });

  // 閉じる
  closeBtn.addEventListener("click", closePopup);

  // 背景クリックで閉じる
  popup.addEventListener("click", (e) => {
    if (e.target === popup) {
      closePopup();
    }
  });

  // キーボード操作
  document.addEventListener("keydown", (e) => {
    if (!popup.classList.contains("active")) return;

    if (e.key === "Escape") {
      closePopup();
    }

    if (e.key === "ArrowLeft") {
      updatePopup(currentIndex - 1);
    }

    if (e.key === "ArrowRight") {
      updatePopup(currentIndex + 1);
    }
  });
});

/* ========================================
   年表データ
======================================== */

const historyData = [
  {
    year: "2113",
    img: "images/history01.png",
    events: [
      {
        date: "2113.2",
        txt: "南極の某所に謎の飛行物体が飛来。南極観測船『みずほ』が調査に乗り出す。\n飛行物体を回収し船内のラボで解析中、電波をたどり海洋研究開発機構のコンピューターに謎のデータが侵入。\nテロの可能性を考慮し、『みずほ』は任務を延期した。",
      },
      {
        date: "2113.11",
        txt: "海上自衛隊第1護衛隊の監視の元、『みずほ』が9ヶ月の遅れで帰国。\n持ち帰ったデータ内に生命体らしき個体が検出された。\nその個体はオフラインのコンピュータに捕獲、収容された。",
      },
    ],
  },
  {
    year: "2118",
    img: "images/history02.png",
    events: [
      {
        date: "2118.1",
        txt: "捕獲した個体の解析が進み、同一存在が様々な電波内に存在していることが確認。\nこの生命体に近い存在は海洋研究開発機構により「ビオシス」と命名される。",
      },
      {
        date: "2118.4",
        txt: "ビオシスに有害性がないことが確認された。",
      },
      {
        date: "2118.4",
        txt: "研究が進み、人工的に姿や機能を変更できることが判明。\n民間用のビオシス開発が開始される。",
      },
    ],
  },
  {
    year: "2121",
    img: "images/history03.png",
    events: [
      {
        date: "2121.11",
        txt: "ついに人の手によって初めて作成されたビオシスが誕生。\nその名も「Gabuga-6u」\n後に公募により「ガブちゃん」と命名される。",
      },
      {
        date: "2121.12",
        txt: "空間中の電波内に生息するビオシスを観察できる\nシステム『HOLOGRAMbiosis』が発売。\n民間でも様々なビオシスが観測・所有できるようになる。",
      },
    ],
  },
  {
    year: "2122~",
    img: "images/history04.png",
    events: [
      {
        txt: "『HOLOGRAMbiosis』の発売を機に、\n様々な民間用のビオシスが誕生していく。",
      },
    ],
  },
  {
    year: "2123",
    img: "images/history05.png",
    events: [
      {
        date: "2123.2",
        txt: "民間初のビオシス「ミュルモ」が誕生。\n何を考えているかわからないボーッとした表情が若者に大人気。",
      },
      {
        date: "2123.8",
        txt: "感情表現をわかりやすくしたモデル\n「ステラ」(学名：Clionce Geminastella)が誕生。\n光の色の変化で感情がわかりやすく話題に。",
      },
    ],
  },
  {
    year: "2124",
    img: "images/history06.png",
    events: [
      {
        date: "2124.1",
        txt: "従来の漂うタイプのビオシスとは異なる初の歩行型ビオシス「クルシェル」が誕生。\n小さい体で歩いている姿が愛おしいと話題になった。",
      },
      {
        date: "2124.6",
        txt: "流動歩行型ビオシス「ウミタツノコ」が誕生。ゆったりした動きが落ち着くとシニア層を中心に大人気に。",
      },
    ],
  },
  {
    year: "2125",
    img: "images/history07.png",
    events: [
      {
        date: "2125.4",
        txt: "児童向けにモニタリング、学習補助機能を搭載したビオシス「ペタン」が誕生。可愛らしい見た目で大人にも大人気に。",
      },
      {
        date: "2125.10",
        txt: "初の人型ビオシス「ルミィ」が誕生。可愛らしさと親近感でこどもを中心に人気に。",
      },
    ],
  },
  {
    year: "2126",
    img: "images/history08.png",
    events: [
      {
        date: "2126.5",
        txt: "初の人型ビオシス「ルミィ」が誕生。可愛らしさと親近感でこどもを中心に人気に。",
      },
      {
        date: "2126.11",
        txt: "3Dに進化したビオシスを開発開始。3Dプロトタイプ「メタエモル」が開発された。",
      },
    ],
  },
  {
    year: "2127",
    img: "images/history09.png",
    events: [
      {
        date: "2127.1",
        txt: "正式版3Dモデル「タソガレザクラ」が誕生。誕生してからの認知度拡大がものすごく「HOLOGRAMbiosis」の世間への認知度を著しくあげた。",
      },
    ],
  },
  {
    year: "Now",
    img: "images/history10.png",
    events: [
      {
        date: "2127.1",
        txt: "開発記念展示『HOLOGRAM bisis』開催。\n今までの軌跡や開発されたビオシスの展示を行う。",
      },
    ],
  },
];

/* ========================================
   動作設定
======================================== */

const historySettings = {
  fadeStrength: 1, // フェードの強さ
  wheelDelay: 350, // ホイール入力の制限時間(ms)
  dragSpeed: 1, // マウスドラッグの速度
  hintThreshold: 5, // 矢印が消えるスクロール量(px)
  hintReappear: true, // 先頭に戻った際の矢印再表示
};

/* ========================================
   年表の初期化
======================================== */

function initHistory() {
  const tableScr = document.querySelector(".table-scr");
  const scrollHint = document.querySelector(".table-scroll-hint");

  if (!tableScr || historyData.length === 0) return;

  /* ----------------------------------------
     ドット生成
  ---------------------------------------- */

  const dotsHTML = historyData
    .map(
      (_, index) => `
    <button
      type="button"
      class="table-itm-dot"
      data-index="${index}"
      aria-label="${index + 1}ページ目"
    ></button>
  `,
    )
    .join("");

  /* ----------------------------------------
     年表のHTML生成
  ---------------------------------------- */

  tableScr.innerHTML = historyData
    .map(
      (item) => `
    <div class="table-scr-itm">
      <div class="table-itm-card">

        <div class="table-itm-year">
          ${item.year}
        </div>

        <div class="table-itm-dots">
          ${dotsHTML}
        </div>

        <div class="table-itm-img">
          <img
            src="${item.img}"
            alt="${item.year}"
            draggable="false"
          >
        </div>

        <div class="table-itm-body">
          ${item.events
            .map(
              (event) => `
            <div class="table-itm-event">

              ${event.date ? `<div class="table-itm-date"> ${event.date}</div>` : ""}

              <div class="table-itm-txt">
                ${event.txt.replace(/\n/g, "<br>")}
              </div>

            </div>
          `,
            )
            .join("")}
        </div>

      </div>
    </div>
  `,
    )
    .join("");

  /* ----------------------------------------
     要素取得・変数
  ---------------------------------------- */

  const historyPages = [...tableScr.querySelectorAll(".table-scr-itm")];

  const historyCards = [...tableScr.querySelectorAll(".table-itm-card")];

  const historyDots = [...tableScr.querySelectorAll(".table-itm-dot")];

  let activePage = 0;
  let animationFrame = null;

  let isDragging = false;
  let startX = 0;
  let startScrollLeft = 0;

  let wheelLocked = false;
  let wheelTimer;

  let hasScrolled = false;

  /* ----------------------------------------
     フェード・ドット・矢印の更新
  ---------------------------------------- */

  function updateHistory() {
    const pageWidth = tableScr.clientWidth;

    if (pageWidth === 0) return;

    const position = tableScr.scrollLeft / pageWidth;

    activePage = Math.max(0, Math.min(historyPages.length - 1, Math.round(position)));

    // ページの透明度

    historyCards.forEach((card, index) => {
      const distance = Math.abs(position - index);

      const opacity = Math.max(0, 1 - distance * historySettings.fadeStrength);

      card.style.opacity = opacity;
    });

    // ドットの拡大

    historyDots.forEach((dot) => {
      const isActive = Number(dot.dataset.index) === activePage;

      dot.classList.toggle("is-active", isActive);

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    // スクロール案内の表示・非表示

    if (scrollHint) {
      if (tableScr.scrollLeft > historySettings.hintThreshold) {
        hasScrolled = true;
      }

      const hideHint = historySettings.hintReappear ? tableScr.scrollLeft > historySettings.hintThreshold : hasScrolled;

      scrollHint.classList.toggle("is-hidden", hideHint);
    }
  }

  /* ----------------------------------------
     スクロールイベント
  ---------------------------------------- */

  tableScr.addEventListener(
    "scroll",
    () => {
      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(() => {
        updateHistory();

        animationFrame = null;
      });
    },
    { passive: true },
  );

  /* ----------------------------------------
     指定ページへの移動
  ---------------------------------------- */

  function moveHistoryPage(index) {
    const target = Math.max(0, Math.min(historyPages.length - 1, index));

    tableScr.scrollTo({
      left: tableScr.clientWidth * target,
      behavior: "smooth",
    });
  }

  /* ----------------------------------------
     マウスドラッグ開始
  ---------------------------------------- */

  tableScr.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;

    // ドット操作を優先
    if (e.target.closest("button")) return;

    isDragging = true;

    startX = e.clientX;
    startScrollLeft = tableScr.scrollLeft;

    tableScr.classList.add("is-dragging");

    e.preventDefault();
  });

  /* ----------------------------------------
     マウスドラッグ中
  ---------------------------------------- */

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    const moveX = (e.clientX - startX) * historySettings.dragSpeed;

    tableScr.scrollLeft = startScrollLeft - moveX;
  });

  /* ----------------------------------------
     マウスドラッグ終了・中央吸着
  ---------------------------------------- */

  function endHistoryDrag() {
    if (!isDragging) return;

    isDragging = false;

    const nearestPage = Math.round(tableScr.scrollLeft / tableScr.clientWidth);

    tableScr.classList.remove("is-dragging");

    moveHistoryPage(nearestPage);
  }

  window.addEventListener("mouseup", endHistoryDrag);
  window.addEventListener("blur", endHistoryDrag);

  /* ----------------------------------------
     マウスホイール操作
  ---------------------------------------- */

  // tableScr.addEventListener(
  //   "wheel",
  //   (e) => {
  //     // Ctrl＋ホイールによる拡大縮小を妨げない
  //     if (e.ctrlKey) return;

  //     if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
  //       return;
  //     }

  //     // ホイールの方向を取得

  //     const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

  //     if (delta === 0) return;

  //     // 連続入力の制限

  //     if (wheelLocked) {
  //       e.preventDefault();

  //       clearTimeout(wheelTimer);

  //       wheelTimer = setTimeout(() => {
  //         wheelLocked = false;
  //       }, historySettings.wheelDelay);

  //       return;
  //     }

  //     // 次のページを取得

  //     const direction = delta > 0 ? 1 : -1;

  //     const nextPage = activePage + direction;

  //     // 年表の端では通常のスクロールに戻す

  //     if (nextPage < 0 || nextPage >= historyPages.length) {
  //       return;
  //     }

  //     e.preventDefault();

  //     wheelLocked = true;

  //     moveHistoryPage(nextPage);

  //     wheelTimer = setTimeout(() => {
  //       wheelLocked = false;
  //     }, historySettings.wheelDelay);
  //   },
  //   { passive: false },
  // );

  /* ----------------------------------------
     ドットによるページ移動
  ---------------------------------------- */

  historyDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      moveHistoryPage(Number(dot.dataset.index));
    });
  });

  /* ----------------------------------------
     画面サイズ変更時
  ---------------------------------------- */

  window.addEventListener("resize", () => {
    tableScr.scrollTo({
      left: tableScr.clientWidth * activePage,
      behavior: "instant",
    });

    updateHistory();
  });

  /* ----------------------------------------
     初期表示
  ---------------------------------------- */

  updateHistory();
}

/* ========================================
   HTML読み込み完了後に実行
======================================== */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHistory);
} else {
  initHistory();
}
