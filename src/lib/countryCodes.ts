// Common phone country codes. Users can also enter a custom code.
export interface CountryCode {
  code: string;       // dial code without leading "+"
  iso: string;        // ISO 3166 alpha-2
  name: string;
  flag: string;       // emoji
}

export const COUNTRY_CODES: CountryCode[] = [
  { code: "91", iso: "IN", name: "India", flag: "🇮🇳" },
  { code: "1", iso: "US", name: "United States", flag: "🇺🇸" },
  { code: "1", iso: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "44", iso: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "61", iso: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "971", iso: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "966", iso: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "65", iso: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "60", iso: "MY", name: "Malaysia", flag: "🇲🇾" },
  { code: "94", iso: "LK", name: "Sri Lanka", flag: "🇱🇰" },
  { code: "880", iso: "BD", name: "Bangladesh", flag: "🇧🇩" },
  { code: "977", iso: "NP", name: "Nepal", flag: "🇳🇵" },
  { code: "92", iso: "PK", name: "Pakistan", flag: "🇵🇰" },
  { code: "49", iso: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "33", iso: "FR", name: "France", flag: "🇫🇷" },
  { code: "39", iso: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "34", iso: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "31", iso: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "81", iso: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "82", iso: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "86", iso: "CN", name: "China", flag: "🇨🇳" },
  { code: "27", iso: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "55", iso: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "52", iso: "MX", name: "Mexico", flag: "🇲🇽" },
];

export const COUNTRY_BY_ISO: Record<string, CountryCode> = Object.fromEntries(
  COUNTRY_CODES.map((c) => [c.iso.toLowerCase(), c])
);
