/**
 * titelia - which funds hold a listed company, and what a fund holds.
 *
 * The types describe what the API SERVES. A field may be added under this
 * shape; none is removed or renamed, which is the promise that replaces a
 * version number.
 */

/** Where the API answers. */
export declare const BASE_URL: 'https://titelia.com';

/** Options every call accepts. */
export interface Options {
	/** Another origin, for a staging environment. Defaults to `BASE_URL`. */
	baseUrl?: string;
	/** A fetch of your own: a proxy, a retry policy, a test double. */
	fetch?: typeof globalThis.fetch;
	signal?: AbortSignal;
}

/** How many rows to ask for, and where to start. */
export interface PageOptions extends Options {
	/** 1 000 by default, 12 000 at most. An unreadable value means the default. */
	limit?: number;
	/** Where to start. Past the end is an empty list, never an error. */
	offset?: number;
}

/** A refusal the API described, in the shape of RFC 9457. */
export declare class ApiError extends Error {
	name: 'ApiError';
	/** A documentation anchor that opens in a browser. */
	type: string | null;
	title: string | null;
	status: number;
	detail: string | null;
	instance: string | null;
	/** Present on a 429: how long to wait before asking again. */
	retryAfterSeconds: number | null;
}

/** Where an answer sits in the whole. */
export interface Page {
	total: number;
	limit: number;
	offset: number;
	/** True while something follows this page. */
	more: boolean;
	/** The address of the next page, built. Null on the last one. */
	next: string | null;
	previous: string | null;
}

/** The sentence a citation needs, on every answer. */
export interface Envelope {
	source: string;
	served_by: { name: string; url: string };
	terms: string;
	documentation: string;
}

/** One fund's position in a company, seen from the company. */
export interface Holder {
	fund: string;
	fund_url: string;
	manager: string;
	/** Which kind of filing the line was read from. `report` is the fund's own document. */
	filing: string;
	shares: number;
	/** The amount AS DECLARED. The currency beside it is the one it was filed in. */
	value: number;
	currency: string;
	weight_in_fund: number;
	as_of: string;
}

/** One line of a fund's portfolio. */
export interface Holding {
	/** Null when the document prints no identifier. */
	isin: string | null;
	company?: string;
	company_url?: string;
	/** Present on a line read from a published report. */
	holding?: string;
	country: string | null;
	shares: number | null;
	value: number | null;
	currency: string | null;
	weight: number | null;
	as_of: string | null;
}

export interface Company extends Envelope {
	company: string;
	isin: string;
	lei: string | null;
	country: string;
	url: string;
	holders: number;
	/**
	 * The number of shares outstanding, the denominator of every share of
	 * capital. American companies only; null elsewhere, never zero.
	 */
	capital: { shares: number; as_of: string } | null;
	page: Page;
	holdings: Holder[];
}

export interface Fund extends Envelope {
	fund: string;
	id: string;
	url: string;
	manager: string;
	/** `sec`, `13f`, `cvm`, `fi`, `cnmv`, `sebi`, or `report` for a fund read from its own published document. */
	filing: string;
	/** Present on a fund read from its own report. */
	document?: string;
	currency: string;
	net_assets: number | null;
	as_of: string | null;
	page: Page;
	holdings: Holding[];
}

/** One line of the coverage table: an ISIN and the address of its page. */
export interface Covered {
	isin: string;
	slug: string;
}

/** Which funds hold one company. The identifier is an ISIN. */
export declare function company(isin: string, options?: PageOptions): Promise<Company>;

/** Every holder of one company, page after page. */
export declare function companyHolders(isin: string, options?: PageOptions): AsyncGenerator<Holder>;

/** What one fund holds. A series id, a share class ISIN or the page id. */
export declare function fund(id: string, options?: PageOptions): Promise<Fund>;

/** Every line of one fund's portfolio, page after page. */
export declare function fundHoldings(id: string, options?: PageOptions): AsyncGenerator<Holding>;

/** Every company the site can answer about. */
export declare function coverage(options?: Options): Promise<Covered[]>;

/** The same table as a file a spreadsheet opens. */
export declare function csv(
	kind: 'company' | 'fund',
	id: string,
	options?: PageOptions & { lang?: 'fr' | 'en' | 'de' }
): Promise<string>;

/** The machine-readable contract this client was written against. */
export declare function openapi(options?: Options): Promise<Record<string, unknown>>;
