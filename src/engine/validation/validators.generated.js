/* Automatisch erzeugt aus src/engine/schemas. Nicht von Hand ändern: npm run types:generate */
// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	function t(e) {
		let t = e.length, n = 0, r = 0, i;
		for (; r < t;) n++, (i = e.charCodeAt(r++)) >= 55296 && i <= 56319 && r < t && ((i = e.charCodeAt(r)) & 64512) == 56320 && r++;
		return n;
	}
	e.default = t, t.code = "require(\"ajv/dist/runtime/ucs2length\").default";
})), n = /* @__PURE__ */ e(((e, t) => {
	t.exports = function e(t, n) {
		if (t === n) return !0;
		if (t && n && typeof t == "object" && typeof n == "object") {
			if (t.constructor !== n.constructor) return !1;
			var r, i, a;
			if (Array.isArray(t)) {
				if ((r = t.length) != n.length) return !1;
				for (i = r; i-- !== 0;) if (!e(t[i], n[i])) return !1;
				return !0;
			}
			if (t.constructor === RegExp) return t.source === n.source && t.flags === n.flags;
			if (t.valueOf !== Object.prototype.valueOf) return t.valueOf() === n.valueOf();
			if (t.toString !== Object.prototype.toString) return t.toString() === n.toString();
			if (a = Object.keys(t), (r = a.length) !== Object.keys(n).length) return !1;
			for (i = r; i-- !== 0;) if (!Object.prototype.hasOwnProperty.call(n, a[i])) return !1;
			for (i = r; i-- !== 0;) {
				var o = a[i];
				if (!e(t[o], n[o])) return !1;
			}
			return !0;
		}
		return t !== t && n !== n;
	};
})), r = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 });
	var t = n();
	t.code = "require(\"ajv/dist/runtime/equal\").default", e.default = t;
})), i = /* @__PURE__ */ e(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.formatNames = e.fastFormats = e.fullFormats = void 0;
	function t(e, t) {
		return {
			validate: e,
			compare: t
		};
	}
	e.fullFormats = {
		date: t(i, a),
		time: t(s(!0), c),
		"date-time": t(d(!0), f),
		"iso-time": t(s(), l),
		"iso-date-time": t(d(), p),
		duration: /^P(?!$)((\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+S)?)?|(\d+W)?)$/,
		uri: function(e) {
			return m.test(e) && h.test(e);
		},
		"uri-reference": /^(?:[a-z][a-z0-9+\-.]*:)?(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'"()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'"()*+,;=:@]|%[0-9a-f]{2})*)*)?(?:\?(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'"()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i,
		"uri-template": /^(?:(?:[^\x00-\x20"'<>%\\^`{|}]|%[0-9a-f]{2})|\{[+#./;?&=,!@|]?(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?(?:,(?:[a-z0-9_]|%[0-9a-f]{2})+(?::[1-9][0-9]{0,3}|\*)?)*\})*$/i,
		url: /^(?:https?|ftp):\/\/(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)(?:\.(?:[a-z0-9\u{00a1}-\u{ffff}]+-)*[a-z0-9\u{00a1}-\u{ffff}]+)*(?:\.(?:[a-z\u{00a1}-\u{ffff}]{2,})))(?::\d{2,5})?(?:\/[^\s]*)?$/iu,
		email: /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i,
		hostname: /^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-0-9a-z]{0,61}[0-9a-z])?)*\.?$/i,
		ipv4: /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/,
		ipv6: /^((([0-9a-f]{1,4}:){7}([0-9a-f]{1,4}|:))|(([0-9a-f]{1,4}:){6}(:[0-9a-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){5}(((:[0-9a-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9a-f]{1,4}:){4}(((:[0-9a-f]{1,4}){1,3})|((:[0-9a-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){3}(((:[0-9a-f]{1,4}){1,4})|((:[0-9a-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){2}(((:[0-9a-f]{1,4}){1,5})|((:[0-9a-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9a-f]{1,4}:){1}(((:[0-9a-f]{1,4}){1,6})|((:[0-9a-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9a-f]{1,4}){1,7})|((:[0-9a-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))$/i,
		regex: function(e) {
			if (te.test(e)) return !1;
			try {
				return new RegExp(e), !0;
			} catch {
				return !1;
			}
		},
		uuid: /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
		"json-pointer": /^(?:\/(?:[^~/]|~0|~1)*)*$/,
		"json-pointer-uri-fragment": /^#(?:\/(?:[a-z0-9_\-.!$&'()*+,;:=@]|%[0-9a-f]{2}|~0|~1)*)*$/i,
		"relative-json-pointer": /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~0|~1)*)*)$/,
		byte: function(e) {
			return g.lastIndex = 0, g.test(e);
		},
		int32: {
			type: "number",
			validate: function(e) {
				return Number.isInteger(e) && e <= _ && e >= ee;
			}
		},
		int64: {
			type: "number",
			validate: function(e) {
				return Number.isInteger(e);
			}
		},
		float: {
			type: "number",
			validate: v
		},
		double: {
			type: "number",
			validate: v
		},
		password: !0,
		binary: !0
	}, e.fastFormats = {
		...e.fullFormats,
		date: t(/^\d\d\d\d-[0-1]\d-[0-3]\d$/, a),
		time: t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, c),
		"date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\dt(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)$/i, f),
		"iso-time": t(/^(?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, l),
		"iso-date-time": t(/^\d\d\d\d-[0-1]\d-[0-3]\d[t\s](?:[0-2]\d:[0-5]\d:[0-5]\d|23:59:60)(?:\.\d+)?(?:z|[+-]\d\d(?::?\d\d)?)?$/i, p),
		uri: /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/)?[^\s]*$/i,
		"uri-reference": /^(?:(?:[a-z][a-z0-9+\-.]*:)?\/?\/)?(?:[^\\\s#][^\s#]*)?(?:#[^\\\s]*)?$/i,
		email: /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i
	}, e.formatNames = Object.keys(e.fullFormats);
	var n = /^(\d\d\d\d)-(\d\d)-(\d\d)$/, r = [
		0,
		31,
		28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	];
	function i(e) {
		let t = n.exec(e);
		if (!t) return !1;
		let i = +t[1], a = +t[2], o = +t[3];
		return a >= 1 && a <= 12 && o >= 1 && o <= (a === 2 && i % 4 == 0 && (i % 100 != 0 || i % 400 == 0) ? 29 : r[a]);
	}
	function a(e, t) {
		if (e && t) return e > t ? 1 : e < t ? -1 : 0;
	}
	var o = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
	function s(e) {
		return function(t) {
			let n = o.exec(t);
			if (!n) return !1;
			let r = +n[1], i = +n[2], a = +n[3], s = n[4], c = n[5] === "-" ? -1 : 1, l = +(n[6] || 0), u = +(n[7] || 0);
			if (l > 23 || u > 59 || e && !s) return !1;
			if (r <= 23 && i <= 59 && a < 60) return !0;
			let d = i - u * c, f = r - l * c - +(d < 0);
			return (f === 23 || f === -1) && (d === 59 || d === -1) && a < 61;
		};
	}
	function c(e, t) {
		if (!(e && t)) return;
		let n = (/* @__PURE__ */ new Date("2020-01-01T" + e)).valueOf(), r = (/* @__PURE__ */ new Date("2020-01-01T" + t)).valueOf();
		if (n && r) return n - r;
	}
	function l(e, t) {
		if (!(e && t)) return;
		let n = o.exec(e), r = o.exec(t);
		if (n && r) return e = n[1] + n[2] + n[3], t = r[1] + r[2] + r[3], e > t ? 1 : e < t ? -1 : 0;
	}
	var u = /t|\s/i;
	function d(e) {
		let t = s(e);
		return function(e) {
			let n = e.split(u);
			return n.length === 2 && i(n[0]) && t(n[1]);
		};
	}
	function f(e, t) {
		if (!(e && t)) return;
		let n = new Date(e).valueOf(), r = new Date(t).valueOf();
		if (n && r) return n - r;
	}
	function p(e, t) {
		if (!(e && t)) return;
		let [n, r] = e.split(u), [i, o] = t.split(u), s = a(n, i);
		if (s !== void 0) return s || c(r, o);
	}
	var m = /\/|:/, h = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i, g = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/gm, ee = -(2 ** 31), _ = 2 ** 31 - 1;
	function v() {
		return !0;
	}
	var te = /[^\\]\\Z/;
})), a = er, o = {
	$schema: "https://json-schema.org/draft/2020-12/schema",
	$id: "https://brettspielsimulator.invalid/schemas/v1/game.manifest.schema.json",
	title: "GameManifest",
	description: "Beschreibt ein Spielpaket (game.manifest.json). Rein deklarativ: enthält weder Code noch externe Adressen für Assets.",
	type: "object",
	additionalProperties: !1,
	required: [
		"schemaVersion",
		"id",
		"title",
		"version",
		"language",
		"authors",
		"license",
		"players",
		"seats",
		"assets",
		"components",
		"decks",
		"zones",
		"hiddenZones",
		"statusTokens",
		"counters",
		"scenarios"
	],
	properties: {
		$schema: {
			description: "Nur für Editor-Unterstützung.",
			type: "string"
		},
		schemaVersion: { const: 1 },
		id: { $ref: "common.schema.json#/$defs/Id" },
		title: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		description: {
			type: "string",
			maxLength: 4e3
		},
		version: { $ref: "common.schema.json#/$defs/SemVer" },
		language: {
			description: "Sprache nach BCP 47, z. B. de oder en-GB.",
			type: "string",
			pattern: "^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$"
		},
		authors: {
			type: "array",
			minItems: 1,
			items: {
				type: "string",
				minLength: 1,
				maxLength: 120
			}
		},
		license: { $ref: "#/$defs/License" },
		players: { $ref: "#/$defs/PlayerRange" },
		seats: {
			description: "Sitzplätze in Zugreihenfolge.",
			type: "array",
			minItems: 1,
			maxItems: 16,
			items: { $ref: "#/$defs/SeatDefinition" }
		},
		assets: { $ref: "#/$defs/Assets" },
		components: {
			description: "Alle Spielmaterial-Typen.",
			type: "array",
			items: { $ref: "#/$defs/Component" }
		},
		decks: {
			description: "Kartensätze: Aktions-, Rollen-, Ziel- oder Ereigniskarten.",
			type: "array",
			items: { $ref: "#/$defs/DeckDefinition" }
		},
		zones: {
			description: "Öffentliche Bereiche auf dem Tisch.",
			type: "array",
			items: { $ref: "#/$defs/ZoneDefinition" }
		},
		hiddenZones: {
			description: "Verdeckte Bereiche. Jeder ist an Sitzplätze gebunden.",
			type: "array",
			items: { $ref: "#/$defs/HiddenZoneDefinition" }
		},
		statusTokens: {
			description: "Frei definierbare Zustandsmarker.",
			type: "array",
			items: { $ref: "#/$defs/StatusTokenDefinition" }
		},
		counters: {
			description: "Zahlenwerte: Ressourcen, Leisten, Runden-Timer.",
			type: "array",
			items: { $ref: "#/$defs/CounterDefinition" }
		},
		phases: {
			description: "Optionale Phasen eines Zuges, in Reihenfolge.",
			type: "array",
			items: { $ref: "#/$defs/PhaseDefinition" }
		},
		scenarios: {
			type: "array",
			minItems: 1,
			items: { $ref: "#/$defs/ScenarioDefinition" }
		}
	},
	$defs: {
		License: {
			description: "Lizenz des Spielpakets. Pflichtangabe; gilt für alle Inhalte ohne eigene Lizenzangabe.",
			type: "object",
			additionalProperties: !1,
			required: ["spdx", "holder"],
			properties: {
				spdx: {
					description: "SPDX-Kennung, z. B. CC-BY-4.0, oder LicenseRef-<Name> für eigene Bedingungen.",
					type: "string",
					pattern: "^[A-Za-z0-9][A-Za-z0-9.+() -]{0,99}$"
				},
				holder: {
					description: "Rechteinhaber.",
					type: "string",
					minLength: 1,
					maxLength: 200
				},
				url: {
					type: "string",
					pattern: "^https://[^\\s]+$"
				},
				attribution: {
					description: "Gewünschter Namensnennungstext.",
					type: "string",
					maxLength: 500
				}
			}
		},
		PlayerRange: {
			type: "object",
			additionalProperties: !1,
			required: ["min", "max"],
			properties: {
				min: {
					type: "integer",
					minimum: 1,
					maximum: 16
				},
				max: {
					type: "integer",
					minimum: 1,
					maximum: 16
				}
			}
		},
		SeatDefinition: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"color"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 80
				},
				color: { $ref: "common.schema.json#/$defs/Color" }
			}
		},
		Assets: {
			description: "Dateien des Pakets. Pfade sind relativ zum Paketordner; URLs und '..' sind nicht möglich.",
			type: "object",
			additionalProperties: !1,
			required: ["images", "models"],
			properties: {
				images: {
					description: "2D-Assets.",
					type: "array",
					items: { $ref: "#/$defs/ImageAsset" }
				},
				models: {
					description: "3D-Assets, nur in sich geschlossene GLB-Dateien.",
					type: "array",
					items: { $ref: "#/$defs/ModelAsset" }
				}
			}
		},
		ImageAsset: {
			type: "object",
			additionalProperties: !1,
			required: ["id", "path"],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				path: {
					type: "string",
					maxLength: 200,
					pattern: "^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.(png|jpg|jpeg|webp|avif|svg)$"
				},
				alt: {
					description: "Alternativtext für Barrierefreiheit.",
					type: "string",
					maxLength: 300
				},
				license: { $ref: "#/$defs/License" }
			}
		},
		ModelAsset: {
			type: "object",
			additionalProperties: !1,
			required: ["id", "path"],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				path: {
					type: "string",
					maxLength: 200,
					pattern: "^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.glb$"
				},
				license: { $ref: "#/$defs/License" }
			}
		},
		Face: {
			description: "Seite einer Karte oder eines Plans. Text wird im 2D-Layer scharf gesetzt und nie als HTML interpretiert.",
			type: "object",
			additionalProperties: !1,
			minProperties: 1,
			properties: {
				imageId: { $ref: "common.schema.json#/$defs/Id" },
				color: { $ref: "common.schema.json#/$defs/Color" },
				title: {
					type: "string",
					maxLength: 120
				},
				body: {
					type: "string",
					maxLength: 2e3
				},
				footer: {
					type: "string",
					maxLength: 200
				}
			}
		},
		SizeMm: {
			type: "object",
			additionalProperties: !1,
			required: [
				"width",
				"depth",
				"height"
			],
			properties: {
				width: {
					type: "number",
					exclusiveMinimum: 0,
					maximum: 2e3
				},
				depth: {
					type: "number",
					exclusiveMinimum: 0,
					maximum: 2e3
				},
				height: {
					type: "number",
					exclusiveMinimum: 0,
					maximum: 500
				}
			}
		},
		Component: {
			type: "object",
			required: ["kind"],
			discriminator: { propertyName: "kind" },
			oneOf: [
				{ $ref: "#/$defs/CardComponent" },
				{ $ref: "#/$defs/BoardComponent" },
				{ $ref: "#/$defs/PieceComponent" },
				{ $ref: "#/$defs/DieComponent" }
			]
		},
		CardComponent: {
			description: "Karte. Die Rückseite steht am Deck, damit verdeckte Karten ununterscheidbar sind.",
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"id",
				"name",
				"front"
			],
			properties: {
				kind: { const: "card" },
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				front: { $ref: "#/$defs/Face" },
				tags: {
					type: "array",
					uniqueItems: !0,
					items: { $ref: "common.schema.json#/$defs/Id" }
				}
			}
		},
		BoardComponent: {
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"id",
				"name",
				"face",
				"size"
			],
			properties: {
				kind: { const: "board" },
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				face: { $ref: "#/$defs/Face" },
				size: { $ref: "#/$defs/SizeMm" }
			}
		},
		PieceComponent: {
			description: "Figur, Spielstein oder Plättchen: einfache Grundform oder eigenes 3D-Modell.",
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"id",
				"name",
				"shape",
				"color"
			],
			properties: {
				kind: { const: "piece" },
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				color: { $ref: "common.schema.json#/$defs/Color" },
				shape: {
					type: "object",
					required: ["type"],
					discriminator: { propertyName: "type" },
					oneOf: [{ $ref: "#/$defs/PrimitiveShape" }, { $ref: "#/$defs/ModelShape" }]
				}
			}
		},
		PrimitiveShape: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"primitive",
				"size"
			],
			properties: {
				type: { const: "primitive" },
				primitive: { enum: [
					"box",
					"cylinder",
					"cone",
					"sphere",
					"hexagon",
					"pawn"
				] },
				size: { $ref: "#/$defs/SizeMm" }
			}
		},
		ModelShape: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"modelId",
				"scale"
			],
			properties: {
				type: { const: "model" },
				modelId: { $ref: "common.schema.json#/$defs/Id" },
				scale: {
					description: "Millimeter pro Modelleinheit.",
					type: "number",
					exclusiveMinimum: 0,
					maximum: 1e4
				}
			}
		},
		DieComponent: {
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"id",
				"name",
				"sides",
				"color"
			],
			properties: {
				kind: { const: "die" },
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				sides: { enum: [
					4,
					6,
					8,
					10,
					12,
					20
				] },
				color: { $ref: "common.schema.json#/$defs/Color" },
				labels: {
					description: "Eigene Beschriftung, ein Eintrag je Seite.",
					type: "array",
					items: {
						type: "string",
						maxLength: 20
					}
				}
			}
		},
		CardCount: {
			type: "object",
			additionalProperties: !1,
			required: ["componentId", "count"],
			properties: {
				componentId: { $ref: "common.schema.json#/$defs/Id" },
				count: {
					type: "integer",
					minimum: 1,
					maximum: 200
				}
			}
		},
		DeckDefinition: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"category",
				"back",
				"cardSize",
				"cards"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				category: { enum: [
					"action",
					"role",
					"goal",
					"event",
					"resource",
					"other"
				] },
				back: { $ref: "#/$defs/Face" },
				cardSize: { $ref: "#/$defs/SizeMm" },
				cards: {
					type: "array",
					minItems: 1,
					items: { $ref: "#/$defs/CardCount" }
				}
			}
		},
		ZoneDefinition: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"layout",
				"position",
				"size"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				layout: { enum: [
					"free",
					"pile",
					"row",
					"grid"
				] },
				position: { $ref: "common.schema.json#/$defs/Vec3" },
				size: { $ref: "#/$defs/SizeMm" }
			}
		},
		HiddenZoneDefinition: {
			description: "Verdeckter Bereich je Sitzplatz. Die Inhalte stehen nie im öffentlichen Spielstand.",
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"purpose",
				"seats",
				"countVisibility",
				"reveal"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				purpose: { enum: [
					"hand",
					"role",
					"secret-goal",
					"custom"
				] },
				seats: { $ref: "#/$defs/SeatSelection" },
				capacity: {
					description: "Höchstzahl an Karten. Ohne Angabe unbegrenzt.",
					type: "integer",
					minimum: 1,
					maximum: 500
				},
				countVisibility: {
					description: "Wer die Kartenanzahl sieht.",
					enum: ["public", "owner"]
				},
				reveal: {
					description: "Wann Inhalte aufgedeckt werden dürfen.",
					enum: [
						"owner-choice",
						"game-end",
						"never"
					]
				}
			}
		},
		SeatSelection: {
			description: "'each' gilt für jeden besetzten Platz, sonst eine Liste von Seat-IDs.",
			oneOf: [{ const: "each" }, {
				type: "array",
				minItems: 1,
				uniqueItems: !0,
				items: { $ref: "common.schema.json#/$defs/Id" }
			}]
		},
		StatusTokenDefinition: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"color",
				"attachTo",
				"maxStack"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 80
				},
				description: {
					type: "string",
					maxLength: 500
				},
				color: { $ref: "common.schema.json#/$defs/Color" },
				imageId: { $ref: "common.schema.json#/$defs/Id" },
				attachTo: {
					type: "array",
					minItems: 1,
					uniqueItems: !0,
					items: { enum: [
						"table",
						"seat",
						"zone",
						"object"
					] }
				},
				maxStack: {
					description: "Höchstzahl gleicher Marker am selben Ziel.",
					type: "integer",
					minimum: 1,
					maximum: 99
				}
			}
		},
		CounterDefinition: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"scope",
				"display",
				"visibility",
				"min",
				"max",
				"initial"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 80
				},
				scope: {
					description: "Ein Wert für den ganzen Tisch oder je Sitzplatz.",
					enum: ["table", "seat"]
				},
				display: { enum: [
					"number",
					"bar",
					"track",
					"timer"
				] },
				visibility: {
					description: "'owner' hält den Wert im privaten Spielstand; nur mit scope 'seat' erlaubt.",
					enum: ["public", "owner"]
				},
				min: { type: "integer" },
				max: { type: "integer" },
				initial: { type: "integer" },
				color: { $ref: "common.schema.json#/$defs/Color" },
				imageId: { $ref: "common.schema.json#/$defs/Id" },
				autoStep: { $ref: "#/$defs/CounterAutoStep" },
				thresholds: {
					description: "Beschriftete Stufen, z. B. 'Panik' ab 2.",
					type: "array",
					items: { $ref: "#/$defs/CounterThreshold" }
				}
			},
			if: {
				required: ["visibility"],
				properties: { visibility: { const: "owner" } }
			},
			then: { properties: { scope: { const: "seat" } } }
		},
		CounterAutoStep: {
			description: "Automatische Änderung, z. B. für Runden-Timer.",
			type: "object",
			additionalProperties: !1,
			required: ["on", "by"],
			properties: {
				on: { enum: ["turn-end", "round-end"] },
				by: {
					type: "integer",
					not: { const: 0 }
				}
			}
		},
		CounterThreshold: {
			type: "object",
			additionalProperties: !1,
			required: ["value", "label"],
			properties: {
				value: { type: "integer" },
				label: {
					type: "string",
					minLength: 1,
					maxLength: 80
				},
				color: { $ref: "common.schema.json#/$defs/Color" }
			}
		},
		PhaseDefinition: {
			type: "object",
			additionalProperties: !1,
			required: ["id", "name"],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 80
				}
			}
		},
		ScenarioDefinition: {
			description: "Startaufstellung. Reihenfolge: Material, Stapel, Ereignis-Pools, Austeilen, Zähler, Marker.",
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"placements",
				"deckSetups",
				"eventPools",
				"deals",
				"counterOverrides",
				"initialStatusTokens"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				description: {
					type: "string",
					maxLength: 4e3
				},
				players: { $ref: "#/$defs/PlayerRange" },
				placements: {
					type: "array",
					items: { $ref: "#/$defs/Placement" }
				},
				deckSetups: {
					type: "array",
					items: { $ref: "#/$defs/DeckSetup" }
				},
				eventPools: {
					type: "array",
					items: { $ref: "#/$defs/EventPool" }
				},
				deals: {
					type: "array",
					items: { $ref: "#/$defs/Deal" }
				},
				counterOverrides: {
					type: "array",
					items: { $ref: "#/$defs/CounterOverride" }
				},
				initialStatusTokens: {
					type: "array",
					items: { $ref: "#/$defs/InitialStatusToken" }
				}
			}
		},
		Placement: {
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"componentId",
				"position"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				componentId: { $ref: "common.schema.json#/$defs/Id" },
				position: { $ref: "common.schema.json#/$defs/Vec3" },
				rotationDeg: {
					description: "Drehung um die Hochachse in Grad.",
					type: "number",
					minimum: -360,
					maximum: 360
				},
				zoneId: { $ref: "common.schema.json#/$defs/Id" },
				seatId: {
					description: "Nur aufbauen, wenn dieser Platz besetzt ist, z. B. die Figur einer Person.",
					$ref: "common.schema.json#/$defs/Id"
				},
				locked: {
					description: "Unverrückbar, z. B. der Spielplan.",
					type: "boolean"
				}
			}
		},
		DeckSetup: {
			type: "object",
			additionalProperties: !1,
			required: [
				"deckId",
				"zoneId",
				"shuffle"
			],
			properties: {
				deckId: { $ref: "common.schema.json#/$defs/Id" },
				zoneId: { $ref: "common.schema.json#/$defs/Id" },
				shuffle: { type: "boolean" },
				cards: {
					description: "Auswahl aus dem Deck für dieses Szenario. Ohne Angabe das ganze Deck.",
					type: "array",
					minItems: 1,
					items: { $ref: "#/$defs/CardCount" }
				}
			}
		},
		EventPool: {
			description: "Eigener Ereignisstapel des Szenarios mit Auslöser.",
			type: "object",
			additionalProperties: !1,
			required: [
				"id",
				"name",
				"deckId",
				"zoneId",
				"targetZoneId",
				"shuffle",
				"trigger",
				"drawCount"
			],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				name: {
					type: "string",
					minLength: 1,
					maxLength: 120
				},
				deckId: { $ref: "common.schema.json#/$defs/Id" },
				zoneId: {
					description: "Zone des verdeckten Stapels.",
					$ref: "common.schema.json#/$defs/Id"
				},
				targetZoneId: {
					description: "Zone, in der gezogene Ereignisse offen ausliegen.",
					$ref: "common.schema.json#/$defs/Id"
				},
				shuffle: { type: "boolean" },
				trigger: { enum: [
					"round-start",
					"turn-start",
					"manual"
				] },
				drawCount: {
					type: "integer",
					minimum: 1,
					maximum: 20
				},
				cards: {
					description: "Auswahl aus dem Deck. Ohne Angabe das ganze Deck.",
					type: "array",
					minItems: 1,
					items: { $ref: "#/$defs/CardCount" }
				}
			}
		},
		Deal: {
			description: "Teilt Karten eines aufgebauten Decks in eine verdeckte Zone aus.",
			type: "object",
			additionalProperties: !1,
			required: [
				"deckId",
				"hiddenZoneId",
				"count"
			],
			properties: {
				deckId: { $ref: "common.schema.json#/$defs/Id" },
				hiddenZoneId: { $ref: "common.schema.json#/$defs/Id" },
				count: {
					description: "Karten je Sitzplatz.",
					type: "integer",
					minimum: 1,
					maximum: 100
				}
			}
		},
		CounterOverride: {
			type: "object",
			additionalProperties: !1,
			required: ["counterId", "value"],
			properties: {
				counterId: { $ref: "common.schema.json#/$defs/Id" },
				seatId: {
					description: "Nur für Zähler je Sitzplatz. Ohne Angabe gelten alle Plätze.",
					$ref: "common.schema.json#/$defs/Id"
				},
				value: { type: "integer" }
			}
		},
		InitialStatusToken: {
			type: "object",
			additionalProperties: !1,
			required: [
				"statusTokenId",
				"target",
				"count"
			],
			properties: {
				statusTokenId: { $ref: "common.schema.json#/$defs/Id" },
				target: { $ref: "#/$defs/InitialStatusTarget" },
				count: {
					type: "integer",
					minimum: 1,
					maximum: 99
				}
			}
		},
		InitialStatusTarget: { oneOf: [{
			type: "object",
			additionalProperties: !1,
			required: ["type"],
			properties: { type: { const: "table" } }
		}, {
			type: "object",
			additionalProperties: !1,
			required: ["type", "id"],
			properties: {
				type: { enum: [
					"seat",
					"zone",
					"placement"
				] },
				id: { $ref: "common.schema.json#/$defs/Id" }
			}
		}] }
	}
}, s = Object.prototype.hasOwnProperty, c = t().default, l = /* @__PURE__ */ RegExp("^(?!constructor$)[a-z][a-z0-9-]{0,63}$", "u");
function u(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = u.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!l.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(?!constructor$)[a-z][a-z0-9-]{0,63}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return u.errors = o, s === 0;
}
u.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
var d = /* @__PURE__ */ RegExp("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?$", "u");
function f(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = f.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!d.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return f.errors = o, s === 0;
}
f.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
var p = /* @__PURE__ */ RegExp("^[A-Za-z0-9][A-Za-z0-9.+() -]{0,99}$", "u"), m = /* @__PURE__ */ RegExp("^https://[^\\s]+$", "u");
function h(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = h.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.spdx === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "spdx" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.holder === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "holder" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "spdx" && n !== "holder" && n !== "url" && n !== "attribution") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.spdx !== void 0) {
			let n = e.spdx;
			if (typeof n == "string") {
				if (!p.test(n)) {
					let e = {
						instancePath: t + "/spdx",
						schemaPath: "#/properties/spdx/pattern",
						keyword: "pattern",
						params: { pattern: "^[A-Za-z0-9][A-Za-z0-9.+() -]{0,99}$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/spdx",
					schemaPath: "#/properties/spdx/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.holder !== void 0) {
			let n = e.holder;
			if (typeof n == "string") {
				if (c(n) > 200) {
					let e = {
						instancePath: t + "/holder",
						schemaPath: "#/properties/holder/maxLength",
						keyword: "maxLength",
						params: { limit: 200 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/holder",
						schemaPath: "#/properties/holder/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/holder",
					schemaPath: "#/properties/holder/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.url !== void 0) {
			let n = e.url;
			if (typeof n == "string") {
				if (!m.test(n)) {
					let e = {
						instancePath: t + "/url",
						schemaPath: "#/properties/url/pattern",
						keyword: "pattern",
						params: { pattern: "^https://[^\\s]+$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/url",
					schemaPath: "#/properties/url/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.attribution !== void 0) {
			let n = e.attribution;
			if (typeof n == "string") {
				if (c(n) > 500) {
					let e = {
						instancePath: t + "/attribution",
						schemaPath: "#/properties/attribution/maxLength",
						keyword: "maxLength",
						params: { limit: 500 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/attribution",
					schemaPath: "#/properties/attribution/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return h.errors = o, s === 0;
}
h.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function g(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = g.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.min === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "min" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.max === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "max" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "min" && n !== "max") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.min !== void 0) {
			let n = e.min;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/min",
					schemaPath: "#/properties/min/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 16 || isNaN(n)) {
					let e = {
						instancePath: t + "/min",
						schemaPath: "#/properties/min/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 16
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/min",
						schemaPath: "#/properties/min/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
		if (e.max !== void 0) {
			let n = e.max;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/max",
					schemaPath: "#/properties/max/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 16 || isNaN(n)) {
					let e = {
						instancePath: t + "/max",
						schemaPath: "#/properties/max/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 16
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/max",
						schemaPath: "#/properties/max/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return g.errors = o, s === 0;
}
g.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ee = /* @__PURE__ */ RegExp("^#[0-9a-fA-F]{6}$", "u");
function _(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = _.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!ee.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^#[0-9a-fA-F]{6}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return _.errors = o, s === 0;
}
_.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function v(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = v.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.color === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "color" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name" && n !== "color") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 80) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 80 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return v.errors = o, s === 0;
}
v.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var te = /* @__PURE__ */ RegExp("^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.(png|jpg|jpeg|webp|avif|svg)$", "u");
function ne(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = ne.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "path" && n !== "alt" && n !== "license") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.path !== void 0) {
			let n = e.path;
			if (typeof n == "string") {
				if (c(n) > 200) {
					let e = {
						instancePath: t + "/path",
						schemaPath: "#/properties/path/maxLength",
						keyword: "maxLength",
						params: { limit: 200 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (!te.test(n)) {
					let e = {
						instancePath: t + "/path",
						schemaPath: "#/properties/path/pattern",
						keyword: "pattern",
						params: { pattern: "^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.(png|jpg|jpeg|webp|avif|svg)$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/path",
					schemaPath: "#/properties/path/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.alt !== void 0) {
			let n = e.alt;
			if (typeof n == "string") {
				if (c(n) > 300) {
					let e = {
						instancePath: t + "/alt",
						schemaPath: "#/properties/alt/maxLength",
						keyword: "maxLength",
						params: { limit: 300 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/alt",
					schemaPath: "#/properties/alt/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.license !== void 0 && (h(e.license, {
			instancePath: t + "/license",
			parentData: e,
			parentDataProperty: "license",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? h.errors : o.concat(h.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ne.errors = o, s === 0;
}
ne.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var re = /* @__PURE__ */ RegExp("^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.glb$", "u");
function ie(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = ie.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "path" && n !== "license") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.path !== void 0) {
			let n = e.path;
			if (typeof n == "string") {
				if (c(n) > 200) {
					let e = {
						instancePath: t + "/path",
						schemaPath: "#/properties/path/maxLength",
						keyword: "maxLength",
						params: { limit: 200 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (!re.test(n)) {
					let e = {
						instancePath: t + "/path",
						schemaPath: "#/properties/path/pattern",
						keyword: "pattern",
						params: { pattern: "^assets/([A-Za-z0-9_][A-Za-z0-9_.-]*/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\\.glb$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/path",
					schemaPath: "#/properties/path/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.license !== void 0 && (h(e.license, {
			instancePath: t + "/license",
			parentData: e,
			parentDataProperty: "license",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? h.errors : o.concat(h.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ie.errors = o, s === 0;
}
ie.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ae(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ae.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.images === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "images" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.models === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "models" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "images" && n !== "models") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.images !== void 0) {
			let n = e.images;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) ne(n[r], {
					instancePath: t + "/images/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ne.errors : o.concat(ne.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/images",
					schemaPath: "#/properties/images/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.models !== void 0) {
			let n = e.models;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) ie(n[r], {
					instancePath: t + "/models/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ie.errors : o.concat(ie.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/models",
					schemaPath: "#/properties/models/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ae.errors = o, s === 0;
}
ae.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function y(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = y.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (Object.keys(e).length < 1) {
			let e = {
				instancePath: t,
				schemaPath: "#/minProperties",
				keyword: "minProperties",
				params: { limit: 1 }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "imageId" && n !== "color" && n !== "title" && n !== "body" && n !== "footer") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.imageId !== void 0 && (u(e.imageId, {
			instancePath: t + "/imageId",
			parentData: e,
			parentDataProperty: "imageId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length)), e.title !== void 0) {
			let n = e.title;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/title",
						schemaPath: "#/properties/title/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/title",
					schemaPath: "#/properties/title/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.body !== void 0) {
			let n = e.body;
			if (typeof n == "string") {
				if (c(n) > 2e3) {
					let e = {
						instancePath: t + "/body",
						schemaPath: "#/properties/body/maxLength",
						keyword: "maxLength",
						params: { limit: 2e3 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/body",
					schemaPath: "#/properties/body/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.footer !== void 0) {
			let n = e.footer;
			if (typeof n == "string") {
				if (c(n) > 200) {
					let e = {
						instancePath: t + "/footer",
						schemaPath: "#/properties/footer/maxLength",
						keyword: "maxLength",
						params: { limit: 200 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/footer",
					schemaPath: "#/properties/footer/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return y.errors = o, s === 0;
}
y.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var oe = r().default;
function se(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = se.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.front === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "front" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "id" && n !== "name" && n !== "front" && n !== "tags") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "card") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "card" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.front !== void 0 && (y(e.front, {
			instancePath: t + "/front",
			parentData: e,
			parentDataProperty: "front",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? y.errors : o.concat(y.errors), s = o.length)), e.tags !== void 0) {
			let n = e.tags;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) u(n[r], {
					instancePath: t + "/tags/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length);
				let r = n.length, c;
				if (r > 1) {
					e: for (; r--;) for (c = r; c--;) if (oe(n[r], n[c])) {
						let e = {
							instancePath: t + "/tags",
							schemaPath: "#/properties/tags/uniqueItems",
							keyword: "uniqueItems",
							params: {
								i: r,
								j: c
							}
						};
						o === null ? o = [e] : o.push(e), s++;
						break e;
					}
				}
			} else {
				let e = {
					instancePath: t + "/tags",
					schemaPath: "#/properties/tags/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return se.errors = o, s === 0;
}
se.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function b(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = b.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.width === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "width" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.depth === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "depth" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.height === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "height" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "width" && n !== "depth" && n !== "height") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.width !== void 0) {
			let n = e.width;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 2e3 || isNaN(n)) {
					let e = {
						instancePath: t + "/width",
						schemaPath: "#/properties/width/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 2e3
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n <= 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/width",
						schemaPath: "#/properties/width/exclusiveMinimum",
						keyword: "exclusiveMinimum",
						params: {
							comparison: ">",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/width",
					schemaPath: "#/properties/width/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.depth !== void 0) {
			let n = e.depth;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 2e3 || isNaN(n)) {
					let e = {
						instancePath: t + "/depth",
						schemaPath: "#/properties/depth/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 2e3
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n <= 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/depth",
						schemaPath: "#/properties/depth/exclusiveMinimum",
						keyword: "exclusiveMinimum",
						params: {
							comparison: ">",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/depth",
					schemaPath: "#/properties/depth/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.height !== void 0) {
			let n = e.height;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 500 || isNaN(n)) {
					let e = {
						instancePath: t + "/height",
						schemaPath: "#/properties/height/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 500
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n <= 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/height",
						schemaPath: "#/properties/height/exclusiveMinimum",
						keyword: "exclusiveMinimum",
						params: {
							comparison: ">",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/height",
					schemaPath: "#/properties/height/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return b.errors = o, s === 0;
}
b.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ce(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = ce.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.face === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "face" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.size === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "size" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "id" && n !== "name" && n !== "face" && n !== "size") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "board") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "board" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.face !== void 0 && (y(e.face, {
			instancePath: t + "/face",
			parentData: e,
			parentDataProperty: "face",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? y.errors : o.concat(y.errors), s = o.length)), e.size !== void 0 && (b(e.size, {
			instancePath: t + "/size",
			parentData: e,
			parentDataProperty: "size",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? b.errors : o.concat(b.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ce.errors = o, s === 0;
}
ce.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var le = {
	type: "object",
	additionalProperties: !1,
	required: [
		"type",
		"primitive",
		"size"
	],
	properties: {
		type: { const: "primitive" },
		primitive: { enum: [
			"box",
			"cylinder",
			"cone",
			"sphere",
			"hexagon",
			"pawn"
		] },
		size: { $ref: "#/$defs/SizeMm" }
	}
};
function ue(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ue.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.primitive === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "primitive" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.size === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "size" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "primitive" && n !== "size") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "primitive") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "primitive" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.primitive !== void 0) {
			let n = e.primitive;
			if (n !== "box" && n !== "cylinder" && n !== "cone" && n !== "sphere" && n !== "hexagon" && n !== "pawn") {
				let e = {
					instancePath: t + "/primitive",
					schemaPath: "#/properties/primitive/enum",
					keyword: "enum",
					params: { allowedValues: le.properties.primitive.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.size !== void 0 && (b(e.size, {
			instancePath: t + "/size",
			parentData: e,
			parentDataProperty: "size",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? b.errors : o.concat(b.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ue.errors = o, s === 0;
}
ue.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function de(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = de.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.modelId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "modelId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.scale === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scale" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "modelId" && n !== "scale") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "model") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "model" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.modelId !== void 0 && (u(e.modelId, {
			instancePath: t + "/modelId",
			parentData: e,
			parentDataProperty: "modelId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.scale !== void 0) {
			let n = e.scale;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1e4 || isNaN(n)) {
					let e = {
						instancePath: t + "/scale",
						schemaPath: "#/properties/scale/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1e4
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n <= 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/scale",
						schemaPath: "#/properties/scale/exclusiveMinimum",
						keyword: "exclusiveMinimum",
						params: {
							comparison: ">",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/scale",
					schemaPath: "#/properties/scale/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return de.errors = o, s === 0;
}
de.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function et(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = et.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.shape === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "shape" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.color === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "color" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "id" && n !== "name" && n !== "color" && n !== "shape") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "piece") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "piece" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length)), e.shape !== void 0) {
			let n = e.shape;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				if (n.type === void 0) {
					let e = {
						instancePath: t + "/shape",
						schemaPath: "#/properties/shape/required",
						keyword: "required",
						params: { missingProperty: "type" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let r = n.type;
				if (typeof r == "string") {
					if (r === "primitive") {
						ue(n, {
							instancePath: t + "/shape",
							parentData: e,
							parentDataProperty: "shape",
							rootData: i,
							dynamicAnchors: a
						}) || (o = o === null ? ue.errors : o.concat(ue.errors), s = o.length);
						var d = !0;
					} else if (r === "model") de(n, {
						instancePath: t + "/shape",
						parentData: e,
						parentDataProperty: "shape",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? de.errors : o.concat(de.errors), s = o.length), d !== !0 && (d = !0);
					else {
						let e = {
							instancePath: t + "/shape",
							schemaPath: "#/properties/shape/discriminator",
							keyword: "discriminator",
							params: {
								error: "mapping",
								tag: "type",
								tagValue: r
							}
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				} else {
					let e = {
						instancePath: t + "/shape",
						schemaPath: "#/properties/shape/discriminator",
						keyword: "discriminator",
						params: {
							error: "tag",
							tag: "type",
							tagValue: r
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/shape",
					schemaPath: "#/properties/shape/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return et.errors = o, s === 0;
}
et.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var tt = {
	type: "object",
	additionalProperties: !1,
	required: [
		"kind",
		"id",
		"name",
		"sides",
		"color"
	],
	properties: {
		kind: { const: "die" },
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		sides: { enum: [
			4,
			6,
			8,
			10,
			12,
			20
		] },
		color: { $ref: "common.schema.json#/$defs/Color" },
		labels: {
			description: "Eigene Beschriftung, ein Eintrag je Seite.",
			type: "array",
			items: {
				type: "string",
				maxLength: 20
			}
		}
	}
};
function nt(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = nt.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.sides === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "sides" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.color === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "color" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "id" && n !== "name" && n !== "sides" && n !== "color" && n !== "labels") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "die") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "die" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.sides !== void 0) {
			let n = e.sides;
			if (n !== 4 && n !== 6 && n !== 8 && n !== 10 && n !== 12 && n !== 20) {
				let e = {
					instancePath: t + "/sides",
					schemaPath: "#/properties/sides/enum",
					keyword: "enum",
					params: { allowedValues: tt.properties.sides.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length)), e.labels !== void 0) {
			let n = e.labels;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) {
					let e = n[r];
					if (typeof e == "string") {
						if (c(e) > 20) {
							let e = {
								instancePath: t + "/labels/" + r,
								schemaPath: "#/properties/labels/items/maxLength",
								keyword: "maxLength",
								params: { limit: 20 }
							};
							o === null ? o = [e] : o.push(e), s++;
						}
					} else {
						let e = {
							instancePath: t + "/labels/" + r,
							schemaPath: "#/properties/labels/items/type",
							keyword: "type",
							params: { type: "string" }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
			} else {
				let e = {
					instancePath: t + "/labels",
					schemaPath: "#/properties/labels/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return nt.errors = o, s === 0;
}
nt.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function rt(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = rt.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		let c = e.kind;
		if (typeof c == "string") {
			if (c === "card") {
				se(e, {
					instancePath: t,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? se.errors : o.concat(se.errors), s = o.length);
				var l = !0;
			} else if (c === "board") ce(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ce.errors : o.concat(ce.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "piece") et(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? et.errors : o.concat(et.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "die") nt(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? nt.errors : o.concat(nt.errors), s = o.length), l !== !0 && (l = !0);
			else {
				let e = {
					instancePath: t,
					schemaPath: "#/discriminator",
					keyword: "discriminator",
					params: {
						error: "mapping",
						tag: "kind",
						tagValue: c
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/discriminator",
				keyword: "discriminator",
				params: {
					error: "tag",
					tag: "kind",
					tagValue: c
				}
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return rt.errors = o, c.props = l, s === 0;
}
rt.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
var it = {
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"category",
		"back",
		"cardSize",
		"cards"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		category: { enum: [
			"action",
			"role",
			"goal",
			"event",
			"resource",
			"other"
		] },
		back: { $ref: "#/$defs/Face" },
		cardSize: { $ref: "#/$defs/SizeMm" },
		cards: {
			type: "array",
			minItems: 1,
			items: { $ref: "#/$defs/CardCount" }
		}
	}
};
function x(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = x.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.componentId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "componentId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "componentId" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.componentId !== void 0 && (u(e.componentId, {
			instancePath: t + "/componentId",
			parentData: e,
			parentDataProperty: "componentId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 200 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 200
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return x.errors = o, s === 0;
}
x.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function at(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = at.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.category === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "category" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.back === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "back" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.cardSize === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "cardSize" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.cards === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "cards" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name" && n !== "category" && n !== "back" && n !== "cardSize" && n !== "cards") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.category !== void 0) {
			let n = e.category;
			if (n !== "action" && n !== "role" && n !== "goal" && n !== "event" && n !== "resource" && n !== "other") {
				let e = {
					instancePath: t + "/category",
					schemaPath: "#/properties/category/enum",
					keyword: "enum",
					params: { allowedValues: it.properties.category.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.back !== void 0 && (y(e.back, {
			instancePath: t + "/back",
			parentData: e,
			parentDataProperty: "back",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? y.errors : o.concat(y.errors), s = o.length)), e.cardSize !== void 0 && (b(e.cardSize, {
			instancePath: t + "/cardSize",
			parentData: e,
			parentDataProperty: "cardSize",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? b.errors : o.concat(b.errors), s = o.length)), e.cards !== void 0) {
			let n = e.cards;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/cards",
						schemaPath: "#/properties/cards/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) x(n[r], {
					instancePath: t + "/cards/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? x.errors : o.concat(x.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/cards",
					schemaPath: "#/properties/cards/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return at.errors = o, s === 0;
}
at.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ot = {
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"layout",
		"position",
		"size"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		layout: { enum: [
			"free",
			"pile",
			"row",
			"grid"
		] },
		position: { $ref: "common.schema.json#/$defs/Vec3" },
		size: { $ref: "#/$defs/SizeMm" }
	}
};
function S(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = S.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.x === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "x" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.y === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "y" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.z === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "z" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "x" && n !== "y" && n !== "z") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.x !== void 0) {
			let n = e.x;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/x",
					schemaPath: "#/properties/x/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.y !== void 0) {
			let n = e.y;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/y",
					schemaPath: "#/properties/y/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.z !== void 0) {
			let n = e.z;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/z",
					schemaPath: "#/properties/z/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return S.errors = o, s === 0;
}
S.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function st(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = st.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.layout === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "layout" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.size === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "size" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name" && n !== "layout" && n !== "position" && n !== "size") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.layout !== void 0) {
			let n = e.layout;
			if (n !== "free" && n !== "pile" && n !== "row" && n !== "grid") {
				let e = {
					instancePath: t + "/layout",
					schemaPath: "#/properties/layout/enum",
					keyword: "enum",
					params: { allowedValues: ot.properties.layout.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.position !== void 0 && (S(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? S.errors : o.concat(S.errors), s = o.length)), e.size !== void 0 && (b(e.size, {
			instancePath: t + "/size",
			parentData: e,
			parentDataProperty: "size",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? b.errors : o.concat(b.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return st.errors = o, s === 0;
}
st.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ct = {
	description: "Verdeckter Bereich je Sitzplatz. Die Inhalte stehen nie im öffentlichen Spielstand.",
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"purpose",
		"seats",
		"countVisibility",
		"reveal"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		purpose: { enum: [
			"hand",
			"role",
			"secret-goal",
			"custom"
		] },
		seats: { $ref: "#/$defs/SeatSelection" },
		capacity: {
			description: "Höchstzahl an Karten. Ohne Angabe unbegrenzt.",
			type: "integer",
			minimum: 1,
			maximum: 500
		},
		countVisibility: {
			description: "Wer die Kartenanzahl sieht.",
			enum: ["public", "owner"]
		},
		reveal: {
			description: "Wann Inhalte aufgedeckt werden dürfen.",
			enum: [
				"owner-choice",
				"game-end",
				"never"
			]
		}
	}
};
function lt(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = lt.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, d = !1, f = null, p = s;
	if (e !== "each") {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/const",
			keyword: "const",
			params: { allowedValue: "each" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var m = p === s;
	m && (d = !0, f = 0);
	let h = s;
	if (Array.isArray(e)) {
		if (e.length < 1) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/minItems",
				keyword: "minItems",
				params: { limit: 1 }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		let n = e.length;
		for (let r = 0; r < n; r++) u(e[r], {
			instancePath: t + "/" + r,
			parentData: e,
			parentDataProperty: r,
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length);
		let r = e.length, c;
		if (r > 1) {
			e: for (; r--;) for (c = r; c--;) if (oe(e[r], e[c])) {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/1/uniqueItems",
					keyword: "uniqueItems",
					params: {
						i: r,
						j: c
					}
				};
				o === null ? o = [e] : o.push(e), s++;
				break e;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "array" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var m = h === s;
	if (m && d) d = !1, f = [f, 1];
	else if (m) {
		d = !0, f = 1;
		var g = !0;
	}
	if (d) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: f }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return lt.errors = o, c.items = g, s === 0;
}
lt.evaluated = {
	dynamicProps: !1,
	dynamicItems: !0
};
function ut(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = ut.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.purpose === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "purpose" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seats === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seats" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.countVisibility === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "countVisibility" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.reveal === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "reveal" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name" && n !== "purpose" && n !== "seats" && n !== "capacity" && n !== "countVisibility" && n !== "reveal") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.purpose !== void 0) {
			let n = e.purpose;
			if (n !== "hand" && n !== "role" && n !== "secret-goal" && n !== "custom") {
				let e = {
					instancePath: t + "/purpose",
					schemaPath: "#/properties/purpose/enum",
					keyword: "enum",
					params: { allowedValues: ct.properties.purpose.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.seats !== void 0 && (lt(e.seats, {
			instancePath: t + "/seats",
			parentData: e,
			parentDataProperty: "seats",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? lt.errors : o.concat(lt.errors), s = o.length)), e.capacity !== void 0) {
			let n = e.capacity;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/capacity",
					schemaPath: "#/properties/capacity/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 500 || isNaN(n)) {
					let e = {
						instancePath: t + "/capacity",
						schemaPath: "#/properties/capacity/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 500
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/capacity",
						schemaPath: "#/properties/capacity/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
		if (e.countVisibility !== void 0) {
			let n = e.countVisibility;
			if (n !== "public" && n !== "owner") {
				let e = {
					instancePath: t + "/countVisibility",
					schemaPath: "#/properties/countVisibility/enum",
					keyword: "enum",
					params: { allowedValues: ct.properties.countVisibility.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.reveal !== void 0) {
			let n = e.reveal;
			if (n !== "owner-choice" && n !== "game-end" && n !== "never") {
				let e = {
					instancePath: t + "/reveal",
					schemaPath: "#/properties/reveal/enum",
					keyword: "enum",
					params: { allowedValues: ct.properties.reveal.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ut.errors = o, s === 0;
}
ut.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var dt = {
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"color",
		"attachTo",
		"maxStack"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 80
		},
		description: {
			type: "string",
			maxLength: 500
		},
		color: { $ref: "common.schema.json#/$defs/Color" },
		imageId: { $ref: "common.schema.json#/$defs/Id" },
		attachTo: {
			type: "array",
			minItems: 1,
			uniqueItems: !0,
			items: { enum: [
				"table",
				"seat",
				"zone",
				"object"
			] }
		},
		maxStack: {
			description: "Höchstzahl gleicher Marker am selben Ziel.",
			type: "integer",
			minimum: 1,
			maximum: 99
		}
	}
};
function C(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = C.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.color === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "color" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.attachTo === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "attachTo" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.maxStack === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "maxStack" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name" && n !== "description" && n !== "color" && n !== "imageId" && n !== "attachTo" && n !== "maxStack") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 80) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 80 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.description !== void 0) {
			let n = e.description;
			if (typeof n == "string") {
				if (c(n) > 500) {
					let e = {
						instancePath: t + "/description",
						schemaPath: "#/properties/description/maxLength",
						keyword: "maxLength",
						params: { limit: 500 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/description",
					schemaPath: "#/properties/description/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length)), e.imageId !== void 0 && (u(e.imageId, {
			instancePath: t + "/imageId",
			parentData: e,
			parentDataProperty: "imageId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.attachTo !== void 0) {
			let n = e.attachTo;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/attachTo",
						schemaPath: "#/properties/attachTo/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) {
					let e = n[r];
					if (e !== "table" && e !== "seat" && e !== "zone" && e !== "object") {
						let e = {
							instancePath: t + "/attachTo/" + r,
							schemaPath: "#/properties/attachTo/items/enum",
							keyword: "enum",
							params: { allowedValues: dt.properties.attachTo.items.enum }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
				let r = n.length, i;
				if (r > 1) {
					e: for (; r--;) for (i = r; i--;) if (oe(n[r], n[i])) {
						let e = {
							instancePath: t + "/attachTo",
							schemaPath: "#/properties/attachTo/uniqueItems",
							keyword: "uniqueItems",
							params: {
								i: r,
								j: i
							}
						};
						o === null ? o = [e] : o.push(e), s++;
						break e;
					}
				}
			} else {
				let e = {
					instancePath: t + "/attachTo",
					schemaPath: "#/properties/attachTo/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.maxStack !== void 0) {
			let n = e.maxStack;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/maxStack",
					schemaPath: "#/properties/maxStack/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 99 || isNaN(n)) {
					let e = {
						instancePath: t + "/maxStack",
						schemaPath: "#/properties/maxStack/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 99
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/maxStack",
						schemaPath: "#/properties/maxStack/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return C.errors = o, s === 0;
}
C.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var en = {
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"scope",
		"display",
		"visibility",
		"min",
		"max",
		"initial"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 80
		},
		scope: {
			description: "Ein Wert für den ganzen Tisch oder je Sitzplatz.",
			enum: ["table", "seat"]
		},
		display: { enum: [
			"number",
			"bar",
			"track",
			"timer"
		] },
		visibility: {
			description: "'owner' hält den Wert im privaten Spielstand; nur mit scope 'seat' erlaubt.",
			enum: ["public", "owner"]
		},
		min: { type: "integer" },
		max: { type: "integer" },
		initial: { type: "integer" },
		color: { $ref: "common.schema.json#/$defs/Color" },
		imageId: { $ref: "common.schema.json#/$defs/Id" },
		autoStep: { $ref: "#/$defs/CounterAutoStep" },
		thresholds: {
			description: "Beschriftete Stufen, z. B. 'Panik' ab 2.",
			type: "array",
			items: { $ref: "#/$defs/CounterThreshold" }
		}
	},
	if: {
		required: ["visibility"],
		properties: { visibility: { const: "owner" } }
	},
	then: { properties: { scope: { const: "seat" } } }
}, tn = {
	description: "Automatische Änderung, z. B. für Runden-Timer.",
	type: "object",
	additionalProperties: !1,
	required: ["on", "by"],
	properties: {
		on: { enum: ["turn-end", "round-end"] },
		by: {
			type: "integer",
			not: { const: 0 }
		}
	}
};
function w(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = w.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.on === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "on" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.by === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "by" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "on" && n !== "by") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.on !== void 0) {
			let n = e.on;
			if (n !== "turn-end" && n !== "round-end") {
				let e = {
					instancePath: t + "/on",
					schemaPath: "#/properties/on/enum",
					keyword: "enum",
					params: { allowedValues: tn.properties.on.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.by !== void 0) {
			let n = e.by;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/by",
					schemaPath: "#/properties/by/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			let r = s, i = s;
			if (n !== 0) {
				let e = {};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (i === s) {
				let e = {
					instancePath: t + "/by",
					schemaPath: "#/properties/by/not",
					keyword: "not",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			} else s = r, o !== null && (r ? o.length = r : o = null);
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return w.errors = o, s === 0;
}
w.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function T(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = T.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.label === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "label" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "value" && n !== "label" && n !== "color") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value !== void 0) {
			let n = e.value;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.label !== void 0) {
			let n = e.label;
			if (typeof n == "string") {
				if (c(n) > 80) {
					let e = {
						instancePath: t + "/label",
						schemaPath: "#/properties/label/maxLength",
						keyword: "maxLength",
						params: { limit: 80 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/label",
						schemaPath: "#/properties/label/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/label",
					schemaPath: "#/properties/label/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return T.errors = o, s === 0;
}
T.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function E(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, l = 0, d = E.evaluated;
	d.dynamicProps && (d.props = void 0), d.dynamicItems && (d.items = void 0);
	let f = l, p = !0, m = l;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.visibility === void 0) {
			let e = {};
			o === null ? o = [e] : o.push(e), l++;
		} else if (e.visibility !== void 0 && e.visibility !== "owner") {
			let e = {};
			o === null ? o = [e] : o.push(e), l++;
		}
	}
	var h = m === l;
	if (l = f, o !== null && (f ? o.length = f : o = null), h) {
		let n = l;
		if (e && typeof e == "object" && !Array.isArray(e) && e.scope !== void 0 && e.scope !== "seat") {
			let e = {
				instancePath: t + "/scope",
				schemaPath: "#/then/properties/scope/const",
				keyword: "const",
				params: { allowedValue: "seat" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		var h = n === l;
		if (p = h) {
			var g = {};
			g.scope = !0, g.visibility = !0;
		}
	}
	if (!p) {
		let e = {
			instancePath: t,
			schemaPath: "#/if",
			keyword: "if",
			params: { failingKeyword: "then" }
		};
		o === null ? o = [e] : o.push(e), l++;
	}
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.scope === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scope" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.display === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "display" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.visibility === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "visibility" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.min === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "min" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.max === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "max" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.initial === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "initial" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		for (let n in e) if (!s.call(en.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 80) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 80 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.scope !== void 0) {
			let n = e.scope;
			if (n !== "table" && n !== "seat") {
				let e = {
					instancePath: t + "/scope",
					schemaPath: "#/properties/scope/enum",
					keyword: "enum",
					params: { allowedValues: en.properties.scope.enum }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.display !== void 0) {
			let n = e.display;
			if (n !== "number" && n !== "bar" && n !== "track" && n !== "timer") {
				let e = {
					instancePath: t + "/display",
					schemaPath: "#/properties/display/enum",
					keyword: "enum",
					params: { allowedValues: en.properties.display.enum }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.visibility !== void 0) {
			let n = e.visibility;
			if (n !== "public" && n !== "owner") {
				let e = {
					instancePath: t + "/visibility",
					schemaPath: "#/properties/visibility/enum",
					keyword: "enum",
					params: { allowedValues: en.properties.visibility.enum }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.min !== void 0) {
			let n = e.min;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/min",
					schemaPath: "#/properties/min/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.max !== void 0) {
			let n = e.max;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/max",
					schemaPath: "#/properties/max/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.initial !== void 0) {
			let n = e.initial;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/initial",
					schemaPath: "#/properties/initial/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.color !== void 0 && (_(e.color, {
			instancePath: t + "/color",
			parentData: e,
			parentDataProperty: "color",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? _.errors : o.concat(_.errors), l = o.length)), e.imageId !== void 0 && (u(e.imageId, {
			instancePath: t + "/imageId",
			parentData: e,
			parentDataProperty: "imageId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.autoStep !== void 0 && (w(e.autoStep, {
			instancePath: t + "/autoStep",
			parentData: e,
			parentDataProperty: "autoStep",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? w.errors : o.concat(w.errors), l = o.length)), e.thresholds !== void 0) {
			let n = e.thresholds;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) T(n[r], {
					instancePath: t + "/thresholds/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? T.errors : o.concat(T.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/thresholds",
					schemaPath: "#/properties/thresholds/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), l++;
	}
	return E.errors = o, l === 0;
}
E.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function D(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = D.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "name") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 80) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 80 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return D.errors = o, s === 0;
}
D.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var nn = {
	description: "Startaufstellung. Reihenfolge: Material, Stapel, Ereignis-Pools, Austeilen, Zähler, Marker.",
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"placements",
		"deckSetups",
		"eventPools",
		"deals",
		"counterOverrides",
		"initialStatusTokens"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		description: {
			type: "string",
			maxLength: 4e3
		},
		players: { $ref: "#/$defs/PlayerRange" },
		placements: {
			type: "array",
			items: { $ref: "#/$defs/Placement" }
		},
		deckSetups: {
			type: "array",
			items: { $ref: "#/$defs/DeckSetup" }
		},
		eventPools: {
			type: "array",
			items: { $ref: "#/$defs/EventPool" }
		},
		deals: {
			type: "array",
			items: { $ref: "#/$defs/Deal" }
		},
		counterOverrides: {
			type: "array",
			items: { $ref: "#/$defs/CounterOverride" }
		},
		initialStatusTokens: {
			type: "array",
			items: { $ref: "#/$defs/InitialStatusToken" }
		}
	}
};
function O(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = O.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.componentId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "componentId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "componentId" && n !== "position" && n !== "rotationDeg" && n !== "zoneId" && n !== "seatId" && n !== "locked") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.componentId !== void 0 && (u(e.componentId, {
			instancePath: t + "/componentId",
			parentData: e,
			parentDataProperty: "componentId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.position !== void 0 && (S(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? S.errors : o.concat(S.errors), s = o.length)), e.rotationDeg !== void 0) {
			let n = e.rotationDeg;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 360 || isNaN(n)) {
					let e = {
						instancePath: t + "/rotationDeg",
						schemaPath: "#/properties/rotationDeg/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 360
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < -360 || isNaN(n)) {
					let e = {
						instancePath: t + "/rotationDeg",
						schemaPath: "#/properties/rotationDeg/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: -360
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/rotationDeg",
					schemaPath: "#/properties/rotationDeg/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.zoneId !== void 0 && (u(e.zoneId, {
			instancePath: t + "/zoneId",
			parentData: e,
			parentDataProperty: "zoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.seatId !== void 0 && (u(e.seatId, {
			instancePath: t + "/seatId",
			parentData: e,
			parentDataProperty: "seatId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.locked !== void 0 && typeof e.locked != "boolean") {
			let e = {
				instancePath: t + "/locked",
				schemaPath: "#/properties/locked/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return O.errors = o, s === 0;
}
O.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function k(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = k.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.zoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.shuffle === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "shuffle" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "deckId" && n !== "zoneId" && n !== "shuffle" && n !== "cards") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId !== void 0 && (u(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.zoneId !== void 0 && (u(e.zoneId, {
			instancePath: t + "/zoneId",
			parentData: e,
			parentDataProperty: "zoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.shuffle !== void 0 && typeof e.shuffle != "boolean") {
			let e = {
				instancePath: t + "/shuffle",
				schemaPath: "#/properties/shuffle/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.cards !== void 0) {
			let n = e.cards;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/cards",
						schemaPath: "#/properties/cards/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) x(n[r], {
					instancePath: t + "/cards/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? x.errors : o.concat(x.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/cards",
					schemaPath: "#/properties/cards/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return k.errors = o, s === 0;
}
k.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var rn = {
	description: "Eigener Ereignisstapel des Szenarios mit Auslöser.",
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"name",
		"deckId",
		"zoneId",
		"targetZoneId",
		"shuffle",
		"trigger",
		"drawCount"
	],
	properties: {
		id: { $ref: "common.schema.json#/$defs/Id" },
		name: {
			type: "string",
			minLength: 1,
			maxLength: 120
		},
		deckId: { $ref: "common.schema.json#/$defs/Id" },
		zoneId: {
			description: "Zone des verdeckten Stapels.",
			$ref: "common.schema.json#/$defs/Id"
		},
		targetZoneId: {
			description: "Zone, in der gezogene Ereignisse offen ausliegen.",
			$ref: "common.schema.json#/$defs/Id"
		},
		shuffle: { type: "boolean" },
		trigger: { enum: [
			"round-start",
			"turn-start",
			"manual"
		] },
		drawCount: {
			type: "integer",
			minimum: 1,
			maximum: 20
		},
		cards: {
			description: "Auswahl aus dem Deck. Ohne Angabe das ganze Deck.",
			type: "array",
			minItems: 1,
			items: { $ref: "#/$defs/CardCount" }
		}
	}
};
function A(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, l = 0, d = A.evaluated;
	if (d.dynamicProps && (d.props = void 0), d.dynamicItems && (d.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.zoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zoneId" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.targetZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "targetZoneId" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.shuffle === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "shuffle" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.trigger === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "trigger" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.drawCount === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "drawCount" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		for (let n in e) if (!s.call(rn.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.deckId !== void 0 && (u(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.zoneId !== void 0 && (u(e.zoneId, {
			instancePath: t + "/zoneId",
			parentData: e,
			parentDataProperty: "zoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.targetZoneId !== void 0 && (u(e.targetZoneId, {
			instancePath: t + "/targetZoneId",
			parentData: e,
			parentDataProperty: "targetZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.shuffle !== void 0 && typeof e.shuffle != "boolean") {
			let e = {
				instancePath: t + "/shuffle",
				schemaPath: "#/properties/shuffle/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.trigger !== void 0) {
			let n = e.trigger;
			if (n !== "round-start" && n !== "turn-start" && n !== "manual") {
				let e = {
					instancePath: t + "/trigger",
					schemaPath: "#/properties/trigger/enum",
					keyword: "enum",
					params: { allowedValues: rn.properties.trigger.enum }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.drawCount !== void 0) {
			let n = e.drawCount;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/drawCount",
					schemaPath: "#/properties/drawCount/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 20 || isNaN(n)) {
					let e = {
						instancePath: t + "/drawCount",
						schemaPath: "#/properties/drawCount/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 20
						}
					};
					o === null ? o = [e] : o.push(e), l++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/drawCount",
						schemaPath: "#/properties/drawCount/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), l++;
				}
			}
		}
		if (e.cards !== void 0) {
			let n = e.cards;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/cards",
						schemaPath: "#/properties/cards/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) x(n[r], {
					instancePath: t + "/cards/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? x.errors : o.concat(x.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/cards",
					schemaPath: "#/properties/cards/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), l++;
	}
	return A.errors = o, l === 0;
}
A.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function an(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = an.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "deckId" && n !== "hiddenZoneId" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId !== void 0 && (u(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.hiddenZoneId !== void 0 && (u(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 100 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 100
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return an.errors = o, s === 0;
}
an.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function on(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = on.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.counterId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counterId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "counterId" && n !== "seatId" && n !== "value") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.counterId !== void 0 && (u(e.counterId, {
			instancePath: t + "/counterId",
			parentData: e,
			parentDataProperty: "counterId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.seatId !== void 0 && (u(e.seatId, {
			instancePath: t + "/seatId",
			parentData: e,
			parentDataProperty: "seatId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.value !== void 0) {
			let n = e.value;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return on.errors = o, s === 0;
}
on.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var sn = { oneOf: [{
	type: "object",
	additionalProperties: !1,
	required: ["type"],
	properties: { type: { const: "table" } }
}, {
	type: "object",
	additionalProperties: !1,
	required: ["type", "id"],
	properties: {
		type: { enum: [
			"seat",
			"zone",
			"placement"
		] },
		id: { $ref: "common.schema.json#/$defs/Id" }
	}
}] };
function cn(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = cn.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, d = !1, f = null, p = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "table") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/oneOf/0/properties/type/const",
				keyword: "const",
				params: { allowedValue: "table" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var m = p === s;
	if (m) {
		d = !0, f = 0;
		var h = !0;
	}
	let g = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "id") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0) {
			let n = e.type;
			if (n !== "seat" && n !== "zone" && n !== "placement") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/oneOf/1/properties/type/enum",
					keyword: "enum",
					params: { allowedValues: sn.oneOf[1].properties.type.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var m = g === s;
	if (m && d ? (d = !1, f = [f, 1]) : m && (d = !0, f = 1, h !== !0 && (h = !0)), d) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: f }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return cn.errors = o, c.props = h, s === 0;
}
cn.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function ln(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ln.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.statusTokenId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokenId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.target === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "target" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "statusTokenId" && n !== "target" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId !== void 0 && (u(e.statusTokenId, {
			instancePath: t + "/statusTokenId",
			parentData: e,
			parentDataProperty: "statusTokenId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), s = o.length)), e.target !== void 0 && (cn(e.target, {
			instancePath: t + "/target",
			parentData: e,
			parentDataProperty: "target",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? cn.errors : o.concat(cn.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 99 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 99
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ln.errors = o, s === 0;
}
ln.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function un(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, l = 0, d = un.evaluated;
	if (d.dynamicProps && (d.props = void 0), d.dynamicItems && (d.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.name === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "name" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.placements === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "placements" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.deckSetups === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckSetups" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.eventPools === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventPools" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.deals === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deals" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.counterOverrides === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counterOverrides" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.initialStatusTokens === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "initialStatusTokens" }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		for (let n in e) if (!s.call(nn.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), l++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? u.errors : o.concat(u.errors), l = o.length)), e.name !== void 0) {
			let n = e.name;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/name",
						schemaPath: "#/properties/name/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
			} else {
				let e = {
					instancePath: t + "/name",
					schemaPath: "#/properties/name/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.description !== void 0) {
			let n = e.description;
			if (typeof n == "string") {
				if (c(n) > 4e3) {
					let e = {
						instancePath: t + "/description",
						schemaPath: "#/properties/description/maxLength",
						keyword: "maxLength",
						params: { limit: 4e3 }
					};
					o === null ? o = [e] : o.push(e), l++;
				}
			} else {
				let e = {
					instancePath: t + "/description",
					schemaPath: "#/properties/description/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.players !== void 0 && (g(e.players, {
			instancePath: t + "/players",
			parentData: e,
			parentDataProperty: "players",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? g.errors : o.concat(g.errors), l = o.length)), e.placements !== void 0) {
			let n = e.placements;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) O(n[r], {
					instancePath: t + "/placements/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? O.errors : o.concat(O.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/placements",
					schemaPath: "#/properties/placements/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.deckSetups !== void 0) {
			let n = e.deckSetups;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) k(n[r], {
					instancePath: t + "/deckSetups/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? k.errors : o.concat(k.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/deckSetups",
					schemaPath: "#/properties/deckSetups/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.eventPools !== void 0) {
			let n = e.eventPools;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) A(n[r], {
					instancePath: t + "/eventPools/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? A.errors : o.concat(A.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/eventPools",
					schemaPath: "#/properties/eventPools/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.deals !== void 0) {
			let n = e.deals;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) an(n[r], {
					instancePath: t + "/deals/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? an.errors : o.concat(an.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/deals",
					schemaPath: "#/properties/deals/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.counterOverrides !== void 0) {
			let n = e.counterOverrides;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) on(n[r], {
					instancePath: t + "/counterOverrides/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? on.errors : o.concat(on.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/counterOverrides",
					schemaPath: "#/properties/counterOverrides/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
		if (e.initialStatusTokens !== void 0) {
			let n = e.initialStatusTokens;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) ln(n[r], {
					instancePath: t + "/initialStatusTokens/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ln.errors : o.concat(ln.errors), l = o.length);
			} else {
				let e = {
					instancePath: t + "/initialStatusTokens",
					schemaPath: "#/properties/initialStatusTokens/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), l++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), l++;
	}
	return un.errors = o, l === 0;
}
un.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var dn = /* @__PURE__ */ RegExp("^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$", "u");
function er(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let l = null, d = 0, p = er.evaluated;
	if (p.dynamicProps && (p.props = void 0), p.dynamicItems && (p.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.schemaVersion === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "schemaVersion" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.title === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "title" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.version === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "version" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.language === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "language" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.authors === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "authors" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.license === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "license" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.players === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "players" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.seats === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seats" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.assets === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "assets" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.components === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "components" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.decks === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "decks" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.zones === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zones" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.hiddenZones === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZones" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.statusTokens === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokens" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.counters === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counters" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.scenarios === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scenarios" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		for (let n in e) if (!s.call(o.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.$schema !== void 0 && typeof e.$schema != "string") {
			let e = {
				instancePath: t + "/$schema",
				schemaPath: "#/properties/%24schema/type",
				keyword: "type",
				params: { type: "string" }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.schemaVersion !== void 0 && e.schemaVersion !== 1) {
			let e = {
				instancePath: t + "/schemaVersion",
				schemaPath: "#/properties/schemaVersion/const",
				keyword: "const",
				params: { allowedValue: 1 }
			};
			l === null ? l = [e] : l.push(e), d++;
		}
		if (e.id !== void 0 && (u(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (l = l === null ? u.errors : l.concat(u.errors), d = l.length)), e.title !== void 0) {
			let n = e.title;
			if (typeof n == "string") {
				if (c(n) > 120) {
					let e = {
						instancePath: t + "/title",
						schemaPath: "#/properties/title/maxLength",
						keyword: "maxLength",
						params: { limit: 120 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/title",
						schemaPath: "#/properties/title/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
			} else {
				let e = {
					instancePath: t + "/title",
					schemaPath: "#/properties/title/type",
					keyword: "type",
					params: { type: "string" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.description !== void 0) {
			let n = e.description;
			if (typeof n == "string") {
				if (c(n) > 4e3) {
					let e = {
						instancePath: t + "/description",
						schemaPath: "#/properties/description/maxLength",
						keyword: "maxLength",
						params: { limit: 4e3 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
			} else {
				let e = {
					instancePath: t + "/description",
					schemaPath: "#/properties/description/type",
					keyword: "type",
					params: { type: "string" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.version !== void 0 && (f(e.version, {
			instancePath: t + "/version",
			parentData: e,
			parentDataProperty: "version",
			rootData: i,
			dynamicAnchors: a
		}) || (l = l === null ? f.errors : l.concat(f.errors), d = l.length)), e.language !== void 0) {
			let n = e.language;
			if (typeof n == "string") {
				if (!dn.test(n)) {
					let e = {
						instancePath: t + "/language",
						schemaPath: "#/properties/language/pattern",
						keyword: "pattern",
						params: { pattern: "^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$" }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
			} else {
				let e = {
					instancePath: t + "/language",
					schemaPath: "#/properties/language/type",
					keyword: "type",
					params: { type: "string" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.authors !== void 0) {
			let n = e.authors;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/authors",
						schemaPath: "#/properties/authors/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) {
					let e = n[r];
					if (typeof e == "string") {
						if (c(e) > 120) {
							let e = {
								instancePath: t + "/authors/" + r,
								schemaPath: "#/properties/authors/items/maxLength",
								keyword: "maxLength",
								params: { limit: 120 }
							};
							l === null ? l = [e] : l.push(e), d++;
						}
						if (c(e) < 1) {
							let e = {
								instancePath: t + "/authors/" + r,
								schemaPath: "#/properties/authors/items/minLength",
								keyword: "minLength",
								params: { limit: 1 }
							};
							l === null ? l = [e] : l.push(e), d++;
						}
					} else {
						let e = {
							instancePath: t + "/authors/" + r,
							schemaPath: "#/properties/authors/items/type",
							keyword: "type",
							params: { type: "string" }
						};
						l === null ? l = [e] : l.push(e), d++;
					}
				}
			} else {
				let e = {
					instancePath: t + "/authors",
					schemaPath: "#/properties/authors/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.license !== void 0 && (h(e.license, {
			instancePath: t + "/license",
			parentData: e,
			parentDataProperty: "license",
			rootData: i,
			dynamicAnchors: a
		}) || (l = l === null ? h.errors : l.concat(h.errors), d = l.length)), e.players !== void 0 && (g(e.players, {
			instancePath: t + "/players",
			parentData: e,
			parentDataProperty: "players",
			rootData: i,
			dynamicAnchors: a
		}) || (l = l === null ? g.errors : l.concat(g.errors), d = l.length)), e.seats !== void 0) {
			let n = e.seats;
			if (Array.isArray(n)) {
				if (n.length > 16) {
					let e = {
						instancePath: t + "/seats",
						schemaPath: "#/properties/seats/maxItems",
						keyword: "maxItems",
						params: { limit: 16 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
				if (n.length < 1) {
					let e = {
						instancePath: t + "/seats",
						schemaPath: "#/properties/seats/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) v(n[r], {
					instancePath: t + "/seats/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? v.errors : l.concat(v.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/seats",
					schemaPath: "#/properties/seats/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.assets !== void 0 && (ae(e.assets, {
			instancePath: t + "/assets",
			parentData: e,
			parentDataProperty: "assets",
			rootData: i,
			dynamicAnchors: a
		}) || (l = l === null ? ae.errors : l.concat(ae.errors), d = l.length)), e.components !== void 0) {
			let n = e.components;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) rt(n[r], {
					instancePath: t + "/components/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? rt.errors : l.concat(rt.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/components",
					schemaPath: "#/properties/components/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.decks !== void 0) {
			let n = e.decks;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) at(n[r], {
					instancePath: t + "/decks/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? at.errors : l.concat(at.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/decks",
					schemaPath: "#/properties/decks/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.zones !== void 0) {
			let n = e.zones;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) st(n[r], {
					instancePath: t + "/zones/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? st.errors : l.concat(st.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/zones",
					schemaPath: "#/properties/zones/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.hiddenZones !== void 0) {
			let n = e.hiddenZones;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) ut(n[r], {
					instancePath: t + "/hiddenZones/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? ut.errors : l.concat(ut.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/hiddenZones",
					schemaPath: "#/properties/hiddenZones/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.statusTokens !== void 0) {
			let n = e.statusTokens;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) C(n[r], {
					instancePath: t + "/statusTokens/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? C.errors : l.concat(C.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/statusTokens",
					schemaPath: "#/properties/statusTokens/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.counters !== void 0) {
			let n = e.counters;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) E(n[r], {
					instancePath: t + "/counters/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? E.errors : l.concat(E.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/counters",
					schemaPath: "#/properties/counters/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.phases !== void 0) {
			let n = e.phases;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) D(n[r], {
					instancePath: t + "/phases/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? D.errors : l.concat(D.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/phases",
					schemaPath: "#/properties/phases/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
		if (e.scenarios !== void 0) {
			let n = e.scenarios;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/scenarios",
						schemaPath: "#/properties/scenarios/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					l === null ? l = [e] : l.push(e), d++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) un(n[r], {
					instancePath: t + "/scenarios/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (l = l === null ? un.errors : l.concat(un.errors), d = l.length);
			} else {
				let e = {
					instancePath: t + "/scenarios",
					schemaPath: "#/properties/scenarios/type",
					keyword: "type",
					params: { type: "array" }
				};
				l === null ? l = [e] : l.push(e), d++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		l === null ? l = [e] : l.push(e), d++;
	}
	return er.errors = l, d === 0;
}
er.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var tr = lo, nr = {
	$schema: "https://json-schema.org/draft/2020-12/schema",
	$id: "https://brettspielsimulator.invalid/schemas/v1/table-state.schema.json",
	title: "TableState",
	description: "Öffentlicher Spielstand (table-state.json). Für alle am Tisch lesbar, daher ohne Identität verdeckter Karten. Diese steht in private-state.json.",
	type: "object",
	additionalProperties: !1,
	required: [
		"schemaVersion",
		"tableId",
		"revision",
		"game",
		"scenarioId",
		"mode",
		"status",
		"turnNumber",
		"roundNumber",
		"activeSeatId",
		"phaseId",
		"turnDeadline",
		"seats",
		"objects",
		"piles",
		"hiddenZones",
		"counters",
		"statusTokens",
		"actionLog"
	],
	properties: {
		$schema: {
			description: "Nur für Editor-Unterstützung.",
			type: "string"
		},
		schemaVersion: { const: 1 },
		tableId: {
			type: "string",
			format: "uuid"
		},
		revision: {
			description: "Entspricht seq des letzten Log-Eintrags; dient der Konflikterkennung.",
			type: "integer",
			minimum: 0
		},
		game: { $ref: "#/$defs/GameReference" },
		scenarioId: { $ref: "common.schema.json#/$defs/Id" },
		mode: {
			description: "Reihum an einem Gerät ('local'), Testtisch mit Einblick in alle Plätze ('sandbox'), gemeinsamer Tisch ('live'). 'async' gibt es nur noch in älteren Partien.",
			enum: [
				"local",
				"sandbox",
				"live",
				"async"
			]
		},
		status: { enum: [
			"setup",
			"running",
			"finished"
		] },
		turnNumber: {
			description: "Fortlaufende Zugnummer; 0 während des Aufbaus.",
			type: "integer",
			minimum: 0
		},
		roundNumber: {
			type: "integer",
			minimum: 0
		},
		activeSeatId: {
			description: "Wer am Zug ist; null beim Aufbau, nach Spielende oder bei freiem Spiel.",
			anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
		},
		phaseId: { anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }] },
		turnDeadline: {
			description: "Zugfrist im asynchronen Spiel.",
			anyOf: [{
				type: "string",
				format: "date-time"
			}, { type: "null" }]
		},
		seats: {
			description: "Schlüssel: Seat-ID.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: { $ref: "#/$defs/SeatState" }
		},
		objects: {
			description: "Einzelne Objekte auf dem Tisch. Schlüssel: Objekt-ID.",
			type: "object",
			propertyNames: { $ref: "#/$defs/InstanceId" },
			additionalProperties: { $ref: "#/$defs/TableObject" }
		},
		piles: {
			description: "Verdeckte Stapel. Schlüssel: Stapel-ID.",
			type: "object",
			propertyNames: { $ref: "#/$defs/InstanceId" },
			additionalProperties: { $ref: "#/$defs/PileState" }
		},
		hiddenZones: {
			description: "Seat-ID → Zonen-ID → öffentlich sichtbarer Teil.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: { $ref: "#/$defs/SeatHiddenZones" }
		},
		counters: { $ref: "#/$defs/CounterState" },
		statusTokens: { $ref: "#/$defs/StatusTokenState" },
		actionLog: {
			description: "Nur anfügbar, lückenlos ab seq 1. Rücknahmen sind eigene Einträge.",
			type: "array",
			items: { $ref: "#/$defs/ActionLogEntry" }
		}
	},
	$defs: {
		InstanceId: {
			description: "Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.",
			type: "string",
			pattern: "^i_[A-Za-z0-9]{8,32}$"
		},
		GameReference: {
			type: "object",
			additionalProperties: !1,
			required: ["id", "version"],
			properties: {
				id: { $ref: "common.schema.json#/$defs/Id" },
				version: { $ref: "common.schema.json#/$defs/SemVer" }
			}
		},
		SeatState: {
			type: "object",
			additionalProperties: !1,
			required: ["playerId", "displayName"],
			properties: {
				playerId: {
					description: "Zufällige ID ohne Bezug zur Person, null bei freiem Platz.",
					anyOf: [{
						type: "string",
						format: "uuid"
					}, { type: "null" }]
				},
				displayName: {
					description: "Selbst gewählter Anzeigename.",
					anyOf: [{
						type: "string",
						minLength: 1,
						maxLength: 40
					}, { type: "null" }]
				}
			}
		},
		TableObject: {
			type: "object",
			required: ["kind"],
			discriminator: { propertyName: "kind" },
			oneOf: [{ $ref: "#/$defs/OpenObject" }, { $ref: "#/$defs/ConcealedObject" }]
		},
		OpenObject: {
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"componentId",
				"position",
				"rotation",
				"zoneId",
				"locked"
			],
			properties: {
				kind: { const: "open" },
				componentId: { $ref: "common.schema.json#/$defs/Id" },
				deckId: {
					description: "Herkunftsdeck bei Karten; bestimmt die Rückseite.",
					$ref: "common.schema.json#/$defs/Id"
				},
				position: { $ref: "common.schema.json#/$defs/Vec3" },
				rotation: { $ref: "common.schema.json#/$defs/Quaternion" },
				zoneId: { anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }] },
				locked: { type: "boolean" },
				dieValue: {
					description: "Oben liegende Seite eines Würfels, 1-basiert.",
					type: "integer",
					minimum: 1,
					maximum: 20
				}
			}
		},
		ConcealedObject: {
			description: "Verdeckt liegende Karte. Bewusst ohne componentId: Nur die Rückseite des Decks ist bekannt.",
			type: "object",
			additionalProperties: !1,
			required: [
				"kind",
				"deckId",
				"position",
				"rotation",
				"zoneId",
				"locked"
			],
			properties: {
				kind: { const: "concealed" },
				deckId: { $ref: "common.schema.json#/$defs/Id" },
				position: { $ref: "common.schema.json#/$defs/Vec3" },
				rotation: { $ref: "common.schema.json#/$defs/Quaternion" },
				zoneId: { anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }] },
				locked: { type: "boolean" }
			}
		},
		PileState: {
			type: "object",
			additionalProperties: !1,
			required: [
				"deckId",
				"zoneId",
				"eventPoolId",
				"count"
			],
			properties: {
				deckId: { $ref: "common.schema.json#/$defs/Id" },
				zoneId: { $ref: "common.schema.json#/$defs/Id" },
				eventPoolId: {
					description: "Gesetzt, wenn der Stapel ein Ereignis-Pool ist.",
					anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
				},
				count: {
					type: "integer",
					minimum: 0
				}
			}
		},
		SeatHiddenZones: {
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: { $ref: "#/$defs/HiddenZoneSummary" }
		},
		BackCounts: {
			description: "Deck-ID → Anzahl Karten mit dieser Rückseite. Ohne Reihenfolge.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: {
				type: "integer",
				minimum: 1
			}
		},
		HiddenZoneSummary: {
			type: "object",
			additionalProperties: !1,
			required: ["backs"],
			properties: { backs: {
				description: "Sichtbare Rückseiten; null, wenn countVisibility 'owner' ist.",
				anyOf: [{ $ref: "#/$defs/BackCounts" }, { type: "null" }]
			} }
		},
		CounterValues: {
			description: "Zähler-ID → Wert.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: { type: "integer" }
		},
		CounterState: {
			description: "Nur öffentliche Zähler.",
			type: "object",
			additionalProperties: !1,
			required: ["table", "seats"],
			properties: {
				table: { $ref: "#/$defs/CounterValues" },
				seats: {
					type: "object",
					propertyNames: { $ref: "common.schema.json#/$defs/Id" },
					additionalProperties: { $ref: "#/$defs/CounterValues" }
				}
			}
		},
		TokenCounts: {
			description: "Marker-ID → Anzahl.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: {
				type: "integer",
				minimum: 1,
				maximum: 99
			}
		},
		StatusTokenState: {
			type: "object",
			additionalProperties: !1,
			required: [
				"table",
				"seats",
				"zones",
				"objects"
			],
			properties: {
				table: { $ref: "#/$defs/TokenCounts" },
				seats: {
					type: "object",
					propertyNames: { $ref: "common.schema.json#/$defs/Id" },
					additionalProperties: { $ref: "#/$defs/TokenCounts" }
				},
				zones: {
					type: "object",
					propertyNames: { $ref: "common.schema.json#/$defs/Id" },
					additionalProperties: { $ref: "#/$defs/TokenCounts" }
				},
				objects: {
					type: "object",
					propertyNames: { $ref: "#/$defs/InstanceId" },
					additionalProperties: { $ref: "#/$defs/TokenCounts" }
				}
			}
		},
		SnapshotReference: {
			description: "Verweis auf den öffentlichen Stand vor der Aktion. Er wird aus dem Log wiederhergestellt; die Prüfsumme deckt Abweichungen auf (kein Schutz gegen gezielte Fälschung).",
			type: "object",
			additionalProperties: !1,
			required: ["revision", "checksum"],
			properties: {
				revision: {
					type: "integer",
					minimum: 0
				},
				checksum: {
					type: "string",
					pattern: "^[0-9a-f]{14}$"
				}
			}
		},
		ActionLogEntry: {
			description: "Ein öffentlicher Spielschritt. patch und inversePatch erlauben Replay und Undo ohne erneutes Ausführen der Regeln.",
			type: "object",
			additionalProperties: !1,
			required: [
				"seq",
				"at",
				"turnNumber",
				"seatId",
				"playerId",
				"snapshot",
				"action",
				"patch",
				"inversePatch"
			],
			properties: {
				seq: {
					type: "integer",
					minimum: 1
				},
				at: {
					type: "string",
					format: "date-time"
				},
				turnNumber: {
					type: "integer",
					minimum: 0
				},
				seatId: {
					description: "null bei Systemaktionen.",
					anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
				},
				playerId: {
					description: "Wer den Platz zu diesem Zeitpunkt besetzt hat; null bei Systemaktionen.",
					anyOf: [{
						type: "string",
						format: "uuid"
					}, { type: "null" }]
				},
				snapshot: { $ref: "#/$defs/SnapshotReference" },
				action: { $ref: "#/$defs/GameAction" },
				patch: {
					type: "array",
					items: { $ref: "#/$defs/PublicPatchOperation" }
				},
				inversePatch: {
					description: "In genau dieser Reihenfolge anzuwenden.",
					type: "array",
					items: { $ref: "#/$defs/PublicPatchOperation" }
				}
			}
		},
		PublicPatchPath: {
			description: "JSON Pointer. revision, actionLog, Tisch- und Spielkennung sind ausgeschlossen.",
			type: "string",
			maxLength: 300,
			pattern: "^/(status|turnNumber|roundNumber|activeSeatId|phaseId|turnDeadline|seats|objects|piles|hiddenZones|counters|statusTokens)(/(?!(__proto__|constructor|prototype)(/|$))[^/]+)*$"
		},
		PublicPatchOperation: {
			description: "Teilmenge von RFC 6902.",
			oneOf: [{
				type: "object",
				additionalProperties: !1,
				required: [
					"op",
					"path",
					"value"
				],
				properties: {
					op: { enum: ["add", "replace"] },
					path: { $ref: "#/$defs/PublicPatchPath" },
					value: {}
				}
			}, {
				type: "object",
				additionalProperties: !1,
				required: ["op", "path"],
				properties: {
					op: { const: "remove" },
					path: { $ref: "#/$defs/PublicPatchPath" }
				}
			}]
		},
		GameAction: {
			description: "Öffentliche Beschreibung der Aktion. Nennt nie die Identität verdeckter Karten.",
			type: "object",
			required: ["type"],
			discriminator: { propertyName: "type" },
			oneOf: [
				{ $ref: "#/$defs/SetupAction" },
				{ $ref: "#/$defs/SeatAction" },
				{ $ref: "#/$defs/MovePieceAction" },
				{ $ref: "#/$defs/DrawToHiddenZoneAction" },
				{ $ref: "#/$defs/PlayCardAction" },
				{ $ref: "#/$defs/TakeToHiddenZoneAction" },
				{ $ref: "#/$defs/FlipCardAction" },
				{ $ref: "#/$defs/ShuffleDeckAction" },
				{ $ref: "#/$defs/DrawEventAction" },
				{ $ref: "#/$defs/RollDiceAction" },
				{ $ref: "#/$defs/UpdateCounterAction" },
				{ $ref: "#/$defs/SetStatusTokenAction" },
				{ $ref: "#/$defs/MoveStatusTokenAction" },
				{ $ref: "#/$defs/SetPhaseAction" },
				{ $ref: "#/$defs/EndTurnAction" },
				{ $ref: "#/$defs/FinishGameAction" },
				{ $ref: "#/$defs/UndoAction" }
			]
		},
		EventObjectIds: {
			description: "Automatisch aufgedeckte Ereigniskarten.",
			type: "array",
			items: { $ref: "#/$defs/InstanceId" }
		},
		SetupAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"scenarioId",
				"eventObjectIds"
			],
			properties: {
				type: { const: "SETUP" },
				scenarioId: { $ref: "common.schema.json#/$defs/Id" },
				eventObjectIds: { $ref: "#/$defs/EventObjectIds" }
			}
		},
		SeatAction: {
			type: "object",
			additionalProperties: !1,
			required: ["type", "seatId"],
			properties: {
				type: { enum: ["TAKE_SEAT", "LEAVE_SEAT"] },
				seatId: { $ref: "common.schema.json#/$defs/Id" }
			}
		},
		MovePieceAction: {
			type: "object",
			additionalProperties: !1,
			required: ["type", "objectId"],
			properties: {
				type: { const: "MOVE_PIECE" },
				objectId: { $ref: "#/$defs/InstanceId" },
				carriedObjectIds: {
					description: "Mitbewegte Objekte, die darauf lagen.",
					type: "array",
					items: { $ref: "#/$defs/InstanceId" }
				}
			}
		},
		DrawToHiddenZoneAction: {
			description: "Karten vom Stapel in eine eigene verdeckte Zone.",
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"pileId",
				"hiddenZoneId",
				"count"
			],
			properties: {
				type: { const: "DRAW_TO_HIDDEN_ZONE" },
				pileId: { $ref: "#/$defs/InstanceId" },
				hiddenZoneId: { $ref: "common.schema.json#/$defs/Id" },
				count: {
					description: "null, wenn die Anzahl geheim ist.",
					anyOf: [{
						type: "integer",
						minimum: 1
					}, { type: "null" }]
				}
			}
		},
		PlayCardAction: {
			description: "Karte aus einer verdeckten Zone auf den Tisch, offen oder verdeckt.",
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"hiddenZoneId",
				"objectId"
			],
			properties: {
				type: { const: "PLAY_CARD" },
				hiddenZoneId: { $ref: "common.schema.json#/$defs/Id" },
				objectId: { $ref: "#/$defs/InstanceId" }
			}
		},
		TakeToHiddenZoneAction: {
			description: "Objekt vom Tisch in eine verdeckte Zone nehmen.",
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"objectId",
				"hiddenZoneId"
			],
			properties: {
				type: { const: "TAKE_TO_HIDDEN_ZONE" },
				objectId: { $ref: "#/$defs/InstanceId" },
				hiddenZoneId: { $ref: "common.schema.json#/$defs/Id" }
			}
		},
		FlipCardAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"objectId",
				"face"
			],
			properties: {
				type: { const: "FLIP_CARD" },
				objectId: { $ref: "#/$defs/InstanceId" },
				face: {
					description: "Seite, die danach oben liegt.",
					enum: ["up", "down"]
				}
			}
		},
		ShuffleDeckAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"pileId",
				"collectedObjectIds"
			],
			properties: {
				type: { const: "SHUFFLE_DECK" },
				pileId: { $ref: "#/$defs/InstanceId" },
				collectedObjectIds: {
					description: "Vorher vom Tisch eingesammelte Karten, z. B. die Ablage.",
					type: "array",
					items: { $ref: "#/$defs/InstanceId" }
				}
			}
		},
		DrawEventAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"eventPoolId",
				"objectIds"
			],
			properties: {
				type: { const: "DRAW_EVENT" },
				eventPoolId: { $ref: "common.schema.json#/$defs/Id" },
				objectIds: { $ref: "#/$defs/EventObjectIds" }
			}
		},
		RollDiceAction: {
			description: "Das Ergebnis wird gespeichert, damit Replays unabhängig von der Physik gleich ablaufen.",
			type: "object",
			additionalProperties: !1,
			required: ["type", "results"],
			properties: {
				type: { const: "ROLL_DICE" },
				results: {
					type: "array",
					minItems: 1,
					items: { $ref: "#/$defs/RollResult" }
				}
			}
		},
		RollResult: {
			type: "object",
			additionalProperties: !1,
			required: ["objectId", "value"],
			properties: {
				objectId: { $ref: "#/$defs/InstanceId" },
				value: {
					type: "integer",
					minimum: 1,
					maximum: 20
				}
			}
		},
		UpdateCounterAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"counterId",
				"seatId",
				"value"
			],
			properties: {
				type: { const: "UPDATE_COUNTER" },
				counterId: { $ref: "common.schema.json#/$defs/Id" },
				seatId: {
					description: "null bei Tisch-Zählern.",
					anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
				},
				value: {
					description: "Neuer Wert; null, wenn der Zähler geheim ist.",
					anyOf: [{ type: "integer" }, { type: "null" }]
				}
			}
		},
		SetStatusTokenAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"statusTokenId",
				"target",
				"count"
			],
			properties: {
				type: { const: "SET_STATUS_TOKEN" },
				statusTokenId: { $ref: "common.schema.json#/$defs/Id" },
				target: { $ref: "#/$defs/StatusTarget" },
				count: {
					type: "integer",
					minimum: 0,
					maximum: 99
				}
			}
		},
		MoveStatusTokenAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"statusTokenId",
				"from",
				"to"
			],
			properties: {
				type: { const: "MOVE_STATUS_TOKEN" },
				statusTokenId: { $ref: "common.schema.json#/$defs/Id" },
				from: { $ref: "#/$defs/StatusTarget" },
				to: { $ref: "#/$defs/StatusTarget" }
			}
		},
		StatusTarget: { oneOf: [
			{
				type: "object",
				additionalProperties: !1,
				required: ["type"],
				properties: { type: { const: "table" } }
			},
			{
				type: "object",
				additionalProperties: !1,
				required: ["type", "id"],
				properties: {
					type: { enum: ["seat", "zone"] },
					id: { $ref: "common.schema.json#/$defs/Id" }
				}
			},
			{
				type: "object",
				additionalProperties: !1,
				required: ["type", "id"],
				properties: {
					type: { const: "object" },
					id: { $ref: "#/$defs/InstanceId" }
				}
			}
		] },
		SetPhaseAction: {
			type: "object",
			additionalProperties: !1,
			required: ["type", "phaseId"],
			properties: {
				type: { const: "SET_PHASE" },
				phaseId: { $ref: "common.schema.json#/$defs/Id" }
			}
		},
		EndTurnAction: {
			type: "object",
			additionalProperties: !1,
			required: [
				"type",
				"nextSeatId",
				"eventObjectIds"
			],
			properties: {
				type: { const: "END_TURN" },
				nextSeatId: { $ref: "common.schema.json#/$defs/Id" },
				eventObjectIds: { $ref: "#/$defs/EventObjectIds" }
			}
		},
		FinishGameAction: {
			type: "object",
			additionalProperties: !1,
			required: ["type"],
			properties: { type: { const: "FINISH_GAME" } }
		},
		UndoAction: {
			description: "Nimmt einen früheren Eintrag zurück. Redo ist das Zurücknehmen eines Undo.",
			type: "object",
			additionalProperties: !1,
			required: ["type", "targetSeq"],
			properties: {
				type: { const: "UNDO" },
				targetSeq: {
					type: "integer",
					minimum: 1
				}
			}
		}
	}
}, rr = /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i, ir = i().fullFormats["date-time"];
function j(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = j.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!l.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(?!constructor$)[a-z][a-z0-9-]{0,63}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return j.errors = o, s === 0;
}
j.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function ar(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ar.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!d.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ar.errors = o, s === 0;
}
ar.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function or(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = or.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.version === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "version" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "version") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.id !== void 0 && (j(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.version !== void 0 && (ar(e.version, {
			instancePath: t + "/version",
			parentData: e,
			parentDataProperty: "version",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ar.errors : o.concat(ar.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return or.errors = o, s === 0;
}
or.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function sr(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = sr.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.playerId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "playerId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.displayName === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "displayName" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "playerId" && n !== "displayName") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.playerId !== void 0) {
			let n = e.playerId, r = s, i = !1, a = s;
			if (typeof n == "string") {
				if (!rr.test(n)) {
					let e = {
						instancePath: t + "/playerId",
						schemaPath: "#/properties/playerId/anyOf/0/format",
						keyword: "format",
						params: { format: "uuid" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf/0/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var u = a === s;
			i ||= u;
			let c = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var u = c === s;
			if (i ||= u) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.displayName !== void 0) {
			let n = e.displayName, r = s, i = !1, a = s;
			if (typeof n == "string") {
				if (c(n) > 40) {
					let e = {
						instancePath: t + "/displayName",
						schemaPath: "#/properties/displayName/anyOf/0/maxLength",
						keyword: "maxLength",
						params: { limit: 40 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (c(n) < 1) {
					let e = {
						instancePath: t + "/displayName",
						schemaPath: "#/properties/displayName/anyOf/0/minLength",
						keyword: "minLength",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/displayName",
					schemaPath: "#/properties/displayName/anyOf/0/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var d = a === s;
			i ||= d;
			let l = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/displayName",
					schemaPath: "#/properties/displayName/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var d = l === s;
			if (i ||= d) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/displayName",
					schemaPath: "#/properties/displayName/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return sr.errors = o, s === 0;
}
sr.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var cr = /* @__PURE__ */ RegExp("^i_[A-Za-z0-9]{8,32}$", "u");
function M(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = M.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!cr.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^i_[A-Za-z0-9]{8,32}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return M.errors = o, s === 0;
}
M.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function N(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = N.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.x === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "x" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.y === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "y" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.z === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "z" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "x" && n !== "y" && n !== "z") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.x !== void 0) {
			let n = e.x;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/x",
					schemaPath: "#/properties/x/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.y !== void 0) {
			let n = e.y;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/y",
					schemaPath: "#/properties/y/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.z !== void 0) {
			let n = e.z;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/z",
					schemaPath: "#/properties/z/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return N.errors = o, s === 0;
}
N.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function P(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = P.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.x === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "x" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.y === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "y" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.z === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "z" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.w === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "w" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "x" && n !== "y" && n !== "z" && n !== "w") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.x !== void 0) {
			let n = e.x;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/x",
						schemaPath: "#/properties/x/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < -1 || isNaN(n)) {
					let e = {
						instancePath: t + "/x",
						schemaPath: "#/properties/x/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: -1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/x",
					schemaPath: "#/properties/x/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.y !== void 0) {
			let n = e.y;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/y",
						schemaPath: "#/properties/y/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < -1 || isNaN(n)) {
					let e = {
						instancePath: t + "/y",
						schemaPath: "#/properties/y/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: -1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/y",
					schemaPath: "#/properties/y/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.z !== void 0) {
			let n = e.z;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/z",
						schemaPath: "#/properties/z/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < -1 || isNaN(n)) {
					let e = {
						instancePath: t + "/z",
						schemaPath: "#/properties/z/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: -1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/z",
					schemaPath: "#/properties/z/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.w !== void 0) {
			let n = e.w;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/w",
						schemaPath: "#/properties/w/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < -1 || isNaN(n)) {
					let e = {
						instancePath: t + "/w",
						schemaPath: "#/properties/w/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: -1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/w",
					schemaPath: "#/properties/w/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return P.errors = o, s === 0;
}
P.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function lr(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = lr.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.componentId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "componentId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.rotation === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "rotation" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.zoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.locked === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "locked" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "componentId" && n !== "deckId" && n !== "position" && n !== "rotation" && n !== "zoneId" && n !== "locked" && n !== "dieValue") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "open") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "open" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.componentId !== void 0 && (j(e.componentId, {
			instancePath: t + "/componentId",
			parentData: e,
			parentDataProperty: "componentId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.deckId !== void 0 && (j(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.position !== void 0 && (N(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? N.errors : o.concat(N.errors), s = o.length)), e.rotation !== void 0 && (P(e.rotation, {
			instancePath: t + "/rotation",
			parentData: e,
			parentDataProperty: "rotation",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? P.errors : o.concat(P.errors), s = o.length)), e.zoneId !== void 0) {
			let n = e.zoneId, r = s, c = !1, u = s;
			j(n, {
				instancePath: t + "/zoneId",
				parentData: e,
				parentDataProperty: "zoneId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/zoneId",
					schemaPath: "#/properties/zoneId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/zoneId",
					schemaPath: "#/properties/zoneId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.locked !== void 0 && typeof e.locked != "boolean") {
			let e = {
				instancePath: t + "/locked",
				schemaPath: "#/properties/locked/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.dieValue !== void 0) {
			let n = e.dieValue;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/dieValue",
					schemaPath: "#/properties/dieValue/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 20 || isNaN(n)) {
					let e = {
						instancePath: t + "/dieValue",
						schemaPath: "#/properties/dieValue/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 20
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/dieValue",
						schemaPath: "#/properties/dieValue/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return lr.errors = o, s === 0;
}
lr.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ur(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ur.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.rotation === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "rotation" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.zoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.locked === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "locked" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "kind" && n !== "deckId" && n !== "position" && n !== "rotation" && n !== "zoneId" && n !== "locked") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.kind !== void 0 && e.kind !== "concealed") {
			let e = {
				instancePath: t + "/kind",
				schemaPath: "#/properties/kind/const",
				keyword: "const",
				params: { allowedValue: "concealed" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId !== void 0 && (j(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.position !== void 0 && (N(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? N.errors : o.concat(N.errors), s = o.length)), e.rotation !== void 0 && (P(e.rotation, {
			instancePath: t + "/rotation",
			parentData: e,
			parentDataProperty: "rotation",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? P.errors : o.concat(P.errors), s = o.length)), e.zoneId !== void 0) {
			let n = e.zoneId, r = s, c = !1, u = s;
			j(n, {
				instancePath: t + "/zoneId",
				parentData: e,
				parentDataProperty: "zoneId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/zoneId",
					schemaPath: "#/properties/zoneId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/zoneId",
					schemaPath: "#/properties/zoneId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.locked !== void 0 && typeof e.locked != "boolean") {
			let e = {
				instancePath: t + "/locked",
				schemaPath: "#/properties/locked/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ur.errors = o, s === 0;
}
ur.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function dr(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = dr.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.kind === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "kind" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		let c = e.kind;
		if (typeof c == "string") {
			if (c === "open") {
				lr(e, {
					instancePath: t,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? lr.errors : o.concat(lr.errors), s = o.length);
				var l = !0;
			} else if (c === "concealed") ur(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ur.errors : o.concat(ur.errors), s = o.length), l !== !0 && (l = !0);
			else {
				let e = {
					instancePath: t,
					schemaPath: "#/discriminator",
					keyword: "discriminator",
					params: {
						error: "mapping",
						tag: "kind",
						tagValue: c
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/discriminator",
				keyword: "discriminator",
				params: {
					error: "tag",
					tag: "kind",
					tagValue: c
				}
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return dr.errors = o, c.props = l, s === 0;
}
dr.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function ei(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ei.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.zoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.eventPoolId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventPoolId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "deckId" && n !== "zoneId" && n !== "eventPoolId" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId !== void 0 && (j(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.zoneId !== void 0 && (j(e.zoneId, {
			instancePath: t + "/zoneId",
			parentData: e,
			parentDataProperty: "zoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.eventPoolId !== void 0) {
			let n = e.eventPoolId, r = s, c = !1, u = s;
			j(n, {
				instancePath: t + "/eventPoolId",
				parentData: e,
				parentDataProperty: "eventPoolId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/eventPoolId",
					schemaPath: "#/properties/eventPoolId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/eventPoolId",
					schemaPath: "#/properties/eventPoolId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ei.errors = o, s === 0;
}
ei.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ti(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ti.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (j(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) {
			let r = e[n];
			if (typeof r != "number" || r % 1 || isNaN(r) || !isFinite(r)) {
				let e = {
					instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
					schemaPath: "#/additionalProperties/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof r == "number" && isFinite(r) && (r < 1 || isNaN(r))) {
				let e = {
					instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
					schemaPath: "#/additionalProperties/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 1
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ti.errors = o, s === 0;
}
ti.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ni(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ni.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.backs === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "backs" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "backs") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.backs !== void 0) {
			let n = e.backs, r = s, c = !1, u = s;
			ti(n, {
				instancePath: t + "/backs",
				parentData: e,
				parentDataProperty: "backs",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ti.errors : o.concat(ti.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/backs",
					schemaPath: "#/properties/backs/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/backs",
					schemaPath: "#/properties/backs/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ni.errors = o, s === 0;
}
ni.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ri(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ri.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (j(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) ni(e[n], {
			instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
			parentData: e,
			parentDataProperty: n,
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ni.errors : o.concat(ni.errors), s = o.length);
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ri.errors = o, s === 0;
}
ri.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function F(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = F.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (j(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) {
			let r = e[n];
			if (typeof r != "number" || r % 1 || isNaN(r) || !isFinite(r)) {
				let e = {
					instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
					schemaPath: "#/additionalProperties/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return F.errors = o, s === 0;
}
F.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ii(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ii.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.table === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "table" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seats === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seats" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "table" && n !== "seats") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.table !== void 0 && (F(e.table, {
			instancePath: t + "/table",
			parentData: e,
			parentDataProperty: "table",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? F.errors : o.concat(F.errors), s = o.length)), e.seats !== void 0) {
			let n = e.seats;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = s;
					if (j(e, {
						instancePath: t + "/seats",
						parentData: n,
						parentDataProperty: "seats",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), r !== s) {
						let n = {
							instancePath: t + "/seats",
							schemaPath: "#/properties/seats/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), s++;
					}
				}
				for (let e in n) F(n[e], {
					instancePath: t + "/seats/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? F.errors : o.concat(F.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/seats",
					schemaPath: "#/properties/seats/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ii.errors = o, s === 0;
}
ii.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function I(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = I.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (j(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) {
			let r = e[n];
			if (typeof r != "number" || r % 1 || isNaN(r) || !isFinite(r)) {
				let e = {
					instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
					schemaPath: "#/additionalProperties/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof r == "number" && isFinite(r)) {
				if (r > 99 || isNaN(r)) {
					let e = {
						instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
						schemaPath: "#/additionalProperties/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 99
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (r < 1 || isNaN(r)) {
					let e = {
						instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
						schemaPath: "#/additionalProperties/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return I.errors = o, s === 0;
}
I.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ai(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ai.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.table === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "table" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seats === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seats" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.zones === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "zones" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objects === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objects" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "table" && n !== "seats" && n !== "zones" && n !== "objects") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.table !== void 0 && (I(e.table, {
			instancePath: t + "/table",
			parentData: e,
			parentDataProperty: "table",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? I.errors : o.concat(I.errors), s = o.length)), e.seats !== void 0) {
			let n = e.seats;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = s;
					if (j(e, {
						instancePath: t + "/seats",
						parentData: n,
						parentDataProperty: "seats",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), r !== s) {
						let n = {
							instancePath: t + "/seats",
							schemaPath: "#/properties/seats/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), s++;
					}
				}
				for (let e in n) I(n[e], {
					instancePath: t + "/seats/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? I.errors : o.concat(I.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/seats",
					schemaPath: "#/properties/seats/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.zones !== void 0) {
			let n = e.zones;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = s;
					if (j(e, {
						instancePath: t + "/zones",
						parentData: n,
						parentDataProperty: "zones",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), r !== s) {
						let n = {
							instancePath: t + "/zones",
							schemaPath: "#/properties/zones/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), s++;
					}
				}
				for (let e in n) I(n[e], {
					instancePath: t + "/zones/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? I.errors : o.concat(I.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/zones",
					schemaPath: "#/properties/zones/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.objects !== void 0) {
			let n = e.objects;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = s;
					if (M(e, {
						instancePath: t + "/objects",
						parentData: n,
						parentDataProperty: "objects",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length), r !== s) {
						let n = {
							instancePath: t + "/objects",
							schemaPath: "#/properties/objects/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), s++;
					}
				}
				for (let e in n) I(n[e], {
					instancePath: t + "/objects/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? I.errors : o.concat(I.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/objects",
					schemaPath: "#/properties/objects/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ai.errors = o, s === 0;
}
ai.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var oi = {
	description: "Ein öffentlicher Spielschritt. patch und inversePatch erlauben Replay und Undo ohne erneutes Ausführen der Regeln.",
	type: "object",
	additionalProperties: !1,
	required: [
		"seq",
		"at",
		"turnNumber",
		"seatId",
		"playerId",
		"snapshot",
		"action",
		"patch",
		"inversePatch"
	],
	properties: {
		seq: {
			type: "integer",
			minimum: 1
		},
		at: {
			type: "string",
			format: "date-time"
		},
		turnNumber: {
			type: "integer",
			minimum: 0
		},
		seatId: {
			description: "null bei Systemaktionen.",
			anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
		},
		playerId: {
			description: "Wer den Platz zu diesem Zeitpunkt besetzt hat; null bei Systemaktionen.",
			anyOf: [{
				type: "string",
				format: "uuid"
			}, { type: "null" }]
		},
		snapshot: { $ref: "#/$defs/SnapshotReference" },
		action: { $ref: "#/$defs/GameAction" },
		patch: {
			type: "array",
			items: { $ref: "#/$defs/PublicPatchOperation" }
		},
		inversePatch: {
			description: "In genau dieser Reihenfolge anzuwenden.",
			type: "array",
			items: { $ref: "#/$defs/PublicPatchOperation" }
		}
	}
}, si = /* @__PURE__ */ RegExp("^[0-9a-f]{14}$", "u");
function ci(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ci.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.revision === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "revision" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.checksum === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "checksum" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "revision" && n !== "checksum") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.revision !== void 0) {
			let n = e.revision;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.checksum !== void 0) {
			let n = e.checksum;
			if (typeof n == "string") {
				if (!si.test(n)) {
					let e = {
						instancePath: t + "/checksum",
						schemaPath: "#/properties/checksum/pattern",
						keyword: "pattern",
						params: { pattern: "^[0-9a-f]{14}$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/checksum",
					schemaPath: "#/properties/checksum/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ci.errors = o, s === 0;
}
ci.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function L(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = L.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), Array.isArray(e)) {
		let n = e.length;
		for (let r = 0; r < n; r++) M(e[r], {
			instancePath: t + "/" + r,
			parentData: e,
			parentDataProperty: r,
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length);
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "array" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return L.errors = o, s === 0;
}
L.evaluated = {
	items: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function li(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = li.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.scenarioId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scenarioId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.eventObjectIds === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventObjectIds" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "scenarioId" && n !== "eventObjectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SETUP") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SETUP" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.scenarioId !== void 0 && (j(e.scenarioId, {
			instancePath: t + "/scenarioId",
			parentData: e,
			parentDataProperty: "scenarioId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.eventObjectIds !== void 0 && (L(e.eventObjectIds, {
			instancePath: t + "/eventObjectIds",
			parentData: e,
			parentDataProperty: "eventObjectIds",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? L.errors : o.concat(L.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return li.errors = o, s === 0;
}
li.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ui = {
	type: "object",
	additionalProperties: !1,
	required: ["type", "seatId"],
	properties: {
		type: { enum: ["TAKE_SEAT", "LEAVE_SEAT"] },
		seatId: { $ref: "common.schema.json#/$defs/Id" }
	}
};
function R(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = R.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seatId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "seatId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0) {
			let n = e.type;
			if (n !== "TAKE_SEAT" && n !== "LEAVE_SEAT") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/properties/type/enum",
					keyword: "enum",
					params: { allowedValues: ui.properties.type.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.seatId !== void 0 && (j(e.seatId, {
			instancePath: t + "/seatId",
			parentData: e,
			parentDataProperty: "seatId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return R.errors = o, s === 0;
}
R.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function di(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = di.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId" && n !== "carriedObjectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "MOVE_PIECE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "MOVE_PIECE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId !== void 0 && (M(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.carriedObjectIds !== void 0) {
			let n = e.carriedObjectIds;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) M(n[r], {
					instancePath: t + "/carriedObjectIds/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/carriedObjectIds",
					schemaPath: "#/properties/carriedObjectIds/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return di.errors = o, s === 0;
}
di.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ea(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ea.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "pileId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "pileId" && n !== "hiddenZoneId" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "DRAW_TO_HIDDEN_ZONE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "DRAW_TO_HIDDEN_ZONE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId !== void 0 && (M(e.pileId, {
			instancePath: t + "/pileId",
			parentData: e,
			parentDataProperty: "pileId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.hiddenZoneId !== void 0 && (j(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.count !== void 0) {
			let n = e.count, r = s, i = !1, a = s;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/anyOf/0/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 1 || isNaN(n))) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/anyOf/0/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 1
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = a === s;
			i ||= l;
			let c = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = c === s;
			if (i ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ea.errors = o, s === 0;
}
ea.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ta(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ta.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "hiddenZoneId" && n !== "objectId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "PLAY_CARD") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "PLAY_CARD" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.hiddenZoneId !== void 0 && (j(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.objectId !== void 0 && (M(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ta.errors = o, s === 0;
}
ta.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function na(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = na.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId" && n !== "hiddenZoneId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "TAKE_TO_HIDDEN_ZONE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "TAKE_TO_HIDDEN_ZONE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.objectId !== void 0 && (M(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.hiddenZoneId !== void 0 && (j(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return na.errors = o, s === 0;
}
na.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ra = {
	type: "object",
	additionalProperties: !1,
	required: [
		"type",
		"objectId",
		"face"
	],
	properties: {
		type: { const: "FLIP_CARD" },
		objectId: { $ref: "#/$defs/InstanceId" },
		face: {
			description: "Seite, die danach oben liegt.",
			enum: ["up", "down"]
		}
	}
};
function ia(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ia.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.face === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "face" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId" && n !== "face") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "FLIP_CARD") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "FLIP_CARD" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId !== void 0 && (M(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.face !== void 0) {
			let n = e.face;
			if (n !== "up" && n !== "down") {
				let e = {
					instancePath: t + "/face",
					schemaPath: "#/properties/face/enum",
					keyword: "enum",
					params: { allowedValues: ra.properties.face.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ia.errors = o, s === 0;
}
ia.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function aa(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = aa.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "pileId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.collectedObjectIds === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "collectedObjectIds" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "pileId" && n !== "collectedObjectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SHUFFLE_DECK") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SHUFFLE_DECK" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId !== void 0 && (M(e.pileId, {
			instancePath: t + "/pileId",
			parentData: e,
			parentDataProperty: "pileId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.collectedObjectIds !== void 0) {
			let n = e.collectedObjectIds;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) M(n[r], {
					instancePath: t + "/collectedObjectIds/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/collectedObjectIds",
					schemaPath: "#/properties/collectedObjectIds/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return aa.errors = o, s === 0;
}
aa.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function oa(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = oa.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.eventPoolId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventPoolId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectIds === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectIds" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "eventPoolId" && n !== "objectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "DRAW_EVENT") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "DRAW_EVENT" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.eventPoolId !== void 0 && (j(e.eventPoolId, {
			instancePath: t + "/eventPoolId",
			parentData: e,
			parentDataProperty: "eventPoolId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.objectIds !== void 0 && (L(e.objectIds, {
			instancePath: t + "/objectIds",
			parentData: e,
			parentDataProperty: "objectIds",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? L.errors : o.concat(L.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return oa.errors = o, s === 0;
}
oa.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function sa(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = sa.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "objectId" && n !== "value") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId !== void 0 && (M(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length)), e.value !== void 0) {
			let n = e.value;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 20 || isNaN(n)) {
					let e = {
						instancePath: t + "/value",
						schemaPath: "#/properties/value/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 20
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/value",
						schemaPath: "#/properties/value/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return sa.errors = o, s === 0;
}
sa.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ca(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ca.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.results === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "results" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "results") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "ROLL_DICE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "ROLL_DICE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.results !== void 0) {
			let n = e.results;
			if (Array.isArray(n)) {
				if (n.length < 1) {
					let e = {
						instancePath: t + "/results",
						schemaPath: "#/properties/results/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) sa(n[r], {
					instancePath: t + "/results/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? sa.errors : o.concat(sa.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/results",
					schemaPath: "#/properties/results/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ca.errors = o, s === 0;
}
ca.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function la(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = la.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.counterId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counterId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seatId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "counterId" && n !== "seatId" && n !== "value") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "UPDATE_COUNTER") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "UPDATE_COUNTER" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.counterId !== void 0 && (j(e.counterId, {
			instancePath: t + "/counterId",
			parentData: e,
			parentDataProperty: "counterId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.seatId !== void 0) {
			let n = e.seatId, r = s, c = !1, u = s;
			j(n, {
				instancePath: t + "/seatId",
				parentData: e,
				parentDataProperty: "seatId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.value !== void 0) {
			let n = e.value, r = s, i = !1, a = s;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/anyOf/0/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var u = a === s;
			i ||= u;
			let c = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var u = c === s;
			if (i ||= u) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/value",
					schemaPath: "#/properties/value/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return la.errors = o, s === 0;
}
la.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var ua = { oneOf: [
	{
		type: "object",
		additionalProperties: !1,
		required: ["type"],
		properties: { type: { const: "table" } }
	},
	{
		type: "object",
		additionalProperties: !1,
		required: ["type", "id"],
		properties: {
			type: { enum: ["seat", "zone"] },
			id: { $ref: "common.schema.json#/$defs/Id" }
		}
	},
	{
		type: "object",
		additionalProperties: !1,
		required: ["type", "id"],
		properties: {
			type: { const: "object" },
			id: { $ref: "#/$defs/InstanceId" }
		}
	}
] };
function z(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = z.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, u = !1, d = null, f = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "table") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/oneOf/0/properties/type/const",
				keyword: "const",
				params: { allowedValue: "table" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = f === s;
	if (p) {
		u = !0, d = 0;
		var m = !0;
	}
	let h = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "id") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0) {
			let n = e.type;
			if (n !== "seat" && n !== "zone") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/oneOf/1/properties/type/enum",
					keyword: "enum",
					params: { allowedValues: ua.oneOf[1].properties.type.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.id !== void 0 && (j(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = h === s;
	if (p && u) u = !1, d = [d, 1];
	else {
		p && (u = !0, d = 1, m !== !0 && (m = !0));
		let n = s;
		if (e && typeof e == "object" && !Array.isArray(e)) {
			if (e.type === void 0) {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/required",
					keyword: "required",
					params: { missingProperty: "type" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (e.id === void 0) {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/required",
					keyword: "required",
					params: { missingProperty: "id" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			for (let n in e) if (n !== "type" && n !== "id") {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/additionalProperties",
					keyword: "additionalProperties",
					params: { additionalProperty: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (e.type !== void 0 && e.type !== "object") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/oneOf/2/properties/type/const",
					keyword: "const",
					params: { allowedValue: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			e.id !== void 0 && (M(e.id, {
				instancePath: t + "/id",
				parentData: e,
				parentDataProperty: "id",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length));
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/2/type",
				keyword: "type",
				params: { type: "object" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		var p = n === s;
		p && u ? (u = !1, d = [d, 2]) : p && (u = !0, d = 2, m !== !0 && (m = !0));
	}
	if (u) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: d }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return z.errors = o, c.props = m, s === 0;
}
z.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function da(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = da.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokenId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.target === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "target" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "statusTokenId" && n !== "target" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SET_STATUS_TOKEN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SET_STATUS_TOKEN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId !== void 0 && (j(e.statusTokenId, {
			instancePath: t + "/statusTokenId",
			parentData: e,
			parentDataProperty: "statusTokenId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.target !== void 0 && (z(e.target, {
			instancePath: t + "/target",
			parentData: e,
			parentDataProperty: "target",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? z.errors : o.concat(z.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 99 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 99
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return da.errors = o, s === 0;
}
da.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function eo(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = eo.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokenId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.from === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "from" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.to === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "to" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "statusTokenId" && n !== "from" && n !== "to") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "MOVE_STATUS_TOKEN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "MOVE_STATUS_TOKEN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.statusTokenId !== void 0 && (j(e.statusTokenId, {
			instancePath: t + "/statusTokenId",
			parentData: e,
			parentDataProperty: "statusTokenId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.from !== void 0 && (z(e.from, {
			instancePath: t + "/from",
			parentData: e,
			parentDataProperty: "from",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? z.errors : o.concat(z.errors), s = o.length)), e.to !== void 0 && (z(e.to, {
			instancePath: t + "/to",
			parentData: e,
			parentDataProperty: "to",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? z.errors : o.concat(z.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return eo.errors = o, s === 0;
}
eo.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function to(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = to.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.phaseId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "phaseId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "phaseId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SET_PHASE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SET_PHASE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.phaseId !== void 0 && (j(e.phaseId, {
			instancePath: t + "/phaseId",
			parentData: e,
			parentDataProperty: "phaseId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return to.errors = o, s === 0;
}
to.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function no(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = no.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.nextSeatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "nextSeatId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.eventObjectIds === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventObjectIds" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "nextSeatId" && n !== "eventObjectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "END_TURN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "END_TURN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.nextSeatId !== void 0 && (j(e.nextSeatId, {
			instancePath: t + "/nextSeatId",
			parentData: e,
			parentDataProperty: "nextSeatId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length)), e.eventObjectIds !== void 0 && (L(e.eventObjectIds, {
			instancePath: t + "/eventObjectIds",
			parentData: e,
			parentDataProperty: "eventObjectIds",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? L.errors : o.concat(L.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return no.errors = o, s === 0;
}
no.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ro(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ro.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "FINISH_GAME") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "FINISH_GAME" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ro.errors = o, s === 0;
}
ro.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function io(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = io.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.targetSeq === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "targetSeq" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "targetSeq") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "UNDO") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "UNDO" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.targetSeq !== void 0) {
			let n = e.targetSeq;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/targetSeq",
					schemaPath: "#/properties/targetSeq/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 1 || isNaN(n))) {
				let e = {
					instancePath: t + "/targetSeq",
					schemaPath: "#/properties/targetSeq/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 1
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return io.errors = o, s === 0;
}
io.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ao(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ao.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		let c = e.type;
		if (typeof c == "string") {
			if (c === "SETUP") {
				li(e, {
					instancePath: t,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? li.errors : o.concat(li.errors), s = o.length);
				var l = !0;
			} else if (c === "TAKE_SEAT") R(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? R.errors : o.concat(R.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "LEAVE_SEAT") R(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? R.errors : o.concat(R.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "MOVE_PIECE") di(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? di.errors : o.concat(di.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "DRAW_TO_HIDDEN_ZONE") ea(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ea.errors : o.concat(ea.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "PLAY_CARD") ta(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ta.errors : o.concat(ta.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "TAKE_TO_HIDDEN_ZONE") na(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? na.errors : o.concat(na.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "FLIP_CARD") ia(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ia.errors : o.concat(ia.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SHUFFLE_DECK") aa(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? aa.errors : o.concat(aa.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "DRAW_EVENT") oa(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? oa.errors : o.concat(oa.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "ROLL_DICE") ca(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ca.errors : o.concat(ca.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "UPDATE_COUNTER") la(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? la.errors : o.concat(la.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SET_STATUS_TOKEN") da(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? da.errors : o.concat(da.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "MOVE_STATUS_TOKEN") eo(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? eo.errors : o.concat(eo.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SET_PHASE") to(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? to.errors : o.concat(to.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "END_TURN") no(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? no.errors : o.concat(no.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "FINISH_GAME") ro(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ro.errors : o.concat(ro.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "UNDO") io(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? io.errors : o.concat(io.errors), s = o.length), l !== !0 && (l = !0);
			else {
				let e = {
					instancePath: t,
					schemaPath: "#/discriminator",
					keyword: "discriminator",
					params: {
						error: "mapping",
						tag: "type",
						tagValue: c
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/discriminator",
				keyword: "discriminator",
				params: {
					error: "tag",
					tag: "type",
					tagValue: c
				}
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ao.errors = o, c.props = l, s === 0;
}
ao.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
var oo = {
	description: "Teilmenge von RFC 6902.",
	oneOf: [{
		type: "object",
		additionalProperties: !1,
		required: [
			"op",
			"path",
			"value"
		],
		properties: {
			op: { enum: ["add", "replace"] },
			path: { $ref: "#/$defs/PublicPatchPath" },
			value: {}
		}
	}, {
		type: "object",
		additionalProperties: !1,
		required: ["op", "path"],
		properties: {
			op: { const: "remove" },
			path: { $ref: "#/$defs/PublicPatchPath" }
		}
	}]
}, so = /* @__PURE__ */ RegExp("^/(status|turnNumber|roundNumber|activeSeatId|phaseId|turnDeadline|seats|objects|piles|hiddenZones|counters|statusTokens)(/(?!(__proto__|constructor|prototype)(/|$))[^/]+)*$", "u");
function B(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = B.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), typeof e == "string") {
		if (c(e) > 300) {
			let e = {
				instancePath: t,
				schemaPath: "#/maxLength",
				keyword: "maxLength",
				params: { limit: 300 }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (!so.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^/(status|turnNumber|roundNumber|activeSeatId|phaseId|turnDeadline|seats|objects|piles|hiddenZones|counters|statusTokens)(/(?!(__proto__|constructor|prototype)(/|$))[^/]+)*$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return B.errors = o, s === 0;
}
B.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function V(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = V.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, u = !1, d = null, f = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.op === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "op" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "op" && n !== "path" && n !== "value") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.op !== void 0) {
			let n = e.op;
			if (n !== "add" && n !== "replace") {
				let e = {
					instancePath: t + "/op",
					schemaPath: "#/oneOf/0/properties/op/enum",
					keyword: "enum",
					params: { allowedValues: oo.oneOf[0].properties.op.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.path !== void 0 && (B(e.path, {
			instancePath: t + "/path",
			parentData: e,
			parentDataProperty: "path",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? B.errors : o.concat(B.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = f === s;
	if (p) {
		u = !0, d = 0;
		var m = !0;
	}
	let h = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.op === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "op" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "op" && n !== "path") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.op !== void 0 && e.op !== "remove") {
			let e = {
				instancePath: t + "/op",
				schemaPath: "#/oneOf/1/properties/op/const",
				keyword: "const",
				params: { allowedValue: "remove" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.path !== void 0 && (B(e.path, {
			instancePath: t + "/path",
			parentData: e,
			parentDataProperty: "path",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? B.errors : o.concat(B.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = h === s;
	if (p && u ? (u = !1, d = [d, 1]) : p && (u = !0, d = 1, m !== !0 && (m = !0)), u) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: d }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return V.errors = o, c.props = m, s === 0;
}
V.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function co(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, c = 0, l = co.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.seq === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seq" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.at === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "at" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.turnNumber === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "turnNumber" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.seatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seatId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.playerId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "playerId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.snapshot === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "snapshot" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.action === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "action" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.patch === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "patch" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.inversePatch === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "inversePatch" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		for (let n in e) if (!s.call(oi.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.seq !== void 0) {
			let n = e.seq;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/seq",
					schemaPath: "#/properties/seq/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 1 || isNaN(n))) {
				let e = {
					instancePath: t + "/seq",
					schemaPath: "#/properties/seq/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 1
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.at !== void 0) {
			let n = e.at;
			if (typeof n == "string") {
				if (!ir.validate(n)) {
					let e = {
						instancePath: t + "/at",
						schemaPath: "#/properties/at/format",
						keyword: "format",
						params: { format: "date-time" }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
			} else {
				let e = {
					instancePath: t + "/at",
					schemaPath: "#/properties/at/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.turnNumber !== void 0) {
			let n = e.turnNumber;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/turnNumber",
					schemaPath: "#/properties/turnNumber/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/turnNumber",
					schemaPath: "#/properties/turnNumber/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.seatId !== void 0) {
			let n = e.seatId, r = c, s = !1, l = c;
			j(n, {
				instancePath: t + "/seatId",
				parentData: e,
				parentDataProperty: "seatId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length);
			var u = l === c;
			s ||= u;
			let d = c;
			if (n !== null) {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var u = d === c;
			if (s ||= u) c = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.playerId !== void 0) {
			let n = e.playerId, r = c, i = !1, a = c;
			if (typeof n == "string") {
				if (!rr.test(n)) {
					let e = {
						instancePath: t + "/playerId",
						schemaPath: "#/properties/playerId/anyOf/0/format",
						keyword: "format",
						params: { format: "uuid" }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
			} else {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf/0/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var d = a === c;
			i ||= d;
			let s = c;
			if (n !== null) {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var d = s === c;
			if (i ||= d) c = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/playerId",
					schemaPath: "#/properties/playerId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.snapshot !== void 0 && (ci(e.snapshot, {
			instancePath: t + "/snapshot",
			parentData: e,
			parentDataProperty: "snapshot",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ci.errors : o.concat(ci.errors), c = o.length)), e.action !== void 0 && (ao(e.action, {
			instancePath: t + "/action",
			parentData: e,
			parentDataProperty: "action",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ao.errors : o.concat(ao.errors), c = o.length)), e.patch !== void 0) {
			let n = e.patch;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) V(n[r], {
					instancePath: t + "/patch/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? V.errors : o.concat(V.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/patch",
					schemaPath: "#/properties/patch/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.inversePatch !== void 0) {
			let n = e.inversePatch;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) V(n[r], {
					instancePath: t + "/inversePatch/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? V.errors : o.concat(V.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/inversePatch",
					schemaPath: "#/properties/inversePatch/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), c++;
	}
	return co.errors = o, c === 0;
}
co.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function lo(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, c = 0, l = lo.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.schemaVersion === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "schemaVersion" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.tableId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "tableId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.revision === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "revision" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.game === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "game" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.scenarioId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scenarioId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.mode === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "mode" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.status === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "status" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.turnNumber === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "turnNumber" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.roundNumber === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "roundNumber" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.activeSeatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "activeSeatId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.phaseId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "phaseId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.turnDeadline === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "turnDeadline" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.seats === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seats" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.objects === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objects" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.piles === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "piles" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.hiddenZones === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZones" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.counters === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counters" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.statusTokens === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokens" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.actionLog === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "actionLog" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		for (let n in e) if (!s.call(nr.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.$schema !== void 0 && typeof e.$schema != "string") {
			let e = {
				instancePath: t + "/$schema",
				schemaPath: "#/properties/%24schema/type",
				keyword: "type",
				params: { type: "string" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.schemaVersion !== void 0 && e.schemaVersion !== 1) {
			let e = {
				instancePath: t + "/schemaVersion",
				schemaPath: "#/properties/schemaVersion/const",
				keyword: "const",
				params: { allowedValue: 1 }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.tableId !== void 0) {
			let n = e.tableId;
			if (typeof n == "string") {
				if (!rr.test(n)) {
					let e = {
						instancePath: t + "/tableId",
						schemaPath: "#/properties/tableId/format",
						keyword: "format",
						params: { format: "uuid" }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
			} else {
				let e = {
					instancePath: t + "/tableId",
					schemaPath: "#/properties/tableId/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.revision !== void 0) {
			let n = e.revision;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.game !== void 0 && (or(e.game, {
			instancePath: t + "/game",
			parentData: e,
			parentDataProperty: "game",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? or.errors : o.concat(or.errors), c = o.length)), e.scenarioId !== void 0 && (j(e.scenarioId, {
			instancePath: t + "/scenarioId",
			parentData: e,
			parentDataProperty: "scenarioId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length)), e.mode !== void 0) {
			let n = e.mode;
			if (n !== "local" && n !== "sandbox" && n !== "live" && n !== "async") {
				let e = {
					instancePath: t + "/mode",
					schemaPath: "#/properties/mode/enum",
					keyword: "enum",
					params: { allowedValues: nr.properties.mode.enum }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.status !== void 0) {
			let n = e.status;
			if (n !== "setup" && n !== "running" && n !== "finished") {
				let e = {
					instancePath: t + "/status",
					schemaPath: "#/properties/status/enum",
					keyword: "enum",
					params: { allowedValues: nr.properties.status.enum }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.turnNumber !== void 0) {
			let n = e.turnNumber;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/turnNumber",
					schemaPath: "#/properties/turnNumber/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/turnNumber",
					schemaPath: "#/properties/turnNumber/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.roundNumber !== void 0) {
			let n = e.roundNumber;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/roundNumber",
					schemaPath: "#/properties/roundNumber/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/roundNumber",
					schemaPath: "#/properties/roundNumber/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.activeSeatId !== void 0) {
			let n = e.activeSeatId, r = c, s = !1, l = c;
			j(n, {
				instancePath: t + "/activeSeatId",
				parentData: e,
				parentDataProperty: "activeSeatId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length);
			var u = l === c;
			s ||= u;
			let d = c;
			if (n !== null) {
				let e = {
					instancePath: t + "/activeSeatId",
					schemaPath: "#/properties/activeSeatId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var u = d === c;
			if (s ||= u) c = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/activeSeatId",
					schemaPath: "#/properties/activeSeatId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.phaseId !== void 0) {
			let n = e.phaseId, r = c, s = !1, l = c;
			j(n, {
				instancePath: t + "/phaseId",
				parentData: e,
				parentDataProperty: "phaseId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length);
			var d = l === c;
			s ||= d;
			let u = c;
			if (n !== null) {
				let e = {
					instancePath: t + "/phaseId",
					schemaPath: "#/properties/phaseId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var d = u === c;
			if (s ||= d) c = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/phaseId",
					schemaPath: "#/properties/phaseId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.turnDeadline !== void 0) {
			let n = e.turnDeadline, r = c, i = !1, a = c;
			if (typeof n == "string") {
				if (!ir.validate(n)) {
					let e = {
						instancePath: t + "/turnDeadline",
						schemaPath: "#/properties/turnDeadline/anyOf/0/format",
						keyword: "format",
						params: { format: "date-time" }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
			} else {
				let e = {
					instancePath: t + "/turnDeadline",
					schemaPath: "#/properties/turnDeadline/anyOf/0/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var f = a === c;
			i ||= f;
			let s = c;
			if (n !== null) {
				let e = {
					instancePath: t + "/turnDeadline",
					schemaPath: "#/properties/turnDeadline/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			var f = s === c;
			if (i ||= f) c = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/turnDeadline",
					schemaPath: "#/properties/turnDeadline/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.seats !== void 0) {
			let n = e.seats;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = c;
					if (j(e, {
						instancePath: t + "/seats",
						parentData: n,
						parentDataProperty: "seats",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length), r !== c) {
						let n = {
							instancePath: t + "/seats",
							schemaPath: "#/properties/seats/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), c++;
					}
				}
				for (let e in n) sr(n[e], {
					instancePath: t + "/seats/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? sr.errors : o.concat(sr.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/seats",
					schemaPath: "#/properties/seats/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.objects !== void 0) {
			let n = e.objects;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = c;
					if (M(e, {
						instancePath: t + "/objects",
						parentData: n,
						parentDataProperty: "objects",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? M.errors : o.concat(M.errors), c = o.length), r !== c) {
						let n = {
							instancePath: t + "/objects",
							schemaPath: "#/properties/objects/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), c++;
					}
				}
				for (let e in n) dr(n[e], {
					instancePath: t + "/objects/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? dr.errors : o.concat(dr.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/objects",
					schemaPath: "#/properties/objects/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.piles !== void 0) {
			let n = e.piles;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = c;
					if (M(e, {
						instancePath: t + "/piles",
						parentData: n,
						parentDataProperty: "piles",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? M.errors : o.concat(M.errors), c = o.length), r !== c) {
						let n = {
							instancePath: t + "/piles",
							schemaPath: "#/properties/piles/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), c++;
					}
				}
				for (let e in n) ei(n[e], {
					instancePath: t + "/piles/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ei.errors : o.concat(ei.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/piles",
					schemaPath: "#/properties/piles/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.hiddenZones !== void 0) {
			let n = e.hiddenZones;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = c;
					if (j(e, {
						instancePath: t + "/hiddenZones",
						parentData: n,
						parentDataProperty: "hiddenZones",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? j.errors : o.concat(j.errors), c = o.length), r !== c) {
						let n = {
							instancePath: t + "/hiddenZones",
							schemaPath: "#/properties/hiddenZones/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), c++;
					}
				}
				for (let e in n) ri(n[e], {
					instancePath: t + "/hiddenZones/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ri.errors : o.concat(ri.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/hiddenZones",
					schemaPath: "#/properties/hiddenZones/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.counters !== void 0 && (ii(e.counters, {
			instancePath: t + "/counters",
			parentData: e,
			parentDataProperty: "counters",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ii.errors : o.concat(ii.errors), c = o.length)), e.statusTokens !== void 0 && (ai(e.statusTokens, {
			instancePath: t + "/statusTokens",
			parentData: e,
			parentDataProperty: "statusTokens",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ai.errors : o.concat(ai.errors), c = o.length)), e.actionLog !== void 0) {
			let n = e.actionLog;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) co(n[r], {
					instancePath: t + "/actionLog/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? co.errors : o.concat(co.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/actionLog",
					schemaPath: "#/properties/actionLog/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), c++;
	}
	return lo.errors = o, c === 0;
}
lo.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var uo = ls, es = {
	type: "object",
	additionalProperties: !1,
	required: [
		"schemaVersion",
		"scope",
		"tableId",
		"revision",
		"seatId",
		"hiddenZones",
		"knownObjects",
		"counters",
		"notes",
		"actionLog"
	],
	properties: {
		$schema: { type: "string" },
		schemaVersion: { const: 1 },
		scope: { const: "seat" },
		tableId: {
			type: "string",
			format: "uuid"
		},
		revision: {
			description: "Letzte berücksichtigte Revision des öffentlichen Spielstands.",
			type: "integer",
			minimum: 0
		},
		seatId: { $ref: "common.schema.json#/$defs/Id" },
		hiddenZones: {
			description: "Zonen-ID → eigene Karten.",
			type: "object",
			propertyNames: { $ref: "common.schema.json#/$defs/Id" },
			additionalProperties: { $ref: "#/$defs/PrivateCards" }
		},
		knownObjects: { $ref: "#/$defs/ObjectIdentities" },
		counters: { $ref: "table-state.schema.json#/$defs/CounterValues" },
		notes: {
			description: "Notizzettel. Sie gehören nicht zum Spielverlauf und stehen deshalb nicht im Log.",
			type: "array",
			maxItems: 50,
			items: { $ref: "#/$defs/Note" }
		},
		actionLog: {
			type: "array",
			items: { $ref: "#/$defs/PrivateLogEntry" }
		}
	}
};
function H(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = H.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!l.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(?!constructor$)[a-z][a-z0-9-]{0,63}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return H.errors = o, s === 0;
}
H.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function U(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = U.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!cr.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^i_[A-Za-z0-9]{8,32}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return U.errors = o, s === 0;
}
U.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function ts(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ts.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.cardId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "cardId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.componentId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "componentId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.deckId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "deckId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "cardId" && n !== "componentId" && n !== "deckId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.cardId !== void 0 && (U(e.cardId, {
			instancePath: t + "/cardId",
			parentData: e,
			parentDataProperty: "cardId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? U.errors : o.concat(U.errors), s = o.length)), e.componentId !== void 0 && (H(e.componentId, {
			instancePath: t + "/componentId",
			parentData: e,
			parentDataProperty: "componentId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? H.errors : o.concat(H.errors), s = o.length)), e.deckId !== void 0 && (H(e.deckId, {
			instancePath: t + "/deckId",
			parentData: e,
			parentDataProperty: "deckId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? H.errors : o.concat(H.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ts.errors = o, s === 0;
}
ts.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function W(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = W.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), Array.isArray(e)) {
		let n = e.length;
		for (let r = 0; r < n; r++) ts(e[r], {
			instancePath: t + "/" + r,
			parentData: e,
			parentDataProperty: r,
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ts.errors : o.concat(ts.errors), s = o.length);
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "array" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return W.errors = o, s === 0;
}
W.evaluated = {
	items: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function G(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = G.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (U(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? U.errors : o.concat(U.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) H(e[n], {
			instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
			parentData: e,
			parentDataProperty: n,
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? H.errors : o.concat(H.errors), s = o.length);
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return G.errors = o, s === 0;
}
G.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ns(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ns.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		for (let n in e) {
			let c = s;
			if (j(n, {
				instancePath: t,
				parentData: e,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length), c !== s) {
				let e = {
					instancePath: t,
					schemaPath: "#/propertyNames",
					keyword: "propertyNames",
					params: { propertyName: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		for (let n in e) {
			let r = e[n];
			if (typeof r != "number" || r % 1 || isNaN(r) || !isFinite(r)) {
				let e = {
					instancePath: t + "/" + n.replace(/~/g, "~0").replace(/\//g, "~1"),
					schemaPath: "#/additionalProperties/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ns.errors = o, s === 0;
}
ns.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var rs = {
	type: "object",
	additionalProperties: !1,
	required: [
		"id",
		"text",
		"color",
		"x",
		"y"
	],
	properties: {
		id: {
			type: "string",
			pattern: "^[A-Za-z0-9-]{1,40}$"
		},
		text: {
			type: "string",
			maxLength: 2e3
		},
		color: { enum: [
			"yellow",
			"green",
			"blue",
			"pink"
		] },
		x: {
			description: "Lage im Tischbereich: 0 ist links, 1 ist rechts.",
			type: "number",
			minimum: 0,
			maximum: 1
		},
		y: {
			description: "0 ist oben, 1 ist unten.",
			type: "number",
			minimum: 0,
			maximum: 1
		}
	}
}, is = /* @__PURE__ */ RegExp("^[A-Za-z0-9-]{1,40}$", "u");
function as(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = as.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.text === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "text" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.color === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "color" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.x === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "x" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.y === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "y" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "id" && n !== "text" && n !== "color" && n !== "x" && n !== "y") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id !== void 0) {
			let n = e.id;
			if (typeof n == "string") {
				if (!is.test(n)) {
					let e = {
						instancePath: t + "/id",
						schemaPath: "#/properties/id/pattern",
						keyword: "pattern",
						params: { pattern: "^[A-Za-z0-9-]{1,40}$" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/id",
					schemaPath: "#/properties/id/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.text !== void 0) {
			let n = e.text;
			if (typeof n == "string") {
				if (c(n) > 2e3) {
					let e = {
						instancePath: t + "/text",
						schemaPath: "#/properties/text/maxLength",
						keyword: "maxLength",
						params: { limit: 2e3 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/text",
					schemaPath: "#/properties/text/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.color !== void 0) {
			let n = e.color;
			if (n !== "yellow" && n !== "green" && n !== "blue" && n !== "pink") {
				let e = {
					instancePath: t + "/color",
					schemaPath: "#/properties/color/enum",
					keyword: "enum",
					params: { allowedValues: rs.properties.color.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.x !== void 0) {
			let n = e.x;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/x",
						schemaPath: "#/properties/x/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/x",
						schemaPath: "#/properties/x/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/x",
					schemaPath: "#/properties/x/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.y !== void 0) {
			let n = e.y;
			if (typeof n == "number" && isFinite(n)) {
				if (n > 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/y",
						schemaPath: "#/properties/y/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/y",
						schemaPath: "#/properties/y/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/y",
					schemaPath: "#/properties/y/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return as.errors = o, s === 0;
}
as.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var os = {
	description: "Teilmenge von RFC 6902.",
	oneOf: [{
		type: "object",
		additionalProperties: !1,
		required: [
			"op",
			"path",
			"value"
		],
		properties: {
			op: { enum: ["add", "replace"] },
			path: { $ref: "#/$defs/PrivatePatchPath" },
			value: {}
		}
	}, {
		type: "object",
		additionalProperties: !1,
		required: ["op", "path"],
		properties: {
			op: { const: "remove" },
			path: { $ref: "#/$defs/PrivatePatchPath" }
		}
	}]
}, ss = /* @__PURE__ */ RegExp("^/(hiddenZones|piles|knownObjects|counters)(/(?!(__proto__|constructor|prototype)(/|$))[^/]+)*$", "u");
function K(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, l = K.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), typeof e == "string") {
		if (c(e) > 300) {
			let e = {
				instancePath: t,
				schemaPath: "#/maxLength",
				keyword: "maxLength",
				params: { limit: 300 }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (!ss.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^/(hiddenZones|piles|knownObjects|counters)(/(?!(__proto__|constructor|prototype)(/|$))[^/]+)*$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return K.errors = o, s === 0;
}
K.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function q(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = q.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, u = !1, d = null, f = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.op === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "op" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.value === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "value" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "op" && n !== "path" && n !== "value") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.op !== void 0) {
			let n = e.op;
			if (n !== "add" && n !== "replace") {
				let e = {
					instancePath: t + "/op",
					schemaPath: "#/oneOf/0/properties/op/enum",
					keyword: "enum",
					params: { allowedValues: os.oneOf[0].properties.op.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.path !== void 0 && (K(e.path, {
			instancePath: t + "/path",
			parentData: e,
			parentDataProperty: "path",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? K.errors : o.concat(K.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = f === s;
	if (p) {
		u = !0, d = 0;
		var m = !0;
	}
	let h = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.op === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "op" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.path === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "path" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "op" && n !== "path") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.op !== void 0 && e.op !== "remove") {
			let e = {
				instancePath: t + "/op",
				schemaPath: "#/oneOf/1/properties/op/const",
				keyword: "const",
				params: { allowedValue: "remove" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.path !== void 0 && (K(e.path, {
			instancePath: t + "/path",
			parentData: e,
			parentDataProperty: "path",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? K.errors : o.concat(K.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = h === s;
	if (p && u ? (u = !1, d = [d, 1]) : p && (u = !0, d = 1, m !== !0 && (m = !0)), u) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: d }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return q.errors = o, c.props = m, s === 0;
}
q.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function J(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = J.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.seq === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seq" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.patch === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "patch" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.inversePatch === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "inversePatch" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "seq" && n !== "patch" && n !== "inversePatch") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seq !== void 0) {
			let n = e.seq;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/seq",
					schemaPath: "#/properties/seq/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 1 || isNaN(n))) {
				let e = {
					instancePath: t + "/seq",
					schemaPath: "#/properties/seq/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 1
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.patch !== void 0) {
			let n = e.patch;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) q(n[r], {
					instancePath: t + "/patch/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? q.errors : o.concat(q.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/patch",
					schemaPath: "#/properties/patch/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.inversePatch !== void 0) {
			let n = e.inversePatch;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) q(n[r], {
					instancePath: t + "/inversePatch/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? q.errors : o.concat(q.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/inversePatch",
					schemaPath: "#/properties/inversePatch/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return J.errors = o, s === 0;
}
J.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function cs(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, c = 0, l = cs.evaluated;
	if (l.dynamicProps && (l.props = void 0), l.dynamicItems && (l.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.schemaVersion === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "schemaVersion" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.scope === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scope" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.tableId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "tableId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.revision === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "revision" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.seatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seatId" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.hiddenZones === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZones" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.knownObjects === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "knownObjects" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.counters === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counters" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.notes === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "notes" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.actionLog === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "actionLog" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		for (let n in e) if (!s.call(es.properties, n)) {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.$schema !== void 0 && typeof e.$schema != "string") {
			let e = {
				instancePath: t + "/$schema",
				schemaPath: "#/properties/%24schema/type",
				keyword: "type",
				params: { type: "string" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.schemaVersion !== void 0 && e.schemaVersion !== 1) {
			let e = {
				instancePath: t + "/schemaVersion",
				schemaPath: "#/properties/schemaVersion/const",
				keyword: "const",
				params: { allowedValue: 1 }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.scope !== void 0 && e.scope !== "seat") {
			let e = {
				instancePath: t + "/scope",
				schemaPath: "#/properties/scope/const",
				keyword: "const",
				params: { allowedValue: "seat" }
			};
			o === null ? o = [e] : o.push(e), c++;
		}
		if (e.tableId !== void 0) {
			let n = e.tableId;
			if (typeof n == "string") {
				if (!rr.test(n)) {
					let e = {
						instancePath: t + "/tableId",
						schemaPath: "#/properties/tableId/format",
						keyword: "format",
						params: { format: "uuid" }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
			} else {
				let e = {
					instancePath: t + "/tableId",
					schemaPath: "#/properties/tableId/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.revision !== void 0) {
			let n = e.revision;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.seatId !== void 0 && (H(e.seatId, {
			instancePath: t + "/seatId",
			parentData: e,
			parentDataProperty: "seatId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? H.errors : o.concat(H.errors), c = o.length)), e.hiddenZones !== void 0) {
			let n = e.hiddenZones;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = c;
					if (H(e, {
						instancePath: t + "/hiddenZones",
						parentData: n,
						parentDataProperty: "hiddenZones",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? H.errors : o.concat(H.errors), c = o.length), r !== c) {
						let n = {
							instancePath: t + "/hiddenZones",
							schemaPath: "#/properties/hiddenZones/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), c++;
					}
				}
				for (let e in n) W(n[e], {
					instancePath: t + "/hiddenZones/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? W.errors : o.concat(W.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/hiddenZones",
					schemaPath: "#/properties/hiddenZones/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.knownObjects !== void 0 && (G(e.knownObjects, {
			instancePath: t + "/knownObjects",
			parentData: e,
			parentDataProperty: "knownObjects",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? G.errors : o.concat(G.errors), c = o.length)), e.counters !== void 0 && (ns(e.counters, {
			instancePath: t + "/counters",
			parentData: e,
			parentDataProperty: "counters",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? ns.errors : o.concat(ns.errors), c = o.length)), e.notes !== void 0) {
			let n = e.notes;
			if (Array.isArray(n)) {
				if (n.length > 50) {
					let e = {
						instancePath: t + "/notes",
						schemaPath: "#/properties/notes/maxItems",
						keyword: "maxItems",
						params: { limit: 50 }
					};
					o === null ? o = [e] : o.push(e), c++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) as(n[r], {
					instancePath: t + "/notes/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? as.errors : o.concat(as.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/notes",
					schemaPath: "#/properties/notes/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
		if (e.actionLog !== void 0) {
			let n = e.actionLog;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) J(n[r], {
					instancePath: t + "/actionLog/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? J.errors : o.concat(J.errors), c = o.length);
			} else {
				let e = {
					instancePath: t + "/actionLog",
					schemaPath: "#/properties/actionLog/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), c++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), c++;
	}
	return cs.errors = o, c === 0;
}
cs.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function Y(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = Y.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.schemaVersion === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "schemaVersion" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.scope === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "scope" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.tableId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "tableId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.revision === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "revision" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.piles === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "piles" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.knownObjects === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "knownObjects" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.actionLog === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "actionLog" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "$schema" && n !== "schemaVersion" && n !== "scope" && n !== "tableId" && n !== "revision" && n !== "piles" && n !== "knownObjects" && n !== "actionLog") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.$schema !== void 0 && typeof e.$schema != "string") {
			let e = {
				instancePath: t + "/$schema",
				schemaPath: "#/properties/%24schema/type",
				keyword: "type",
				params: { type: "string" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.schemaVersion !== void 0 && e.schemaVersion !== 1) {
			let e = {
				instancePath: t + "/schemaVersion",
				schemaPath: "#/properties/schemaVersion/const",
				keyword: "const",
				params: { allowedValue: 1 }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.scope !== void 0 && e.scope !== "server") {
			let e = {
				instancePath: t + "/scope",
				schemaPath: "#/properties/scope/const",
				keyword: "const",
				params: { allowedValue: "server" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.tableId !== void 0) {
			let n = e.tableId;
			if (typeof n == "string") {
				if (!rr.test(n)) {
					let e = {
						instancePath: t + "/tableId",
						schemaPath: "#/properties/tableId/format",
						keyword: "format",
						params: { format: "uuid" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			} else {
				let e = {
					instancePath: t + "/tableId",
					schemaPath: "#/properties/tableId/type",
					keyword: "type",
					params: { type: "string" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.revision !== void 0) {
			let n = e.revision;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n) && (n < 0 || isNaN(n))) {
				let e = {
					instancePath: t + "/revision",
					schemaPath: "#/properties/revision/minimum",
					keyword: "minimum",
					params: {
						comparison: ">=",
						limit: 0
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.piles !== void 0) {
			let n = e.piles;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				for (let e in n) {
					let r = s;
					if (U(e, {
						instancePath: t + "/piles",
						parentData: n,
						parentDataProperty: "piles",
						rootData: i,
						dynamicAnchors: a
					}) || (o = o === null ? U.errors : o.concat(U.errors), s = o.length), r !== s) {
						let n = {
							instancePath: t + "/piles",
							schemaPath: "#/properties/piles/propertyNames",
							keyword: "propertyNames",
							params: { propertyName: e }
						};
						o === null ? o = [n] : o.push(n), s++;
					}
				}
				for (let e in n) W(n[e], {
					instancePath: t + "/piles/" + e.replace(/~/g, "~0").replace(/\//g, "~1"),
					parentData: n,
					parentDataProperty: e,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? W.errors : o.concat(W.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/piles",
					schemaPath: "#/properties/piles/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.knownObjects !== void 0 && (G(e.knownObjects, {
			instancePath: t + "/knownObjects",
			parentData: e,
			parentDataProperty: "knownObjects",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? G.errors : o.concat(G.errors), s = o.length)), e.actionLog !== void 0) {
			let n = e.actionLog;
			if (Array.isArray(n)) {
				let e = n.length;
				for (let r = 0; r < e; r++) J(n[r], {
					instancePath: t + "/actionLog/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? J.errors : o.concat(J.errors), s = o.length);
			} else {
				let e = {
					instancePath: t + "/actionLog",
					schemaPath: "#/properties/actionLog/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return Y.errors = o, s === 0;
}
Y.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ls(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ls.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, u = !1, d = null, f = s;
	cs(e, {
		instancePath: t,
		parentData: n,
		parentDataProperty: r,
		rootData: i,
		dynamicAnchors: a
	}) || (o = o === null ? cs.errors : o.concat(cs.errors), s = o.length);
	var p = f === s;
	if (p) {
		u = !0, d = 0;
		var m = !0;
	}
	let h = s;
	Y(e, {
		instancePath: t,
		parentData: n,
		parentDataProperty: r,
		rootData: i,
		dynamicAnchors: a
	}) || (o = o === null ? Y.errors : o.concat(Y.errors), s = o.length);
	var p = h === s;
	if (p && u ? (u = !1, d = [d, 1]) : p && (u = !0, d = 1, m !== !0 && (m = !0)), u) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: d }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ls.errors = o, c.props = m, s === 0;
}
ls.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
var us = il;
function X(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = X.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!cr.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^i_[A-Za-z0-9]{8,32}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return X.errors = o, s === 0;
}
X.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function Z(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = Z.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.x === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "x" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.y === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "y" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.z === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "z" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "x" && n !== "y" && n !== "z") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.x !== void 0) {
			let n = e.x;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/x",
					schemaPath: "#/properties/x/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.y !== void 0) {
			let n = e.y;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/y",
					schemaPath: "#/properties/y/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.z !== void 0) {
			let n = e.z;
			if (!(typeof n == "number" && isFinite(n))) {
				let e = {
					instancePath: t + "/z",
					schemaPath: "#/properties/z/type",
					keyword: "type",
					params: { type: "number" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return Z.errors = o, s === 0;
}
Z.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ds(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ds.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId" && n !== "position" && n !== "rotation" && n !== "carriedObjectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "MOVE_PIECE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "MOVE_PIECE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId !== void 0 && (X(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length)), e.position !== void 0 && (Z(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Z.errors : o.concat(Z.errors), s = o.length)), e.rotation !== void 0) {
			let n = e.rotation;
			if (n && typeof n == "object" && !Array.isArray(n)) {
				if (n.x === void 0) {
					let e = {
						instancePath: t + "/rotation",
						schemaPath: "#/properties/rotation/required",
						keyword: "required",
						params: { missingProperty: "x" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n.y === void 0) {
					let e = {
						instancePath: t + "/rotation",
						schemaPath: "#/properties/rotation/required",
						keyword: "required",
						params: { missingProperty: "y" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n.z === void 0) {
					let e = {
						instancePath: t + "/rotation",
						schemaPath: "#/properties/rotation/required",
						keyword: "required",
						params: { missingProperty: "z" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n.w === void 0) {
					let e = {
						instancePath: t + "/rotation",
						schemaPath: "#/properties/rotation/required",
						keyword: "required",
						params: { missingProperty: "w" }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				for (let e in n) if (e !== "x" && e !== "y" && e !== "z" && e !== "w") {
					let n = {
						instancePath: t + "/rotation",
						schemaPath: "#/properties/rotation/additionalProperties",
						keyword: "additionalProperties",
						params: { additionalProperty: e }
					};
					o === null ? o = [n] : o.push(n), s++;
				}
				if (n.x !== void 0) {
					let e = n.x;
					if (!(typeof e == "number" && isFinite(e))) {
						let e = {
							instancePath: t + "/rotation/x",
							schemaPath: "#/properties/rotation/properties/x/type",
							keyword: "type",
							params: { type: "number" }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
				if (n.y !== void 0) {
					let e = n.y;
					if (!(typeof e == "number" && isFinite(e))) {
						let e = {
							instancePath: t + "/rotation/y",
							schemaPath: "#/properties/rotation/properties/y/type",
							keyword: "type",
							params: { type: "number" }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
				if (n.z !== void 0) {
					let e = n.z;
					if (!(typeof e == "number" && isFinite(e))) {
						let e = {
							instancePath: t + "/rotation/z",
							schemaPath: "#/properties/rotation/properties/z/type",
							keyword: "type",
							params: { type: "number" }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
				if (n.w !== void 0) {
					let e = n.w;
					if (!(typeof e == "number" && isFinite(e))) {
						let e = {
							instancePath: t + "/rotation/w",
							schemaPath: "#/properties/rotation/properties/w/type",
							keyword: "type",
							params: { type: "number" }
						};
						o === null ? o = [e] : o.push(e), s++;
					}
				}
			} else {
				let e = {
					instancePath: t + "/rotation",
					schemaPath: "#/properties/rotation/type",
					keyword: "type",
					params: { type: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.carriedObjectIds !== void 0) {
			let n = e.carriedObjectIds;
			if (Array.isArray(n)) {
				if (n.length > 200) {
					let e = {
						instancePath: t + "/carriedObjectIds",
						schemaPath: "#/properties/carriedObjectIds/maxItems",
						keyword: "maxItems",
						params: { limit: 200 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n.length < 1) {
					let e = {
						instancePath: t + "/carriedObjectIds",
						schemaPath: "#/properties/carriedObjectIds/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) X(n[r], {
					instancePath: t + "/carriedObjectIds/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length);
				let r = n.length, c;
				if (r > 1) {
					e: for (; r--;) for (c = r; c--;) if (oe(n[r], n[c])) {
						let e = {
							instancePath: t + "/carriedObjectIds",
							schemaPath: "#/properties/carriedObjectIds/uniqueItems",
							keyword: "uniqueItems",
							params: {
								i: r,
								j: c
							}
						};
						o === null ? o = [e] : o.push(e), s++;
						break e;
					}
				}
			} else {
				let e = {
					instancePath: t + "/carriedObjectIds",
					schemaPath: "#/properties/carriedObjectIds/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ds.errors = o, s === 0;
}
ds.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ec(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ec.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "FLIP_CARD") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "FLIP_CARD" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.objectId !== void 0 && (X(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ec.errors = o, s === 0;
}
ec.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function Q(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = Q.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), typeof e == "string") {
		if (!l.test(e)) {
			let e = {
				instancePath: t,
				schemaPath: "#/pattern",
				keyword: "pattern",
				params: { pattern: "^(?!constructor$)[a-z][a-z0-9-]{0,63}$" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "string" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return Q.errors = o, s === 0;
}
Q.evaluated = {
	dynamicProps: !1,
	dynamicItems: !1
};
function tc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = tc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "pileId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "pileId" && n !== "collectFromZoneId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SHUFFLE_DECK") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SHUFFLE_DECK" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.pileId !== void 0 && (X(e.pileId, {
			instancePath: t + "/pileId",
			parentData: e,
			parentDataProperty: "pileId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length)), e.collectFromZoneId !== void 0 && (Q(e.collectFromZoneId, {
			instancePath: t + "/collectFromZoneId",
			parentData: e,
			parentDataProperty: "collectFromZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return tc.errors = o, s === 0;
}
tc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function nc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = nc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "pileId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "pileId" && n !== "hiddenZoneId" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "DRAW_TO_HIDDEN_ZONE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "DRAW_TO_HIDDEN_ZONE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.pileId !== void 0 && (X(e.pileId, {
			instancePath: t + "/pileId",
			parentData: e,
			parentDataProperty: "pileId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length)), e.hiddenZoneId !== void 0 && (Q(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 100 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 100
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 1 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 1
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return nc.errors = o, s === 0;
}
nc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function rc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = rc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.cardId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "cardId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.position === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "position" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "hiddenZoneId" && n !== "cardId" && n !== "position" && n !== "faceDown") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "PLAY_CARD") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "PLAY_CARD" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId !== void 0 && (Q(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length)), e.cardId !== void 0 && (X(e.cardId, {
			instancePath: t + "/cardId",
			parentData: e,
			parentDataProperty: "cardId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length)), e.position !== void 0 && (Z(e.position, {
			instancePath: t + "/position",
			parentData: e,
			parentDataProperty: "position",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Z.errors : o.concat(Z.errors), s = o.length)), e.faceDown !== void 0 && typeof e.faceDown != "boolean") {
			let e = {
				instancePath: t + "/faceDown",
				schemaPath: "#/properties/faceDown/type",
				keyword: "type",
				params: { type: "boolean" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return rc.errors = o, s === 0;
}
rc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ic(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ic.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.hiddenZoneId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "hiddenZoneId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectId" && n !== "hiddenZoneId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "TAKE_TO_HIDDEN_ZONE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "TAKE_TO_HIDDEN_ZONE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.objectId !== void 0 && (X(e.objectId, {
			instancePath: t + "/objectId",
			parentData: e,
			parentDataProperty: "objectId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length)), e.hiddenZoneId !== void 0 && (Q(e.hiddenZoneId, {
			instancePath: t + "/hiddenZoneId",
			parentData: e,
			parentDataProperty: "hiddenZoneId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ic.errors = o, s === 0;
}
ic.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function ac(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = ac.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.eventPoolId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "eventPoolId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "eventPoolId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "DRAW_EVENT") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "DRAW_EVENT" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.eventPoolId !== void 0 && (Q(e.eventPoolId, {
			instancePath: t + "/eventPoolId",
			parentData: e,
			parentDataProperty: "eventPoolId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return ac.errors = o, s === 0;
}
ac.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function oc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = oc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectIds === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "objectIds" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "objectIds") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "ROLL_DICE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "ROLL_DICE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.objectIds !== void 0) {
			let n = e.objectIds;
			if (Array.isArray(n)) {
				if (n.length > 50) {
					let e = {
						instancePath: t + "/objectIds",
						schemaPath: "#/properties/objectIds/maxItems",
						keyword: "maxItems",
						params: { limit: 50 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n.length < 1) {
					let e = {
						instancePath: t + "/objectIds",
						schemaPath: "#/properties/objectIds/minItems",
						keyword: "minItems",
						params: { limit: 1 }
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				let e = n.length;
				for (let r = 0; r < e; r++) X(n[r], {
					instancePath: t + "/objectIds/" + r,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? X.errors : o.concat(X.errors), s = o.length);
				let r = n.length, c;
				if (r > 1) {
					e: for (; r--;) for (c = r; c--;) if (oe(n[r], n[c])) {
						let e = {
							instancePath: t + "/objectIds",
							schemaPath: "#/properties/objectIds/uniqueItems",
							keyword: "uniqueItems",
							params: {
								i: r,
								j: c
							}
						};
						o === null ? o = [e] : o.push(e), s++;
						break e;
					}
				}
			} else {
				let e = {
					instancePath: t + "/objectIds",
					schemaPath: "#/properties/objectIds/type",
					keyword: "type",
					params: { type: "array" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return oc.errors = o, s === 0;
}
oc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
var sc = {
	description: "Zähler setzen ('set') oder verändern ('add'). 'add' stoppt an min und max.",
	type: "object",
	additionalProperties: !1,
	required: [
		"type",
		"counterId",
		"seatId",
		"operation",
		"amount"
	],
	properties: {
		type: { const: "UPDATE_COUNTER" },
		counterId: { $ref: "common.schema.json#/$defs/Id" },
		seatId: {
			description: "null bei Tisch-Zählern.",
			anyOf: [{ $ref: "common.schema.json#/$defs/Id" }, { type: "null" }]
		},
		operation: { enum: ["set", "add"] },
		amount: { type: "integer" }
	}
};
function cc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = cc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.counterId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "counterId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.seatId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "seatId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.operation === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "operation" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.amount === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "amount" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "counterId" && n !== "seatId" && n !== "operation" && n !== "amount") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "UPDATE_COUNTER") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "UPDATE_COUNTER" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.counterId !== void 0 && (Q(e.counterId, {
			instancePath: t + "/counterId",
			parentData: e,
			parentDataProperty: "counterId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length)), e.seatId !== void 0) {
			let n = e.seatId, r = s, c = !1, u = s;
			Q(n, {
				instancePath: t + "/seatId",
				parentData: e,
				parentDataProperty: "seatId",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length);
			var l = u === s;
			c ||= l;
			let d = s;
			if (n !== null) {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf/1/type",
					keyword: "type",
					params: { type: "null" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			var l = d === s;
			if (c ||= l) s = r, o !== null && (r ? o.length = r : o = null);
			else {
				let e = {
					instancePath: t + "/seatId",
					schemaPath: "#/properties/seatId/anyOf",
					keyword: "anyOf",
					params: {}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.operation !== void 0) {
			let n = e.operation;
			if (n !== "set" && n !== "add") {
				let e = {
					instancePath: t + "/operation",
					schemaPath: "#/properties/operation/enum",
					keyword: "enum",
					params: { allowedValues: sc.properties.operation.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		if (e.amount !== void 0) {
			let n = e.amount;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/amount",
					schemaPath: "#/properties/amount/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return cc.errors = o, s === 0;
}
cc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function $(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = $.evaluated;
	c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0);
	let l = s, u = !1, d = null, f = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/0/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "table") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/oneOf/0/properties/type/const",
				keyword: "const",
				params: { allowedValue: "table" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/0/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = f === s;
	if (p) {
		u = !0, d = 0;
		var m = !0;
	}
	let h = s;
	if (e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.id === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/required",
				keyword: "required",
				params: { missingProperty: "id" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "id") {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/1/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0) {
			let n = e.type;
			if (n !== "seat" && n !== "zone") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/oneOf/1/properties/type/enum",
					keyword: "enum",
					params: { allowedValues: ua.oneOf[1].properties.type.enum }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		}
		e.id !== void 0 && (j(e.id, {
			instancePath: t + "/id",
			parentData: e,
			parentDataProperty: "id",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? j.errors : o.concat(j.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf/1/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	var p = h === s;
	if (p && u) u = !1, d = [d, 1];
	else {
		p && (u = !0, d = 1, m !== !0 && (m = !0));
		let n = s;
		if (e && typeof e == "object" && !Array.isArray(e)) {
			if (e.type === void 0) {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/required",
					keyword: "required",
					params: { missingProperty: "type" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (e.id === void 0) {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/required",
					keyword: "required",
					params: { missingProperty: "id" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			for (let n in e) if (n !== "type" && n !== "id") {
				let e = {
					instancePath: t,
					schemaPath: "#/oneOf/2/additionalProperties",
					keyword: "additionalProperties",
					params: { additionalProperty: n }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (e.type !== void 0 && e.type !== "object") {
				let e = {
					instancePath: t + "/type",
					schemaPath: "#/oneOf/2/properties/type/const",
					keyword: "const",
					params: { allowedValue: "object" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			e.id !== void 0 && (M(e.id, {
				instancePath: t + "/id",
				parentData: e,
				parentDataProperty: "id",
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? M.errors : o.concat(M.errors), s = o.length));
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/oneOf/2/type",
				keyword: "type",
				params: { type: "object" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		var p = n === s;
		p && u ? (u = !1, d = [d, 2]) : p && (u = !0, d = 2, m !== !0 && (m = !0));
	}
	if (u) s = l, o !== null && (l ? o.length = l : o = null);
	else {
		let e = {
			instancePath: t,
			schemaPath: "#/oneOf",
			keyword: "oneOf",
			params: { passingSchemas: d }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return $.errors = o, c.props = m, s === 0;
}
$.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
function lc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = lc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokenId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.target === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "target" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.count === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "count" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "statusTokenId" && n !== "target" && n !== "count") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SET_STATUS_TOKEN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SET_STATUS_TOKEN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId !== void 0 && (Q(e.statusTokenId, {
			instancePath: t + "/statusTokenId",
			parentData: e,
			parentDataProperty: "statusTokenId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length)), e.target !== void 0 && ($(e.target, {
			instancePath: t + "/target",
			parentData: e,
			parentDataProperty: "target",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? $.errors : o.concat($.errors), s = o.length)), e.count !== void 0) {
			let n = e.count;
			if (typeof n != "number" || n % 1 || isNaN(n) || !isFinite(n)) {
				let e = {
					instancePath: t + "/count",
					schemaPath: "#/properties/count/type",
					keyword: "type",
					params: { type: "integer" }
				};
				o === null ? o = [e] : o.push(e), s++;
			}
			if (typeof n == "number" && isFinite(n)) {
				if (n > 99 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/maximum",
						keyword: "maximum",
						params: {
							comparison: "<=",
							limit: 99
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
				if (n < 0 || isNaN(n)) {
					let e = {
						instancePath: t + "/count",
						schemaPath: "#/properties/count/minimum",
						keyword: "minimum",
						params: {
							comparison: ">=",
							limit: 0
						}
					};
					o === null ? o = [e] : o.push(e), s++;
				}
			}
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return lc.errors = o, s === 0;
}
lc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function uc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = uc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.statusTokenId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "statusTokenId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.from === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "from" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.to === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "to" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "statusTokenId" && n !== "from" && n !== "to") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "MOVE_STATUS_TOKEN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "MOVE_STATUS_TOKEN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.statusTokenId !== void 0 && (Q(e.statusTokenId, {
			instancePath: t + "/statusTokenId",
			parentData: e,
			parentDataProperty: "statusTokenId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length)), e.from !== void 0 && ($(e.from, {
			instancePath: t + "/from",
			parentData: e,
			parentDataProperty: "from",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? $.errors : o.concat($.errors), s = o.length)), e.to !== void 0 && ($(e.to, {
			instancePath: t + "/to",
			parentData: e,
			parentDataProperty: "to",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? $.errors : o.concat($.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return uc.errors = o, s === 0;
}
uc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function dc(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = dc.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.phaseId === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "phaseId" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type" && n !== "phaseId") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "SET_PHASE") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "SET_PHASE" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		e.phaseId !== void 0 && (Q(e.phaseId, {
			instancePath: t + "/phaseId",
			parentData: e,
			parentDataProperty: "phaseId",
			rootData: i,
			dynamicAnchors: a
		}) || (o = o === null ? Q.errors : o.concat(Q.errors), s = o.length));
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return dc.errors = o, s === 0;
}
dc.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function el(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = el.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "END_TURN") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "END_TURN" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return el.errors = o, s === 0;
}
el.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function tl(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = tl.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "FINISH_GAME") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "FINISH_GAME" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return tl.errors = o, s === 0;
}
tl.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function nl(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = nl.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "UNDO") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "UNDO" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return nl.errors = o, s === 0;
}
nl.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function rl(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = rl.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		for (let n in e) if (n !== "type") {
			let e = {
				instancePath: t,
				schemaPath: "#/additionalProperties",
				keyword: "additionalProperties",
				params: { additionalProperty: n }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		if (e.type !== void 0 && e.type !== "REDO") {
			let e = {
				instancePath: t + "/type",
				schemaPath: "#/properties/type/const",
				keyword: "const",
				params: { allowedValue: "REDO" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return rl.errors = o, s === 0;
}
rl.evaluated = {
	props: !0,
	dynamicProps: !1,
	dynamicItems: !1
};
function il(e, { instancePath: t = "", parentData: n, parentDataProperty: r, rootData: i = e, dynamicAnchors: a = {} } = {}) {
	let o = null, s = 0, c = il.evaluated;
	if (c.dynamicProps && (c.props = void 0), c.dynamicItems && (c.items = void 0), e && typeof e == "object" && !Array.isArray(e)) {
		if (e.type === void 0) {
			let e = {
				instancePath: t,
				schemaPath: "#/required",
				keyword: "required",
				params: { missingProperty: "type" }
			};
			o === null ? o = [e] : o.push(e), s++;
		}
		let c = e.type;
		if (typeof c == "string") {
			if (c === "MOVE_PIECE") {
				ds(e, {
					instancePath: t,
					parentData: n,
					parentDataProperty: r,
					rootData: i,
					dynamicAnchors: a
				}) || (o = o === null ? ds.errors : o.concat(ds.errors), s = o.length);
				var l = !0;
			} else if (c === "FLIP_CARD") ec(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ec.errors : o.concat(ec.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SHUFFLE_DECK") tc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? tc.errors : o.concat(tc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "DRAW_TO_HIDDEN_ZONE") nc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? nc.errors : o.concat(nc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "PLAY_CARD") rc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? rc.errors : o.concat(rc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "TAKE_TO_HIDDEN_ZONE") ic(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ic.errors : o.concat(ic.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "DRAW_EVENT") ac(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? ac.errors : o.concat(ac.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "ROLL_DICE") oc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? oc.errors : o.concat(oc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "UPDATE_COUNTER") cc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? cc.errors : o.concat(cc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SET_STATUS_TOKEN") lc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? lc.errors : o.concat(lc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "MOVE_STATUS_TOKEN") uc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? uc.errors : o.concat(uc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "SET_PHASE") dc(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? dc.errors : o.concat(dc.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "END_TURN") el(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? el.errors : o.concat(el.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "FINISH_GAME") tl(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? tl.errors : o.concat(tl.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "UNDO") nl(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? nl.errors : o.concat(nl.errors), s = o.length), l !== !0 && (l = !0);
			else if (c === "REDO") rl(e, {
				instancePath: t,
				parentData: n,
				parentDataProperty: r,
				rootData: i,
				dynamicAnchors: a
			}) || (o = o === null ? rl.errors : o.concat(rl.errors), s = o.length), l !== !0 && (l = !0);
			else {
				let e = {
					instancePath: t,
					schemaPath: "#/discriminator",
					keyword: "discriminator",
					params: {
						error: "mapping",
						tag: "type",
						tagValue: c
					}
				};
				o === null ? o = [e] : o.push(e), s++;
			}
		} else {
			let e = {
				instancePath: t,
				schemaPath: "#/discriminator",
				keyword: "discriminator",
				params: {
					error: "tag",
					tag: "type",
					tagValue: c
				}
			};
			o === null ? o = [e] : o.push(e), s++;
		}
	} else {
		let e = {
			instancePath: t,
			schemaPath: "#/type",
			keyword: "type",
			params: { type: "object" }
		};
		o === null ? o = [e] : o.push(e), s++;
	}
	return il.errors = o, c.props = l, s === 0;
}
il.evaluated = {
	dynamicProps: !0,
	dynamicItems: !1
};
export { us as command, a as manifest, uo as privateState, tr as tableState };
