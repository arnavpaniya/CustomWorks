const { PRODUCTS_CATALOG } = require("../client/lib/products-catalog");

PRODUCTS_CATALOG.forEach(p => {
  console.log(`ID: ${p.id} | Name: ${p.name} | Category: ${p.category} | customizerType: ${p.customizerType} | isQuoteOnly: ${p.isQuoteOnly}`);
});
