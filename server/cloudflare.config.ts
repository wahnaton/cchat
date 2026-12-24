import { bindings, defineConfig, exports } from "cf/config";

export default defineConfig({
	worker: {
		name: "cchat",
		compatibilityDate: "2026-12-22",
		entrypoint: "./build/worker.js",
		env: {
			DB: bindings.d1({ name: "cchat", id: "00000000-0000-4000-8000-000000000000" }),
			...(process.env.CCHAT_DEV_SIGN_IN === "1" ? { DEV_SIGN_IN: bindings.text("1") } : {}),
		},
		exports: {
			Inbox: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
