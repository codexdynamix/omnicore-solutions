export type CRMApiResult = { ok: boolean; error?: string };

export type PublishedSiteCopyResponse = { ok: true; copy: unknown };

export type PublicQuoteLead = {
  name: string;
  company: string;
  phone: string;
  service: string;
  machine: string;
  intent: "Buy" | "Hire";
  capacity: string;
  location: string;
  expectedDate: string;
  message: string;
};

async function request(path: string, options: RequestInit = {}): Promise<any> {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({ ok: false, error: "Invalid server response" }));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function isCRMApiResult(value: unknown): value is CRMApiResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "ok" in value &&
    typeof value.ok === "boolean" &&
    (!("error" in value) || typeof value.error === "string")
  );
}

export const crmApi = {
  login: (email: string, password: string) => request("/api/auth.php?action=login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request("/api/auth.php?action=me"),
  logout: () => request("/api/auth.php?action=logout", { method: "POST", body: "{}" }),
  forgotPassword: (email: string) => request("/api/auth.php?action=forgot", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (email: string, code: string, password: string) => request("/api/auth.php?action=reset", { method: "POST", body: JSON.stringify({ email, code, password }) }),
  changeCredentials: (currentPassword: string, email: string, password: string) => request("/api/auth.php?action=change-credentials", { method: "POST", body: JSON.stringify({ currentPassword, email, password }) }),
  list: () => request("/api/crm.php?action=list"),
  getPublishedSiteCopy: async (): Promise<PublishedSiteCopyResponse> => {
    const result: unknown = await request("/api/site-copy.php");
    if (
      typeof result !== "object" ||
      result === null ||
      !("ok" in result) ||
      result.ok !== true ||
      !("copy" in result) ||
      typeof result.copy !== "object" ||
      result.copy === null ||
      Array.isArray(result.copy)
    ) {
      throw new Error("The published website content API returned an invalid response.");
    }
    return { ok: true, copy: result.copy };
  },
  saveCRM: (items: unknown[]) => request("/api/crm.php?action=save-crm", { method: "POST", body: JSON.stringify({ items }) }),
  saveEquipment: (items: unknown[]) => request("/api/crm.php?action=save-equipment", { method: "POST", body: JSON.stringify({ items }) }),
  saveDeployments: (items: unknown[]) => request("/api/crm.php?action=save-deployments", { method: "POST", body: JSON.stringify({ items }) }),
  saveRecycle: (items: unknown[]) => request("/api/crm.php?action=save-recycle", { method: "POST", body: JSON.stringify({ items }) }),
  saveProfile: (profile: unknown) => request("/api/crm.php?action=save-profile", { method: "POST", body: JSON.stringify({ profile }) }),
  saveSiteCopy: (copy: unknown) => request("/api/crm.php?action=save-site-copy", { method: "POST", body: JSON.stringify({ copy }) }),
  submitPublicLead: async (lead: PublicQuoteLead): Promise<CRMApiResult> => {
    const result: unknown = await request("/api/leads.php", {
      method: "POST",
      body: JSON.stringify(lead),
    });
    if (!isCRMApiResult(result)) {
      throw new Error("The quote desk returned an invalid response.");
    }
    return result;
  },
};