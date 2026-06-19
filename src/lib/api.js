export const WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbxjN8mHsT_OJnGHuxzErclU25OGyfxG7DnbSxUYbfGphSrHUY2zKIh7gfBRnmiis8Xl/exec";

const ADMIN_CODE_KEY = "van_appiah_admin_code";

export function getStoredAdminCode() {
  return localStorage.getItem(ADMIN_CODE_KEY) || "";
}

export function setStoredAdminCode(adminCode) {
  localStorage.setItem(ADMIN_CODE_KEY, adminCode || "");
}

export async function apiRequest(action, data = {}, options = {}) {
  const adminCode = options.adminCode ?? getStoredAdminCode();
  const payload = { action, adminCode, data };
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs || 15000);

  try {
    const method = action === "getAdminData" ? "GET" : "POST";
    const response =
      method === "GET"
        ? await fetch(`${WEB_APP_URL}?action=${encodeURIComponent(action)}&adminCode=${encodeURIComponent(adminCode)}`, {
            signal: controller.signal,
          })
        : await fetch(WEB_APP_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || result.message || "De Apps Script API gaf een fout terug.");
    return result;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("De live Apps Script API reageert niet op tijd. Controleer de deployment, admincode of probeer opnieuw.");
    }
    throw new Error(error.message || "Live data ophalen is mislukt.");
  } finally {
    window.clearTimeout(timeout);
  }
}

export const getAdminData = (adminCode) => apiRequest("getAdminData", {}, { adminCode });
export const addLead = (data) => apiRequest("addLead", data);
export const updateLead = (data) => apiRequest("updateLead", data);
export const deleteLead = (data) => apiRequest("deleteLead", data);
export const previewLeadEmail = (data) => apiRequest("previewLeadEmail", data);
export const sendLeadEmail = (data) => apiRequest("sendLeadEmail", data);
export const addClient = (data) => apiRequest("addClient", data);
export const updateClient = (data) => apiRequest("updateClient", data);
export const deleteClient = (data) => apiRequest("deleteClient", data);
export const sendClientUpdateEmail = (data) => apiRequest("sendClientUpdateEmail", data);
export const sendClientPaymentEmail = (data) => apiRequest("sendClientPaymentEmail", data);
export const setup = () => apiRequest("setup");
export const saveCompany = (data) => apiRequest("saveCompany", data);
export const addPortfolio = (data) => apiRequest("addPortfolio", data);
export const updatePortfolio = (data) => apiRequest("updatePortfolio", data);
export const addProduct = (data) => apiRequest("addProduct", data);
export const updateProduct = (data) => apiRequest("updateProduct", data);
export const addQuote = (data) => apiRequest("addQuote", data);
export const addSubscriber = (data) => apiRequest("addSubscriber", data);
export const updateStatus = (data) => apiRequest("updateStatus", data);
export const ensureMediaFolders = () => apiRequest("ensureMediaFolders");
