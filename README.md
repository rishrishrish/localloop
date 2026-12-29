# LocalLoop

A Bengaluru neighbourhood marketplace prototype. Browse without an account. Log in or sign up with a fictional Indian mobile number to chat or request an order. Both entry points verify the number first. New profiles then complete setup. The demo shows the code on screen.

## Run

Use Node 22.23 or newer and Chrome. Run `npm ci`, then `npm start`. Open http://127.0.0.1:4178. Opening index.html directly only previews the interface. Keep credentials in an ignored .env file. GROQ_API_KEY enables shop replies and draft extraction. GROQ_MODEL is optional. Leave Twilio settings unset for demo mode.

## Try it

- Add products from several shops. Open Baskets to resume. Check quantities, address, date, time and price before sending. Editing the item list clears the calculated amount.
- For sample shops, choose Simulate acceptance and Simulate delivery in chat, then mark complete. Use Bookings to order again with a fresh time and price.
- To try manual fulfilment, create a shop in Business. Approval is simulated. Switch to Customer in the same browser, request an order from that listing, then switch back to confirm and add tracking. Both parties mark the order complete.
- Use the account menu to edit a profile and manage delivery addresses.

## Test and deploy

Run `npm test` for local browser tests. With a fresh demo server running, run `node gate.cjs`, `node signup-test.cjs` and `OWNER_FIRST=1 node signup-test.cjs`. Use LOOP_URL to override the localhost URL. Tests use fictional data. The optional chat-test.cjs makes external model requests.

Deploy from the repository root on Vercel. Use `npm run build` and public as the output directory. Set a random private SESSION_SECRET and GROQ_API_KEY in Vercel. The API uses signed cookies for demo sessions. The local server uses SQLite. The ignored vercel-demo folder is obsolete.

## Limits

Use fictional information only. Local browser storage holds profiles, shops, uploads, conversations and bookings. They do not sync across devices or origins. Signing out does not erase browser data. Groq can receive conversation content and shop data. Map searches and pin coordinates use Photon and map tiles use OpenStreetMap. No payments or deliveries are processed. Real deployment requires verified identity, server-side authorization and storage, shared rate limits, merchant review and a privacy and retention policy.

Icons from Lucide, DM Sans from Fontsource, maps via Leaflet and OpenStreetMap, QR codes via qrcode-generator. Legacy photos from Unsplash.

## Gallery and issue walkthrough

Upload an optional payment QR during shop setup or edit it later. Use a mock QR. Drag saved thumbnails or use the grip with the left and right arrow keys. The first photo is the cover. Save changes to apply removals and ordering.

For a two-sided test, create a listing, switch to Customer in the same browser and open that shop’s chat. Choose Raise an issue and include a description and one to five fictional photos. Switch back to Business and open Enquiries → Issues. Review the images, reply and resolve with an optional note. This also works for completed bookings. Sample shops have no signed-in operator. Issue photos stay in browser storage and are not uploaded to a real merchant.

Open issues use Groq to simulate the other participant. The model receives the issue description, photo count, item summary and conversation since the report. Image files stay local. The owner controls resolution. Run node issue-reply-test.cjs against the local demo server to check the flow with stubbed replies. LIVE_REPLY=1 with the server-side key configured exercises Groq using fictional text.

## Shop directory

The directory renders the first eight listings and appends more as you scroll. Search and sort use the full collection. The Show more shops button is also available for keyboard use. Open a storefront to view its individual link, for example /#/shop/1-fresh-basket. Sample listings work across devices. Shops created in this prototype only exist in the browser that saved them.

The map uses OpenStreetMap tiles and Photon street lookup. The browser sends the pin or search term directly to Photon and retries via /api/place on network failure. The location button requires browser permission and HTTPS or localhost. You can also select a point manually. Run node shops-test.cjs with the local server running to check these flows.
