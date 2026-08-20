// titelia - Which funds hold a listed company, and what a fund holds.
// npm install titelia, then: node examples/node.mjs

import { company, companyHolders, fund, ApiError } from 'titelia';

// Air Liquide: the funds that hold it, and what share of the company they own.
const air = await company('FR0000120073', { limit: 5 });
console.log(air.company, '-', air.page.total, 'holders');
if (air.capital) console.log('out of', air.capital.shares, 'shares at', air.capital.as_of);

for (const line of air.holdings) {
	console.log(`  ${line.fund} - ${line.shares} shares (${line.weight_in_fund}% of the fund)`);
}

// Walking every holder, page after page, following the address the API hands back.
let counted = 0;
for await (const holder of companyHolders('FR0000120073', { limit: 1000 })) counted += 1;
console.log('walked', counted, 'holders');

// A fund read from its own published report says so.
try {
	const one = await fund('S000038930', { limit: 3 });
	console.log(one.fund, one.filing, one.as_of);
} catch (error) {
	if (error instanceof ApiError) console.error(error.status, error.title);
	else throw error;
}
