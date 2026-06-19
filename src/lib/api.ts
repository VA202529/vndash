export const WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbxjN8mHsT_OJnGHuxzErclU25OGyfxG7DnbSxUYbfGphSrHUY2zKIh7gfBRnmiis8Xl/exec";

export interface ApiResponse<T = unknown> {
  ok: boolean;
  error?: string;
  message?: string;
  item?: T;
}

export interface Company {
  id?: string;
  bedrijfsnaam: string;
  slogan?: string;
  beschrijving?: string;
  adres?: string;
  telefoonnummer?: string;
  email_1?: string;
  email_2?: string;
  email_3?: string;
  openingstijd_1?: string;
  openingstijd_2?: string;
  openingstijd_3?: string;
  instagram?: string;
  tiktok?: string;
  linkedin?: string;
  website?: string;
  actief?: boolean;
}

export interface Product {
  id?: string;
  titel: string;
  slug?: string;
  beschrijving?: string;
  categorie?: string;
  prijs_vanaf?: string | number;
  onderhoud_eenmalig?: string | number;
  onderhoud_per_maand?: string | number;
  onderhoud_uitleg?: string;
  mapNaam?: string;
  driveFolderId?: string;
  zichtbaar?: boolean;
  volgorde?: string | number;
}

export interface PortfolioItem {
  id?: string;
  titel: string;
  slug?: string;
  beschrijving?: string;
  klantnaam?: string;
  categorie?: string;
  mapNaam?: string;
  driveFolderId?: string;
  zichtbaar?: boolean;
  volgorde?: string | number;
}

export interface Message {
  id: string;
  voornaam?: string;
  achternaam?: string;
  email?: string;
  telefoonnummer?: string;
  onderwerp?: string;
  bericht?: string;
  status?: string;
  aangemaakt_op?: string;
}

export interface Quote {
  id?: string;
  voornaam: string;
  achternaam?: string;
  bedrijfsnaam?: string;
  adres?: string;
  telefoonnummer?: string;
  email: string;
  gewenste_dienst: string;
  budget?: string;
  beschrijving_project?: string;
  status?: string;
  aangemaakt_op?: string;
}

export interface ProductRequest {
  id: string;
  product_id?: string;
  product_titel?: string;
  voornaam?: string;
  achternaam?: string;
  adres?: string;
  telefoonnummer?: string;
  email?: string;
  bedrijfsnaam?: string;
  extra_informatie?: string;
  status?: string;
  aangemaakt_op?: string;
}

export interface Subscriber {
  id?: string;
  email: string;
  naam?: string;
  status?: string;
  aangemeld_op?: string;
}

export interface Lead {
  ID?: string;
  Bedrijfsnaam: string;
  Contactpersoon?: string;
  Email: string;
  Telefoonnummer?: string;
  Website?: string;
  ProductInteresse?: string;
  PortfolioVoorbeeld?: string;
  Status?: string;
  TypeMail?: string;
  LaatstGecontacteerd?: string;
  VolgendeActieDatum?: string;
  Notities?: string;
  AangemaaktOp?: string;
}

export interface Client {
  ID?: string;
  Klantnaam: string;
  Bedrijfsnaam?: string;
  Contactpersoon?: string;
  Email: string;
  Telefoonnummer?: string;
  ProjectType?: string;
  ProjectBeschrijving?: string;
  GedaanWerk?: string;
  WebsiteOfSysteemKostenTotaal?: number | string;
  BetaaldBedrag?: number | string;
  NogTeBetalen?: number | string;
  OnderhoudPerMaand?: number | string;
  OnderhoudBetaaldTot?: string;
  TikkieLinkDezeMaand?: string;
  BetaalStatus?: string;
  LaatsteUpdateMail?: string;
  Notities?: string;
  AangemaaktOp?: string;
}

export interface AdminData {
  config: Record<string, string>;
  bedrijfsgegevens: Company[];
  producten: Product[];
  portfolio: PortfolioItem[];
  berichten: Message[];
  offertes: Quote[];
  productAanvragen: ProductRequest[];
  mailabonnement: Subscriber[];
  leads: Lead[];
  klanten: Client[];
}

export async function apiRequest<T = unknown>(
  action: string,
  data?: Record<string, unknown>,
  adminCode?: string,
): Promise<ApiResponse<T>> {
  const method = action === "getAdminData" ? "GET" : "POST";
  const response =
    method === "GET"
      ? await fetch(`${WEB_APP_URL}?action=${encodeURIComponent(action)}&adminCode=${encodeURIComponent(adminCode || "")}`)
      : await fetch(WEB_APP_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action, adminCode, data }),
        });
  return response.json();
}
