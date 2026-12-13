/** Public workspace health stub for load balancers and local dogfood checks. */

export type WorkspaceHealth = {
	ok: true;
	service: "mailflare";
	workspace: "email";
	domains: readonly string[];
};

/**
 * Builds a tiny email/workspace health payload. Domains are an optional stub list
 * (hostnames only) so callers can smoke-check routing without touching the DB.
 */
export function workspaceHealth(domains: readonly string[] = []): WorkspaceHealth {
	return {
		ok: true,
		service: "mailflare",
		workspace: "email",
		domains: domains.map((hostname) => hostname.trim().toLowerCase()).filter(Boolean),
	};
}

/** True when this request should be answered by the workspace health stub. */
export function isWorkspaceHealthPath(pathname: string): boolean {
	return pathname === "/api/workspace/health";
}
