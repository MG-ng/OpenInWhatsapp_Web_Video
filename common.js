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

const Countries = (() => {
	const URL = "https://raw.githubusercontent.com/TrianguloY/OpenInWhatsapp_Translation/master/res/raw/countries_{}.txt"
	const KEY = "countriesCache"

	const api = {
		list: [],    // [{name, code, ext}] code = calling code ("1"), ext = full digit prefix used to detect ("1242")
		maxExt: 0,
		get loaded() { return api.list.length > 0 },

		parse(extText, nameText) {
			const exts = extText.split("\n")
			const names = nameText.split("\n")
			if (exts.length !== names.length) throw new Error("Invalid countries data")
			const list = []
			exts.forEach((line, i) => {
				if (!line.trim()) return
				line.split(";").forEach(ext => {
					ext = ext.trim()
					const code = ext.split(" ")[0]
					names[i].split(";").forEach(name => {
						name = name.trim()
						if (name) list.push({ name, code, ext: ext.replace(/ /g, "") })
					})
				})
			})
			return list
		},

		set(list) {
			api.list = list
			api.maxExt = Math.max(0, ...list.map(c => c.ext.length))
		},

		// loads from cache first (instant), then refreshes from the network. onChange is called each time the list changes
		load(onChange) {
			const cached = store.get(KEY)
			if (cached) {
				try { api.set(api.parse(cached.ext, cached.name)); onChange() } catch (e) { console.warn(e) }
			}
			return Promise.all(["ext", "name"].map(k => fetch(URL.replace("{}", k)).then(r => {
				if (!r.ok) throw new Error(r.status)
				return r.text()
			})))
				.then(([ext, name]) => {
					if (cached && cached.ext === ext && cached.name === name) return
					api.set(api.parse(ext, name))
					store.set(KEY, { ext, name })
					onChange()
				})
				.catch(e => console.warn("Could not load countries", e))
		},

		// longest known prefix of the given international digits
		detect(full) {
			for (let len = Math.min(api.maxExt, full.length); len > 0; len--) {
				const part = full.substring(0, len)
				const match = api.list.find(c => c.ext === part)
				if (match) return match
			}
			return null
		},

		// "+44 7700900123"
		format(full) {
			const c = api.detect(full)
			return c ? "+" + c.code + " " + full.substring(c.code.length) : "+" + full
		},
	}
	return api
})()
