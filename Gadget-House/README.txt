Gadget House UAE

Open the store
Extract the whole ZIP and open index.html in a modern browser. Keep the files and assets folder together. The storefront uses plain HTML, CSS and JavaScript. No build step or installation is required.

Connect WhatsApp
Open config.js in a text editor. Replace the dummy value of window.WHATSAPP_NUMBER with the shop's number in international format. Use digits only, including 971 for the UAE. Omit the plus sign, spaces and local leading zero. Save the file and reload the page.

Every retail, wholesale and support link uses this one setting. WhatsApp needs an internet connection. Links prepare a message for the customer to review and send. The website collects no payments and sends no orders automatically.

Prepare the catalogue
Open catalog.js. The 25 products, prices in AED, available colours and specifications are examples. Confirm stock, UAE model details and plug types with the supplier before launch. Check product image permissions or replace the example photos with approved assets.

The first eight products in the file appear under Popular picks. Each product has a unique id. For a standard item, save the matching image as assets/products/ID.webp, replacing ID with the product id. For items with several colours, each variant names its own image. Gallery names exclude the file extension. Category images use the same folder.

The stories array in app.js holds the three featured slides. Keep their product ids in the catalogue or update the matching slide. The price comes directly from catalog.js. Edit styles.css for colours, typography and layout.

Daily use
Tap the heart to save a product and its chosen colour in the current browser. Open Saved products to change quantities and prepare a single order or wholesale request. The Wholesale menu also lets buyers add items to this list. Saved items stay on the device when browser storage is available.

Publish
Upload index.html, styles.css, app.js, catalog.js, config.js and the entire assets folder to the same directory on a static web host. No backend or environment variables are required. Test both order types on a phone after changing the number.
