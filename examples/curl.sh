#!/usr/bin/env bash
# titelia - Which funds hold a listed company, and what a fund holds.
# No key, no account. Run any line on its own.
set -euo pipefail

# Which funds hold Air Liquide, and how much of the company they add up to.
curl -s 'https://titelia.com/api/company/FR0000120073?limit=5' | jq '{company, holders, capital, holdings: [.holdings[] | {fund, shares}]}'

# What one fund holds. Series id, ISIN of a share class, or page identifier.
curl -s 'https://titelia.com/api/fund/S000038930?limit=3' | jq '{fund, net_assets, page}'

# Every company covered: one ISIN and one address per line.
curl -s 'https://titelia.com/api/isins' | head -3

# The same table as a file, French column heads and semicolons.
curl -s 'https://titelia.com/api/company/FR0000120073.csv?lang=fr' | head -3
