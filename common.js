"use strict";
// Shared helpers for the Click to chat pages (index.html, group.html)

const $ = id => document.getElementById(id)
const digits = s => (s || "").replace(/\D/g, "")

// localStorage wrapper that never throws (private mode, disabled storage...)
const store = {
	get(key, def = null) {
		try { const v = localStorage.getItem(key); return v === null ? def : JSON.parse(v) } catch (e) { return def }
	},
	set(key, value) {
		try { localStorage.setItem(key, JSON.stringify(value)) } catch (e) { /* storage disabled or full */ }
	},
	clear() {
		try { localStorage.clear() } catch (e) { }
	},
}

// small non-blocking notification, needs an element with id="toast"
let toastTimer
function toast(text) {
	const el = $("toast")
	if (!el) return
	el.textContent = text
	el.classList.add("show")
	clearTimeout(toastTimer)
	toastTimer = setTimeout(() => el.classList.remove("show"), 2600)
}

function escapeHtml(s) {
	return String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]))
}

// on touch devices the app is the natural target, on desktop WhatsApp Web
const IS_MOBILE = window.matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

function waAppLink(full, text) {
	return "https://wa.me/" + full + (text ? "?text=" + encodeURIComponent(text) : "")
}
function waWebLink(full, text) {
	return "https://web.whatsapp.com/send?phone=" + full + (text ? "&text=" + encodeURIComponent(text) : "")
}

async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text)
		return true
	} catch (e) {
		const input = document.body.appendChild(document.createElement("textarea"))
		input.value = text
		input.select()
		let ok = false
		try { ok = document.execCommand("copy") } catch (e2) { }
		input.remove()
		return ok
	}
}

// ---------- country calling codes ----------
// data in countries.js (COUNTRY_DATA), loaded before this file

const Countries = (() => {
	let names = null
	try { names = new Intl.DisplayNames(["en"], { type: "region" }) } catch (e) { /* old browser: show ISO codes */ }

	const list = (typeof COUNTRY_DATA !== "undefined" ? COUNTRY_DATA : []).map(([iso, code, lead, lengths]) => ({
		iso,
		code,
		name: (names && names.of(iso)) || iso,
		lead: lead ? new RegExp("^(?:" + lead + ")") : null,  // national number start, for regions sharing a calling code
		lengths,                                            // possible national number lengths
	}))
	const byCode = {}
	list.forEach(c => (byCode[c.code] = byCode[c.code] || []).push(c))

	const api = {
		list,
		loaded: list.length > 0,

		// kept for compatibility with the page code: data is bundled, so it is ready immediately
		load(onChange) { onChange() },

		// does the international number belong to this country?
		matches(c, full) {
			return !!c && full.startsWith(c.code) && (!c.lead || c.lead.test(full.substring(c.code.length)))
		},

		// most specific country for the given international digits (e.g. 1242… → Bahamas, 1212… → United States)
		detect(full) {
			for (let len = Math.min(3, full.length); len > 0; len--) {
				const group = byCode[full.substring(0, len)]
				if (!group) continue
				const national = full.substring(len)
				return group.find(c => c.lead && c.lead.test(national)) || group[0]
			}
			return null
		},

		// is the national part a possible length for the detected country? (null when unknown)
		validLength(full) {
			const c = api.detect(full)
			if (!c || !c.lengths.length) return null
			return c.lengths.includes(full.length - c.code.length)
		},

		// "+44 7700900123"
		format(full) {
			const c = api.detect(full)
			return c ? "+" + c.code + " " + full.substring(c.code.length) : "+" + full
		},
	}
	return api
})()
