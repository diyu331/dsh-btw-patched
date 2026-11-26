window.__ModuleLoader__.load({ id: "dsh-btw-lite", factory: (require) => {

	var module = { exports: {} };
	var exports = module.exports;
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	const react = require("react");
	const { useState, useEffect, useCallback, useMemo, useRef } = react;
	const { createPortal } = require("react-dom");
	const h = react.createElement;

	const name = "dsh-btw-lite";
	const inject = ["slots", "locale"];
	const NS = "btw";

	const TAB_ID = "dsh-btw-lite";
	const TAB_KIND = "btw";

	// 鲸鱼 SVG 路径：复刻 dsh-client-ui-chat 的 RunningWhaleTail，零资源依赖。
	const WHALE_PATH = "M8.844 13.742C8.967 12.328 8.45 10.4 8.45 9.65C8.45 8.94 8.88 8.43 9.6 8.43C11.285 8.43 12.106 8.281 12.685 8.104C13.71 7.791 14.585 6.768 15.055 5.945C15.137 5.803 14.99 5.641 14.829 5.671C13.829 5.86 12.828 5.376 11.827 4.978C10.659 4.514 9.491 4.707 8.935 4.876C8.805 4.915 8.658 4.819 8.636 4.686C8.468 3.643 7.405 2.615 5.498 2.238C4.54 2.048 3.748 1.574 3.347 1.202C3.252 1.113 3.088 1.125 3.03 1.242C2.628 2.059 2.168 3.82 5.248 6.115C5.82 6.494 6.31 6.785 6.574 7.637C6.72 8.104 6.157 9.168 6.061 9.368C5.157 11.27 5.089 12.19 4.926 13.742";

	const CSS = `
/* ---------- 弹出层 ---------- */
[data-btw-popup] {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 148px;
  width: min(460px, calc(100vw - 24px));
  z-index: 2147483000;
  font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif);
  animation: btw-pop 0.18s ease-out;
}
[data-btw-popup][data-hidden] { display: none !important; }
/* ---------- Markdown 渲染（弹层与侧栏共用） ---------- */
.btw-md, .btw-answer.btw-md, .btw-detail-answer.btw-md { white-space: normal; }
.btw-md > *:first-child { margin-top: 0 !important; }
.btw-md > *:last-child { margin-bottom: 0 !important; }
.btw-md p { margin: 0 0 8px; }
.btw-md h1, .btw-md h2, .btw-md h3, .btw-md h4, .btw-md h5, .btw-md h6 {
  margin: 12px 0 6px; line-height: 1.4; font-weight: 600;
}
.btw-md h1 { font-size: 18px; }
.btw-md h2 { font-size: 16.5px; }
.btw-md h3 { font-size: 15.5px; }
.btw-md h4 { font-size: 15px; }
.btw-md h5 { font-size: 14.5px; }
.btw-md h6 { font-size: 14px; color: var(--dsw-alias-label-secondary, #5b6068); }
.btw-md ul, .btw-md ol { margin: 4px 0 8px; padding-left: 20px; }
.btw-md li { margin: 2px 0; }
.btw-md li p { margin: 0; }
.btw-md code {
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 12.5px;
  background: var(--dsw-alias-bg-layer-2, #f2f4f7);
  border-radius: 4px;
  padding: 1px 4px;
}
.btw-md .btw-md-pre {
  position: relative;
  margin: 8px 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, #f6f7f9);
  border: 0.5px solid var(--dsw-alias-border-l3, #ebedf0);
  overflow: auto;
}
.btw-md .btw-md-code {
  background: none;
  padding: 0;
  font-size: 12.5px;
  line-height: 1.55;
  white-space: pre;
}
.btw-md .btw-md-lang {
  float: right;
  margin-left: 8px;
  font-size: 10.5px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary, #8a919b);
  text-transform: lowercase;
}
.btw-md blockquote {
  margin: 8px 0;
  padding: 4px 10px;
  border-left: 3px solid var(--dsw-alias-border-l2, #d7dce2);
  background: var(--dsw-alias-bg-layer-2, #fafbfc);
  border-radius: 0 8px 8px 0;
  color: var(--dsw-alias-label-secondary, #5b6068);
}
.btw-md hr { border: none; border-top: 0.5px solid var(--dsw-alias-border-l3, #ebedf0); margin: 10px 0; }
.btw-md a { color: var(--dsw-alias-state-business-primary, #2f6fed); text-decoration: underline; text-underline-offset: 2px; }
.btw-md table {
  border-collapse: collapse;
  margin: 8px 0;
  font-size: 12.5px;
  display: block;
  max-width: 100%;
  overflow-x: auto;
}
.btw-md th, .btw-md td {
  border: 0.5px solid var(--dsw-alias-border-l3, #ebedf0);
  padding: 5px 8px;
  text-align: left;
  vertical-align: top;
}
.btw-md th { background: var(--dsw-alias-bg-layer-2, #f6f7f9); font-weight: 600; }
.btw-md del { color: var(--dsw-alias-label-tertiary, #8a919b); }

.btw-card {
  width: 100%;
  border: 0.5px solid var(--dsw-alias-border-l2, #d7dce2);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  box-shadow: 0 18px 48px rgba(16, 24, 40, 0.18), 0 2px 8px rgba(16, 24, 40, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.btw-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px 10px;
}
.btw-whale {
  width: 26px; height: 26px;
  border-radius: 999px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  background: var(--dsw-alias-bg-layer-2, #f2f4f7);
}
.btw-whale svg { width: 17px; height: 17px; color: var(--dsw-alias-state-business-primary, #1a1a1a); }
.btw-heading { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.btw-title {
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font: 600 15px/20px var(--dsw-font-family, system-ui);
  letter-spacing: -0.01em;
}
.btw-subtitle { color: var(--dsw-alias-label-tertiary, #717882); font-size: 11.5px; line-height: 15px; }
.btw-grip {
  color: var(--dsw-alias-label-tertiary, #8a919b);
  font-size: 12px; line-height: 1;
  letter-spacing: -2px;
  user-select: none;
  flex-shrink: 0;
  opacity: 0.8;
}
[data-btw-popup][data-dragging] { cursor: grabbing; }
[data-btw-popup][data-dragging] * { user-select: none; }
[data-btw-popup][data-collapsed] { width: auto; max-width: min(360px, calc(100vw - 24px)); }
.btw-mini {
  flex-direction: row;
  align-items: center;
  gap: 6px;
  padding: 5px 6px 5px 8px;
  border-radius: 999px;
  touch-action: none;
}
.btw-mini .btw-whale-mini { width: 18px; height: 18px; background: transparent; }
.btw-mini .btw-whale-mini svg { width: 14px; height: 14px; }
.btw-mini-main {
  display: flex; align-items: center; gap: 6px;
  min-width: 0;
  border: none; background: none; cursor: pointer;
  padding: 2px;
  color: inherit;
}
.btw-mini-title {
  font: 600 12.5px/16px var(--dsw-font-family, system-ui);
  color: var(--dsw-alias-label-primary, #1a1a1a);
  flex-shrink: 0;
}
.btw-mini-text {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #8a919b);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  max-width: 190px;
}
.btw-close {
  margin-left: auto;
  flex-shrink: 0;
  width: 26px; height: 26px;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--dsw-alias-label-tertiary, #717882);
  font-size: 17px; line-height: 1;
  cursor: pointer;
}
.btw-close:hover { background: var(--dsw-alias-interactive-bg-hover, #f0f2f5); color: var(--dsw-alias-label-primary, #1a1a1a); }
.btw-body {
  padding: 2px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 44vh;
  overflow: auto;
}
.btw-note {
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, #f6f7f9);
  padding: 8px 11px;
  color: var(--dsw-alias-label-secondary, #5b6068);
  font-size: 13px; line-height: 1.55;
  white-space: pre-wrap; word-break: break-word;
}
.btw-note-label { color: var(--dsw-alias-label-tertiary, #8a919b); margin-right: 4px; }
.btw-answer {
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 14.5px; line-height: 1.68;
  white-space: pre-wrap; word-break: break-word;
}
.btw-error {
  border-radius: 10px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-danger-text, #b3261e) 30%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-danger-text, #b3261e) 7%, transparent);
  color: var(--dsw-alias-state-danger-text, #b3261e);
  font-size: 13px; line-height: 1.5;
  padding: 8px 11px;
}
.btw-thinking { display: flex; flex-direction: column; gap: 9px; }
.btw-thinking-row { display: flex; align-items: center; gap: 9px; color: var(--dsw-alias-label-secondary, #5b6068); font-size: 13px; }
.btw-dot {
  width: 7px; height: 7px; border-radius: 999px; flex-shrink: 0;
  background: var(--dsw-alias-state-business-primary, #1a1a1a);
  animation: btw-pulse 1.1s ease-in-out infinite;
}
.btw-shimmer {
  position: relative; overflow: hidden;
  height: 9px; border-radius: 999px;
  background: var(--dsw-alias-bg-layer-3, #eceff3);
}
.btw-shimmer::after {
  content: ""; position: absolute; inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
  animation: btw-shimmer 1.4s ease-in-out infinite;
}
.btw-shimmer.w-100 { width: 100%; }
.btw-shimmer.w-70 { width: 70%; }
.btw-footer {
  display: flex; align-items: center; gap: 4px;
  padding: 8px 10px;
  border-top: 0.5px solid var(--dsw-alias-border-l3, #ebedf0);
  background: var(--dsw-alias-bg-layer-2, #fafbfc);
}
.btw-btn {
  background: none; border: none;
  color: var(--dsw-alias-label-secondary, #5b6068);
  font-size: 12.5px; line-height: 18px;
  cursor: pointer;
  padding: 5px 9px;
  border-radius: 7px;
}
.btw-btn:hover { background: var(--dsw-alias-interactive-bg-hover, #eef1f4); color: var(--dsw-alias-label-primary, #1a1a1a); }
.btw-btn[data-primary] { color: var(--dsw-alias-state-business-primary, #1a1a1a); font-weight: 600; }
.btw-btn:disabled { opacity: 0.45; cursor: default; }
.btw-spacer { flex: 1; }
.btw-history { border-top: 0.5px solid var(--dsw-alias-border-l3, #ebedf0); max-height: 180px; overflow: auto; }
.btw-history-head { padding: 7px 14px 4px; font-size: 11.5px; color: var(--dsw-alias-label-tertiary, #8a919b); }
.btw-row {
  display: flex; align-items: center; gap: 8px;
  width: 100%; text-align: left; box-sizing: border-box;
  border: none; background: none; cursor: pointer;
  padding: 8px 14px;
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 13px; line-height: 18px;
}
.btw-row:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f4f7); }
.btw-row-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.btw-row-time { flex-shrink: 0; color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11px; }
.btw-row[data-active] { background: var(--dsw-alias-interactive-bg-hover, #f2f4f7); }
.btw-empty { padding: 18px 14px; color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 12.5px; text-align: center; }

/* ---------- 右侧栏面板 ---------- */
[data-btw-panel] { display: flex; flex-direction: column; height: 100%; min-height: 0; font-family: var(--dsw-font-family, system-ui, -apple-system, sans-serif); }
[data-btw-panel] .btw-panel-bar {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, #ebedf0);
}
[data-btw-panel] .btw-panel-count { color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11.5px; }
[data-btw-panel] .btw-panel-scroll { flex: 1; min-height: 0; overflow: auto; padding: 4px 0 10px; }
[data-btw-panel] .btw-panel-row {
  display: flex; align-items: center; gap: 8px;
  width: 100%; box-sizing: border-box;
  border: none; background: none; cursor: pointer; text-align: left;
  padding: 8px 12px;
  border-radius: 8px;
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 13px; line-height: 18px;
}
[data-btw-panel] .btw-panel-row:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f4f7); }
[data-btw-panel] .btw-panel-row .btw-row-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-btw-panel] .btw-panel-row .btw-row-time { flex-shrink: 0; color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11px; }
[data-btw-panel] .btw-detail { padding: 4px 12px 16px; display: flex; flex-direction: column; gap: 10px; }
[data-btw-panel] .btw-detail-back {
  align-self: flex-start;
  border: none; background: none; cursor: pointer;
  color: var(--dsw-alias-label-secondary, #5b6068);
  font-size: 12px; padding: 4px 0;
}
[data-btw-panel] .btw-detail-back:hover { color: var(--dsw-alias-label-primary, #1a1a1a); }
[data-btw-panel] .btw-detail-meta { color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11.5px; }
[data-btw-panel] .btw-detail-note {
  border-radius: 10px; padding: 10px 12px;
  background: var(--dsw-alias-bg-layer-2, #f6f7f9);
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; word-break: break-word;
}
[data-btw-panel] .btw-detail-answer {
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 13.5px; line-height: 1.7; white-space: pre-wrap; word-break: break-word;
}
[data-btw-panel] .btw-empty { padding: 22px 16px; line-height: 1.7; }
[data-btw-panel] .btw-empty code {
  font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  background: var(--dsw-alias-bg-layer-2, #f2f4f7);
  border-radius: 4px; padding: 1px 4px; font-size: 12px;
}

[data-btw-panel] .btw-panel-hint { color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11px; }
[data-btw-panel] .btw-panel-menu { display: flex; align-items: center; gap: 2px; flex-wrap: wrap; padding: 2px 8px 6px; }
[data-btw-panel] .btw-panel-settings { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; padding: 2px 12px 8px; }
[data-btw-panel] .btw-panel-settings label { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary, #5b6068); font-size: 11.5px; }
[data-btw-panel] .btw-panel-settings input {
  width: 62px; box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2, #d7dce2);
  border-radius: 6px; padding: 3px 6px;
  background: var(--dsw-alias-bg-layer-1, #ffffff);
  color: var(--dsw-alias-label-primary, #1a1a1a);
  font-size: 12px; line-height: 16px; outline: none;
}
[data-btw-panel] .btw-warn, [data-btw-panel] .btw-notice {
  margin: 2px 12px 8px;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 11.5px; line-height: 1.5;
}
[data-btw-panel] .btw-warn {
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-danger-text, #b3261e) 30%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-danger-text, #b3261e) 7%, transparent);
  color: var(--dsw-alias-state-danger-text, #b3261e);
}
[data-btw-panel] .btw-notice {
  background: var(--dsw-alias-bg-layer-2, #f6f7f9);
  color: var(--dsw-alias-label-secondary, #5b6068);
}
[data-btw-panel] .btw-list-meta { padding: 2px 12px 6px; color: var(--dsw-alias-label-tertiary, #8a919b); font-size: 11px; }

@keyframes btw-pop {
  from { opacity: 0; transform: translateX(-50%) translateY(6px) scale(0.99); }
  to   { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}
@keyframes btw-shimmer {
  0% { transform: translateX(-100%); }
  40%, 100% { transform: translateX(100%); }
}
@keyframes btw-pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1); }
}
`;

	function injectCSS() {
		const el = document.createElement('style');
		el.setAttribute('data-plugin', 'dsh-btw-lite');
		el.textContent = CSS;
		document.head.appendChild(el);
		return () => { try { el.remove(); } catch {} };
	}

	function identity(k) { return k; }

	/* ------------------------------------------------------------------ *
	 * 本地历史：按会话存 localStorage，刷新/重启后仍在。
	 * 上限可调；写满时按“旧会话 → 长答案 → 更早记录”的顺序降级，并累计丢弃数。
	 * ------------------------------------------------------------------ */
	const HISTORY_KEY = 'dsh-btw-lite:history:v1';
	const DROPPED_KEY = 'dsh-btw-lite:dropped:v1';
	const CONFIG_KEY = 'dsh-btw-lite:config:v1';
	const DEFAULT_LIMITS = { maxItemsPerSession: 200, maxSessions: 40 };
	const LIMIT_RANGE = { maxItemsPerSession: [10, 2000], maxSessions: [1, 200] };
	const ANSWER_CLIP = 8000;
	const NOTE_CLIP = 2000;

	function clampLimit(key, value) {
		const range = LIMIT_RANGE[key];
		const number = Number(value);
		if (!Number.isFinite(number)) return DEFAULT_LIMITS[key];
		return Math.min(range[1], Math.max(range[0], Math.round(number)));
	}

	function readLimits() {
		try {
			const raw = window.localStorage.getItem(CONFIG_KEY);
			const parsed = raw ? JSON.parse(raw) : null;
			const source = parsed !== null && typeof parsed === 'object' ? parsed : {};
			return {
				maxItemsPerSession: clampLimit('maxItemsPerSession', source.maxItemsPerSession),
				maxSessions: clampLimit('maxSessions', source.maxSessions),
			};
		} catch { return { ...DEFAULT_LIMITS }; }
	}

	function writeLimits(limits) {
		try { window.localStorage.setItem(CONFIG_KEY, JSON.stringify(limits)); } catch {}
	}

	function normalizeItems(value) {
		if (Array.isArray(value)) return value.filter(item => item && typeof item === 'object');
		if (value !== null && typeof value === 'object' && Array.isArray(value.items)) return value.items.filter(item => item && typeof item === 'object');
		return [];
	}

	function readAllHistory() {
		try {
			const raw = window.localStorage.getItem(HISTORY_KEY);
			const parsed = raw ? JSON.parse(raw) : null;
			if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
			const out = {};
			for (const key of Object.keys(parsed)) out[key] = normalizeItems(parsed[key]);
			return out;
		} catch { return {}; }
	}

	function readDropped() {
		try {
			const raw = window.localStorage.getItem(DROPPED_KEY);
			const parsed = raw ? JSON.parse(raw) : null;
			const source = parsed !== null && typeof parsed === 'object' ? parsed : {};
			const sessions = source.sessions !== null && typeof source.sessions === 'object' ? source.sessions : {};
			const out = { sessions: {}, global: Number.isFinite(source.global) ? source.global : 0 };
			for (const key of Object.keys(sessions)) out.sessions[key] = Number.isFinite(sessions[key]) ? sessions[key] : 0;
			return out;
		} catch { return { sessions: {}, global: 0 }; }
	}

	function writeDropped(dropped) {
		try { window.localStorage.setItem(DROPPED_KEY, JSON.stringify(dropped)); } catch {}
	}

	function clipText(text, max) {
		const value = String(text === undefined || text === null ? '' : text);
		return value.length <= max ? value : value.slice(0, max) + '…（已截断）';
	}

	function isQuotaError(error) {
		if (!error) return false;
		return error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error.code === 22 || error.code === 1014;
	}

	const historyListeners = new Set();
	let lastWrite = { ok: true, truncated: false, warning: '' };
	let memoryOnly = { key: '', items: [] };

	function notifyHistory() {
		for (const listener of Array.from(historyListeners)) {
			try { listener(); } catch {}
		}
	}

	function sessionKeyOf(sessionId) {
		return sessionId === undefined || sessionId === null || sessionId === '' ? 'global' : String(sessionId);
	}

	/** 配额不足时的降级顺序：丢最旧会话 → 截断长答案 → 砍掉一半更早记录。 */
	function persistAll(data, currentKey) {
		const result = { ok: true, truncated: false, dropped: 0, evicted: 0, warning: '' };
		let current = data;
		for (let attempt = 0; attempt < 10; attempt += 1) {
			try {
				window.localStorage.setItem(HISTORY_KEY, JSON.stringify(current));
				return result;
			} catch (error) {
				if (!isQuotaError(error)) {
					result.ok = false;
					result.warning = '本地存储写入失败：' + String(error && error.message ? error.message : error);
					return result;
				}
			}
			const victim = Object.keys(current).filter(key => key !== currentKey).pop();
			if (victim !== undefined) {
				delete current[victim];
				result.evicted += 1;
				continue;
			}
			const list = current[currentKey];
			if (Array.isArray(list) && list.some(item => String(item.answer || '').length > ANSWER_CLIP || String(item.note || '').length > NOTE_CLIP)) {
				current = { ...current, [currentKey]: list.map(item => ({ ...item, note: clipText(item.note, NOTE_CLIP), answer: clipText(item.answer, ANSWER_CLIP) })) };
				result.truncated = true;
				continue;
			}
			if (Array.isArray(list) && list.length > 1) {
				const keep = Math.max(1, Math.floor(list.length / 2));
				result.dropped += list.length - keep;
				current = { ...current, [currentKey]: list.slice(0, keep) };
				continue;
			}
			result.ok = false;
			result.warning = '本地存储已满：最新这条只保留在内存里，重启后会丢失。';
			return result;
		}
		result.ok = false;
		result.warning = '本地存储已满：最新这条只保留在内存里，重启后会丢失。';
		return result;
	}

	const historyStore = {
		subscribe(listener) {
			historyListeners.add(listener);
			return () => { historyListeners.delete(listener); };
		},
		limits() { return readLimits(); },
		setLimits(next) {
			const limits = {
				maxItemsPerSession: clampLimit('maxItemsPerSession', next && next.maxItemsPerSession),
				maxSessions: clampLimit('maxSessions', next && next.maxSessions),
			};
			writeLimits(limits);
			// 立刻按新上限收一遍，不用等下一次侧问才生效。
			const all = readAllHistory();
			const kept = {};
			for (const key of Object.keys(all).slice(0, limits.maxSessions)) {
				kept[key] = all[key].slice(0, limits.maxItemsPerSession);
			}
			const result = persistAll(kept, Object.keys(kept)[0] || 'global');
			lastWrite = { ok: result.ok, truncated: result.truncated, warning: result.warning };
			notifyHistory();
			return limits;
		},
		list(sessionId) {
			const key = sessionKeyOf(sessionId);
			const stored = readAllHistory();
			const base = Array.isArray(stored[key]) ? stored[key] : [];
			if (memoryOnly.key === key && memoryOnly.items.length > 0) {
				const seen = new Set(base.map(item => item && item.id));
				const extra = memoryOnly.items.filter(item => item && !seen.has(item.id));
				return [...extra, ...base];
			}
			return base;
		},
		droppedOf(sessionId) {
			const dropped = readDropped();
			return { session: dropped.sessions[sessionKeyOf(sessionId)] || 0, global: dropped.global };
		},
		status() { return { ...lastWrite }; },
		add(sessionId, entry) {
			const key = sessionKeyOf(sessionId);
			const limits = readLimits();
			const all = readAllHistory();
			const existing = Array.isArray(all[key]) ? all[key] : [];
			const list = [{ ...entry, key }, ...existing.filter(item => item && item.id !== entry.id)];
			const dropped = readDropped();
			const excess = Math.max(0, list.length - limits.maxItemsPerSession);
			if (excess > 0) dropped.sessions[key] = (dropped.sessions[key] || 0) + excess;
			const trimmed = list.slice(0, limits.maxItemsPerSession);
			const data = {};
			data[key] = trimmed;
			let evictedSessions = 0;
			for (const other of Object.keys(all)) {
				if (other === key) continue;
				if (Object.keys(data).length >= limits.maxSessions) { evictedSessions += 1; continue; }
				data[other] = all[other];
			}
			if (evictedSessions > 0) dropped.global += evictedSessions;
			writeDropped(dropped);
			const result = persistAll(data, key);
			lastWrite = { ok: result.ok, truncated: result.truncated, warning: result.warning };
			if (result.dropped > 0 || result.evicted > 0) {
				const again = readDropped();
				if (result.dropped > 0) again.sessions[key] = (again.sessions[key] || 0) + result.dropped;
				if (result.evicted > 0) again.global += result.evicted;
				writeDropped(again);
			}
			memoryOnly = result.ok ? { key: '', items: [] } : { key, items: trimmed.slice(0, 1) };
			notifyHistory();
		},
		clear(sessionId) {
			const key = sessionKeyOf(sessionId);
			const all = readAllHistory();
			delete all[key];
			const dropped = readDropped();
			delete dropped.sessions[key];
			writeDropped(dropped);
			const result = persistAll(all, key);
			lastWrite = { ok: result.ok, truncated: false, warning: result.warning };
			memoryOnly = { key: '', items: [] };
			notifyHistory();
		},
		exportPayload() {
			const all = readAllHistory();
			const dropped = readDropped();
			const sessions = {};
			let total = 0;
			for (const key of Object.keys(all)) {
				sessions[key] = { items: all[key], dropped: dropped.sessions[key] || 0 };
				total += all[key].length;
			}
			return { format: 'dsh-btw-history', version: 1, exportedAt: new Date().toISOString(), limits: readLimits(), total, sessions };
		},
		importJson(text) {
			let parsed;
			try { parsed = JSON.parse(text); } catch { throw new Error('不是有效的 JSON 文件'); }
			const source = parsed && typeof parsed === 'object' && parsed.sessions !== undefined ? parsed.sessions : parsed;
			if (source === null || typeof source !== 'object' || Array.isArray(source)) throw new Error('JSON 里没有可用的会话数据');
			const limits = readLimits();
			const all = readAllHistory();
			let added = 0;
			let sessions = 0;
			for (const key of Object.keys(source)) {
				const items = normalizeItems(source[key]);
				if (items.length === 0) continue;
				const existing = Array.isArray(all[key]) ? all[key] : [];
				const seen = new Set(existing.map(item => item && item.id));
				const fresh = items.filter(item => item && !seen.has(item.id)).map(item => ({ ...item, key }));
				if (fresh.length === 0) continue;
				sessions += 1;
				added += fresh.length;
				all[key] = [...fresh, ...existing].slice(0, limits.maxItemsPerSession);
			}
			if (added === 0) return { added: 0, sessions: 0 };
			const keys = Object.keys(all);
			while (keys.length > limits.maxSessions) delete all[keys.pop()];
			const result = persistAll(all, keys[0] || 'global');
			lastWrite = { ok: result.ok, truncated: result.truncated, warning: result.warning };
			notifyHistory();
			return { added, sessions };
		},
	};

	// 其他标签页写入时同步。
	if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
		window.addEventListener('storage', event => {
			if (event && (event.key === HISTORY_KEY || event.key === CONFIG_KEY)) notifyHistory();
		});
	}

	/* ------------------------------------------------------------------ *
	 * 弹出层状态：宿主命令节点一出现就把弹层打开（pending），
	 * 等 command/executed 回来再填答案。
	 * ------------------------------------------------------------------ */
	const popupSubscribers = new Set();
	const popupState = {
		open: false,
		pending: false,
		note: '',
		answer: '',
		error: null,
		at: 0,
	};

	function patchPopup(patch) {
		Object.assign(popupState, patch);
		for (const listener of Array.from(popupSubscribers)) {
			try { listener(); } catch {}
		}
	}

	function subscribePopup(listener) {
		popupSubscribers.add(listener);
		return () => { popupSubscribers.delete(listener); };
	}

	/** 解析宿主回传的 {note, answer}；解析失败时把整段当答案。 */
	function parsePayload(text) {
		if (typeof text !== 'string') return { note: '', answer: '' };
		try {
			const parsed = JSON.parse(text);
			if (parsed && typeof parsed === 'object' && typeof parsed.answer === 'string') {
				return { note: typeof parsed.note === 'string' ? parsed.note : '', answer: parsed.answer };
			}
		} catch { /* 非 JSON，按纯答案处理 */ }
		return { note: '', answer: text };
	}

	function cleanNote(text) {
		if (typeof text !== 'string') return '';
		return text.trim();
	}

	function oneLine(text, max) {
		const flat = String(text || '').replace(/\s+/gu, ' ').trim();
		if (flat.length <= max) return flat;
		return flat.slice(0, Math.max(1, max - 1)) + '…';
	}

	function formatTime(at) {
		if (!Number.isFinite(at)) return '';
		const date = new Date(at);
		const pad = n => String(n).padStart(2, '0');
		const today = new Date();
		const sameDay = date.toDateString() === today.toDateString();
		if (sameDay) return pad(date.getHours()) + ':' + pad(date.getMinutes());
		return (date.getMonth() + 1) + '/' + date.getDate();
	}

	function titleOf(item) {
		if (item && item.error) return '侧问失败：' + oneLine(item.error, 40);
		return oneLine((item && item.note) || '（无内容）', 60);
	}

	function Whale({ className }) {
		return h('div', { className: className || 'btw-whale' }, [
			h('svg', { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
				h('path', { d: WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }),
			]),
		]);
	}

	/** 复制文本，兼容没有 clipboard 的旧 WebView。 */
	function copyText(text) {
		const value = String(text || '');
		try {
			if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
				navigator.clipboard.writeText(value).catch(() => {});
				return;
			}
		} catch {}
		try {
			const area = document.createElement('textarea');
			area.value = value;
			area.style.position = 'fixed';
			area.style.opacity = '0';
			document.body.appendChild(area);
			area.select();
			document.execCommand('copy');
			area.remove();
		} catch {}
	}

	/* ------------------------------------------------------------------ *
	 * 轻量 Markdown 渲染（零依赖，不用 innerHTML）：
	 * 与正式会话里的回答保持一致的可读性 —— 标题、列表、代码块、引用、
	 * 表格、加粗/斜体/删除线、行内代码、链接、自动链接、换行。
	 * ------------------------------------------------------------------ */
	function isBlockStart(line) {
		return /^\s*(#{1,6}\s|```|~~~|>|\||([-*+]|\d+[.)])\s)/.test(line) || /^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line);
	}

	function renderInline(text, keyPrefix) {
		const out = [];
		let buffer = '';
		let index = 0;
		let key = 0;
		const flush = () => {
			if (buffer) { out.push(buffer); buffer = ''; }
		};
		const pushNode = node => { flush(); out.push(node); };
		while (index < text.length) {
			const rest = text.slice(index);
			let match;
			if (rest.startsWith('`')) {
				const end = rest.indexOf('`', 1);
				if (end > 0) {
					pushNode(h('code', { key: keyPrefix + '-c' + key++ }, rest.slice(1, end)));
					index += end + 1;
					continue;
				}
			}
			if ((match = /^\*\*([^*]+)\*\*/.exec(rest))) {
				pushNode(h('strong', { key: keyPrefix + '-b' + key++ }, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^__([^_]+)__/.exec(rest))) {
				pushNode(h('strong', { key: keyPrefix + '-b' + key++ }, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^~~([^~]+)~~/.exec(rest))) {
				pushNode(h('del', { key: keyPrefix + '-d' + key++ }, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^\*([^*\n]+)\*/.exec(rest))) {
				pushNode(h('em', { key: keyPrefix + '-i' + key++ }, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^_([^_\n]+)_/.exec(rest))) {
				pushNode(h('em', { key: keyPrefix + '-i' + key++ }, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest))) {
				pushNode(h('a', {
					key: keyPrefix + '-a' + key++,
					href: match[2],
					target: '_blank',
					rel: 'noreferrer noopener',
				}, match[1]));
				index += match[0].length;
				continue;
			}
			if ((match = /^https?:\/\/[^\s<>()]+/.exec(rest))) {
				pushNode(h('a', {
					key: keyPrefix + '-a' + key++,
					href: match[0],
					target: '_blank',
					rel: 'noreferrer noopener',
				}, match[0]));
				index += match[0].length;
				continue;
			}
			buffer += text[index];
			index += 1;
		}
		flush();
		return out;
	}

	function renderTextWithBreaks(text, keyPrefix) {
		const parts = String(text).split('\n');
		const nodes = [];
		parts.forEach((part, partIndex) => {
			if (partIndex > 0) nodes.push(h('br', { key: keyPrefix + '-br' + partIndex }));
			const inline = renderInline(part, keyPrefix + '-' + partIndex);
			for (const node of inline) nodes.push(node);
		});
		return nodes;
	}

	function renderMarkdownBlocks(source) {
		const lines = String(source === undefined || source === null ? '' : source).replace(/\r\n?/g, '\n').split('\n');
		const blocks = [];
		let cursor = 0;
		let blockKey = 0;
		while (cursor < lines.length) {
			const line = lines[cursor];
			if (!line.trim()) { cursor += 1; continue; }

			const fence = /^\s*(```+|~~~+)\s*([A-Za-z0-9_+.#-]*)\s*$/.exec(line);
			if (fence) {
				const marker = fence[1];
				const lang = fence[2] || '';
				const body = [];
				cursor += 1;
				while (cursor < lines.length && !new RegExp('^\\s*' + marker[0] + '{3,}\\s*$').test(lines[cursor])) {
					body.push(lines[cursor]);
					cursor += 1;
				}
				cursor += 1;
				const list = [h('pre', { key: 'md-pre' + blockKey, className: 'btw-md-pre' }, [
					lang ? h('div', { key: 'md-lang', className: 'btw-md-lang' }, lang) : null,
					h('code', { key: 'md-code', className: 'btw-md-code' }, body.join('\n')),
				])];
				blocks.push(list);
				blockKey += 1;
				continue;
			}

			const heading = /^\s*(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
			if (heading) {
				const level = Math.min(6, heading[1].length);
				blocks.push([h('h' + level, { key: 'md-h' + blockKey }, renderInline(heading[2], 'h' + blockKey))]);
				blockKey += 1;
				cursor += 1;
				continue;
			}

			if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
				blocks.push([h('hr', { key: 'md-hr' + blockKey })]);
				blockKey += 1;
				cursor += 1;
				continue;
			}

			if (/^\s*>/.test(line)) {
				const quote = [];
				while (cursor < lines.length && /^\s*>/.test(lines[cursor])) {
					quote.push(lines[cursor].replace(/^\s*>\s?/, ''));
					cursor += 1;
				}
				blocks.push([h('blockquote', { key: 'md-bq' + blockKey }, renderTextWithBreaks(quote.join('\n'), 'bq' + blockKey))]);
				blockKey += 1;
				continue;
			}

			if (/^\s*\|.*\|\s*$/.test(line) && cursor + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[cursor + 1])) {
				const splitRow = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
				const headerCells = splitRow(line);
				cursor += 2;
				const rows = [];
				while (cursor < lines.length && /^\s*\|.*\|\s*$/.test(lines[cursor])) {
					rows.push(splitRow(lines[cursor]));
					cursor += 1;
				}
				blocks.push([h('table', { key: 'md-t' + blockKey, className: 'btw-md-table' }, [
					h('thead', { key: 'md-thead' }, [h('tr', { key: 'md-hrow' }, headerCells.map((cell, cellIndex) => h('th', { key: 'md-th' + cellIndex }, renderInline(cell, 'th' + cellIndex))))]),
					h('tbody', { key: 'md-tbody' }, rows.map((row, rowIndex) => h('tr', { key: 'md-tr' + rowIndex }, row.map((cell, cellIndex) => h('td', { key: 'md-td' + cellIndex }, renderInline(cell, 'td' + rowIndex + '-' + cellIndex)))))),
				])]);
				blockKey += 1;
				continue;
			}

			const listMatch = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
			if (listMatch) {
				const ordered = /^\d/.test(listMatch[2]);
				const baseIndent = listMatch[1].length;
				const items = [];
				while (cursor < lines.length) {
					const itemLine = lines[cursor];
					const itemMatch = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(itemLine);
					if (!itemMatch) {
						if (itemLine.trim() && itemLine.search(/\S/) >= baseIndent + 2) {
							if (items.length > 0) items[items.length - 1] += '\n' + itemLine.trim();
							cursor += 1;
							continue;
						}
						break;
					}
					items.push(itemMatch[3]);
					cursor += 1;
				}
				blocks.push([ordered
					? h('ol', { key: 'md-ol' + blockKey }, items.map((item, itemIndex) => h('li', { key: 'md-li' + itemIndex }, renderTextWithBreaks(item, 'li' + blockKey + '-' + itemIndex))))
					: h('ul', { key: 'md-ul' + blockKey }, items.map((item, itemIndex) => h('li', { key: 'md-li' + itemIndex }, renderTextWithBreaks(item, 'li' + blockKey + '-' + itemIndex))))]);
				blockKey += 1;
				continue;
			}

			const paragraph = [];
			while (cursor < lines.length && lines[cursor].trim() && !(paragraph.length > 0 && isBlockStart(lines[cursor]))) {
				paragraph.push(lines[cursor]);
				cursor += 1;
			}
			blocks.push([h('p', { key: 'md-p' + blockKey }, renderTextWithBreaks(paragraph.join('\n'), 'p' + blockKey))]);
			blockKey += 1;
		}
		return blocks;
	}

	/** 与正式会话一致：答案按 Markdown 渲染，而不是把源码原样铺出来。 */
	function Markdown({ text, className }) {
		const blocks = useMemo(() => renderMarkdownBlocks(text), [text]);
		return h('div', { className: className || 'btw-md' }, blocks);
	}

	/* ------------------------------------------------------------------ *
	 * 弹出层
	 * ------------------------------------------------------------------ */
	/* ------------------------------------------------------------------ *
	 * 弹层位置 / 折叠状态：本地持久化，拖动过就记住坐标，支持缩成一行
	 * ------------------------------------------------------------------ */
	const UI_KEY = 'dsh-btw-lite:ui:v1';

	function readUi() {
		try {
			const raw = window.localStorage.getItem(UI_KEY);
			const parsed = raw ? JSON.parse(raw) : null;
			const source = parsed !== null && typeof parsed === 'object' ? parsed : {};
			const pos = source.pos !== null && typeof source.pos === 'object'
				&& Number.isFinite(source.pos.x) && Number.isFinite(source.pos.y)
				? { x: source.pos.x, y: source.pos.y }
				: null;
			return { pos, collapsed: source.collapsed === true };
		} catch { return { pos: null, collapsed: false }; }
	}

	function writeUi(patch) {
		try {
			const current = readUi();
			window.localStorage.setItem(UI_KEY, JSON.stringify({ ...current, ...patch }));
		} catch {}
	}

	/** 保证弹层不会被拖出视口：至少留 72×36 在屏幕内。 */
	function clampPopupPos(pos) {
		const width = window.innerWidth || 1024;
		const height = window.innerHeight || 768;
		const maxX = Math.max(8, width - 72);
		const maxY = Math.max(8, height - 36);
		return {
			x: Math.min(maxX, Math.max(8, Math.round(pos.x))),
			y: Math.min(maxY, Math.max(8, Math.round(pos.y))),
		};
	}

	function BtwPopup({ sessionId }) {
		const [state, setState] = useState({ ...popupState });
		const [showHistory, setShowHistory] = useState(false);
		const [history, setHistory] = useState(() => historyStore.list(sessionId));
		const [copied, setCopied] = useState(false);
		const [pos, setPos] = useState(() => readUi().pos);
		const [collapsed, setCollapsed] = useState(() => readUi().collapsed);
		const [dragging, setDragging] = useState(false);
		const cardRef = useRef(null);
		const dragRef = useRef(null);
		const cleanupDragRef = useRef(null);
		const wasPendingRef = useRef(false);
		const sidRef = useRef(sessionId);
		sidRef.current = sessionId;

		useEffect(() => {
			const offPopup = subscribePopup(() => setState({ ...popupState }));
			const offHistory = historyStore.subscribe(() => setHistory(historyStore.list(sidRef.current)));
			setHistory(historyStore.list(sessionId));
			return () => { offPopup(); offHistory(); };
		}, [sessionId]);

		useEffect(() => {
			setCopied(false);
		}, [state.answer]);

		// 兜底：长时间停在“正在侧问”，给用户一个明确结论而不是一直转圈。
		useEffect(() => {
			if (!state.pending) return;
			const timer = window.setTimeout(() => {
				if (!popupState.pending) return;
				patchPopup({ pending: false, error: '侧问超时：没有收到回复（可能已在其他页面完成）。' });
			}, 180000);
			return () => window.clearTimeout(timer);
		}, [state.pending, state.at]);

		// 新的一次侧问开始时展开，免得用户以为没反应；回答送达时不强行展开。
		useEffect(() => {
			if (state.pending && !wasPendingRef.current) setCollapsed(false);
			wasPendingRef.current = state.pending;
		}, [state.pending, state.at]);

		// 视口变化时把弹层拉回可视范围。
		useEffect(() => {
			const onResize = () => {
				setPos(current => {
					if (!current) return current;
					const next = clampPopupPos(current);
					writeUi({ pos: next });
					return next;
				});
			};
			window.addEventListener('resize', onResize);
			return () => window.removeEventListener('resize', onResize);
		}, []);

		// 拖到一半被卸载：清掉挂在 window 上的监听。
		useEffect(() => () => { if (cleanupDragRef.current) cleanupDragRef.current(); }, []);

		const startDrag = useCallback(event => {
			if (event.pointerType === 'mouse' && event.button !== 0) return;
			const target = event.target;
			if (target && typeof target.closest === 'function' && target.closest('[data-no-drag]')) return;
			const element = cardRef.current;
			if (!element) return;
			const rect = element.getBoundingClientRect();
			dragRef.current = {
				startX: event.clientX,
				startY: event.clientY,
				baseX: rect.left,
				baseY: rect.top,
				moved: false,
			};
			setDragging(true);
			try { element.setPointerCapture(event.pointerId); } catch {}
			const onMove = moveEvent => {
				const drag = dragRef.current;
				if (!drag) return;
				const dx = moveEvent.clientX - drag.startX;
				const dy = moveEvent.clientY - drag.startY;
				if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
				setPos(clampPopupPos({ x: drag.baseX + dx, y: drag.baseY + dy }));
			};
			const cleanup = () => {
				window.removeEventListener('pointermove', onMove);
				window.removeEventListener('pointerup', onUp);
				window.removeEventListener('pointercancel', onUp);
				cleanupDragRef.current = null;
			};
			const onUp = () => {
				cleanup();
				setDragging(false);
				const drag = dragRef.current;
				dragRef.current = null;
				if (!drag || !drag.moved) return;
				setPos(current => { if (current) writeUi({ pos: current }); return current; });
			};
			cleanupDragRef.current = cleanup;
			window.addEventListener('pointermove', onMove);
			window.addEventListener('pointerup', onUp);
			window.addEventListener('pointercancel', onUp);
		}, []);

		const toggleCollapsed = useCallback(() => {
			setCollapsed(value => { writeUi({ collapsed: !value }); return !value; });
		}, []);

		const close = useCallback(() => {
			patchPopup({ open: false, pending: false, note: '', answer: '', error: null });
			setShowHistory(false);
		}, []);

		const toggleHistory = useCallback(() => setShowHistory(v => !v), []);
		const copyAnswer = useCallback(() => {
			if (!state.answer) return;
			copyText(state.answer);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1400);
		}, [state.answer]);

		const openItem = useCallback(item => {
			if (!item) return;
			patchPopup({
				open: true,
				pending: false,
				note: item.note || '',
				answer: item.answer || '',
				error: item.error || null,
				at: item.at,
			});
			setShowHistory(false);
		}, []);

		if (!state.open) return null;

		const floatingStyle = pos
			? { left: pos.x + 'px', top: pos.y + 'px', bottom: 'auto', transform: 'none' }
			: undefined;

		const whaleIcon = h('svg', { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
			h('path', { d: WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }),
		]);

		if (collapsed) {
			const summary = state.pending
				? '正在侧问…'
				: (state.error ? '侧问失败' : (state.answer ? oneLine(state.answer, 24) : '点开继续'));
			const mini = h('div', {
				'data-btw-popup': '',
				'data-collapsed': '',
				'data-dragging': dragging ? '' : undefined,
				style: floatingStyle,
			}, [
				h('div', {
					ref: cardRef,
					className: 'btw-card btw-mini',
					onPointerDown: startDrag,
					title: '拖动可移动，点右侧展开',
				}, [
					h('span', { className: 'btw-grip', 'aria-hidden': 'true' }, '⠿'),
					h('span', { className: 'btw-whale btw-whale-mini', 'aria-hidden': 'true' }, [whaleIcon]),
					h('button', {
						className: 'btw-mini-main',
						type: 'button',
						'data-no-drag': '',
						onClick: toggleCollapsed,
						title: '展开小纸条',
					}, [
						h('span', { className: 'btw-mini-title' }, '侧问'),
						h('span', { className: 'btw-mini-text' }, summary),
						state.pending ? h('span', { className: 'btw-dot' }) : null,
					]),
					h('button', { className: 'btw-btn', type: 'button', 'data-no-drag': '', onClick: toggleCollapsed, title: '展开', 'aria-label': '展开' }, '▴'),
					h('button', { className: 'btw-btn', type: 'button', 'data-no-drag': '', onClick: close, title: '关闭', 'aria-label': '关闭' }, '×'),
				]),
			]);
			return createPortal(mini, document.body);
		}

		const card = h('div', {
			'data-btw-popup': '',
			'data-dragging': dragging ? '' : undefined,
			role: 'dialog',
			'aria-label': '侧问小纸条',
			style: floatingStyle,
		}, [
			h('div', { className: 'btw-card' }, [
				h('div', {
					ref: cardRef,
					className: 'btw-header',
					onPointerDown: startDrag,
					title: '拖动可移动',
					style: { cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' },
				}, [
					h('span', { className: 'btw-grip', 'aria-hidden': 'true' }, '⠿'),
					Whale({}),
					h('div', { className: 'btw-heading' }, [
						h('div', { className: 'btw-title' }, '侧问'),
						h('div', { className: 'btw-subtitle' }, '独立小纸条 · 不打断主任务'),
					]),
					h('button', { className: 'btw-btn', type: 'button', 'data-no-drag': '', onClick: toggleCollapsed, title: '缩小成一行', 'aria-label': '缩小' }, '▾'),
					h('button', { className: 'btw-close', type: 'button', 'data-no-drag': '', onClick: close, 'aria-label': '关闭', title: '关闭' }, '×'),
				]),
				h('div', { className: 'btw-body' }, [
					state.note
						? h('div', { className: 'btw-note' }, [
							h('span', { className: 'btw-note-label' }, '问'),
							state.note,
						])
						: null,
					state.pending
						? h('div', { className: 'btw-thinking' }, [
							h('div', { className: 'btw-thinking-row' }, [
								h('span', { className: 'btw-dot' }),
								h('span', null, '正在侧问…'),
							]),
							h('div', { className: 'btw-shimmer w-100' }),
							h('div', { className: 'btw-shimmer w-70' }),
						])
						: null,
					!state.pending && state.answer ? h(Markdown, { text: state.answer, className: 'btw-answer btw-md' }) : null,
					state.error ? h('div', { className: 'btw-error' }, state.error) : null,
				]),
				h('div', { className: 'btw-footer' }, [
					h('button', { className: 'btw-btn', type: 'button', onClick: toggleHistory }, showHistory ? '收起历史' : '历史（' + history.length + '）'),
					h('span', { className: 'btw-spacer' }),
					state.answer
						? h('button', { className: 'btw-btn', type: 'button', onClick: copyAnswer }, copied ? '已复制' : '复制答案')
						: null,
					h('button', { className: 'btw-btn', type: 'button', onClick: close }, '关闭'),
				]),
				showHistory
					? h('div', { className: 'btw-history' }, [
						h('div', { className: 'btw-history-head' }, '本会话的侧问记录'),
						history.length === 0
							? h('div', { className: 'btw-empty' }, '还没有侧问记录')
							: history.map((item, index) => h('button', {
								key: item.id || index,
								type: 'button',
								className: 'btw-row',
								onClick: () => openItem(item),
								title: titleOf(item),
							}, [
								h('span', { className: 'btw-row-title' }, titleOf(item)),
								h('span', { className: 'btw-row-time' }, formatTime(item.at)),
							])),
					])
					: null,
			]),
		]);

		return createPortal(card, document.body);
	}

	/* ------------------------------------------------------------------ *
	 * 右侧栏：侧问历史面板（一行一条，点进去看详情）
	 * ------------------------------------------------------------------ */
	function BtwHistoryPanel({ sessionId }) {
		const [items, setItems] = useState(() => historyStore.list(sessionId));
		const [dropped, setDropped] = useState(() => historyStore.droppedOf(sessionId));
		const [status, setStatus] = useState(() => historyStore.status());
		const [limits, setLimits] = useState(() => historyStore.limits());
		const [selectedId, setSelectedId] = useState(null);
		const [menu, setMenu] = useState(false);
		const [editing, setEditing] = useState(false);
		const [draftItems, setDraftItems] = useState('200');
		const [draftSessions, setDraftSessions] = useState('40');
		const [notice, setNotice] = useState('');
		const fileRef = useRef(null);
		const sidRef = useRef(sessionId);
		sidRef.current = sessionId;

		const refresh = useCallback(() => {
			const key = sidRef.current;
			setItems(historyStore.list(key));
			setDropped(historyStore.droppedOf(key));
			setStatus(historyStore.status());
			setLimits(historyStore.limits());
		}, []);

		useEffect(() => {
			setSelectedId(null);
			setMenu(false);
			setEditing(false);
			setNotice('');
			refresh();
			return historyStore.subscribe(refresh);
		}, [sessionId, refresh]);

		const flash = useCallback(message => {
			setNotice(message);
			window.setTimeout(() => setNotice(current => (current === message ? '' : current)), 4500);
		}, []);

		const openSettings = useCallback(() => {
			const current = historyStore.limits();
			setDraftItems(String(current.maxItemsPerSession));
			setDraftSessions(String(current.maxSessions));
			setEditing(value => !value);
		}, []);

		const saveSettings = useCallback(() => {
			const next = historyStore.setLimits({ maxItemsPerSession: draftItems, maxSessions: draftSessions });
			setEditing(false);
			flash('上限已更新：每会话 ' + next.maxItemsPerSession + ' 条 / 共 ' + next.maxSessions + ' 个会话');
		}, [draftItems, draftSessions, flash]);

		const doExport = useCallback(() => {
			const payload = historyStore.exportPayload();
			const text = JSON.stringify(payload, null, 2);
			const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
			try {
				const blob = new Blob([text], { type: 'application/json' });
				const url = URL.createObjectURL(blob);
				const anchor = document.createElement('a');
				anchor.href = url;
				anchor.download = 'dsh-btw-history-' + stamp + '.json';
				document.body.appendChild(anchor);
				anchor.click();
				anchor.remove();
				window.setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 4000);
				flash('已导出 ' + payload.total + ' 条到下载目录');
				return;
			} catch { /* 下载不可用时退回剪贴板 */ }
			copyText(text);
			flash('已把 ' + payload.total + ' 条历史复制到剪贴板');
		}, [flash]);

		const onImportChange = useCallback(event => {
			const target = event && event.target;
			const file = target && target.files && target.files[0];
			if (!file) return;
			const reader = new FileReader();
			reader.onload = () => {
				try {
					const result = historyStore.importJson(String(reader.result || ''));
					flash(result.added === 0 ? '没有新增记录（可能已存在）' : '已导入 ' + result.added + ' 条 / ' + result.sessions + ' 个会话');
				} catch (error) {
					flash('导入失败：' + String(error && error.message ? error.message : error));
				}
			};
			reader.onerror = () => flash('读取文件失败');
			reader.readAsText(file, 'utf-8');
			if (target) target.value = '';
		}, [flash]);

		const selected = useMemo(
			() => items.find(item => item && item.id === selectedId) || null,
			[items, selectedId],
		);

		if (selected) {
			return h('div', { 'data-btw-panel': '' }, [
				h('div', { className: 'btw-panel-bar' }, [
					h('button', { className: 'btw-detail-back', type: 'button', onClick: () => setSelectedId(null) }, '‹ 返回列表'),
					h('span', { className: 'btw-spacer' }),
					h('button', { className: 'btw-btn', type: 'button', onClick: () => copyText(selected.answer) }, '复制'),
				]),
				h('div', { className: 'btw-panel-scroll' }, [
					h('div', { className: 'btw-detail' }, [
						h('div', { className: 'btw-detail-meta' }, new Date(selected.at).toLocaleString()),
						h('div', { className: 'btw-detail-note' }, selected.note || '（无提问内容）'),
						selected.error
							? h('div', { className: 'btw-error' }, selected.error)
							: (selected.answer
								? h(Markdown, { text: selected.answer, className: 'btw-detail-answer btw-md' })
								: h('div', { className: 'btw-detail-answer' }, '（无回答）')),
					]),
				]),
			]);
		}

		const settingsRow = editing
			? h('div', { className: 'btw-panel-settings' }, [
				h('label', null, [
					'每会话',
					h('input', {
						type: 'number', min: 10, max: 2000, value: draftItems,
						onChange: event => setDraftItems(event.target.value),
					}),
					'条',
				]),
				h('label', null, [
					'会话数',
					h('input', {
						type: 'number', min: 1, max: 200, value: draftSessions,
						onChange: event => setDraftSessions(event.target.value),
					}),
					'个',
				]),
				h('button', { className: 'btw-btn', type: 'button', onClick: saveSettings }, '保存'),
				h('button', { className: 'btw-btn', type: 'button', onClick: () => setEditing(false) }, '取消'),
			])
			: null;

		const menuRow = menu
			? h('div', { className: 'btw-panel-menu' }, [
				h('button', { className: 'btw-btn', type: 'button', onClick: openSettings }, '上限'),
				h('button', { className: 'btw-btn', type: 'button', onClick: doExport, disabled: items.length === 0 }, '导出'),
				h('button', { className: 'btw-btn', type: 'button', onClick: () => { if (fileRef.current) fileRef.current.click(); } }, '导入'),
				items.length > 0
					? h('button', {
						className: 'btw-btn',
						type: 'button',
						onClick: () => {
							historyStore.clear(sessionId);
							setSelectedId(null);
							flash('已清空本会话记录');
						},
					}, '清空')
					: null,
				h('input', {
					ref: fileRef,
					type: 'file',
					accept: 'application/json,.json',
					style: { display: 'none' },
					onChange: onImportChange,
				}),
			])
			: null;

		return h('div', { 'data-btw-panel': '' }, [
			h('div', { className: 'btw-panel-bar' }, [
				h('span', { className: 'btw-panel-count' }, items.length === 0 ? '暂无记录' : '共 ' + items.length + ' 条'),
				dropped.session > 0 ? h('span', { className: 'btw-panel-hint' }, '已丢 ' + dropped.session + ' 条') : null,
				h('span', { className: 'btw-spacer' }),
				h('button', {
					className: 'btw-btn',
					type: 'button',
					onClick: () => { setMenu(value => !value); setEditing(false); },
				}, menu ? '收起' : '⋯'),
			]),
			menuRow,
			settingsRow,
			status.warning
				? h('div', { className: 'btw-warn' }, status.warning)
				: (status.truncated ? h('div', { className: 'btw-warn' }, '本地存储接近上限：较长的回答已截断保存。') : null),
			notice ? h('div', { className: 'btw-notice' }, notice) : null,
			dropped.global > 0 ? h('div', { className: 'btw-list-meta' }, '本地存储已按上限回收 ' + dropped.global + ' 个更早会话的历史') : null,
			h('div', { className: 'btw-panel-scroll' }, [
				items.length === 0
					? h('div', { className: 'btw-empty' }, [
						'还没有侧问记录。',
						h('br'),
						'在输入框里用 ',
						h('code', null, '/btw 你的问题'),
						' 提问，记录会出现在这里。',
					])
					: items.map((item, index) => h('button', {
						key: item.id || index,
						type: 'button',
						className: 'btw-panel-row',
						onClick: () => setSelectedId(item.id),
						title: (item.note || '') + '\n' + (item.answer || ''),
					}, [
						h('span', { className: 'btw-row-title' }, titleOf(item)),
						h('span', { className: 'btw-row-time' }, formatTime(item.at)),
					])),
			]),
		]);
	}

	function BtwPanelTitle() {
		return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 } }, [
			h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
				h('path', { d: WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }),
			]),
			h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, '侧问历史'),
		]);
	}

	function BtwGuideIcon() {
		return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
			h('path', { d: WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }),
		]);
	}

	function BtwPanelGuide({ kind, title, description, useTabInfo }) {
		const info = typeof useTabInfo === 'function' ? useTabInfo() : null;
		const open = () => {
			try {
				const actions = info && info.tab && info.tab.actions;
				if (actions && typeof actions.openTab === 'function') {
					actions.openTab(kind || TAB_KIND, { replaceTab: true });
				}
			} catch {}
		};
		return h('button', {
			type: 'button',
			'data-sidebar-right-guide-entry': kind || TAB_KIND,
			onClick: open,
			style: {
				display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
				boxSizing: 'border-box', padding: '12px 14px',
				border: '0.5px solid var(--dsw-alias-border-l3, #e5e8ec)',
				borderRadius: '10px',
				background: 'var(--dsw-alias-bg-layer-1, #ffffff)',
				color: 'var(--dsw-alias-label-primary, #1a1a1a)',
				cursor: 'pointer', textAlign: 'left',
			},
		}, [
			h('span', {
				style: {
					width: '26px', height: '26px', borderRadius: '8px', flexShrink: 0,
					display: 'flex', alignItems: 'center', justifyContent: 'center',
					background: 'var(--dsw-alias-bg-layer-2, #f2f4f7)',
					color: 'var(--dsw-alias-label-secondary, #5b6068)',
				},
				'aria-hidden': 'true',
			}, [
				h('svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none' }, [
					h('path', { d: WHALE_PATH, stroke: 'currentColor', strokeWidth: 1 }),
				]),
			]),
			h('span', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 } }, [
				h('span', { style: { fontSize: '13.5px', lineHeight: '18px' } }, title || '侧问历史'),
				h('span', { style: { fontSize: '11.5px', lineHeight: '15px', color: 'var(--dsw-alias-label-tertiary, #8a919b)' } }, description || '查看本会话的 /btw 记录'),
			]),
		]);
	}

	/** 转录里的 /btw 命令行：负责在命令开始执行时立刻亮出待答弹层。 */
	function BtwCommandRow({ node }) {
		const outcome = node && node.outcome;
		const running = outcome === null || outcome === undefined;
		const args = node && node.args;
		const stamp = node && node.time;
		useEffect(() => {
			if (!node || node.name !== 'btw') return;
			if (running) {
				// 只对刚刚发生的侧问亮灯，避免翻旧会话时误触发。
				if (Number.isFinite(stamp) && Date.now() - stamp > 120000) return;
				patchPopup({
					open: true,
					pending: true,
					note: cleanNote(args),
					answer: '',
					error: null,
					at: Date.now(),
				});
				return;
			}
			// 兜底：本地没收到 command/executed（例如在另一个页面执行），
			// 但命令节点已经结算，就从节点里补齐答案。
			if (!popupState.pending || !outcome) return;
			const text = typeof outcome.text === 'string' ? outcome.text : '';
			if (outcome.kind === 'error') {
				patchPopup({ pending: false, answer: '', error: text || '侧问失败', at: Date.now() });
				return;
			}
			const payload = parsePayload(text);
			patchPopup({
				pending: false,
				note: payload.note || popupState.note,
				answer: payload.answer,
				error: null,
				at: Date.now(),
			});
		}, [node, running, args, stamp, outcome]);
		return null;
	}

	/**
	 * 斜杠菜单里的 `/btw` 行原来没有图标（宿主的命令描述符没有 icon 字段，
	 * 客户端只为内置命令配图标）。这里在菜单渲染后补一个装饰用的小鲸鱼：
	 * 只认文本恰好是 "btw" 的叶子节点，找不到就什么都不做。
	 */
	function installSlashMenuIcon() {
		if (typeof document === 'undefined' || typeof MutationObserver !== 'function') return () => {};
		const MARK = 'data-btw-menu-icon';
		let scheduled = false;
		const decorate = () => {
			scheduled = false;
			for (const list of document.querySelectorAll('[role="listbox"]')) {
				for (const leaf of list.querySelectorAll('span, div')) {
					if (leaf.children.length > 0) continue;
					if (leaf.textContent.trim() !== 'btw') continue;
					const host = leaf.parentElement;
					if (!host || host.querySelector('[' + MARK + ']')) continue;
					const icon = document.createElement('span');
					icon.setAttribute(MARK, '1');
					icon.setAttribute('aria-hidden', 'true');
					icon.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;margin-right:6px;vertical-align:-2px;opacity:.8;color:currentColor';
					icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="' + WHALE_PATH + '" stroke="currentColor" stroke-width="1"/></svg>';
					host.insertBefore(icon, leaf);
				}
			}
		};
		const schedule = () => {
			if (scheduled) return;
			scheduled = true;
			window.requestAnimationFrame(decorate);
		};
		const observer = new MutationObserver(schedule);
		observer.observe(document.body, { childList: true, subtree: true });
		window.addEventListener('focusin', schedule);
		schedule();
		return () => {
			observer.disconnect();
			window.removeEventListener('focusin', schedule);
			for (const node of document.querySelectorAll('[' + MARK + ']')) node.remove();
		};
	}

	/* ------------------------------------------------------------------ *
	 * 插件入口
	 * ------------------------------------------------------------------ */
	function apply(ctx) {
		const removeStyle = injectCSS();
		const locale = ctx.get ? ctx.get('locale') : undefined;
		const t = locale && typeof locale.bind === 'function' ? locale.bind(NS) : identity;
		void t;

		// 本客户端收到的 command/executed：统一落到弹层 + 本地历史。
		const handleExecuted = (sessionId, commandName, result) => {
			if (commandName !== 'btw') return;
			const kind = result && result.kind;
			const text = result && typeof result.text === 'string' ? result.text : '';
			const at = Date.now();
			const id = 'btw-' + at + '-' + Math.random().toString(36).slice(2, 8);
			if (kind === 'error') {
				const message = text || '侧问失败';
				patchPopup({ open: true, pending: false, answer: '', error: message, at });
				historyStore.add(sessionId, { id, note: popupState.note || '', answer: '', error: message, at });
				return;
			}
			const payload = parsePayload(text);
			const note = payload.note || popupState.note || '';
			patchPopup({ open: true, pending: false, note, answer: payload.answer, error: null, at });
			historyStore.add(sessionId, { id, note, answer: payload.answer, error: null, at });
		};

		const offExecuted = (() => {
			const events = ctx.events;
			if (!events || typeof events.on !== 'function') return () => {};
			const off = events.on('command/executed', handleExecuted);
			if (typeof off === 'function') return off;
			return () => { try { if (off && typeof off.dispose === 'function') off.dispose(); } catch {} };
		})();
		ctx.effect(() => () => { try { offExecuted(); } catch {} });

		// 弹层挂在输入框覆盖层上（每条会话一个实例，知道自己的 sessionId）。
		ctx.effect(() => ctx.slots.inject('conversation.input.overlay', () =>
			ctx.slots.register(
				{
					name: 'conversation.input.overlay',
					id: 'btw-popup',
					order: 60,
					inject: sessionId => ({ sessionId }),
				},
				BtwPopup,
			)));

		// /btw 命令节点不再渲染卡片，只做“开始执行”探针。
		ctx.effect(() => ctx.slots.inject('conversation.chat.commandview', () =>
			ctx.slots.register(
				{ name: 'conversation.chat.commandview', key: 'btw' },
				BtwCommandRow,
			)));

		// 右侧栏面板：仅在侧栏服务存在时注册，缺失时插件其余功能照常。
		ctx.inject(['sidebarRightTabs', 'sidebarRight'], scope => {
			const tabs = scope.sidebarRightTabs;
			const sidebar = scope.sidebarRight;
			if (!tabs || typeof tabs.register !== 'function') return;

			scope.effect(() => tabs.register({
				id: TAB_ID,
				kind: TAB_KIND,
				title: () => '侧问历史',
				guide: [{
					id: 'btw-history',
					order: 55,
					title: () => '侧问历史',
					description: () => '查看本会话的 /btw 侧问记录',
					icon: BtwGuideIcon,
				}],
			}));

			scope.effect(() => scope.slots.inject('sidebar.right.pane.tab', () =>
				scope.slots.register(
					{
						name: 'sidebar.right.pane.tab',
						key: TAB_ID,
						inject: sessionId => ({ sessionId }),
					},
					BtwHistoryPanel,
				)));

			scope.effect(() => scope.slots.inject('sidebar.right.pane.tab.title', () =>
				scope.slots.register(
					{ name: 'sidebar.right.pane.tab.title', key: TAB_ID },
					BtwPanelTitle,
				)));

			scope.effect(() => scope.slots.inject('sidebar.right.tab.guide.entry', () =>
				scope.slots.register(
					{ name: 'sidebar.right.tab.guide.entry', key: TAB_ID },
					BtwPanelGuide,
				)));

			void sidebar;
		});

		// 斜杠菜单给 /btw 补一个图标（装饰性的，失败不影响命令本身）
		ctx.effect(() => installSlashMenuIcon());

		ctx.effect(() => () => { removeStyle(); });
	}

	exports.apply = apply;
	exports.inject = inject;
	return module.exports;
}});
