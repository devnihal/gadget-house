Gadget House UAE | Studio edition

Preview
Extract the full ZIP and open index.html in a browser. Keep the assets folder beside the HTML, CSS and JavaScript files. No installation or build step is required.

Connect WhatsApp
Open config.js in a text editor. Replace the sample value of window.WHATSAPP_NUMBER with the store's number in international format. Include the country code (971 for the UAE). Use digits only and drop the local leading zero. Save and reload.

This setting controls retail orders, wholesale quotes and general support. WhatsApp opens a draft for the customer to review and send. The site has no payment gateway or automatic order submission.

Shopping
Search by brand or product, select a category, or filter the catalogue. Switch between the grid and list views. Choose a colour on a product and open the product details for more photos and quantity controls. Each product offers separate retail and wholesale WhatsApp links.

Use the heart to save a colour and product. Open Saved products to adjust quantities, see a retail subtotal and request several items in one chat.

Wholesale
Choose Bulk order and enter quantities across several products or colours. Review the list, then request a wholesale quote in a single WhatsApp message. Retail prices are separate from wholesale quotes. After clearing a list, use the restore option to start a repeat order. Favourites and the bulk list stay in the current browser when local storage is available. Devices do not sync.

Prepare for launch
Confirm the sample range of 25 products with the supplier. Check AED prices, colour options, UAE models, plug types, descriptions and availability in catalog.js. Confirm commercial image permissions or replace the photographs with approved versions. SOURCES.txt lists sources.

Catalogue maintenance
Keep each product id unique and stable. Preserve the order of existing colour variants, since saved selections refer to their index. For an item without variants, name the photo assets/products/ID.webp using the product id in place of ID. For other items, each variant specifies an image. Omit .webp in catalogue image and gallery entries.

Featured items
The main feature uses the dualsense entry. The heroFinishes array in app.js maps its five colours to photos, variant indexes and background colours. The two smaller features in index.html reference studio:1 and prime160:0. Update these features before removing or changing their products. Edit styles.css for typography, layout and colour.

Deployment
Upload index.html, config.js, catalog.js, app.js, styles.css and the complete assets folder to the same directory on a static host. Keep the two text guides for your team. Test both WhatsApp actions on a phone with the new number before launch.
