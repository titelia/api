"""Every fund holding one company, walked page by page."""

import urllib.request, json

def get(url):
    with urllib.request.urlopen(url) as answer:
        return json.load(answer)

url = "https://titelia.com/api/company/FR0000120073?limit=1000"
holders, company = [], None

while url:
    page = get(url)
    company = company or page["company"]
    holders.extend(page["holdings"])
    # The API hands back the address of the next page rather than describing it.
    url = page["page"]["next"]

print(company, len(holders), "holders")

# Currency travels beside every figure: a Brazilian filer reports in reais.
by_currency = {}
for line in holders:
    by_currency[line["currency"]] = by_currency.get(line["currency"], 0) + 1
print(by_currency)
