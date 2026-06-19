import {
  WEB_APP_URL,
  addClient,
  addLead,
  addPortfolio,
  addProduct,
  addQuote,
  addSubscriber,
  deleteClient,
  deleteLead,
  ensureMediaFolders,
  getAdminData,
  getStoredAdminCode,
  previewLeadEmail,
  saveCompany,
  sendClientPaymentEmail,
  sendClientUpdateEmail,
  sendLeadEmail,
  setStoredAdminCode,
  setup,
  updateClient,
  updateLead,
  updatePortfolio,
  updateProduct,
  updateStatus,
} from "./lib/api.js";

const app = document.querySelector("#app");

const state = {
  active: "overview",
  adminCode: getStoredAdminCode(),
  data: null,
  loading: true,
  error: "",
  search: "",
  status: "all",
  toast: null,
  modal: null,
  detail: null,
};

const modules = [
  { id: "overview", label: "Overzicht", icon: "layout-dashboard" },
  { id: "company", label: "Bedrijfsgegevens", icon: "building-2" },
  { id: "products", label: "Producten", icon: "package" },
  { id: "portfolio", label: "Portfolio", icon: "briefcase-business" },
  { id: "messages", label: "Berichten", icon: "inbox" },
  { id: "quotes", label: "Offertes", icon: "file-text" },
  { id: "productRequests", label: "Productaanvragen", icon: "shopping-bag" },
  { id: "subscribers", label: "Nieuwsbrief", icon: "mail-plus" },
  { id: "leads", label: "Leads", icon: "radar" },
  { id: "clients", label: "Klanten", icon: "users" },
  { id: "settings", label: "Instellingen", icon: "settings" },
];

const lists = {
  products: "producten",
  portfolio: "portfolio",
  messages: "berichten",
  quotes: "offertes",
  productRequests: "productAanvragen",
  subscribers: "mailabonnement",
  leads: "leads",
  clients: "klanten",
};

const labels = {
  producten: "Producten",
  portfolio: "Portfolio",
  berichten: "Berichten",
  offertes: "Offertes",
  productAanvragen: "Productaanvragen",
  mailabonnement: "Nieuwsbrief",
  leads: "Leads",
  klanten: "Klanten",
};

