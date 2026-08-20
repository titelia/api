import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, BASE_URL, company, companyHolders } from '../index.js';

/*
 * The client is a thin layer, so what is worth testing is the thin layer: the
 * address it builds, and what it does with a refusal. Both are checked against
 * a fake fetch rather than against the live API - a test suite that calls a
 * foreign web server is a build dependency on somebody else's uptime.
 */

/** A fetch that records what it was asked for and answers what it is told. */
function fakeFetch(answer, status = 200) {
	const calls = [];
	const doFetch = async (url) => {
		calls.push(url);
		return new Response(JSON.stringify(answer), {
			status,
			headers: { 'content-type': 'application/json' }
		});
	};
	return { doFetch, calls };
}

test('the base address is the production one', () => {
	assert.equal(BASE_URL, 'https://titelia.com');
});

test('limit and offset travel, and nothing else is invented', async () => {
	const { doFetch, calls } = fakeFetch({ company: 'Air Liquide SA', holdings: [], page: {} });
	await company('FR0000120073', { fetch: doFetch });
	// No parameter asked for, none sent: the API's own default is the contract.
	assert.equal(calls[0], 'https://titelia.com/api/company/FR0000120073');
	await company('FR0000120073', { fetch: doFetch, limit: 50, offset: 100 });
	assert.equal(calls[1], 'https://titelia.com/api/company/FR0000120073?limit=50&offset=100');
});

test('a walk follows the address the answer hands back, and stops at the end', async () => {
	// The client never assembles the next address itself: a client that gets it
	// slightly wrong once produces a bug that looks like missing data.
	const pages = {
		'https://titelia.com/api/company/FR0000120073': {
			holdings: [{ fund: 'A' }, { fund: 'B' }],
			page: { next: 'https://titelia.com/api/company/FR0000120073?limit=2&offset=2' }
		},
		'https://titelia.com/api/company/FR0000120073?limit=2&offset=2': {
			holdings: [{ fund: 'C' }],
			page: { next: null }
		}
	};
	const doFetch = async (url) =>
		new Response(JSON.stringify(pages[url]), { headers: { 'content-type': 'application/json' } });

	const walked = [];
	for await (const holder of companyHolders('FR0000120073', { fetch: doFetch })) {
		walked.push(holder.fund);
	}
	assert.deepEqual(walked, ['A', 'B', 'C']);
});

test('a refusal becomes an ApiError carrying the problem document', async () => {
	const problem = {
		type: 'https://titelia.com/api#not-found',
		title: 'Unknown',
		status: 404,
		detail: 'Nothing answers here.'
	};
	const { doFetch } = fakeFetch(problem, 404);
	await assert.rejects(
		() => company('FR0000120073', { fetch: doFetch }),
		(error) => {
			assert.ok(error instanceof ApiError);
			assert.equal(error.status, 404);
			assert.equal(error.title, 'Unknown');
			assert.equal(error.detail, 'Nothing answers here.');
			assert.equal(error.type, problem.type);
			// The message is what a log line shows, so it says both halves.
			assert.match(error.message, /Unknown: Nothing answers here\./);
			return true;
		}
	);
});

test('a refusal that is not a problem document still says the status', async () => {
	// A proxy, a captive portal, anything that is not the API: the caller gets a
	// status rather than a parse error from deep inside the client.
	const doFetch = async () => new Response('<html>gateway</html>', { status: 502 });
	await assert.rejects(
		() => company('FR0000120073', { fetch: doFetch }),
		(error) => error instanceof ApiError && error.status === 502
	);
});
