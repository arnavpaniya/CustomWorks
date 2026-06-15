import re

with open("client/lib/products-catalog.ts", "r") as f:
    content = f.read()

# Let's find all items in PRODUCTS_CATALOG
# We can find blocks inside PRODUCTS_CATALOG = [ ... ]
# A simple way is to find id:, name:, customizerType:, isQuoteOnly:
matches = re.finditer(r'id:\s*"([^"]+)"', content)
for m in matches:
    start_pos = m.start()
    # Find next id or end of file
    end_pos = content.find('id:', start_pos + 1)
    if end_pos == -1:
        end_pos = len(content)
    
    block = content[start_pos:end_pos]
    
    # extract name
    name_match = re.search(r'name:\s*"([^"]+)"', block)
    name = name_match.group(1) if name_match else "N/A"
    
    # extract customizerType
    cust_match = re.search(r'customizerType:\s*"([^"]+)"', block)
    cust = cust_match.group(1) if cust_match else "N/A"
    
    # extract isQuoteOnly
    quote_match = re.search(r'isQuoteOnly:\s*(\w+)', block)
    quote = quote_match.group(1) if quote_match else "false"
    
    # extract basePrice
    price_match = re.search(r'basePrice:\s*([\d\.]+)', block)
    price = price_match.group(1) if price_match else "N/A"
    
    print(f"ID: {m.group(1)} | Name: {name} | CustType: {cust} | isQuoteOnly: {quote} | basePrice: {price}")
