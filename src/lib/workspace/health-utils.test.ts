import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isWorkspaceHealthPath, workspaceHealth } from "./health-utils";

describe("workspaceHealth", () => {
	test("returns a stable ok stub with normalized domains", () => {
		assert.deepEqual(workspaceHealth(["Example.COM", "  mail.example.com  ", ""]), {
			ok: true,
			service: "mailflare",
			workspace: "email",
			domains: ["example.com", "mail.example.com"],
		});
	});

	test("defaults to an empty domain list", () => {
		assert.deepEqual(workspaceHealth().domains, []);
	});
});

describe("isWorkspaceHealthPath", () => {
	test("matches only the health stub path", () => {
		assert.equal(isWorkspaceHealthPath("/api/workspace/health"), true);
		assert.equal(isWorkspaceHealthPath("/api/workspace/health/"), false);
		assert.equal(isWorkspaceHealthPath("/api/health"), false);
	});
});