const schemas = {
  product: [
    ["titel", "Titel", "text", true],
    ["slug", "Slug", "text"],
    ["beschrijving", "Beschrijving", "textarea"],
    ["categorie", "Categorie", "text"],
    ["prijs_vanaf", "Prijs vanaf", "number"],
    ["onderhoud_eenmalig", "Onderhoud eenmalig", "number"],
    ["onderhoud_per_maand", "Onderhoud per maand", "number"],
    ["onderhoud_uitleg", "Onderhoud uitleg", "textarea"],
    ["mapNaam", "Mapnaam", "text"],
    ["driveFolderId", "Drive folder ID", "text"],
    ["zichtbaar", "Zichtbaar", "checkbox"],
    ["volgorde", "Volgorde", "number"],
  ],
  portfolio: [
    ["titel", "Titel", "text", true],
    ["slug", "Slug", "text"],
    ["beschrijving", "Beschrijving", "textarea"],
    ["klantnaam", "Klantnaam", "text"],
    ["categorie", "Categorie", "text"],
    ["mapNaam", "Mapnaam", "text"],
    ["driveFolderId", "Drive folder ID", "text"],
    ["zichtbaar", "Zichtbaar", "checkbox"],
    ["volgorde", "Volgorde", "number"],
  ],
  quote: [
    ["voornaam", "Voornaam", "text", true],
    ["achternaam", "Achternaam", "text"],
    ["bedrijfsnaam", "Bedrijfsnaam", "text"],
    ["adres", "Adres", "text"],
    ["telefoonnummer", "Telefoonnummer", "tel"],
    ["email", "E-mail", "email", true],
    ["gewenste_dienst", "Gewenste dienst", "text", true],
    ["budget", "Budget", "text"],
    ["beschrijving_project", "Projectbeschrijving", "textarea"],
    ["status", "Status", "select", false, ["Nieuw", "In behandeling", "Offerte gestuurd", "Gewonnen", "Verloren"]],
  ],
  subscriber: [
    ["email", "E-mail", "email", true],
    ["naam", "Naam", "text"],
    ["status", "Status", "select", false, ["Actief", "Inactief", "Uitgeschreven"]],
    ["stuur_welkomstmail", "Welkomstmail sturen", "checkbox"],
  ],
  lead: [
    ["Bedrijfsnaam", "Bedrijfsnaam", "text", true],
    ["Contactpersoon", "Contactpersoon", "text"],
    ["Email", "E-mail", "email", true],
    ["Telefoonnummer", "Telefoonnummer", "tel"],
    ["Website", "Website", "url"],
    ["ProductInteresse", "Productinteresse", "text"],
    ["PortfolioVoorbeeld", "Portfoliovoorbeeld", "text"],
    ["Status", "Status", "select", false, ["Nieuw", "Benaderd", "Interesse", "Geen interesse", "Klant geworden"]],
    ["TypeMail", "Type mail", "select", false, ["A", "B"]],
    ["LaatstGecontacteerd", "Laatst gecontacteerd", "date"],
    ["VolgendeActieDatum", "Volgende actiedatum", "date"],
    ["Notities", "Notities", "textarea"],
  ],
  client: [
    ["Klantnaam", "Klantnaam", "text", true],
    ["Bedrijfsnaam", "Bedrijfsnaam", "text"],
    ["Contactpersoon", "Contactpersoon", "text"],
    ["Email", "E-mail", "email", true],
    ["Telefoonnummer", "Telefoonnummer", "tel"],
    ["ProjectType", "Projecttype", "text"],
    ["ProjectBeschrijving", "Projectbeschrijving", "textarea"],
    ["GedaanWerk", "Gedaan werk", "textarea"],
    ["WebsiteOfSysteemKostenTotaal", "Totale kosten", "number"],
    ["BetaaldBedrag", "Betaald bedrag", "number"],
    ["NogTeBetalen", "Nog te betalen", "number"],
    ["OnderhoudPerMaand", "Onderhoud per maand", "number"],
    ["OnderhoudBetaaldTot", "Onderhoud betaald tot", "date"],
    ["TikkieLinkDezeMaand", "Tikkie/betaallink", "url"],
    ["BetaalStatus", "Betaalstatus", "select", false, ["Open", "Deels betaald", "Betaald", "Achterstallig"]],
    ["LaatsteUpdateMail", "Laatste update-mail", "text"],
    ["Notities", "Notities", "textarea"],
  ],
};

const tableConfig = {
  products: {
    type: "product",
    title: "Producten / diensten",
    description: "Beheer aanbod, prijzen, zichtbaarheid en Drive-mappen.",
    fields: ["titel", "categorie", "prijs_vanaf", "zichtbaar", "volgorde"],
    primary: "Product toevoegen",
  },
  portfolio: {
    type: "portfolio",
    title: "Portfolio",
    description: "Beheer projecten, klantnamen, zichtbaarheid en Drive-mappen.",
    fields: ["titel", "klantnaam", "categorie", "zichtbaar", "volgorde"],
    primary: "Portfolio toevoegen",
  },
  messages: {
    title: "Berichten",
    description: "Contactformulier-inzendingen met status en snelle contactacties.",
    fields: ["voornaam", "achternaam", "email", "onderwerp", "status", "aangemaakt_op"],
  },
  quotes: {
    type: "quote",
    title: "Offertes",
    description: "Offerteaanvragen volgen, toevoegen en opvolgen.",
    fields: ["voornaam", "bedrijfsnaam", "email", "gewenste_dienst", "budget", "status", "aangemaakt_op"],
    primary: "Offerte toevoegen",
  },
  productRequests: {
    title: "Productaanvragen",
    description: "Aanvragen per product of dienst met klantgegevens.",
    fields: ["product_titel", "voornaam", "bedrijfsnaam", "email", "status", "aangemaakt_op"],
  },
  subscribers: {
    type: "subscriber",
    title: "Nieuwsbrief",
    description: "Abonnees, mailstatus en actieve inschrijvingen beheren.",
    fields: ["naam", "email", "status", "aangemeld_op"],
    primary: "Abonnee toevoegen",
  },
  leads: {
    type: "lead",
    title: "Leads",
    description: "Potentiele klanten beheren met opvolging, mailpreview en status.",
    fields: ["Bedrijfsnaam", "Contactpersoon", "Email", "ProductInteresse", "Status", "VolgendeActieDatum"],
    primary: "Lead toevoegen",
  },
  clients: {
    type: "client",
    title: "Klanten",
    description: "Projecten, betalingen, onderhoud en klantmails beheren.",
    fields: ["Klantnaam", "Bedrijfsnaam", "Email", "ProjectType", "BetaalStatus", "NogTeBetalen"],
    primary: "Klant toevoegen",
  },
};

