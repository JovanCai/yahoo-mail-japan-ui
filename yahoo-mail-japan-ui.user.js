// ==UserScript==
// @name         Yahoo!メール モダンデザイン：広告非表示＋ダークモード
// @name:ja      Yahoo!メール モダンデザイン：広告非表示＋ダークモード
// @name:zh-CN   Yahoo!メール 新设计：去广告 + 现代界面 + 深色模式
// @name:en      Yahoo! Mail Japan Redesign: no ads, modern UI, dark mode
// @namespace    https://github.com/JovanCai/yahoo-mail-japan-ui
// @version      1.3.2
// @description  Yahoo!メール（PC版）をモダンなデザインに。一覧上部・右カラム・本文下・ヘッダーの広告とPRを非表示にし、すっきりしたカードUI、線画アイコン、ダークモード、アクセントカラー6色、表示密度の切り替えに対応。文字のコントラストはWCAG AA基準を満たすよう調整済み。
// @description:ja Yahoo!メール（PC版）をモダンなデザインに。一覧上部・右カラム・本文下・ヘッダーの広告とPRを非表示にし、すっきりしたカードUI、線画アイコン、ダークモード、アクセントカラー6色、表示密度の切り替えに対応。文字のコントラストはWCAG AA基準を満たすよう調整済み。
// @description:zh-CN 把雅虎日本邮箱（mail.yahoo.co.jp）重新设计：去掉列表顶部、右侧栏、阅读区和顶栏的所有广告与推广，换成干净的现代界面和线性图标，支持深色模式、6 种强调色和两种密度，文字对比度达到 WCAG AA。
// @description:en Redesigns Yahoo! Mail Japan (mail.yahoo.co.jp): removes every ad and promo, adds a clean card UI with line icons, dark mode, 6 accent colors and two densities. Text contrast meets WCAG AA.
// @author       JovanCai
// @license      MIT
// @homepageURL  https://github.com/JovanCai/yahoo-mail-japan-ui
// @supportURL   https://github.com/JovanCai/yahoo-mail-japan-ui/issues
// @updateURL    https://raw.githubusercontent.com/JovanCai/yahoo-mail-japan-ui/main/yahoo-mail-japan-ui.user.js
// @downloadURL  https://raw.githubusercontent.com/JovanCai/yahoo-mail-japan-ui/main/yahoo-mail-japan-ui.user.js
// @icon         data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Crect%20width%3D%2224%22%20height%3D%2224%22%20rx%3D%226%22%20fill%3D%22%234f6ef7%22%2F%3E%3Cpath%20d%3D%22M5%208l7%205%207-5M5%207.5h14v9H5z%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%221.8%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E
// @match        https://mail.yahoo.co.jp/*
// @noframes
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 设置                                                                 */
  /* ------------------------------------------------------------------ */
  const STORE_KEY = 'ymx_settings';
  const DEFAULTS = {
    theme: 'auto',       // auto | light | dark
    accent: 'indigo',    // 见 ACCENTS
    density: 'comfy',    // comfy | compact
    hideAds: true,       // 隐藏广告
    hidePromo: true,     // 隐藏顶栏的推广文字、积分、网页搜索
    avatars: true,       // 发件人图标显示成圆形头像
    icons: true,         // 换成新的线性图标
    stickyRow: true,     // 往下读正文时，列表停在当前邮件那一行
    lang: 'ja',          // ja | zh | en | browser（跟随浏览器）
  };
  // 都保证白字对比度 ≥ 4.5:1
  const ACCENTS = {
    indigo: '#3f5ee8',
    blue: '#1570cd',
    teal: '#0b7f73',
    violet: '#7346e8',
    rose: '#d63339',
    amber: '#a86200',
  };

  const gmGet = (k, d) => { try { return typeof GM_getValue === 'function' ? GM_getValue(k, d) : d; } catch (e) { return d; } };
  const gmSet = (k, v) => { try { if (typeof GM_setValue === 'function') GM_setValue(k, v); } catch (e) { /* ignore */ } };
  const settings = Object.assign({}, DEFAULTS, gmGet(STORE_KEY, {}) || {});
  if (!ACCENTS[settings.accent]) settings.accent = DEFAULTS.accent;
  // 1.1.0 及以前默认是 auto（跟随浏览器），Yahoo!メール 本身是日语界面，改为默认日语
  if (settings.lang === 'auto') settings.lang = 'ja';
  const save = () => gmSet(STORE_KEY, Object.assign({}, settings));

  /* ------------------------------------------------------------------ */
  /* 文案                                                                 */
  /* ------------------------------------------------------------------ */
  const I18N = {
    zh: {
      title: '界面设置', theme: '主题', auto: '跟随系统', light: '浅色', dark: '深色',
      accent: '强调色', density: '密度', comfy: '舒适', compact: '紧凑',
      hideAds: '隐藏广告', hidePromo: '隐藏顶栏推广和网页搜索', avatars: '圆形头像', icons: '新图标', stickyRow: '阅读时固定当前邮件行',
      lang: '语言', browserLang: '跟随浏览器', reset: '恢复默认', close: '关闭', menu: '界面设置', open: '界面设置',
    },
    ja: {
      title: '表示設定', theme: 'テーマ', auto: '自動', light: 'ライト', dark: 'ダーク',
      accent: 'アクセントカラー', density: '表示密度', comfy: 'ゆったり', compact: 'コンパクト',
      hideAds: '広告を非表示', hidePromo: 'ヘッダーのPRとウェブ検索を非表示', avatars: '差出人アイコンを丸く表示', icons: '新しいアイコン', stickyRow: '本文を読むとき選択中のメールを上に固定',
      lang: '言語', browserLang: 'ブラウザに合わせる', reset: '初期設定に戻す', close: '閉じる', menu: '表示設定', open: '表示設定',
    },
    en: {
      title: 'Appearance', theme: 'Theme', auto: 'System', light: 'Light', dark: 'Dark',
      accent: 'Accent color', density: 'Density', comfy: 'Comfortable', compact: 'Compact',
      hideAds: 'Hide ads', hidePromo: 'Hide header promos and web search', avatars: 'Round sender icons', icons: 'New icons', stickyRow: 'Pin the open mail while reading',
      lang: 'Language', browserLang: 'Same as browser', reset: 'Reset', close: 'Close', menu: 'Appearance settings', open: 'Appearance',
    },
  };
  const pickLang = () => {
    if (settings.lang !== 'browser' && I18N[settings.lang]) return settings.lang;
    const l = (navigator.language || 'ja').toLowerCase();
    if (l.startsWith('zh')) return 'zh';
    if (l.startsWith('ja')) return 'ja';
    return 'en';
  };
  const t = (k) => (I18N[pickLang()] || I18N.en)[k] || I18N.en[k] || k;

  /* ------------------------------------------------------------------ */
  /* 颜色工具                                                             */
  /* ------------------------------------------------------------------ */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hexToRgb = (hex) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  };
  const hslToRgb = (h, s, l) => {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (tt) => {
      if (tt < 0) tt += 1; if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
  };
  const luminance = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  // 和白字的对比度
  const contrastWithWhite = (rgb) => 1.05 / (luminance(rgb) + 0.05);
  const fmt = (rgb, a) => (a == null || a >= 1 ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`);

  const isDark = () => settings.theme === 'dark' ||
    (settings.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

  /**
   * 把 Yahoo 自己的一种颜色换成新配色。
   * kind: bg（背景）| fg（文字、图标）| bd（边框）
   * 1. 红/粉色（Yahoo 的主题色、选中底色）换成强调色，保留明度；
   * 2. 深色模式下按明度翻转，鲜艳的按钮色保持不变。
   */
  const remapColor = (r, g, b, a, kind, dark, accentHsl) => {
    let [h, s, l] = rgbToHsl(r, g, b);
    if (s > 0.35 && (h <= 14 || h >= 338)) { h = accentHsl[0]; s = Math.max(s * 0.85, accentHsl[1] * 0.85); }
    if (dark) {
      const vivid = s > 0.45 && l > 0.25 && l < 0.75;
      if (kind === 'bg') {
        if (!vivid) { l = l >= 0.5 ? 0.11 + (1 - l) * 0.75 : 0.2 + l * 0.3; s *= 0.55; }
      } else if (kind === 'fg') {
        if (l < 0.5) l = 0.92 - l * 0.6;
        else l = Math.max(l, 0.62);
        s *= 0.8;
      } else if (!vivid) {
        l = l >= 0.5 ? 0.2 + (1 - l) * 0.6 : 0.3; s *= 0.5;
      }
    }
    return fmt(hslToRgb(h, clamp(s, 0, 1), clamp(l, 0, 1)), a);
  };

  const RGB_RE = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/g;
  const propKind = (prop) => {
    if (prop.startsWith('background')) return 'bg';
    if (prop.startsWith('border') || prop.startsWith('outline')) return 'bd';
    if (prop === 'color' || prop === 'fill' || prop === 'stroke' || prop === 'caret-color' ||
      prop === 'text-decoration-color' || prop === '-webkit-text-fill-color') return 'fg';
    return null;
  };

  /* ------------------------------------------------------------------ */
  /* 读取 Yahoo 的 styled-components 规则                                 */
  /* ------------------------------------------------------------------ */
  // 类名 -> 原始背景色（用来判断行和文件夹的选中、已读状态，不受我们的覆盖影响）
  let classBg = new Map();
  let classFw = new Map();
  let ruleCount = -1;

  // 只读 Yahoo 自己的 styled-components 样式表（<style data-styled>），
  // 不读本脚本或其他扩展加的样式，否则会把重映射后的颜色当成原色
  const styledSheets = () => [...document.styleSheets].filter((s) => {
    const n = s.ownerNode;
    if (!n || n.nodeName !== 'STYLE' || !n.hasAttribute('data-styled')) return false;
    try { return !!s.cssRules; } catch (e) { return false; }
  });

  const countRules = () => {
    let n = 0;
    for (const s of styledSheets()) { try { n += s.cssRules.length; } catch (e) { /* ignore */ } }
    return n;
  };

  const AD_SEL_RE = /yads|Yads/;

  const buildRemap = () => {
    const dark = isDark();
    const accentHsl = rgbToHsl(...hexToRgb(ACCENTS[settings.accent]));
    const out = [];
    classBg = new Map();
    classFw = new Map();
    const walk = (rules, sink) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) {
          // @media / @supports
          if (r.media || r.conditionText) {
            const inner = [];
            walk(r.cssRules, inner);
            if (inner.length) sink.push(`@${r.media ? 'media ' + r.media.mediaText : 'supports ' + r.conditionText}{${inner.join('')}}`);
          }
          continue;
        }
        if (!r.selectorText || !r.style || AD_SEL_RE.test(r.selectorText)) continue;
        const st = r.style;
        // 记录单一类名规则的背景色
        if (/^\.[\w-]+$/.test(r.selectorText)) {
          const bg = st.getPropertyValue('background-color') || st.getPropertyValue('background');
          if (bg) classBg.set(r.selectorText.slice(1), bg);
          const fw = st.getPropertyValue('font-weight');
          if (fw) classFw.set(r.selectorText.slice(1), fw);
        }
        const decls = [];
        for (let i = 0; i < st.length; i++) {
          const prop = st[i];
          const kind = propKind(prop);
          if (!kind) continue;
          const val = st.getPropertyValue(prop);
          if (!val || val.indexOf('rgb') < 0) continue;
          let changed = false;
          const nv = val.replace(RGB_RE, (m, R, G, B, A) => {
            let a = A == null ? 1 : (A.endsWith('%') ? parseFloat(A) / 100 : parseFloat(A));
            if (a === 0) return m;
            const res = remapColor(+R, +G, +B, a, kind, dark, accentHsl);
            if (res !== m) changed = true;
            return res;
          });
          if (changed) decls.push(`${prop}:${nv} !important`);
        }
        if (decls.length) sink.push(`${r.selectorText}{${decls.join(';')}}`);
      }
    };
    for (const s of styledSheets()) {
      // 顶栏的 mhd.css 跨域读不到，那部分在基础样式里单独处理
      try { walk(s.cssRules, out); } catch (e) { /* ignore */ }
    }
    let el = document.getElementById('ymx-remap');
    if (!el) {
      el = document.createElement('style');
      el.id = 'ymx-remap';
    }
    el.textContent = out.join('\n');
    // 放在最后，保证覆盖 Yahoo 的同名规则
    (document.head || document.documentElement).appendChild(el);
    const base = document.getElementById('ymx-base');
    if (base) (document.head || document.documentElement).appendChild(base);
  };

  /* ------------------------------------------------------------------ */
  /* 图标：换成统一的线性图标                                              */
  /* ------------------------------------------------------------------ */
  // 24×24，描边 1.8，圆角端点；用作 mask，颜色跟随文字颜色
  const ICONS = {
    inbox: '<path d="M3 13h5l1.5 2.5h5L16 13h5"/><path d="M5.6 5h12.8L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
    draft: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 17v-1.6l4.3-4.3 1.6 1.6L10.6 17z"/>',
    sent: '<path d="M20.5 3.5L10 14"/><path d="M20.5 3.5L14 20.5l-4-6.5-6.5-4z"/>',
    spam: '<path d="M12 3l7.5 3v5.5c0 4.5-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5-7.5-9.5V6z"/><path d="M12 8.5v4"/><path d="M12 16h.01"/>',
    trash: '<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l.9 12.1A2 2 0 0 0 9.4 21h5.2a2 2 0 0 0 2-1.9L17.5 7"/><path d="M10 11v6M14 11v6"/>',
    folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.7l2 2.5h7.3A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
    main: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    promo: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.6 6.6a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.3"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    kebab: '<circle cx="12" cy="5.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="18.5" r="1.2"/>',
    sweep: '<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l.9 12.1A2 2 0 0 0 9.4 21h5.2a2 2 0 0 0 2-1.9L17.5 7"/><path d="M9.5 14l5 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    layout: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 11h17"/>',
    // 工具栏和下拉菜单
    reply: '<path d="M9.5 6L4 11.5l5.5 5.5"/><path d="M4.5 11.5H14a6 6 0 0 1 6 6V19"/>',
    replyAll: '<path d="M8 6l-5 5.5 5 5.5"/><path d="M12.5 6L7 11.5l5.5 5.5"/><path d="M7.5 11.5H15a5.5 5.5 0 0 1 5.5 5.5V19"/>',
    forward: '<path d="M14.5 6l5.5 5.5-5.5 5.5"/><path d="M19.5 11.5H10a6 6 0 0 0-6 6V19"/>',
    attach: '<path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.1-8.1a3.4 3.4 0 0 1 4.8 4.8l-8.1 8.1a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4"/>',
    move: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.7l2 2.5h7.3A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M10 13.5h6M13.5 11l2.5 2.5-2.5 2.5"/>',
    flag: '<path d="M5 21V4.5"/><path d="M5 4.5h11.5l-2 4 2 4H5"/>',
    printer: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14.5h10V21H7z"/>',
    more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
    open: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    mailOpen: '<path d="M3.5 10l8.5-6 8.5 6v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 10l8.5 6 8.5-6"/>',
    mailDot: '<path d="M13 5.5H5A1.5 1.5 0 0 0 3.5 7v10A1.5 1.5 0 0 0 5 18.5h14a1.5 1.5 0 0 0 1.5-1.5v-5.5"/><path d="M4 7l8 6 3-2.2"/><circle cx="18.5" cy="6" r="2.5"/>',
    starOff: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/><path d="M4 4l16 16"/>',
    shieldCheck: '<path d="M12 3l7.5 3v5.5c0 4.5-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    badge: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/><path d="M10 9l1.5 1.5L14.5 7.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    code: '<path d="M8.5 7L3.5 12l5 5"/><path d="M15.5 7l5 5-5 5"/>',
    type: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>',
    bellOff: '<path d="M8.6 4.5A6 6 0 0 1 18 9.5c0 3.2.8 5.3 1.6 6.5H11"/><path d="M6.2 7.2A6 6 0 0 0 6 9.5c0 3.2-.8 5.3-1.6 6.5H15"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/><path d="M3 3l18 18"/>',
    ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    userPlus: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3 20a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    blank: '',
  };
  const iconUrl = (body) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
  const ICON_CSS = Object.entries(ICONS)
    .map(([k, v]) => `[data-ymx-icon="${k}"]{--ymx-mask:${iconUrl(v)};}`).join('\n');
  const FOLDER_MASK = iconUrl(ICONS.folder);

  /* ------------------------------------------------------------------ */
  /* 基础样式                                                             */
  /* ------------------------------------------------------------------ */
  const CSS = String.raw`
:root{
  --y-accent:#3f5ee8;
  --y-font:"Inter","Segoe UI","Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic UI","Meiryo",system-ui,sans-serif;
  --y-radius:14px;
  --y-row-h:44px;
}
html[data-ymx-theme="light"]{
  --y-bg:#f3f5f9; --y-surface:#ffffff; --y-surface-2:#f7f8fb; --y-hover:#eef1f7;
  --y-text:#1d2433; --y-text-2:#4a5568; --y-muted:#677084; --y-border:#e4e8ef;
  --y-shadow:0 1px 2px rgba(20,30,60,.05),0 4px 16px rgba(20,30,60,.06);
  --y-accent-soft:color-mix(in srgb,var(--y-accent) 11%,#fff);
  --y-accent-softer:color-mix(in srgb,var(--y-accent) 6%,#fff);
  --y-accent-ink:color-mix(in srgb,var(--y-accent) 78%,#000);
  --y-read:#ffffff; --y-unread:#ffffff;
  color-scheme:light;
}
html[data-ymx-theme="dark"]{
  --y-bg:#0f1218; --y-surface:#171b23; --y-surface-2:#1c212b; --y-hover:#222835;
  --y-text:#e6e9ef; --y-text-2:#b6bdcb; --y-muted:#8e97a8; --y-border:#2a303c;
  --y-shadow:0 1px 2px rgba(0,0,0,.3),0 6px 20px rgba(0,0,0,.25);
  --y-accent-soft:color-mix(in srgb,var(--y-accent) 22%,#171b23);
  --y-accent-softer:color-mix(in srgb,var(--y-accent) 10%,#171b23);
  --y-accent-ink:color-mix(in srgb,var(--y-accent) 62%,#fff);
  --y-read:#171b23; --y-unread:#171b23;
  color-scheme:dark;
}
html[data-ymx-density="compact"]{ --y-row-h:34px; }

/* ---------- 广告 ---------- */
html[data-ymx-ads="hide"] [id^="tagYads"],
html[data-ymx-ads="hide"] [id^="vr_tagYads"],
html[data-ymx-ads="hide"] div:has(> [id^="tagYads"]),
html[data-ymx-ads="hide"] iframe[id*="Yads"],
html[data-ymx-ads="hide"] iframe[src*="yads"],
html[data-ymx-ads="hide"] .yads_ad,
html[data-ymx-ads="hide"] [class^="yads_ad"]{ display:none !important; }

/* ---------- 整体 ---------- */
html, body{ background:var(--y-bg) !important; }
body, #root, #root button, #root input, #root select, #root textarea{ font-family:var(--y-font) !important; }
#root{ color:var(--y-text); -webkit-font-smoothing:antialiased; }
#root [role="main"]{ background:var(--y-bg) !important; }

/* 滚动条 */
#root *::-webkit-scrollbar{ width:10px; height:10px; }
#root *::-webkit-scrollbar-thumb{ background:color-mix(in srgb,var(--y-muted) 45%,transparent); border-radius:10px; border:3px solid transparent; background-clip:content-box; }
#root *::-webkit-scrollbar-thumb:hover{ background:color-mix(in srgb,var(--y-muted) 70%,transparent); background-clip:content-box; border:3px solid transparent; }
#root *::-webkit-scrollbar-track{ background:transparent; }

/* ---------- 顶栏 ---------- */
#TEMPLA_WRAPPER #TEMPLA_MH_VDOM{ height:auto !important; min-height:0 !important; }
#TEMPLA_WRAPPER{ height:auto !important; background:var(--y-surface) !important; border-bottom:1px solid var(--y-border); }
#msthd{ display:flex !important; align-items:center; height:52px !important; padding:0 16px 0 12px; box-sizing:border-box; width:auto !important; min-width:0 !important; background:transparent !important; }
#msthd #mhMain{ order:0; float:none !important; width:auto !important; height:auto !important; margin:0 !important; display:flex; align-items:center; background:transparent !important; }
#msthd #mhHeadLine{ order:1; flex:1; display:flex !important; justify-content:flex-end; align-items:center; height:auto !important; background:transparent !important; border:0 !important; }
#msthd #mhServiceLogo{ float:none !important; height:auto !important; padding:0 !important; }
#msthd #mhLogo img{ display:block; }
#msthd #mhInfos{ float:none !important; height:auto !important; padding:0 0 0 12px !important; }
#msthd #mhUserIcon, #msthd #mhLoginUser{ float:none !important; display:flex; align-items:center; margin:0 !important; }
/* 用户名：1~2 个字是圆形，更长的自动变成胶囊形，超过上限显示省略号（悬停看全名） */
#msthd #mhInfos .mhUserInfo{ display:flex !important; align-items:center !important; width:auto !important; height:auto !important; float:none !important; margin:0 !important; padding:0 !important; }
#msthd #mhInfos #mhUserName{
  display:inline-block !important; box-sizing:border-box !important;
  min-width:28px !important; width:auto !important; max-width:180px !important; height:28px !important;
  padding:0 8px !important; margin:0 !important; border-radius:14px !important;
  line-height:28px !important; text-align:center !important; vertical-align:middle;
  white-space:nowrap !important; overflow:hidden !important; text-overflow:ellipsis !important;
  font-size:13px !important; font-weight:700 !important; letter-spacing:0 !important; text-indent:0 !important;
  background:var(--y-accent-soft) !important; color:var(--y-accent-ink) !important; text-decoration:none !important;
}
#msthd #mhInfos #mhUserName[data-ymx-short]{ padding:0 !important; width:28px !important; }
#msthd #mhInfos #mhUserName:hover{ background:color-mix(in srgb,var(--y-accent) 20%,var(--y-surface)) !important; }
#msthd #mhHeadLine #mhSearchLink{ float:none !important; position:static !important; display:flex !important; flex-wrap:nowrap !important; align-items:center; gap:16px; width:auto !important; height:auto !important; margin:0 !important; padding:0 !important; }
html[data-ymx-theme="dark"] #msthd #mhLogo img{ filter:invert(1) hue-rotate(180deg) brightness(1.1); }
#msthd #mhSearchLink #mhLinkBox{ display:flex !important; align-items:center; gap:16px; margin:0 !important; padding:0 !important; height:auto !important; width:auto !important; float:none !important; position:static !important; }
#msthd #mhSearchLink #mhLinkBox > li{ float:none !important; display:block !important; position:static !important; margin:0 !important; padding:0 !important; border:0 !important; background:none !important; list-style:none; height:auto !important; width:auto !important; line-height:1.4 !important; }
#msthd #mhSearchLink #mhLinkBox > li::before, #msthd #mhSearchLink #mhLinkBox > li::after{ display:none !important; }
#msthd #mhSearchLink #mhLinkBox a{ color:var(--y-text-2) !important; font-size:13px !important; letter-spacing:normal !important; text-indent:0 !important; white-space:nowrap; text-decoration:none !important; }
#msthd #mhSearchLink #mhLinkBox a:hover{ color:var(--y-accent-ink) !important; }
#msthd #mhSearchInput{ border:1px solid var(--y-border) !important; border-radius:999px 0 0 999px !important; background:var(--y-surface-2) !important; color:var(--y-text) !important; padding:0 12px !important; height:30px !important; box-sizing:border-box; }
#msthd #mhSearchBtn{ border-radius:0 999px 999px 0 !important; height:30px !important; }
html[data-ymx-promo="hide"] #msthd #mhHeadLine #mhd_uhd_pc,
html[data-ymx-promo="hide"] #msthd #mhInfos #mhPointArea,
html[data-ymx-promo="hide"] #msthd #mhInfos #mhdPremiumPc,
html[data-ymx-promo="hide"] #msthd #mhSearchLink #mhSearchBox{ display:none !important; }

/* 顶栏下方的「メール・カレンダー」细条：日历链接挪到顶栏里 */
html[data-ymx-promo="hide"] .ymx-subbar.ymx-moved{ display:none !important; }
.ymx-subbar{ background:var(--y-bg) !important; }
.ymx-subbar a{ color:var(--y-text-2) !important; font-size:12px; }

/* ---------- 侧栏 ---------- */
.ymx-sidebar, .ymx-sidebar-outer{ background:var(--y-bg) !important; border:0 !important; }
.ymx-sidebar #switchTab{ margin:0 12px !important; width:auto !important; padding:3px; background:var(--y-hover) !important; border-radius:10px; display:flex; gap:2px; border:0 !important; box-sizing:border-box; }
.ymx-sidebar #switchTab li{ flex:1; border:0 !important; background:transparent !important; }
.ymx-sidebar #switchTab [role="tab"]{ border-radius:8px !important; border:0 !important; background:transparent !important; color:var(--y-text-2) !important; font-size:13px; width:100% !important; }
.ymx-sidebar #switchTab [role="tab"][aria-selected="true"],
.ymx-sidebar #switchTab [role="tab"][tabindex="-1"]{ background:var(--y-surface) !important; color:var(--y-text) !important; font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.08); }
.ymx-sidebar [data-cy="mailCompose"]{ background:transparent !important; border:0 !important; padding:14px 12px 10px !important; height:auto !important; box-sizing:border-box; }
.ymx-sidebar [data-cy="composeButton"]{
  width:100% !important; height:46px !important; left:0 !important; margin:0 !important;
  border-radius:14px !important; border:0 !important;
  background:var(--y-accent) !important; color:#fff !important;
  font-weight:600 !important; font-size:15px !important; letter-spacing:.02em;
  box-shadow:0 4px 14px color-mix(in srgb,var(--y-accent) 35%,transparent) !important;
  transition:transform .12s ease, box-shadow .12s ease, filter .12s;
}
.ymx-sidebar [data-cy="composeButton"] *{ color:#fff !important; fill:#fff !important; }
.ymx-sidebar [data-cy="composeButton"]:hover{ filter:brightness(1.06); transform:translateY(-1px); box-shadow:0 6px 18px color-mix(in srgb,var(--y-accent) 45%,transparent) !important; }
.ymx-sidebar [data-cy="composeButton"]:active{ transform:none; }

.ymx-sidebar li.ymx-folder{ border-radius:10px !important; margin:1px 0 !important; background:transparent !important; transition:background .12s; }
.ymx-sidebar li.ymx-folder:hover{ background:var(--y-hover) !important; }
.ymx-sidebar li.ymx-folder.ymx-active{ background:var(--y-accent-soft) !important; }
.ymx-sidebar li.ymx-folder.ymx-active label, .ymx-sidebar li.ymx-folder.ymx-active label *{ color:var(--y-accent-ink) !important; font-weight:600; }
.ymx-sidebar li.ymx-folder.ymx-active svg, .ymx-sidebar li.ymx-folder.ymx-active svg *{ fill:var(--y-accent-ink) !important; }
.ymx-sidebar label{ color:var(--y-text-2) !important; }
.ymx-sidebar [data-cy="mailAddressLabel"]{ color:var(--y-muted) !important; font-size:12px; }
.ymx-sidebar a{ color:var(--y-muted) !important; }

/* 侧栏收起：图标栏 */
.ymx-sidebar-outer > button[title^="フォルダー一覧"]{
  left:100% !important; right:auto !important; background:var(--y-surface) !important; color:var(--y-text-2) !important;
  border:1px solid var(--y-border) !important; border-left:0 !important; border-radius:0 8px 8px 0 !important;
}
.ymx-sidebar-outer > button[title^="フォルダー一覧"]:hover{ color:var(--y-text) !important; background:var(--y-hover) !important; }
.ymx-sidebar-outer > button[title^="フォルダー一覧"] svg, .ymx-sidebar-outer > button[title^="フォルダー一覧"] svg *{ fill:currentColor !important; }
.ymx-sidebar.ymx-collapsed{ width:56px !important; }
.mainArea.ymx-flyover{ margin-left:var(--ymx-fly-ml,-184px) !important; }
.ymx-sidebar-outer.ymx-fly{ box-shadow:6px 0 24px rgba(0,0,0,.14); border-radius:0 14px 14px 0; }
.ymx-sidebar-outer.ymx-fly > .ymx-sidebar{ border-radius:0 14px 14px 0; }
.ymx-sidebar.ymx-collapsed > *{ width:100% !important; box-sizing:border-box; }
.ymx-sidebar.ymx-collapsed [data-cy="mailCompose"]{ display:flex !important; justify-content:center; padding:12px 0 10px !important; }
.ymx-sidebar.ymx-collapsed [data-cy="composeButton"]{ width:40px !important; height:40px !important; padding:0 !important; border-radius:12px !important; justify-content:center !important; }
.ymx-sidebar.ymx-collapsed [data-cy="composeButton"]::before{ margin:0 !important; }
.ymx-sidebar.ymx-collapsed ul, .ymx-sidebar.ymx-collapsed ul > div, .ymx-sidebar.ymx-collapsed > div > div{ width:100% !important; margin-left:0 !important; margin-right:0 !important; }
.ymx-sidebar.ymx-collapsed li{
  display:flex !important; align-items:center !important; justify-content:center !important;
  width:40px !important; height:36px !important; margin:2px auto !important; padding:0 !important;
  border-radius:10px !important; box-sizing:border-box; position:relative;
}
.ymx-sidebar.ymx-collapsed li:hover{ background:var(--y-hover) !important; }
.ymx-sidebar.ymx-collapsed li > label, .ymx-sidebar.ymx-collapsed li > button{
  flex:none !important; width:auto !important; height:auto !important; margin:0 !important; padding:0 !important;
  display:flex !important; align-items:center; justify-content:center; --ymx-icm:0px;
}
.ymx-sidebar.ymx-collapsed li > button{ background:transparent !important; border:0 !important; box-shadow:none !important; color:var(--y-text-2) !important; }
.ymx-sidebar.ymx-collapsed li > label > svg, .ymx-sidebar.ymx-collapsed li > svg{ margin:0 !important; }
.ymx-sidebar.ymx-collapsed li::before, .ymx-sidebar.ymx-collapsed li > *::before{ margin:0 !important; }
.ymx-sidebar.ymx-collapsed li > span[class]:empty{ position:absolute !important; top:5px !important; right:7px !important; left:auto !important; width:8px !important; height:8px !important; border-radius:50% !important; background:var(--y-accent) !important; box-shadow:0 0 0 2px var(--y-bg); }
html[data-ymx-icons="on"] .ymx-sidebar.ymx-collapsed li[data-ymx-icon]::before{ color:var(--y-text-2); }

/* ---------- 工具栏 ---------- */
.ymx-toolbar{ background:var(--y-bg) !important; border:0 !important; }
.ymx-toolbar [data-cy="toolBarMailSearchBoxInput"]{ background:transparent !important; color:var(--y-text) !important; }
.ymx-toolbar span:has(> [data-cy="searchDetailIcon"]){ background:var(--y-surface) !important; border:1px solid var(--y-border) !important; border-radius:999px !important; box-shadow:none !important; }
.ymx-toolbar span:has(> [data-cy="searchDetailIcon"]):focus-within{ border-color:var(--y-accent) !important; box-shadow:0 0 0 3px color-mix(in srgb,var(--y-accent) 18%,transparent) !important; }
.ymx-toolbar button{ border-radius:8px !important; transition:background .12s; }
.ymx-toolbar > ul:first-child li, .ymx-toolbar > ul:first-child button{ border:0 !important; background:transparent !important; }
.ymx-toolbar > ul:first-child button{ padding:4px 8px !important; color:var(--y-text-2) !important; }
.ymx-toolbar > ul:first-child button[title*="メニューを開く"]{ padding:4px 2px !important; }
.ymx-toolbar svg{ flex:none !important; }
.ymx-toolbar > ul:first-child button:hover{ background:var(--y-hover) !important; color:var(--y-text) !important; }

/* ---------- 主区域：卡片 ---------- */
.ymx-maincol{ background:var(--y-bg) !important; }
.ymx-listwrap{ background:transparent !important; padding:0 12px 12px 0 !important; box-sizing:border-box; }
.ymx-listcard{
  background:var(--y-surface) !important; border-radius:var(--y-radius) !important;
  box-shadow:var(--y-shadow) !important; border:1px solid var(--y-border) !important;
}
.ymx-splitter{ background:transparent !important; border:0 !important; }
.ymx-splitter:hover{ background:color-mix(in srgb,var(--y-accent) 25%,transparent) !important; }
[data-cy="mailPreviewArea"]{
  background:var(--y-surface) !important; border-radius:var(--y-radius) !important;
  box-shadow:var(--y-shadow) !important; border:1px solid var(--y-border) !important;
}
/* 往下读正文时，列表卡片停在当前邮件那一行，正文盖住后面的邮件（top 和 clip-path 由脚本计算） */
/* z-index 只要盖过下面的正文就行；写信界面（composeTab）是 z-index:3，不能比它高 */
.ymx-listcard.ymx-stick{ position:sticky !important; z-index:1; }
.ymx-listcard.ymx-stuck tr.ymx-sel{ box-shadow:0 1px 0 var(--y-border), 0 6px 14px -6px rgba(15,23,42,.25) !important; }
/* 注意：卡片上不能加 overflow:hidden。它们是 flex 子元素，加了以后最小高度变成 0，
   阅读区会被压扁、正文滚动不了。圆角靠内部背景透明来保证。 */
[data-cy="mailPreviewArea"] > article{ background:transparent !important; }

/* ---------- 邮件列表 ---------- */
.ymx-list, .ymx-list thead, .ymx-list tbody, .ymx-list tr{ background:transparent !important; }
.ymx-list thead tr, .ymx-list tr:has(> [data-cy="fromOrToTableHeader"]){
  background:var(--y-surface) !important; border-bottom:1px solid var(--y-border) !important;
}
.ymx-list td[data-cy$="TableHeader"]{ color:var(--y-muted) !important; font-size:12px !important; font-weight:600 !important; letter-spacing:.03em; background:transparent !important; border:0 !important; }
tr[data-cy="mailListItem"]{
  min-height:var(--y-row-h) !important; align-items:center;
  background:var(--y-read) !important; color:var(--y-text-2) !important;
  border-bottom:1px solid var(--y-border) !important; box-shadow:none !important;
  transition:background .1s ease;
}
tr[data-cy="mailListItem"] > td{ background:transparent !important; border:0 !important; align-self:stretch; display:flex; align-items:center; }
tr[data-cy="mailListItem"]:hover{ background:var(--y-hover) !important; box-shadow:none !important; }
tr[data-cy="mailListItem"].ymx-unread{ background:var(--y-unread) !important; }
tr[data-cy="mailListItem"].ymx-unread [data-cy="mailListFromOrTo"],
tr[data-cy="mailListItem"].ymx-unread [data-cy="mailListSubject"]{ color:var(--y-text) !important; font-weight:700 !important; }
tr[data-cy="mailListItem"].ymx-unread [data-cy="mailListDate"]{ color:var(--y-accent-ink) !important; font-weight:600; }
tr[data-cy="mailListItem"].ymx-unread::before{
  content:""; position:absolute; left:3px; top:50%; width:6px; height:6px; margin-top:-3px; border-radius:50%; background:var(--y-accent);
}
tr[data-cy="mailListItem"].ymx-sel,
tr[data-cy="mailListItem"]:has([data-cy="mailListCheckBoxInput"]:checked){ background:var(--y-accent-soft) !important; }
tr[data-cy="mailListItem"].ymx-sel::after{
  content:""; position:absolute; left:0; top:6px; bottom:6px; width:3px; border-radius:0 3px 3px 0; background:var(--y-accent);
}
[data-cy="mailListFromOrTo"]{ color:var(--y-text) !important; font-weight:500; font-size:13.5px !important; }
[data-cy="mailListSubject"]{ color:var(--y-text-2) !important; font-size:13.5px !important; }
[data-cy="mailListDate"]{ color:var(--y-muted) !important; font-size:12px !important; font-variant-numeric:tabular-nums; }
[data-cy="mailListStar"] svg{ transition:transform .15s; }
[data-cy="mailListStar"]:hover svg{ transform:scale(1.15); }

/* 发件人图标 → 圆形头像 */
html[data-ymx-avatars="on"] [data-cy="mailListCheckBox"] span[size],
html[data-ymx-avatars="on"] [data-cy="mailListCheckBox"] span[size] > *{ border-radius:50% !important; overflow:hidden; }
/* 文字头像：白字、加粗、居中（底色由脚本压暗到可读） */
[data-cy="mailListCheckBox"] span[size]:not(:has(img)){
  color:#fff !important; font-weight:700 !important; display:inline-flex !important;
  align-items:center !important; justify-content:center !important; line-height:1 !important; text-align:center;
}
/* 选中行的日期：淡色字在强调色底上不够清楚 */
tr[data-cy="mailListItem"].ymx-sel [data-cy="mailListDate"]{ color:var(--y-text-2) !important; }
/* 头像后面的复选框外框：平时隐藏，悬停或勾选时才显示 */
[data-cy="mailListCheckBox"] > div > span:first-child{ border-radius:7px !important; transition:border-color .12s, background .12s; }
html[data-ymx-avatars="on"] tr[data-cy="mailListItem"] [data-cy="mailListCheckBox"]:has(span[size]) > div > span:first-child{ border-color:transparent !important; background:transparent !important; }
html[data-ymx-avatars="on"] tr[data-cy="mailListItem"] [data-cy="mailListCheckBox"]:has(span[size]):hover > div > span:first-child{ border-color:var(--y-border) !important; background:var(--y-surface) !important; }

/* ---------- 阅读区 ---------- */
[data-cy="mailPreviewArea"] header{ background:transparent !important; border-color:var(--y-border) !important; padding-top:8px; }
[data-cy="detailSubject"]{ font-size:20px !important; line-height:1.4 !important; font-weight:700 !important; color:var(--y-text) !important; }
[data-cy="detailSubject"] span{ font-size:inherit !important; font-weight:inherit !important; color:inherit !important; }
[data-cy="mailPreviewArea"] dt{ color:var(--y-muted) !important; }
[data-cy="textMail"]{ color:var(--y-text) !important; font-size:14px; line-height:1.8 !important; background:transparent !important; }
[data-cy="textMail"] pre, [data-cy="textMail"] *{ font-family:var(--y-font) !important; }
[data-cy="mailPreviewArea"] iframe:not([id*="Yads"]){ border-radius:10px; background:#fff; }


/* ---------- 新图标 ---------- */
html[data-ymx-icons="on"] .ymx-orig-icon{ display:none !important; }
html[data-ymx-icons="on"] [data-ymx-icon]::before{
  content:""; display:inline-block; flex:none; vertical-align:middle;
  width:var(--ymx-ic,18px); height:var(--ymx-ic,18px); margin-right:var(--ymx-icm,0);
  background-color:currentColor;
  -webkit-mask:var(--ymx-mask) center/contain no-repeat; mask:var(--ymx-mask) center/contain no-repeat;
}
html[data-ymx-icons="on"] button[data-ymx-icon]{ display:inline-flex !important; align-items:center; justify-content:center; }
html[data-ymx-icons="on"] [data-cy="composeButton"][data-ymx-icon]::before{ margin-right:8px; width:18px; height:18px; }
html[data-ymx-icons="on"] .ymx-sidebar li > label[data-ymx-icon="main"]::before,
html[data-ymx-icons="on"] .ymx-sidebar li > label[data-ymx-icon="promo"]::before{ width:15px; height:15px; margin-left:18px; margin-right:9px; opacity:.85; }
html[data-ymx-icons="on"] .ymx-toolbar [data-ymx-icon="layout"]::before{ margin-right:4px; }

/* ---------- 工具栏按钮 ---------- */
.ymx-toolbar > ul:first-child{ display:flex !important; align-items:center; gap:2px; }
.ymx-toolbar > ul:first-child > li{ padding:0 !important; margin:0 !important; height:auto !important; display:flex !important; align-items:center; }
.ymx-toolbar > ul:first-child > li::before, .ymx-toolbar > ul:first-child > li::after{ display:none !important; }
.ymx-toolbar button.ymx-tbtn{
  display:inline-flex !important; align-items:center !important; gap:6px; height:32px !important;
  padding:0 10px !important; border-radius:8px !important; font-size:13px !important; line-height:1 !important;
  color:var(--y-text-2) !important; white-space:nowrap;
}
.ymx-toolbar button.ymx-tbtn:hover{ background:var(--y-hover) !important; color:var(--y-text) !important; }
.ymx-toolbar button.ymx-tbtn svg{ width:10px !important; height:10px !important; margin:0 !important; opacity:.7; }
html[data-ymx-icons="on"] .ymx-toolbar button.ymx-tbtn::before{ width:16px; height:16px; margin:0; }
/* 返信 + ▼ 合成一个分段按钮 */
.ymx-toolbar > ul:first-child > li.ymx-split{ border:1px solid var(--y-border) !important; border-radius:9px !important; background:var(--y-surface) !important; margin-right:6px !important; overflow:hidden; }
.ymx-toolbar > ul:first-child > li.ymx-split > button{ border-radius:0 !important; height:30px !important; }
.ymx-toolbar > ul:first-child > li.ymx-split > button.ymx-caret{
  width:28px !important; padding:0 !important; border-left:1px solid var(--y-border) !important;
  display:inline-flex !important; align-items:center; justify-content:center; color:var(--y-text-2) !important;
}
.ymx-toolbar > ul:first-child > li.ymx-split > button.ymx-caret:hover{ background:var(--y-hover) !important; }
.ymx-toolbar > ul:first-child > li.ymx-split > button.ymx-caret svg{ width:10px !important; height:10px !important; }

/* ---------- 下拉菜单 ---------- */
.ReactModal__Content.ymx-menu{
  padding:6px !important; min-width:220px !important; border-radius:12px !important;
  border:1px solid var(--y-border) !important; background:var(--y-surface) !important;
  box-shadow:0 10px 30px rgba(15,23,42,.14), 0 2px 6px rgba(15,23,42,.06) !important;
}
.ymx-menu .ymx-menu-group{ border:0 !important; margin:0 !important; padding:0 !important; }
.ymx-menu .ymx-menu-group + .ymx-menu-group,
.ymx-menu .ymx-menu-group ~ .ymx-menu-group{ border-top:1px solid var(--y-border) !important; margin-top:6px !important; padding-top:6px !important; }
.ymx-menu .ymx-menu-item{
  display:flex !important; align-items:center !important; gap:10px; min-height:34px !important; height:auto !important;
  padding:0 10px !important; border-radius:8px !important; color:var(--y-text) !important; cursor:pointer;
  background:transparent !important; box-sizing:border-box;
}
.ymx-menu .ymx-menu-item > span:first-of-type{ flex:1 1 auto; font-size:13.5px !important; color:inherit !important; line-height:1.3 !important; display:flex; align-items:center; gap:6px; }
.ymx-menu .ymx-menu-item:hover{ background:var(--y-hover) !important; }
.ymx-menu .ymx-menu-item:active{ background:var(--y-accent-soft) !important; }
.ymx-menu .ymx-menu-item:focus-visible{ outline:2px solid var(--y-accent) !important; outline-offset:-2px; }
html[data-ymx-icons="on"] .ymx-menu .ymx-menu-item::before{ width:16px; height:16px; margin:0; color:var(--y-text-2); background-color:var(--y-text-2); }
html[data-ymx-icons="on"] .ymx-menu .ymx-menu-item[data-ymx-icon="blank"]::before{ background-color:transparent; }
.ymx-menu .ymx-kbd{
  flex:none; margin-left:16px; padding:3px 6px; min-width:12px; text-align:center;
  font:600 11px/1 ui-monospace,"SFMono-Regular",Consolas,monospace !important;
  color:var(--y-muted) !important; background:var(--y-surface-2) !important;
  border:1px solid var(--y-border) !important; border-radius:5px; white-space:nowrap;
}

/* ---------- 写信 / 回信的标签栏 ---------- */
[data-cy="composeTab"] > ul > li{
  display:inline-flex !important; align-items:center !important; gap:8px; height:32px !important;
  padding:0 6px 0 12px !important; border-radius:10px 10px 0 0 !important;
  background:var(--y-surface) !important; border:1px solid var(--y-border) !important; border-bottom:0 !important;
  font-weight:600; color:var(--y-text) !important; box-sizing:border-box;
}
[data-cy="composeTabCloseButton"]{
  width:24px !important; height:24px !important; flex:none; padding:0 !important; margin:0 !important;
  display:inline-flex !important; align-items:center !important; justify-content:center !important;
  border-radius:7px !important; background:var(--y-hover) !important; color:var(--y-text-2) !important;
  border:1px solid var(--y-border) !important; cursor:pointer; transition:background .12s, color .12s;
}
[data-cy="composeTabCloseButton"] svg{ width:12px !important; height:12px !important; }
[data-cy="composeTabCloseButton"] svg, [data-cy="composeTabCloseButton"] svg *{ fill:currentColor !important; }
[data-cy="composeTabCloseButton"]:hover{ background:#e5484d !important; border-color:#e5484d !important; color:#fff !important; }
[data-cy="composeTabCloseButton"]:focus-visible{ outline:2px solid var(--y-accent) !important; outline-offset:1px; }

/* ---------- 弹窗 ---------- */
html[data-ymx-theme="dark"] .ReactModal__Content{ background:var(--y-surface) !important; border-color:var(--y-border) !important; color:var(--y-text); }
.ReactModal__Content{ border-radius:12px !important; box-shadow:0 12px 40px rgba(0,0,0,.18) !important; }
.ReactModal__Content[aria-label]{ border-radius:16px !important; }
.ReactModal__Content[aria-label] button{ border-radius:8px !important; }
/* 「移動」等对话框里的文件夹列表 */
.ReactModal__Content label:has(> span > input[type="radio"]){
  display:flex !important; align-items:center !important; gap:10px; min-height:36px; height:auto !important;
  padding:0 10px !important; margin:1px 0; border-radius:8px; cursor:pointer; box-sizing:border-box; color:var(--y-text) !important;
}
.ReactModal__Content label:has(> span > input[type="radio"]):hover{ background:var(--y-hover) !important; }
.ReactModal__Content label:has(> span > input[type="radio"]:checked){ background:var(--y-accent-soft) !important; }
.ReactModal__Content label:has(> span > input[type="radio"]:checked) *{ color:var(--y-accent-ink) !important; font-weight:600; }
.ReactModal__Content label:has(> span > input[type="radio"]:focus-visible){ outline:2px solid var(--y-accent); outline-offset:-2px; }
html[data-ymx-icons="on"] .ReactModal__Content label > span:has(> input[type="radio"]){
  width:18px !important; height:18px !important; flex:none; background-color:var(--y-text-2);
  --ymx-mask:${FOLDER_MASK};
  -webkit-mask:var(--ymx-mask) center/contain no-repeat; mask:var(--ymx-mask) center/contain no-repeat;
}
html[data-ymx-icons="on"] .ReactModal__Content label:has(> span > input[type="radio"]:checked) > span:first-child{ background-color:var(--y-accent-ink); }
html[data-ymx-icons="on"] .ReactModal__Content label > span:has(> input[type="radio"]) > span{ display:none !important; }
.ReactModal__Content div:has(> div > label > span > input[type="radio"]){ border-radius:10px !important; border-color:var(--y-border) !important; }
[data-cy="modalMoveButton"]{ background:var(--y-accent) !important; color:#fff !important; border:0 !important; font-weight:600 !important; padding:0 18px !important; min-height:34px; }
[data-cy="modalMoveButton"]:hover:not(:disabled){ filter:brightness(1.08); }
[data-cy="modalMoveButton"]:disabled{ background:var(--y-hover) !important; color:var(--y-muted) !important; }

/* ---------- 设置面板 ---------- */
#ymx-gear{
  display:inline-grid; place-items:center; width:30px; height:30px; border-radius:50%;
  border:1px solid var(--y-border); background:var(--y-surface-2); color:var(--y-text-2); cursor:pointer; padding:0; flex:none;
}
#ymx-gear:hover{ color:var(--y-accent-ink); border-color:var(--y-accent); }
#ymx-gear svg{ width:16px; height:16px; }
#ymx-panel{
  position:fixed; top:60px; right:16px; z-index:2147483000; width:320px; box-sizing:border-box;
  background:var(--y-surface); color:var(--y-text); border:1px solid var(--y-border); border-radius:16px;
  box-shadow:0 12px 40px rgba(0,0,0,.18); padding:16px 18px 14px; font:13px/1.5 var(--y-font);
}
#ymx-panel[hidden]{ display:none; }
#ymx-panel h3{ margin:0 0 12px; font-size:15px; font-weight:700; display:flex; justify-content:space-between; align-items:center; }
#ymx-panel h3 button{ border:0; background:none; color:var(--y-muted); font-size:18px; cursor:pointer; line-height:1; padding:2px 4px; }
#ymx-panel .ymx-row{ margin:0 0 14px; }
#ymx-panel .ymx-lbl{ font-size:12px; color:var(--y-muted); margin-bottom:6px; font-weight:600; }
#ymx-panel .ymx-seg{ display:flex; background:var(--y-hover); border-radius:10px; padding:3px; gap:2px; }
#ymx-panel .ymx-seg button{ flex:1 1 0; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; border:0; background:transparent; color:var(--y-text-2); border-radius:8px; padding:6px 4px; cursor:pointer; font:inherit; font-size:12px; }
#ymx-panel .ymx-seg button[aria-pressed="true"]{ background:var(--y-surface); color:var(--y-text); font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.1); }
#ymx-panel .ymx-sw{ display:flex; gap:10px; }
#ymx-panel .ymx-sw button{ width:26px; height:26px; border-radius:50%; border:2px solid transparent; cursor:pointer; padding:0; outline-offset:2px; }
#ymx-panel .ymx-sw button[aria-pressed="true"]{ outline:2px solid var(--y-text); }
#ymx-panel .ymx-tg{ display:flex; align-items:center; justify-content:space-between; padding:7px 0; cursor:pointer; }
#ymx-panel .ymx-tg input{ appearance:none; width:34px; height:20px; border-radius:20px; background:var(--y-border); position:relative; cursor:pointer; transition:background .15s; margin:0; flex:none; }
#ymx-panel .ymx-tg input::after{ content:""; position:absolute; top:2px; left:2px; width:16px; height:16px; border-radius:50%; background:#fff; transition:transform .15s; box-shadow:0 1px 2px rgba(0,0,0,.2); }
#ymx-panel .ymx-tg input:checked{ background:var(--y-accent); }
#ymx-panel .ymx-tg input:checked::after{ transform:translateX(14px); }
#ymx-panel select{ width:100%; padding:6px 8px; border-radius:8px; border:1px solid var(--y-border); background:var(--y-surface-2); color:var(--y-text); font:inherit; }
#ymx-panel .ymx-foot{ display:flex; justify-content:flex-end; border-top:1px solid var(--y-border); padding-top:10px; margin-top:4px; }
#ymx-panel .ymx-foot button{ border:0; background:none; color:var(--y-muted); cursor:pointer; font:inherit; font-size:12px; }
#ymx-panel .ymx-foot button:hover{ color:var(--y-accent-ink); }
`;

  /* ------------------------------------------------------------------ */
  /* 应用设置                                                             */
  /* ------------------------------------------------------------------ */
  const root = document.documentElement;
  const applySettings = () => {
    root.dataset.ymxTheme = isDark() ? 'dark' : 'light';
    root.dataset.ymxDensity = settings.density;
    root.dataset.ymxAds = settings.hideAds ? 'hide' : 'show';
    root.dataset.ymxPromo = settings.hidePromo ? 'hide' : 'show';
    root.dataset.ymxAvatars = settings.avatars ? 'on' : 'off';
    root.dataset.ymxIcons = settings.icons ? 'on' : 'off';
    root.style.setProperty('--y-accent', ACCENTS[settings.accent]);
  };

  const injectBase = () => {
    let el = document.getElementById('ymx-base');
    if (!el) {
      el = document.createElement('style');
      el.id = 'ymx-base';
      el.textContent = CSS + '\n' + ICON_CSS;
    }
    (document.head || document.documentElement).appendChild(el);
  };

  applySettings();
  injectBase();

  /* ------------------------------------------------------------------ */
  /* 给页面元素打上稳定的类名                                              */
  /* ------------------------------------------------------------------ */
  const parseRgb = (s) => {
    const m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:\s*[,/]\s*([\d.]+))?/.exec(s || '');
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] };
  };
  // 元素在 Yahoo 原样式里的背景色
  const originalBg = (el) => {
    for (const c of el.classList) {
      const v = classBg.get(c);
      if (v) return parseRgb(v);
    }
    return null;
  };
  // Yahoo 用淡红/粉色表示“选中”
  const isReddish = (c) => c && c.a > 0 && c.r - c.g >= 12 && c.r - c.b >= 12;

  const mark = (el, cls) => { if (el && !el.classList.contains(cls)) el.classList.add(cls); };
  const toggle = (el, cls, on) => { if (el && el.classList.contains(cls) !== on) el.classList.toggle(cls, on); };

  const RAIL_W = 56; // 侧栏收起后的图标栏宽度，和 CSS 一致
  const tagLayout = () => {
    // 侧栏收起时没有 #switchTab，React 还会重写 className，所以每次按「メール作成」的外层重新找
    const tab = document.getElementById('switchTab');
    const anchor = tab || document.querySelector('[data-cy="mailCompose"]');
    if (anchor) {
      const sb = anchor.parentElement;
      mark(sb, 'ymx-sidebar');
      mark(sb && sb.parentElement, 'ymx-sidebar-outer');
      toggle(sb, 'ymx-collapsed', !tab);
    }
    const mainArea = document.querySelector('.mainArea');
    const outer = document.querySelector('.ymx-sidebar-outer');
    if (mainArea && outer) {
      // 收起状态下悬停/点文件夹会临时展开成浮层：Yahoo 给正文区 margin-left = 32 - 240。
      // 我们的图标栏是 56px，按实际宽度重新算，避免正文区钻到浮层下面
      const ow = outer.getBoundingClientRect().width;
      const fly = !!tab && ow > RAIL_W + 8 && mainArea.getBoundingClientRect().left < outer.getBoundingClientRect().right - 4;
      toggle(outer, 'ymx-fly', fly);
      toggle(mainArea, 'ymx-flyover', fly);
      const mv = `${Math.round(RAIL_W - ow)}px`;
      if (fly && mainArea.style.getPropertyValue('--ymx-fly-ml') !== mv) mainArea.style.setProperty('--ymx-fly-ml', mv);
    }
    if (mainArea) {
      mark(mainArea.firstElementChild, 'ymx-toolbar');
      const mc = mainArea.querySelector(':scope > .mainColumn');
      mark(mc, 'ymx-maincol');
      if (mc) mark(mc.firstElementChild, 'ymx-listwrap');
      const sub = mainArea.closest('[role="main"]');
      if (sub) mark(sub.firstElementChild, 'ymx-subbar');
    }
    const firstRow = document.querySelector('tr[data-cy="mailListItem"]') ||
      document.querySelector('[data-cy="fromOrToTableHeader"]');
    if (firstRow) {
      const table = firstRow.closest('table');
      mark(table, 'ymx-list');
      // 列表外层卡片：表格所在的、和预览区同级的那个容器
      const preview = document.querySelector('[data-cy="mailPreviewArea"]');
      let card = table;
      while (card && card.parentElement && !(preview && card.parentElement.contains(preview))) card = card.parentElement;
      if (card && card !== table && preview && card.parentElement === preview.parentElement) mark(card, 'ymx-listcard');
      else if (table && table.parentElement) mark(table.parentElement, 'ymx-listcard');
      if (preview) mark(preview.previousElementSibling, 'ymx-splitter');
    } else {
      const preview = document.querySelector('[data-cy="mailPreviewArea"]');
      if (preview) mark(preview.previousElementSibling, 'ymx-splitter');
    }
  };


  // host：放新图标的元素；svg：要替换掉的原图标
  // svg 为 null 时只加新图标（用于原来只有文字的按钮、菜单项）
  const setIcon = (host, svg, name) => {
    if (!host || !(name in ICONS)) return;
    if (host.dataset.ymxIcon !== name) {
      if (svg) {
        const w = svg.getAttribute('width') || svg.getBoundingClientRect().width || 18;
        host.style.setProperty('--ymx-ic', `${parseFloat(w)}px`);
      }
      host.dataset.ymxIcon = name;
    }
    // 图标和文字的间距跟着原图标走（侧栏收起/展开时 Yahoo 会改这个 margin）
    if (svg) {
      const mr = getComputedStyle(svg).marginRight || '0px';
      if (host.style.getPropertyValue('--ymx-icm') !== mr) host.style.setProperty('--ymx-icm', mr);
    }
    if (svg && !svg.classList.contains('ymx-orig-icon')) svg.classList.add('ymx-orig-icon');
  };

  // 工具栏上只有文字的按钮
  const TOOLBAR_TEXT_ICON = { 返信: 'reply', 移動: 'move', 削除: 'trash', 報告: 'flag', 印刷: 'printer', その他: 'more' };
  // 下拉菜单项（按文字开头匹配）
  const MENU_ICON = [
    ['全員に返信', 'replyAll'], ['返信', 'reply'],
    ['添付ファイルとして転送', 'attach'], ['そのまま転送', 'forward'], ['転送', 'forward'],
    ['開く', 'open'], ['印刷', 'printer'],
    ['既読にする', 'mailOpen'], ['未読にする', 'mailDot'],
    ['スター追加', 'star'], ['スター削除', 'starOff'],
    ['AIなりすまし判定', 'shieldCheck'], ['認証情報を表示', 'badge'],
    ['詳細ヘッダーを表示', 'list'], ['メールのソースを表示', 'code'], ['エンコード', 'type'],
    ['キーボードショートカット', 'keyboard'], ['メール配信を解除', 'bellOff'],
    ['Fromアドレスを受信拒否', 'ban'], ['Fromアドレスを連絡先に登録', 'userPlus'],
    ['Fromアドレスを条件にフィルタ', 'filter'], ['カレンダーに登録', 'calendar'],
    ['迷惑メール報告', 'spam'], ['迷惑メールではない', 'inbox'], ['削除', 'trash'], ['移動', 'move'],
  ];
  const SHORTCUT_RE = /^(?:(?:Shift|Ctrl|Alt|Enter|Esc|Del|Delete|Tab|[A-Z0-9#!/?])(?:\s*\+\s*)?)+$/;

  // 下拉菜单（ReactModal，没有 aria-label）：加样式类、图标和快捷键样式
  const tagMenus = () => {
    document.querySelectorAll('.ReactModal__Content').forEach((m) => {
      const items = m.querySelectorAll('div[tabindex="0"]');
      if (!items.length || m.getAttribute('aria-label')) return;
      mark(m, 'ymx-menu');
      const groups = new Set();
      let anyIcon = false;
      const plan = [];
      items.forEach((it) => {
        groups.add(it.parentElement);
        const spans = [...it.children].filter((c) => c.tagName === 'SPAN');
        const label = (spans[0] ? spans[0].textContent : it.textContent).trim();
        const hit = MENU_ICON.find(([k]) => label.startsWith(k));
        if (hit) anyIcon = true;
        plan.push([it, hit ? hit[1] : 'blank']);
        mark(it, 'ymx-menu-item');
        const last = spans[spans.length - 1];
        if (spans.length > 1 && last && SHORTCUT_RE.test(last.textContent.trim())) mark(last, 'ymx-kbd');
      });
      groups.forEach((g) => mark(g, 'ymx-menu-group'));
      // 同一个菜单里只要有一项能配上图标，其余项留出同样的空位，保证文字对齐
      if (anyIcon && settings.icons) plan.forEach(([it, name]) => setIcon(it, null, name));
    });
  };

  const SYSTEM_FOLDER_ICON = { 1: 'inbox', 11: 'star', 3: 'draft', 2: 'sent', 6: 'spam', 4: 'trash' };
  const BUTTON_ICON = [
    [/新着メール確認/, 'refresh'],
    [/メニューを開く/, 'kebab'],
    [/空にする/, 'sweep'],
    [/フォルダー作成/, 'plus'],
  ];

  const tagIcons = () => {
    if (!settings.icons) return;
    const sb = document.querySelector('.ymx-sidebar');
    if (sb) {
      sb.querySelectorAll('li > label').forEach((lbl) => {
        const svg = lbl.querySelector(':scope > svg');
        if (!svg) return;
        const cy = lbl.dataset.cy;
        let name = null;
        if (cy === 'systemFolderLabel') name = SYSTEM_FOLDER_ICON[lbl.dataset.cyIdentifier] || 'folder';
        else if (cy === 'personalFolderLabel') name = 'folder';
        else if (!cy) {
          const title = lbl.closest('li').getAttribute('title') || lbl.textContent || '';
          name = /プロモーション/.test(title) ? 'promo' : 'main';
        }
        if (name) setIcon(lbl, svg, name);
      });
      sb.querySelectorAll('button[title]').forEach((b) => {
        const svg = b.querySelector(':scope > svg');
        if (!svg) return;
        const hit = BUTTON_ICON.find(([re]) => re.test(b.title));
        if (hit) setIcon(b, svg, hit[1]);
      });
      // 收起时个人文件夹只剩一个直接放在 li 里的图标
      sb.querySelectorAll('li > svg:not(.ymx-orig-icon)').forEach((svg) => setIcon(svg.parentElement, svg, 'folder'));
      const comp = sb.querySelector('[data-cy="composeButton"]');
      if (comp) setIcon(comp, comp.querySelector(':scope > svg'), 'pencil');
    }
    const tb = document.querySelector('.ymx-toolbar');
    if (tb) {
      const ul = tb.querySelector(':scope > ul');
      if (ul) {
        ul.querySelectorAll('button').forEach((btn) => {
          const name = TOOLBAR_TEXT_ICON[btn.textContent.trim()];
          if (name) { setIcon(btn, null, name); mark(btn, 'ymx-tbtn'); }
        });
        const caret = ul.querySelector('button[title="返信・転送メニューを開く"]');
        if (caret) { mark(caret, 'ymx-caret'); mark(caret.parentElement, 'ymx-split'); }
      }
      tb.querySelectorAll('button[title="設定"], button[title="表示メニューを開く"]').forEach((b) => {
        const svg = b.querySelector('svg');
        // 只换主图标，右上角的小红点（另一个 svg）保留
        setIcon(b, svg, b.title === '設定' ? 'gear' : 'layout');
      });
    }
  };

  // HTML 邮件（同源 iframe）：没有明确指定颜色的文字，如果和背景几乎同色（对比度 < 3），
  // 改成黑或白里更清楚的那个。只改继承来的颜色，发件人写在元素上的颜色不动。
  const rescueMailText = (frame) => {
    let doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.body || doc.readyState === 'loading') return;
    if (doc.body.dataset.ymxRescued) return;
    doc.body.dataset.ymxRescued = '1';
    const win = doc.defaultView;
    const bgOf = (el) => {
      for (; el && el.nodeType === 1; el = el.parentElement) {
        const c = parseRgb(win.getComputedStyle(el).backgroundColor);
        if (c && c.a > 0.5) return [c.r, c.g, c.b];
      }
      return [255, 255, 255];
    };
    const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const hasOwnColor = (el) => /(^|;)\s*color\s*:/i.test(el.getAttribute('style') || '') || el.hasAttribute('color');
    doc.body.querySelectorAll('*').forEach((el) => {
      if (hasOwnColor(el)) return;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!hasText) return;
      const c = parseRgb(win.getComputedStyle(el).color);
      if (!c) return;
      const fg = [c.r, c.g, c.b];
      const bg = bgOf(el);
      if (ratio(fg, bg) >= 3) return;
      const best = ratio([255, 255, 255], bg) >= ratio([17, 17, 17], bg) ? '#ffffff' : '#111111';
      el.style.setProperty('color', best, 'important');
    });
  };

  // 文字头像：白字在浅色底上看不清，按原色相把底色压暗到对比度 ≥ 4.5
  const fixAvatar = (row) => {
    const av = row.querySelector('[data-cy="mailListCheckBox"] span[size]:not(:has(img))');
    if (!av || av.dataset.ymxAv) return;
    av.dataset.ymxAv = '1';
    const c = parseRgb(getComputedStyle(av).backgroundColor);
    if (!c || c.a === 0) return;
    let rgb = [c.r, c.g, c.b];
    if (contrastWithWhite(rgb) >= 4.5) return;
    const [hh, ss] = rgbToHsl(...rgb);
    let ll = rgbToHsl(...rgb)[2];
    while (ll > 0.05 && contrastWithWhite(rgb) < 4.5) { ll -= 0.02; rgb = hslToRgb(hh, ss, ll); }
    av.style.setProperty('background-color', fmt(rgb), 'important');
  };
  // 配色重新生成后，头像要按新底色重新计算
  const resetAvatars = () => {
    document.querySelectorAll('[data-ymx-av]').forEach((av) => {
      av.style.removeProperty('background-color');
      delete av.dataset.ymxAv;
    });
  };

  const tagStates = () => {
    document.querySelectorAll('tr[data-cy="mailListItem"]').forEach((row) => {
      const bg = originalBg(row);
      const sel = isReddish(bg);
      let unread = false;
      if (!sel && bg) unread = bg.r >= 252 && bg.g >= 252 && bg.b >= 252;
      // 兜底：主题文字在原样式里就是粗体
      if (!unread) {
        const sub = row.querySelector('[data-cy="mailListSubject"]');
        for (const el of sub ? [sub, sub.parentElement] : []) {
          for (const c of el.classList) {
            const fw = classFw.get(c);
            if (fw && (fw === 'bold' || parseInt(fw, 10) >= 600)) unread = true;
          }
        }
      }
      fixAvatar(row);
      toggle(row, 'ymx-sel', sel);
      toggle(row, 'ymx-unread', unread && !sel);
    });
    document.querySelectorAll('.ymx-sidebar li > label:not([data-cy="mailAddressLabel"])').forEach((lbl) => {
      const li = lbl.parentElement;
      mark(li, 'ymx-folder');
      toggle(li, 'ymx-active', isReddish(originalBg(li)));
    });
  };


  /* ------------------------------------------------------------------ */
  /* 阅读时固定当前邮件行                                                  */
  /* ------------------------------------------------------------------ */
  // 「プレビュー：下（スクロール）」模式下，列表和正文在同一个滚动容器里。
  // 列表卡片设成 sticky，top 取负值：往下滚时卡片上移，当前邮件那一行到顶就停住。
  // 同时按正文顶部的位置，用 clip-path 实时裁掉卡片下半部分，
  // 看起来就是正文往上推、逐行盖住后面的邮件，一直顶到当前邮件那一行下边。
  // clip-path 不影响布局，被裁掉的部分也不再响应点击。
  const sticky = { scroller: null, inner: null, card: null, row: null };
  const isScrollable = (el) => /^(auto|scroll)$/.test(getComputedStyle(el).overflowY);

  const unstick = () => {
    const c = sticky.card;
    if (c) {
      c.classList.remove('ymx-stick', 'ymx-stuck');
      c.style.removeProperty('top');
      c.style.removeProperty('clip-path');
    }
  };

  const updateSticky = () => {
    const { card, row } = sticky;
    if (!card || !row || !row.isConnected || !card.isConnected) return;
    const preview = document.querySelector('[data-cy="mailPreviewArea"]');
    if (!preview) return;
    const cr = card.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    // 当前行在卡片里的位置（列表内部滚动时会变）
    const offset = clamp(rr.top - cr.top, 0, Math.max(0, cr.height - rr.height));
    card.style.setProperty('top', `${-Math.round(offset)}px`, 'important');
    card.classList.add('ymx-stick');
    // 正文顶部以下的部分裁掉，但最多裁到当前行的下边
    const limit = Math.max(preview.getBoundingClientRect().top, rr.bottom);
    const cut = Math.max(0, cr.bottom - limit);
    if (cut > 0.5) card.style.setProperty('clip-path', `inset(0 -40px ${Math.round(cut)}px -40px)`, 'important');
    else card.style.removeProperty('clip-path');
    toggle(card, 'ymx-stuck', cut > 0.5);
  };

  const listen = (key, el) => {
    if (sticky[key] === el) return;
    if (sticky[key]) sticky[key].removeEventListener('scroll', updateSticky);
    if (el) el.addEventListener('scroll', updateSticky, { passive: true });
    sticky[key] = el;
  };

  const ensureSticky = () => {
    const card = document.querySelector('.ymx-listcard');
    const preview = document.querySelector('[data-cy="mailPreviewArea"]');
    const row = document.querySelector('tr[data-cy="mailListItem"].ymx-sel');
    let S = card && card.parentElement;
    while (S && S !== document.body && !isScrollable(S)) S = S.parentElement;
    const ok = settings.stickyRow && card && preview && row && S && S !== document.body && S.contains(preview) &&
      // 「右」模式（预览在列表旁边）不处理
      preview.getBoundingClientRect().left < card.getBoundingClientRect().right - 2;
    if (!ok) {
      unstick();
      sticky.row = null;
      return;
    }
    if (card !== sticky.card) { unstick(); sticky.card = card; }
    listen('scroller', S);
    // 列表自己的滚动容器：在里面滚动时当前行的位置会变
    let inner = row.parentElement;
    while (inner && inner !== card && !isScrollable(inner)) inner = inner.parentElement;
    listen('inner', inner && inner !== card ? inner : null);
    sticky.row = row;
    updateSticky();
  };

  /* ------------------------------------------------------------------ */
  /* 设置面板                                                             */
  /* ------------------------------------------------------------------ */
  const GEAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids) if (k != null) el.append(k);
    return el;
  };

  let panel = null;
  const update = (patch) => {
    Object.assign(settings, patch);
    save();
    applySettings();
    buildRemap();
    resetAvatars();
    schedule();
    if (panel && !panel.hidden) renderPanel();
  };

  const seg = (key, options) => h('div', { class: 'ymx-seg', role: 'group' },
    ...options.map((v) => h('button', {
      type: 'button', 'aria-pressed': String(settings[key] === v), onclick: () => update({ [key]: v }),
    }, t(v))));

  const toggleRow = (key) => {
    const input = h('input', { type: 'checkbox', onchange: (e) => update({ [key]: e.target.checked }) });
    input.checked = !!settings[key];
    return h('label', { class: 'ymx-tg' }, h('span', null, t(key)), input);
  };

  const renderPanel = () => {
    if (!panel) {
      panel = h('div', { id: 'ymx-panel', role: 'dialog', hidden: true });
      document.body.appendChild(panel);
      document.addEventListener('mousedown', (e) => {
        if (panel.hidden) return;
        if (panel.contains(e.target) || (e.target.closest && e.target.closest('#ymx-gear'))) return;
        panel.hidden = true;
      }, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) panel.hidden = true; });
    }
    const langSel = h('select', { onchange: (e) => update({ lang: e.target.value }) },
      ...[['ja', '日本語'], ['zh', '中文'], ['en', 'English'], ['browser', t('browserLang')]].map(([v, l]) => {
        const o = h('option', { value: v }, l);
        if (settings.lang === v) o.selected = true;
        return o;
      }));
    panel.replaceChildren(
      h('h3', null, t('title'), h('button', { type: 'button', title: t('close'), 'aria-label': t('close'), onclick: () => { panel.hidden = true; } }, '×')),
      h('div', { class: 'ymx-row' }, h('div', { class: 'ymx-lbl' }, t('theme')), seg('theme', ['auto', 'light', 'dark'])),
      h('div', { class: 'ymx-row' }, h('div', { class: 'ymx-lbl' }, t('accent')),
        h('div', { class: 'ymx-sw' }, ...Object.entries(ACCENTS).map(([k, c]) => h('button', {
          type: 'button', title: k, 'aria-label': k, 'aria-pressed': String(settings.accent === k),
          style: `background:${c}`, onclick: () => update({ accent: k }),
        })))),
      h('div', { class: 'ymx-row' }, h('div', { class: 'ymx-lbl' }, t('density')), seg('density', ['comfy', 'compact'])),
      h('div', { class: 'ymx-row' }, toggleRow('hideAds'), toggleRow('hidePromo'), toggleRow('avatars'), toggleRow('icons'), toggleRow('stickyRow')),
      h('div', { class: 'ymx-row' }, h('div', { class: 'ymx-lbl' }, t('lang')), langSel),
      h('div', { class: 'ymx-foot' }, h('button', { type: 'button', onclick: () => update(Object.assign({}, DEFAULTS)) }, t('reset'))),
    );
  };

  const openPanel = () => {
    renderPanel();
    panel.hidden = !panel.hidden;
  };

  // 把「カレンダー」链接搬到顶栏，省掉一整行
  const moveCalendar = () => {
    const sub = document.querySelector('.ymx-subbar');
    const box = document.getElementById('mhLinkBox');
    if (!sub || !box || sub.classList.contains('ymx-moved')) return;
    const a = sub.querySelector('a[href*="calendar.yahoo.co.jp"]');
    if (!a) return;
    if (!document.getElementById('ymx-cal')) {
      const li = h('li', { id: 'ymx-cal' }, h('a', { href: a.href, target: '_blank', rel: 'noopener noreferrer' }, a.textContent.trim()));
      box.insertBefore(li, box.firstChild);
    }
    sub.classList.add('ymx-moved');
  };

  // 用户名长度不同，外形不同；被截断时用 title 显示全名
  const tagUserName = () => {
    const u = document.getElementById('mhUserName');
    if (!u) return;
    const name = (u.textContent || '').trim();
    const short = [...name].length <= 2;
    if (short !== u.hasAttribute('data-ymx-short')) u.toggleAttribute('data-ymx-short', short);
    if (name && !u.title) u.title = name;
  };

  const ensureGear = () => {
    moveCalendar();
    tagUserName();
    if (document.getElementById('ymx-gear')) return;
    const host = document.getElementById('mhSearchLink');
    if (!host) return;
    const btn = h('button', { id: 'ymx-gear', type: 'button', title: t('open'), 'aria-label': t('open'), onclick: openPanel });
    btn.innerHTML = GEAR_SVG;
    host.appendChild(btn);
  };

  if (typeof GM_registerMenuCommand === 'function') {
    try { GM_registerMenuCommand(t('menu'), openPanel); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ */
  /* 运行                                                                 */
  /* ------------------------------------------------------------------ */
  let scheduled = false;
  const tick = () => {
    scheduled = false;
    const n = countRules();
    if (n !== ruleCount) { ruleCount = n; buildRemap(); resetAvatars(); }
    tagLayout();
    tagStates();
    tagIcons();
    tagMenus();
    ensureSticky();
    document.querySelectorAll('iframe[data-cy="htmlMail"]').forEach((f) => {
      rescueMailText(f);
      if (!f.dataset.ymxLoad) { f.dataset.ymxLoad = '1'; f.addEventListener('load', () => rescueMailText(f)); }
    });
    ensureGear();
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(tick);
  };

  const start = () => {
    injectBase();
    tick();
    new MutationObserver(schedule).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'checked'],
    });
    // styled-components 用 insertRule 追加样式，观察不到，定时检查一下规则数量
    setInterval(() => { if (countRules() !== ruleCount) schedule(); }, 1500);
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (settings.theme === 'auto') { applySettings(); buildRemap(); resetAvatars(); schedule(); }
      });
    }
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
