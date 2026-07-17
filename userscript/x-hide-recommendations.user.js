// ==UserScript==
// @name         X (Twitter) おすすめ欄を非表示
// @namespace    https://github.com/mizugamiaqua/iphone_no_recommend_x
// @version      1.0.0
// @description  Xの「おすすめ」タブを隠して常に「フォロー中」を表示し、おすすめユーザー・トレンドなども非表示にします(iPhone Safari + Userscripts アプリ対応)
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://mobile.twitter.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // ===== 設定(true = 非表示にする / false = そのまま表示)=====
  const SETTINGS = {
    hideForYouTab: true,      // ホームの「おすすめ」タブを非表示
    forceFollowingTab: true,  // 「おすすめ」が選択されていたら自動で「フォロー中」に切り替え
    hideWhoToFollow: true,    // タイムライン内の「おすすめユーザー」を非表示
    hideTrends: true,         // ホームのタイムラインに挟まるトレンド枠を非表示
    hideSidebar: true,        // (PC表示のみ)右サイドバーのおすすめ・トレンドを非表示
  };

  // タブ名は表示言語によって変わるため、日本語と英語の両方に対応する
  const FOR_YOU_LABELS = ['おすすめ', 'For you', 'For You'];
  const FOLLOWING_LABELS = ['フォロー中', 'Following'];
  const WHO_TO_FOLLOW_LABELS = [
    'おすすめユーザー', 'こちらもおすすめ', 'Who to follow', 'You might like',
  ];

  const HIDDEN_ATTR = 'data-xnr-hidden';

  function injectStyle() {
    const css = [
      `[${HIDDEN_ATTR}] { display: none !important; }`,
    ];
    if (SETTINGS.hideSidebar) {
      css.push(
        `[data-testid="sidebarColumn"] section:has([data-testid="UserCell"]),
         [data-testid="sidebarColumn"] section:has([data-testid="trend"]) {
           display: none !important;
         }`
      );
    }
    const style = document.createElement('style');
    style.textContent = css.join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  const isHome = () => {
    const p = location.pathname;
    return p === '/home' || p === '/' || p === '/home/';
  };

  const textOf = (el) => (el.textContent || '').trim();

  // ホームのタブバー(おすすめ / フォロー中)を処理する
  function processHomeTabs() {
    if (!isHome()) return;
    const tablists = document.querySelectorAll('main [role="tablist"]');
    for (const tablist of tablists) {
      const tabs = tablist.querySelectorAll('[role="tab"]');
      let forYouTab = null;
      let followingTab = null;
      for (const tab of tabs) {
        const label = textOf(tab);
        if (FOR_YOU_LABELS.includes(label)) forYouTab = tab;
        if (FOLLOWING_LABELS.includes(label)) followingTab = tab;
      }
      // 「おすすめ」と「フォロー中」が両方あるタブバーだけを対象にする
      // (プロフィールページなどのタブバーを誤って隠さないため)
      if (!forYouTab || !followingTab) continue;

      if (SETTINGS.forceFollowingTab &&
          forYouTab.getAttribute('aria-selected') === 'true') {
        followingTab.click();
      }
      if (SETTINGS.hideForYouTab) {
        const cell = forYouTab.closest('[role="presentation"]') || forYouTab;
        cell.setAttribute(HIDDEN_ATTR, '');
      }
    }
  }

  // ホームのタイムラインに挟まる「おすすめユーザー」「トレンド」枠を処理する
  function processTimelineCells() {
    if (!isHome()) return;
    const cells = document.querySelectorAll(
      `main [data-testid="cellInnerDiv"]:not([${HIDDEN_ATTR}])`
    );
    for (const cell of cells) {
      let hide = false;

      if (SETTINGS.hideWhoToFollow) {
        // おすすめユーザーのカード本体と「さらに表示」リンク
        if (cell.querySelector('[data-testid="UserCell"]') ||
            cell.querySelector('a[href^="/i/connect_people"]')) {
          hide = true;
        }
        // 「おすすめユーザー」という見出しだけのセル
        const heading = cell.querySelector('h2');
        if (heading && WHO_TO_FOLLOW_LABELS.includes(textOf(heading))) {
          hide = true;
        }
      }

      if (SETTINGS.hideTrends && cell.querySelector('[data-testid="trend"]')) {
        hide = true;
      }

      if (hide) cell.setAttribute(HIDDEN_ATTR, '');
    }
  }

  let scheduled = false;
  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      processHomeTabs();
      processTimelineCells();
    });
  }

  function start() {
    injectStyle();
    scheduleScan();
    // Xは画面遷移も含めてすべてJSで描画されるため、DOMの変化を監視し続ける
    const observer = new MutationObserver(scheduleScan);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