function icon(name, size = 18) {
  const icons = {
    "layout-dashboard": ["M3 3h7v8H3z", "M14 3h7v5h-7z", "M14 12h7v9h-7z", "M3 15h7v6H3z"],
    "building-2": ["M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18", "M6 12H4a2 2 0 0 0-2 2v8h20v-8a2 2 0 0 0-2-2h-2", "M10 6h4", "M10 10h4", "M10 14h4", "M10 18h4"],
    package: ["M21 8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z", "M3.3 7 12 12l8.7-5", "M12 22V12"],
    "briefcase-business": ["M12 12h.01", "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2", "M22 13a18 18 0 0 1-20 0", "M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"],
    "file-chart-column": ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M8 18v-3", "M12 18v-6", "M16 18v-9"],
    inbox: ["M22 12h-6l-2 3h-4l-2-3H2", "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"],
    "file-text": ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"],
    "shopping-bag": ["M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", "M3 6h18", "M16 10a4 4 0 0 1-8 0"],
    "mail-plus": ["M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7", "M19 16v6", "M16 19h6"],
    radar: ["M13.5 4.5 12 6l-1.5-1.5", "M12 2v4", "M19.07 4.93l-2.83 2.83", "M22 12h-4", "M19.07 19.07l-2.83-2.83", "M12 18v4", "M4.93 19.07l2.83-2.83", "M2 12h4", "M4.93 4.93l2.83 2.83", "M12 12h.01", "M16 12a4 4 0 1 1-4-4"],
    users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
    settings: ["M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.52a2 2 0 0 1-1 1.72l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.72v-.52a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6"],
    plus: ["M12 5v14", "M5 12h14"],
    refresh: ["M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", "M3 21v-5h5", "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", "M21 3v5h-5"],
    search: ["m21 21-4.34-4.34", "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"],
    edit: ["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"],
    eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
    trash: ["M3 6h18", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6", "M10 11v6", "M14 11v6"],
    mail: ["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"],
    phone: ["M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.62 2.61a2 2 0 0 1-.45 2.11L8 9.72a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.84.29 1.71.5 2.61.62A2 2 0 0 1 22 16.92Z"],
    external: ["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"],
    save: ["M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z", "M17 21v-8H7v8", "M7 3v5h8"],
    x: ["M18 6 6 18", "m6 6 12 12"],
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(icons[name] || icons.settings).map((d) => `<path d="${d}"/>`).join("")}</svg>`;
}

function setState(patch) {
  Object.assign(state, patch);
  render();
}

function value(row, key) {
  const raw = row?.[key];
  if (raw === true) return "Ja";
  if (raw === false) return "Nee";
  if (raw == null || raw === "") return "-";
  return String(raw);
}

function statusClass(status = "") {
  const normalized = String(status).toLowerCase();
  if (["nieuw", "open", "pending", "achterstallig"].some((item) => normalized.includes(item))) return "attention";
  if (["gewonnen", "betaald", "sent", "actief", "live", "beschikbaar", "interesse"].some((item) => normalized.includes(item))) return "good";
  if (["verloren", "geen", "error", "verborgen", "uitgeschreven"].some((item) => normalized.includes(item))) return "bad";
  return "neutral";
}

function money(amount) {
  const number = Number(amount || 0);
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(number);
}

function getList(id) {
  return state.data?.[lists[id]] || [];
}

function metricCards() {
  const data = state.data || {};
  const unread = (data.berichten || []).filter((item) => String(item.status || "").toLowerCase() === "nieuw").length;
  const newQuotes = (data.offertes || []).filter((item) => String(item.status || "").toLowerCase() === "nieuw").length;
  const productRequests = (data.productAanvragen || []).filter((item) => String(item.status || "").toLowerCase() === "nieuw").length;
  return [
    ["Nieuwe berichten", unread, "inbox"],
    ["Nieuwe offertes", newQuotes, "file-text"],
    ["Productaanvragen", productRequests, "shopping-bag"],
    ["Leads", (data.leads || []).length, "radar"],
    ["Klanten", (data.klanten || []).length, "users"],
    ["Producten", (data.producten || []).length, "package"],
    ["Portfolio-items", (data.portfolio || []).length, "briefcase-business"],
  ];
}

function render() {
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">VA</div>
          <div>
            <strong>Van Appiah</strong>
            <span>Admin</span>
          </div>
        </div>
        <nav>${modules.map((module) => `<button class="nav-item ${state.active === module.id ? "active" : ""}" data-nav="${module.id}">${icon(module.icon)}<span>${module.label}</span>${badgeFor(module.id)}</button>`).join("")}</nav>
      </aside>
      <main class="main">
        ${renderTopbar()}
        <section class="content">${state.loading ? skeleton() : state.error ? errorState() : renderPage()}</section>
      </main>
    </div>
    ${state.toast ? `<div class="toast ${state.toast.type || ""}">${state.toast.message}</div>` : ""}
    ${state.modal ? renderModal() : ""}
    ${state.detail ? renderDetail() : ""}
  `;
}

function badgeFor(id) {
  const list = getList(id);
  if (!["messages", "quotes", "productRequests"].includes(id)) return "";
  const count = list.filter((row) => String(row.status || "").toLowerCase() === "nieuw").length;
  return count ? `<small>${count}</small>` : "";
}

function renderTopbar() {
  const title = modules.find((module) => module.id === state.active)?.label || "Dashboard";
  return `
    <header class="topbar">
      <button class="mobile-menu" data-menu aria-label="Navigatie tonen">${icon("layout-dashboard")}</button>
      <div>
        <p>Van Appiah Admin</p>
        <h1>${title}</h1>
      </div>
      <div class="top-actions">
        <label class="admin-code">
          <span>Admin code</span>
          <input type="password" value="${escapeHtml(state.adminCode)}" data-admin-code placeholder="Vul admincode in" autocomplete="off" />
        </label>
        <button class="icon-btn" data-action="refresh" aria-label="Data verversen" title="Data verversen">${icon("refresh")}</button>
      </div>
    </header>
  `;
}

function skeleton() {
  return `<div class="grid cards">${Array.from({ length: 8 }, () => `<div class="card skeleton-card"></div>`).join("")}</div>`;
}

function errorState() {
  return `
    <section class="panel error-panel">
      <div>
        <h2>Live data kon niet worden geladen</h2>
        <p>${escapeHtml(state.error)}</p>
      </div>
      <button class="btn" data-action="refresh">${icon("refresh")}Opnieuw proberen</button>
    </section>
  `;
}

function renderPage() {
  if (state.active === "overview") return overview();
  if (state.active === "company") return company();
  if (state.active === "settings") return settings();
  return dataPage(state.active);
}

function overview() {
  const latest = [
    ...(state.data.berichten || []).map((item) => ({ type: "Bericht", title: `${item.voornaam || ""} ${item.achternaam || ""}`.trim() || item.email, date: item.aangemaakt_op, status: item.status })),
    ...(state.data.offertes || []).map((item) => ({ type: "Offerte", title: item.bedrijfsnaam || `${item.voornaam || ""} ${item.achternaam || ""}`.trim(), date: item.aangemaakt_op, status: item.status })),
    ...(state.data.productAanvragen || []).map((item) => ({ type: "Productaanvraag", title: item.product_titel || item.bedrijfsnaam, date: item.aangemaakt_op, status: item.status })),
  ].slice(0, 8);
  return `
    <div class="hero-band">
      <div>
        <p>Mini-CRM en websitebeheer</p>
        <h2>Alles wat binnenkomt, live staat en opgevolgd moet worden op een plek.</h2>
      </div>
      <div class="hero-actions">
        ${quickButton("Product toevoegen", "products", "product")}
        ${quickButton("Portfolio toevoegen", "portfolio", "portfolio")}
        ${quickButton("Lead toevoegen", "leads", "lead")}
        ${quickButton("Klant toevoegen", "clients", "client")}
      </div>
    </div>
    <div class="grid cards">${metricCards().map(([label, number, iconName]) => `<article class="metric"><span>${icon(iconName)}</span><p>${label}</p><strong>${number}</strong></article>`).join("")}</div>
    <div class="split">
      <section class="panel">
        <div class="section-title"><h2>Laatste activiteit</h2><span>${latest.length} items</span></div>
        ${latest.length ? `<div class="activity-list">${latest.map((item) => `<button class="activity-row"><span>${item.type}</span><strong>${escapeHtml(item.title || "-")}</strong><em>${escapeHtml(item.date || "-")}</em><b class="badge ${statusClass(item.status)}">${escapeHtml(item.status || "Nieuw")}</b></button>`).join("")}</div>` : emptyState("Nog geen activiteit")}
      </section>
      <section class="panel">
        <div class="section-title"><h2>Financieel overzicht</h2><span>Klanten</span></div>
        <div class="money-grid">
          <div><span>Totaal projectwaarde</span><strong>${money((state.data.klanten || []).reduce((sum, item) => sum + Number(item.WebsiteOfSysteemKostenTotaal || 0), 0))}</strong></div>
          <div><span>Betaald</span><strong>${money((state.data.klanten || []).reduce((sum, item) => sum + Number(item.BetaaldBedrag || 0), 0))}</strong></div>
          <div><span>Openstaand</span><strong>${money((state.data.klanten || []).reduce((sum, item) => sum + Number(item.NogTeBetalen || 0), 0))}</strong></div>
        </div>
      </section>
    </div>
  `;
}

function quickButton(label, nav, type) {
  return `<button class="btn light" data-quick="${nav}" data-open-modal="${type}">${icon("plus")}<span>${label}</span></button>`;
}

function company() {
  const company = state.data.bedrijfsgegevens?.[0] || {};
  const fields = [
    "bedrijfsnaam",
    "slogan",
    "beschrijving",
    "adres",
    "telefoonnummer",
    "email_1",
    "email_2",
    "email_3",
    "openingstijd_1",
    "openingstijd_2",
    "openingstijd_3",
    "instagram",
    "tiktok",
    "linkedin",
    "website",
  ];
  return `
    <form class="panel form-panel" data-company-form>
      <div class="section-title"><div><h2>Bedrijfsgegevens</h2><p>Deze gegevens worden gebruikt op de publieke website.</p></div><button class="btn" type="submit">${icon("save")}Opslaan</button></div>
      <div class="form-grid">
        <input type="hidden" name="id" value="${escapeHtml(company.id || "")}" />
        ${fields.map((field) => field === "beschrijving" ? fieldControl(field, title(field), "textarea", company[field]) : fieldControl(field, title(field), field.includes("email") ? "email" : field.includes("website") || ["instagram", "tiktok", "linkedin"].includes(field) ? "url" : "text", company[field])).join("")}
        <label class="switch-field"><span>Actief</span><input type="checkbox" name="actief" ${company.actief !== false ? "checked" : ""}/><i></i></label>
      </div>
    </form>
  `;
}

function dataPage(id) {
  const config = tableConfig[id];
  const rows = filterRows(getList(id));
  return `
    <section class="panel">
      <div class="section-title">
        <div><h2>${config.title}</h2><p>${config.description}</p></div>
        ${config.primary ? `<button class="btn" data-open-modal="${config.type}">${icon("plus")}<span>${config.primary}</span></button>` : ""}
      </div>
      <div class="toolbar">
        <label class="search-box">${icon("search")}<input data-search placeholder="Zoeken in ${config.title.toLowerCase()}" value="${escapeHtml(state.search)}" /></label>
        <select data-status-filter>
          <option value="all">Alle statussen</option>
          ${statusOptions(getList(id)).map((status) => `<option value="${escapeHtml(status)}" ${state.status === status ? "selected" : ""}>${escapeHtml(status)}</option>`).join("")}
        </select>
      </div>
      ${rows.length ? table(id, rows, config.fields) : emptyState("Geen data gevonden")}
    </section>
  `;
}

function table(id, rows, fields) {
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${fields.map((field) => `<th>${title(field)}</th>`).join("")}<th>Acties</th></tr></thead>
        <tbody>
          ${rows.map((row, index) => `<tr>${fields.map((field) => cell(row, field)).join("")}<td><div class="row-actions">${rowActions(id, row, index)}</div></td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function cell(row, field) {
  const raw = row[field];
  if (["status", "Status", "mail_status", "BetaalStatus"].includes(field)) return `<td><span class="badge ${statusClass(raw)}">${escapeHtml(value(row, field))}</span></td>`;
  if (["zichtbaar", "actief"].includes(field)) return `<td><span class="badge ${raw === false ? "bad" : "good"}">${raw === false ? "Nee" : "Ja"}</span></td>`;
  return `<td>${escapeHtml(value(row, field))}</td>`;
}

function rowActions(id, row, index) {
  const config = tableConfig[id];
  const actions = [`<button class="icon-btn ghost" data-detail="${id}:${index}" aria-label="Details" title="Details">${icon("eye")}</button>`];
  if (config.type) actions.push(`<button class="icon-btn ghost" data-edit="${config.type}:${index}" aria-label="Bewerken" title="Bewerken">${icon("edit")}</button>`);
  if (row.email || row.Email) actions.push(`<a class="icon-btn ghost" href="mailto:${escapeHtml(row.email || row.Email)}" aria-label="Mailen" title="Mailen">${icon("mail")}</a>`);
  if (row.telefoonnummer || row.Telefoonnummer) actions.push(`<a class="icon-btn ghost" href="tel:${escapeHtml(row.telefoonnummer || row.Telefoonnummer)}" aria-label="Bellen" title="Bellen">${icon("phone")}</a>`);
  if (row.Website || row.TikkieLinkDezeMaand) actions.push(`<a class="icon-btn ghost" href="${escapeHtml(row.Website || row.TikkieLinkDezeMaand)}" target="_blank" rel="noreferrer" aria-label="Openen" title="Openen">${icon("external")}</a>`);
  if (["messages", "quotes", "productRequests", "subscribers"].includes(id)) actions.push(statusSelect(id, row));
  if (id === "leads") actions.push(`<button class="icon-btn ghost" data-lead-preview="${index}" aria-label="Mail preview" title="Mail preview">${icon("file-text")}</button><button class="icon-btn ghost" data-lead-send="${index}" aria-label="Leadmail verzenden" title="Leadmail verzenden">${icon("mail")}</button><button class="icon-btn danger" data-delete-lead="${index}" aria-label="Lead verwijderen" title="Lead verwijderen">${icon("trash")}</button>`);
  if (id === "clients") actions.push(`<button class="icon-btn ghost" data-client-update="${index}" aria-label="Update-mail verzenden" title="Update-mail verzenden">${icon("mail")}</button><button class="icon-btn ghost" data-client-payment="${index}" aria-label="Betaalmail verzenden" title="Betaalmail verzenden">${icon("file-text")}</button><button class="icon-btn danger" data-delete-client="${index}" aria-label="Klant verwijderen" title="Klant verwijderen">${icon("trash")}</button>`);
  return actions.join("");
}

function statusSelect(id, row) {
  const sheetNames = { messages: "Berichten", quotes: "Offertes", productRequests: "ProductAanvragen", subscribers: "Mailabonnement" };
  const options = {
    messages: ["Nieuw", "Gelezen", "Beantwoord", "Afgehandeld"],
    quotes: ["Nieuw", "In behandeling", "Offerte gestuurd", "Gewonnen", "Verloren"],
    productRequests: ["Nieuw", "In behandeling", "Gecontacteerd", "Afgehandeld"],
    subscribers: ["Actief", "Inactief", "Uitgeschreven"],
  }[id];
  return `<select class="compact-select" data-update-status="${sheetNames[id]}:${row.id}">${options.map((status) => `<option value="${status}" ${row.status === status ? "selected" : ""}>${status}</option>`).join("")}</select>`;
}

function settings() {
  return `
    <div class="split">
      <section class="panel">
        <div class="section-title"><div><h2>Systeem</h2><p>Setup, mediafolders en API-status.</p></div></div>
        <div class="settings-grid">
          <button class="settings-action" data-system="setup">${icon("settings")}<strong>Setup draaien</strong><span>Maakt sheets/config aan waar nodig.</span></button>
          <button class="settings-action" data-system="media">${icon("package")}<strong>Mediafolders controleren</strong><span>Herstelt Drive-mappen voor producten en portfolio.</span></button>
          <button class="settings-action" data-action="refresh">${icon("refresh")}<strong>Data verversen</strong><span>Haalt de nieuwste admin-data op.</span></button>
        </div>
      </section>
      <section class="panel">
        <div class="section-title"><h2>Koppeling</h2><span>Apps Script</span></div>
        <div class="api-box"><span>Web App URL</span><code>${WEB_APP_URL}</code></div>
        <div class="api-box"><span>Spreadsheet ID</span><code>${escapeHtml(state.data.config?.spreadsheet_id || "Nog niet geladen")}</code></div>
        <div class="api-box"><span>Root folder ID</span><code>${escapeHtml(state.data.config?.root_folder_id || "Nog niet geladen")}</code></div>
      </section>
    </div>
  `;
}

function renderModal() {
  const { type, row = {} } = state.modal;
  const schema = schemas[type];
  return `
    <div class="modal-backdrop">
      <form class="modal" data-modal-form="${type}">
        <div class="modal-head"><h2>${row.id || row.ID ? "Bewerken" : "Toevoegen"}: ${modalTitle(type)}</h2><button class="icon-btn ghost" type="button" data-close-modal aria-label="Sluiten">${icon("x")}</button></div>
        <input type="hidden" name="id" value="${escapeHtml(row.id || "")}" />
        <input type="hidden" name="ID" value="${escapeHtml(row.ID || "")}" />
        <div class="form-grid">${schema.map(([name, label, typeName, required, options]) => fieldControl(name, label, typeName, row[name], required, options)).join("")}</div>
        <div class="modal-actions"><button type="button" class="btn secondary" data-close-modal>Annuleren</button><button class="btn" type="submit">${icon("save")}Opslaan</button></div>
      </form>
    </div>
  `;
}

function renderDetail() {
  const { title, row } = state.detail;
  return `
    <div class="modal-backdrop">
      <article class="modal detail">
        <div class="modal-head"><h2>${escapeHtml(title)}</h2><button class="icon-btn ghost" type="button" data-close-detail aria-label="Sluiten">${icon("x")}</button></div>
        <dl>${Object.entries(row).map(([key, val]) => `<div><dt>${titleCase(key)}</dt><dd>${escapeHtml(val == null || val === "" ? "-" : String(val))}</dd></div>`).join("")}</dl>
      </article>
    </div>
  `;
}

function fieldControl(name, label, typeName, current = "", required = false, options = []) {
  if (typeName === "textarea") return `<label class="field wide"><span>${label}${required ? " *" : ""}</span><textarea name="${name}" ${required ? "required" : ""}>${escapeHtml(current || "")}</textarea></label>`;
  if (typeName === "select") return `<label class="field"><span>${label}</span><select name="${name}">${options.map((option) => `<option value="${option}" ${String(current || "") === option ? "selected" : ""}>${option}</option>`).join("")}</select></label>`;
  if (typeName === "checkbox") return `<label class="switch-field"><span>${label}</span><input type="checkbox" name="${name}" ${current !== false ? "checked" : ""}/><i></i></label>`;
  return `<label class="field"><span>${label}${required ? " *" : ""}</span><input type="${typeName}" name="${name}" value="${escapeHtml(current || "")}" ${required ? "required" : ""}/></label>`;
}

function filterRows(rows) {
  const query = state.search.trim().toLowerCase();
  return rows.filter((row) => {
    const matchesSearch = !query || Object.values(row).some((val) => String(val || "").toLowerCase().includes(query));
    const matchesStatus = state.status === "all" || [row.status, row.Status, row.BetaalStatus].includes(state.status);
    return matchesSearch && matchesStatus;
  });
}

function statusOptions(rows) {
  return [...new Set(rows.map((row) => row.status || row.Status || row.BetaalStatus).filter(Boolean))];
}

function emptyState(text) {
  return `<div class="empty"><strong>${text}</strong><span>Ververs data of voeg een item toe.</span></div>`;
}

function formData(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  form.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    data[input.name] = input.checked;
  });
  Object.keys(data).forEach((key) => {
    if (data[key] === "") delete data[key];
  });
  return data;
}

async function loadData(showToast = false) {
  setStoredAdminCode(state.adminCode);
  setState({ loading: true, error: "" });
  try {
    const result = await getAdminData(state.adminCode);
    setState({ data: result, loading: false, error: "" });
    if (showToast) toast("Data ververst.");
  } catch (error) {
    setState({ loading: false, data: null, error: error.message });
    toast(error.message, "error");
  }
}

async function submitModal(type, data) {
  const hasId = data.id || data.ID;
  const actions = {
    product: hasId ? updateProduct : addProduct,
    portfolio: hasId ? updatePortfolio : addPortfolio,
    quote: addQuote,
    subscriber: addSubscriber,
    lead: hasId ? updateLead : addLead,
    client: hasId ? updateClient : addClient,
  };
  const result = await actions[type](data);
  toast(result.message || "Opgeslagen.");
  setState({ modal: null });
  await loadData();
}

function toast(message, type = "success") {
  state.toast = { message, type };
  render();
  window.setTimeout(() => {
    state.toast = null;
    render();
  }, 3600);
}

function modalTitle(type) {
  return { product: "product", portfolio: "portfolio-item", quote: "offerte", subscriber: "abonnee", lead: "lead", client: "klant" }[type];
}

function title(field) {
  return titleCase(field.replaceAll("_", " "));
}

function titleCase(text) {
  return String(text).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

app.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-nav],[data-action],[data-open-modal],[data-close-modal],[data-detail],[data-edit],[data-close-detail],[data-system],[data-lead-preview],[data-lead-send],[data-delete-lead],[data-client-update],[data-client-payment],[data-delete-client]");
  if (!target) return;
  if (target.dataset.nav) setState({ active: target.dataset.nav, search: "", status: "all" });
  if (target.dataset.action === "refresh") await loadData(true);
  if (target.dataset.openModal) {
    if (target.dataset.quick) state.active = target.dataset.quick;
    setState({ modal: { type: target.dataset.openModal, row: {} } });
  }
  if (target.dataset.closeModal !== undefined) setState({ modal: null });
  if (target.dataset.closeDetail !== undefined) setState({ detail: null });
  if (target.dataset.detail) {
    const [id, index] = target.dataset.detail.split(":");
    setState({ detail: { title: tableConfig[id].title, row: getList(id)[Number(index)] } });
  }
  if (target.dataset.edit) {
    const [type, index] = target.dataset.edit.split(":");
    const listId = Object.keys(tableConfig).find((key) => tableConfig[key].type === type);
    setState({ modal: { type, row: getList(listId)[Number(index)] } });
  }
  if (target.dataset.system === "setup") runAction(setup);
  if (target.dataset.system === "media") runAction(ensureMediaFolders);
  if (target.dataset.leadPreview) runPreview(Number(target.dataset.leadPreview));
  if (target.dataset.leadSend) runAction(() => sendLeadEmail(getList("leads")[Number(target.dataset.leadSend)]));
  if (target.dataset.deleteLead && confirm("Lead verwijderen?")) runAction(() => deleteLead(getList("leads")[Number(target.dataset.deleteLead)]));
  if (target.dataset.clientUpdate) runAction(() => sendClientUpdateEmail(getList("clients")[Number(target.dataset.clientUpdate)]));
  if (target.dataset.clientPayment) runAction(() => sendClientPaymentEmail(getList("clients")[Number(target.dataset.clientPayment)]));
  if (target.dataset.deleteClient && confirm("Klant verwijderen?")) runAction(() => deleteClient(getList("clients")[Number(target.dataset.deleteClient)]));
});

app.addEventListener("input", (event) => {
  if (event.target.matches("[data-admin-code]")) {
    state.adminCode = event.target.value;
    setStoredAdminCode(state.adminCode);
  }
  if (event.target.matches("[data-search]")) setState({ search: event.target.value });
});

app.addEventListener("change", async (event) => {
  if (event.target.matches("[data-status-filter]")) setState({ status: event.target.value });
  if (event.target.matches("[data-update-status]")) {
    const [sheetName, id] = event.target.dataset.updateStatus.split(":");
    await runAction(() => updateStatus({ sheetName, id, status: event.target.value }));
  }
});

app.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  try {
    if (form.matches("[data-company-form]")) {
      const result = await saveCompany(formData(form));
      toast(result.message || "Bedrijfsgegevens opgeslagen.");
      await loadData();
    }
    if (form.dataset.modalForm) await submitModal(form.dataset.modalForm, formData(form));
  } catch (error) {
    toast(error.message, "error");
  }
});

async function runAction(action) {
  try {
    const result = await action();
    toast(result.message || "Actie uitgevoerd.");
    await loadData();
  } catch (error) {
    toast(error.message, "error");
  }
}

async function runPreview(index) {
  try {
    const result = await previewLeadEmail(getList("leads")[index]);
    setState({ detail: { title: result.subject || "Leadmail preview", row: { subject: result.subject, body: result.body } } });
  } catch (error) {
    toast(error.message, "error");
  }
}

loadData();
