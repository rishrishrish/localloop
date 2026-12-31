const isHindi = localStorage.getItem("llLanguage") === "hi";
document.documentElement.lang = isHindi ? "hi" : "en";
const languageControl = `<button type=button class=langPick lang="${isHindi ? "en" : "hi"}" onclick="changeLanguage()">${isHindi ? "English" : "हिन्दी"}</button>`;
function changeLanguage() {
  localStorage.setItem("llLanguage", isHindi ? "en" : "hi");
  location.reload();
}
const hindi = {
  "Log in": "लॉग इन",
  "Sign up": "खाता बनाएँ",
  Explore: "खोजें",
  Chats: "चैट",
  Bookings: "ऑर्डर",
  Dashboard: "डैशबोर्ड",
  Listings: "दुकानें",
  Business: "व्यापार",
  Enquiries: "पूछताछ",
  "Your shop, online.": "आपकी दुकान, अब ऑनलाइन।",
  "Set your prices, reply to neighbours and manage orders from one counter.":
    "दाम तय करें, ग्राहकों को जवाब दें और ऑर्डर सँभालें।",
  "Register your shop": "दुकान जोड़ें",
  "Join LocalLoop": "LocalLoop से जुड़ें",
  "Welcome back": "फिर से स्वागत है",
  "Sign in or create an account with your mobile number.":
    "अपने मोबाइल नंबर से लॉग इन करें या खाता बनाएँ।",
  "Sign in to chat or place an order. Your selection will be here when you return.":
    "चैट या ऑर्डर के लिए लॉग इन करें। आपकी चुनी हुई चीज़ें यहीं रहेंगी।",
  "Mobile number": "मोबाइल नंबर",
  "10-digit mobile number": "10 अंकों का नंबर",
  "Demo mode · Use a fictional Indian number. Your code appears here instead of an SMS.":
    "डेमो के लिए काल्पनिक भारतीय नंबर डालें। कोड SMS की जगह यहीं दिखेगा।",
  "Get verification code": "कोड पाएँ",
  "Verification code": "पुष्टि कोड",
  "Demo code": "डेमो कोड",
  "Verify & continue": "पुष्टि करें और आगे बढ़ें",
  "Change number": "नंबर बदलें",
  "Your profile": "आपकी प्रोफ़ाइल",
  "Owner profile": "आपकी प्रोफ़ाइल",
  "Shop owner": "दुकानदार",
  Customer: "ग्राहक",
  "Full name": "पूरा नाम",
  Email: "ईमेल",
  "Email (optional)": "ईमेल (ज़रूरी नहीं)",
  "Continue to shop details": "दुकान की जानकारी भरें",
  "Sign out": "लॉग आउट",
  "Save profile": "प्रोफ़ाइल सहेजें",
  "Edit profile": "प्रोफ़ाइल बदलें",
  Close: "बंद करें",
  Back: "वापस",
  "Leave setup?": "अभी बाहर जाएँ?",
  "Keep editing": "जारी रखें",
  "Your business": "आपकी दुकान",
  "Shop or service name": "दुकान या सेवा का नाम",
  "Business name": "दुकान का नाम",
  Category: "श्रेणी",
  "About your shop (optional)": "दुकान के बारे में (ज़रूरी नहीं)",
  "Products, services and specialties": "आप क्या बेचते हैं या कौन सी सेवा देते हैं?",
  "Opening hours": "खुलने का समय",
  "Start time": "खुलने का समय",
  "End time": "बंद होने का समय",
  Mon: "सोम",
  Tue: "मंगल",
  Wed: "बुध",
  Thu: "गुरु",
  Fri: "शुक्र",
  Sat: "शनि",
  Sun: "रवि",
  "Select the days you open. Times are in IST.":
    "दुकान खुलने के दिन चुनें। समय भारतीय मानक समय में है।",
  "Free delivery radius": "कितनी दूर तक मुफ़्त डिलीवरी करेंगे?",
  "Shop photos (optional)": "दुकान की तस्वीरें (ज़रूरी नहीं)",
  "Choose photos": "फ़ोटो चुनें",
  "Up to 5 photos, 5 MB each. First photo is the cover.":
    "अधिकतम 5 फ़ोटो, हर एक 5 MB तक। पहली फ़ोटो कवर पर दिखेगी।",
  "What would you like to show?": "ग्राहकों को क्या दिखाना चाहते हैं?",
  "Shop only": "सिर्फ़ दुकान",
  "Show your shop photos and let people ask in chat.":
    "दुकान की फ़ोटो दिखाएँ। ग्राहक चैट में पूछ सकते हैं।",
  "Simple list": "सादी सूची",
  "Type one item or service per line.": "हर लाइन में एक सामान या सेवा लिखें।",
  "List with photos": "फ़ोटो वाली सूची",
  "Add a photo and name for each item.": "हर चीज़ की फ़ोटो और नाम जोड़ें।",
  "Menu or brochure": "मेन्यू या पर्चा",
  "Upload a picture or PDF.": "फ़ोटो या PDF डालें।",
  "Items and prices": "सामान और दाम",
  "Prices are optional. Write ₹ before a price.":
    "दाम लिखना ज़रूरी नहीं है। दाम से पहले ₹ लगाएँ।",
  "Milk ₹60\nBread ₹40\nCurd": "दूध ₹60\nब्रेड ₹40\nदही",
  Photo: "फ़ोटो",
  "Item photo": "सामान की फ़ोटो",
  "Item name": "सामान का नाम",
  "₹ Optional": "₹ दाम (वैकल्पिक)",
  "Price in rupees": "दाम रुपये में",
  "Remove item": "हटाएँ",
  "+ Add another item": "+ और जोड़ें",
  "Menu photo or PDF": "मेन्यू की फ़ोटो या PDF",
  "Choose PDF or image": "PDF या फ़ोटो चुनें",
  "PDF or image up to 5 MB": "5 MB तक की PDF या फ़ोटो",
  "Payment QR (optional)": "भुगतान का QR (ज़रूरी नहीं)",
  "Choose QR image": "QR फ़ोटो चुनें",
  "Upload a cropped payment QR. Without one, orders show a non-payable demo code.":
    "भुगतान का QR डालें। इसके बिना डेमो QR दिखेगा जिससे भुगतान नहीं हो सकता।",
  "Choose shop location": "दुकान की जगह चुनें",
  "Choose delivery location": "डिलीवरी का पता चुनें",
  "Set address later": "पता बाद में जोड़ें",
  "Pin your location": "नक्शे पर जगह चुनें",
  "Street, area or landmark": "सड़क, इलाका या पहचान",
  Search: "खोजें",
  "Jump to area": "इलाका चुनें",
  "Locate me": "मेरी जगह",
  "Move map to adjust": "नक्शा खिसकाएँ",
  "Use this pin": "यह जगह चुनें",
  "Enter address for this pin manually": "पता खुद लिखें",
  "Change pin": "जगह बदलें",
  "Flat, house or shop number": "घर या दुकान का नंबर",
  "Street and locality": "सड़क और इलाका",
  "Landmark (optional)": "पास की पहचान (ज़रूरी नहीं)",
  "Postal code": "पिन कोड",
  "Save address": "पता सहेजें",
  "Congratulations!": "बधाई हो!",
  "We’ve got your listing.": "आपकी जानकारी मिल गई है।",
  "Go to dashboard": "डैशबोर्ड खोलें",
  "UNDER REVIEW · DEMO": "जाँच जारी है · डेमो",
  "APPROVED · DEMO": "मंज़ूर · डेमो",
  "Our admin team will review": "हमारी टीम जाँच करेगी। दुकान का नाम",
  "before it goes live. You can close this window while you wait.":
    "। तब तक आप यह विंडो बंद कर सकते हैं।",
  "is live. Customers nearby can now browse your shop and send enquiries.":
    "अब डेमो में दिख रही है।",
  "Your shops": "आपकी दुकानें",
  "Manage listings": "दुकानें सँभालें",
  "Add listing": "दुकान जोड़ें",
  "Edit listing": "दुकान बदलें",
  "Publish listing": "दुकान दिखाएँ",
  Edit: "बदलें",
  "Edit menu": "सूची बदलें",
  Preview: "झलक देखें",
  "Customer preview": "ग्राहक को ऐसा दिखेगा",
  Address: "पता",
  Neighborhood: "इलाका",
  "Accept orders during opening hours": "खुलने के समय ऑर्डर लें",
  "Save changes": "बदलाव सहेजें",
  "Pause orders": "ऑर्डर रोकें",
  "Resume orders": "ऑर्डर फिर से लें",
  "Orders paused": "ऑर्डर रुके हैं",
  "Review next": "अगला देखें",
  "Active bookings": "चालू ऑर्डर",
  "To confirm": "पुष्टि बाकी है",
  "Outside hours": "अभी बंद है",
  "Open now": "अभी खुला है",
  "Closed now": "अभी बंद है",
  All: "सभी",
  Active: "चालू",
  Open: "खुले",
  Closed: "बंद",
  Orders: "ऑर्डर",
  Issues: "समस्याएँ",
  Requests: "अनुरोध",
  Completed: "पूरे हुए",
  Cancelled: "रद्द हुए",
  "All shops": "सभी दुकानें",
  "Customer conversations across your shops.":
    "अपनी दुकानों के ग्राहकों से बातचीत करें।",
  "Review requests, confirm delivery and track handovers.":
    "अनुरोध देखें, डिलीवरी की पुष्टि करें और ऑर्डर की स्थिति जानें।",
  "Just around": "आपके पास",
  "the corner.": "की दुकानें।",
  "Free delivery from local shops in your locality.":
    "अपने इलाके की दुकानों से मुफ़्त डिलीवरी पाएँ।",
  "Search shops or items": "दुकान या सामान खोजें",
  Groceries: "किराना",
  Bakery: "बेकरी",
  Pharmacy: "दवाई",
  Flowers: "फूल",
  Cafés: "कैफ़े",
  "Home services": "घरेलू सेवाएँ",
  "Pet care": "पालतू जानवर",
  Food: "खाना",
  Beauty: "सौंदर्य",
  Other: "अन्य",
  Filters: "फ़िल्टर",
  "Nearest first": "सबसे नज़दीक",
  "Top rated": "सबसे अच्छी रेटिंग",
  "Name A–Z": "नाम के अनुसार",
  "Show more shops": "और दुकानें देखें",
  "Back to shops": "दुकानों पर लौटें",
  "Save shop": "दुकान सहेजें",
  "Save listing": "दुकान सहेजें",
  Products: "सामान",
  Services: "सेवाएँ",
  Menu: "मेन्यू",
  "Search this shop": "दुकान में खोजें",
  Add: "जोड़ें",
  "Ask for price": "दाम पूछें",
  "Your selection": "आपकी पसंद",
  Subtotal: "कुल",
  "Tap Add on an item to see your total here.": "कुल दाम देखने के लिए सामान जोड़ें।",
  "Chat with shop": "दुकान से बात करें",
  "View current booking": "ऑर्डर देखें",
  "About this shop": "दुकान के बारे में",
  "No items listed yet": "अभी कोई सूची नहीं है",
  "Send the shop a message to ask what’s available and how much it costs.":
    "क्या मिलता है और कितने का है, यह जानने के लिए दुकान को संदेश भेजें।",
  "Tap to enlarge": "बड़ा करके देखें",
  "View brochure": "पर्चा देखें",
  "Demo catalogue · Sample prices": "डेमो सूची · उदाहरण के दाम",
  "No matches. Try another name or ask the shop in chat.":
    "नहीं मिला। दूसरा नाम खोजें या दुकान से बात करें।",
  "Send order details": "ऑर्डर की जानकारी भेजें",
  "Write a message…": "संदेश लिखें…",
  "Raise an issue": "समस्या बताएँ",
  "Browse shops": "दुकानें देखें",
  "Track deliveries and revisit past orders.": "डिलीवरी और पिछले ऑर्डर देखें।",
  "Ask local shops about prices and availability.":
    "दुकानों से दाम और उपलब्धता पूछें।",
  "Choose a valid file up to 5 MB.": "5 MB तक की सही फ़ाइल चुनें।",
  "Choose your menu photo or PDF.": "मेन्यू की फ़ोटो या PDF चुनें।",
  "Add a name and photo for each item.": "हर चीज़ का नाम और फ़ोटो जोड़ें।",
  "Add an item or choose Shop only.": "सामान जोड़ें या सिर्फ़ दुकान चुनें।",
  "Use a different short name for each item.": "हर चीज़ का अलग और छोटा नाम लिखें।",
  "Enter a valid price or leave it blank.": "सही दाम लिखें या खाली छोड़ें।",
  "Check the price after ₹.": "₹ के बाद दाम जाँचें।",
  "You can add up to 30 items.": "आप 30 चीज़ें जोड़ सकते हैं।",
};
function tr(value) {
  if (!isHindi || !value) return value;
  const key = value.trim();
  if (/^\d+ of \d+ shops shown$/.test(key)) return key.replace(/(\d+) of (\d+) shops shown/,"$2 में से $1 दुकानें दिखाई गईं");
  if (/^Ask .+/.test(key) && !Object.hasOwn(hindi,key)) return key.slice(4)+" से पूछें";
  if (/^(Today|Tomorrow), /.test(key)) return key.replace("Today","आज").replace("Tomorrow","कल");
  if (/^Issue #\d+ · (Open|Resolved)$/.test(key)) return key.replace("Issue","समस्या").replace("Resolved","हल हो गई").replace("Open","खुली");
  if (key.includes(" · ")) {
    const parts=key.split(" · ").map(k=>Object.hasOwn(hindi,k)?hindi[k]:k.replace(/^(\d+) km$/,"$1 कि.मी."));
    if(parts.join(" · ")!==key)return value.replace(key,parts.join(" · "));
  }
  if (/^(Add|Remove) .+/.test(key) && !Object.hasOwn(hindi,key)) return key.slice(key.indexOf(" ")+1)+(key.startsWith("Add ")?" जोड़ें":" हटाएँ");
  if (Object.hasOwn(hindi, key)) return value.replace(key, hindi[key]);
  return value
    .replace(
      /^(\s*)([a-zA-Zé ]+?) · /,
      (_, space, k) => space + (Object.hasOwn(hindi, k) ? hindi[k] : k) + " · ",
    )
    .replace(/Service area (.+) km/, "सेवा क्षेत्र $1 कि.मी.")
    .replace(/No hours set/, "समय नहीं चुना")
    .replace(/(\d+) items/, "$1 चीज़ें")
    .replace(/SHOP OWNER/, "दुकानदार")
    .replace(/^Hello, /, "नमस्ते, ")
    .replace(/^Review order ·/, "ऑर्डर देखें ·")
    .replace(/^Resend in (\d+)s/, "$1 सेकंड बाद फिर भेजें")
    .replace(/^Enter the six-digit code for /, "छह अंकों का कोड डालें ")
    .replace(/^Verified ·/, "सत्यापित ·")
    .replace(/^(Bookings|Enquiries) \(/, (_, k) => hindi[k] + " (")
    .replace(
      /^(\d+) conversations? needs? your attention\./,
      "$1 बातचीत पर ध्यान दें।",
    )
    .replace(/^(\d+) photos selected/, "$1 फ़ोटो चुनी गईं")
    .replace(/km away/g, "कि.मी. दूर")
    .replace(/Free delivery within (.+?) km/, "$1 कि.मी. तक मुफ़्त डिलीवरी")
    .replace(/Free delivery/g, "मुफ़्त डिलीवरी")
    .replace(
      /^([\wé ]+) · /,
      (_, k) => (Object.hasOwn(hindi, k) ? hindi[k] : k) + " · ",
    );
}
const editedLabels=new WeakMap();
function translateUI(node) {
  if(node.nodeType===3 && editedLabels.get(node)===node.data)return;
  if (node.nodeType === 3) {
    if (
      !node.parentElement ||
      node.parentElement.closest(
        "script,style,svg,textarea,.bubble,.title,.photoTray,.leaflet-container,[translate=no],.langPick",
      )
    )
      return;
    const text = tr(node.data);
    if (text !== node.data) node.data = text;
  } else if (node.nodeType === 1) {
    if (
      node.matches(
        "script,style,svg,textarea[readonly],.leaflet-container,[translate=no]",
      )
    )
      return;
    for (const attr of ["aria-label", "placeholder"])
      if (node.hasAttribute(attr))
        node.setAttribute(attr, tr(node.getAttribute(attr)));
    node.childNodes.forEach(translateUI);
  }
}
if (isHindi)
  new MutationObserver((records) =>
    records.forEach((record) => {
      if (record.type === "characterData") translateUI(record.target);
      else record.addedNodes.forEach(translateUI);
    }),
  ).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
Object.assign(hindi, {
  "Shops & services nearby": "आस-पास की दुकानें और सेवाएँ",
  "Shop nearby with free delivery within 3 km.":
    "आस-पास की दुकानों से 3 कि.मी. तक मुफ़्त डिलीवरी पाएँ।",
  "All 11": "सभी 11",
  Chat: "चैट",
  "Verify your number": "नंबर की पुष्टि करें",
  "Search results": "खोज के नतीजे",
  "Saved nearby": "सहेजी हुई दुकानें",
  Save: "सहेजें",
  "Change location": "जगह बदलें",
  "Clear filters": "फ़िल्टर हटाएँ",
  "No matches in this delivery area.": "इस इलाके में कोई दुकान नहीं मिली।",
  "Blouse stitching": "ब्लाउज़ सिलाई",
  For: "दुकान",
  "Order details": "ऑर्डर की जानकारी",
  "Items or service and quantities": "सामान या सेवा और मात्रा",
  "Delivery address": "डिलीवरी का पता",
  "Choose on map": "नक्शे पर चुनें",
  "Flat, building, street and area": "फ़्लैट, इमारत, सड़क और इलाका",
  "Agreed total in ₹ (optional)": "तय रकम ₹ में (ज़रूरी नहीं)",
  "Leave blank for a quote": "दाम पूछने के लिए खाली छोड़ें",
  "Instructions (optional)": "निर्देश (ज़रूरी नहीं)",
  "Leave at reception": "रिसेप्शन पर छोड़ दें",
  "Use fictional details. AI chat shares this conversation with Groq.":
    "काल्पनिक जानकारी ही दें। यह चैट Groq के साथ साझा होती है।",
  "Send order": "ऑर्डर भेजें",
  "Add address": "पता जोड़ें",
  "Use address": "यह पता चुनें",
  "Saved addresses": "सहेजे गए पते",
  "Set delivery address": "डिलीवरी का पता डालें",
  "Address book": "पते",
  "Review order": "ऑर्डर जाँचें",
  New: "नई",
  Send: "भेजें",
  "Open issue": "समस्या दर्ज है",
  "View issue": "समस्या देखें",
  "Resolve issue": "समस्या हल करें",
  Reply: "जवाब दें",
  "Share details": "जानकारी भेजें",
  "Requirement list": "ज़रूरत की सूची",
  Message: "संदेश",
  "What happened?": "क्या हुआ?",
  "Photos (required)": "फ़ोटो (ज़रूरी)",
  "Send to shop": "दुकान को भेजें",
  "Confirm order": "ऑर्डर की पुष्टि करें",
  "Mark complete": "पूरा हुआ",
  Decline: "मना करें",
  "Cancel request": "अनुरोध रद्द करें",
  Enquiry: "पूछताछ",
  "Open for orders": "ऑर्डर लिए जा रहे हैं",
  Confirm: "पुष्टि करें",
  "Delivery partner or rider": "डिलीवरी करने वाले का नाम",
  "Tracking ID": "ट्रैकिंग नंबर",
  "Expected delivery": "डिलीवरी का अनुमानित समय",
  "Order total in ₹": "कुल रकम ₹ में",
  "Send confirmation": "पुष्टि भेजें",
  "View conversation": "बातचीत देखें",
  "Order again": "फिर से मँगाएँ",
  "Delivery area": "डिलीवरी का इलाका",
  Top: "ऊपर",
  "Quick links": "ज़रूरी लिंक",
  "Free delivery within 3 km": "3 कि.मी. तक मुफ़्त डिलीवरी",
  "Direct chat with local shops": "दुकान से सीधे बात करें",
  "Freshly baked every morning": "हर सुबह ताज़ा बेक किया हुआ",
  "Zero hidden platform fees": "कोई छुपा हुआ शुल्क नहीं",
  "SHOP OWNER": "दुकानदार",
  "Pin selected. Add the street on the next step.":
    "जगह चुन ली गई। अगले चरण में सड़क का नाम डालें।",
  "Drag photos to reorder or use the left and right arrow keys.":
    "क्रम बदलने के लिए फ़ोटो खिसकाएँ या तीर वाले बटन दबाएँ।",
  "Leave setup?": "अभी बाहर जाएँ?",
  "Your profile isn’t saved yet. If you leave, you’ll need to sign in again.":
    "आपकी जानकारी अभी सहेजी नहीं गई है। बाहर जाने पर दोबारा लॉग इन करना होगा।",
});
const itemNames = {
  Bananas: "केले",
  "Bananas (6)": "केले (6)",
  Milk: "दूध",
  "Milk (1 L)": "दूध (1 लीटर)",
  Tomatoes: "टमाटर",
  "Tomatoes (500 g)": "टमाटर (500 ग्राम)",
  Rice: "चावल",
  "Rice (1 kg)": "चावल (1 किलो)",
  Apples: "सेब",
  "Apples (1 kg)": "सेब (1 किलो)",
  Potatoes: "आलू",
  "Potatoes (1 kg)": "आलू (1 किलो)",
  Onions: "प्याज़",
  "Onions (1 kg)": "प्याज़ (1 किलो)",
  Curd: "दही",
  "Curd (500 g)": "दही (500 ग्राम)",
  "Country sourdough": "सावरडो ब्रेड",
  "Chocolate cake": "चॉकलेट केक",
  Croissant: "क्रोइसाँ",
  "Chocolate cake (1 kg)": "चॉकलेट केक (1 किलो)",
  "Eggless chocolate cake": "बिना अंडे का चॉकलेट केक",
  "Eggless chocolate cake (500 g)": "बिना अंडे का चॉकलेट केक (500 ग्राम)",
  "Pineapple cake": "अनानास केक",
  "Pineapple cake (500 g)": "अनानास केक (500 ग्राम)",
  "First aid kit": "फ़र्स्ट एड किट",
  Bandages: "पट्टियाँ",
  "Hand wash": "हैंड वॉश",
  "Digital thermometer": "डिजिटल थर्मामीटर",
  "Sterile gauze": "स्टेराइल गॉज़",
  "Medical tape": "मेडिकल टेप",
  "Rose bouquet": "गुलाब का गुलदस्ता",
  "Jasmine string": "मोगरे का गजरा",
  Sunflowers: "सूरजमुखी",
  "Mixed bouquet": "मिले-जुले फूलों का गुलदस्ता",
  Gerberas: "जरबेरा",
  "Gerberas (5)": "जरबेरा (5)",
  "Rose bunch": "गुलाब",
  "Rose bunch (6)": "गुलाब (6)",
  "Cold brew": "कोल्ड ब्रू",
  Cappuccino: "कैपुचीनो",
  "Pesto sandwich": "पेस्तो सैंडविच",
  "Iced latte": "आइस्ड लाटे",
  Espresso: "एस्प्रेसो",
  Americano: "अमेरिकानो",
  "Grilled cheese sandwich": "ग्रिल्ड चीज़ सैंडविच",
  Ironing: "कपड़ों की प्रेस",
  "Ironing (10 pieces)": "कपड़ों की प्रेस (10 कपड़े)",
  "Laundry pickup": "लॉन्ड्री पिकअप",
  "Bathroom cleaning": "बाथरूम की सफ़ाई",
  "Sofa cleaning": "सोफ़े की सफ़ाई",
  "Sofa cleaning (3 seats)": "सोफ़े की सफ़ाई (3 सीट)",
  "Kitchen cleaning": "रसोई की सफ़ाई",
  "Steam ironing": "स्टीम प्रेस",
  "Steam ironing (5 pieces)": "स्टीम प्रेस (5 कपड़े)",
  Grooming: "ग्रूमिंग",
  "Cat treats": "बिल्ली के स्नैक्स",
  "Dog food": "कुत्ते का खाना",
  "Dog food (1 kg)": "कुत्ते का खाना (1 किलो)",
  "Dog shampoo": "कुत्ते का शैम्पू",
  "Cat food": "बिल्ली का खाना",
  "Cat food (1 kg)": "बिल्ली का खाना (1 किलो)",
  "Nail trim": "नाखून काटना",
  "Veg thali": "शाकाहारी थाली",
  "Lemon rice": "नींबू चावल",
  "Weekly tiffin": "हफ़्ते का टिफ़िन",
  "Curd rice": "दही चावल",
  "Dal khichdi": "दाल खिचड़ी",
  Chapati: "चपाती",
  "Chapati (4)": "चपाती (4)",
  "Face wash": "फ़ेस वॉश",
  "Rose mist": "गुलाब जल स्प्रे",
  "Lip balm": "लिप बाम",
  "Body lotion": "बॉडी लोशन",
  "Lip tint": "लिप टिंट",
  Cleanser: "क्लींजर",
  Avocados: "एवोकाडो",
  "Avocados (2)": "एवोकाडो (2)",
  "Spinach bunch": "पालक की गड्डी",
  "Organic eggs": "ऑर्गेनिक अंडे",
  "Organic eggs (6)": "ऑर्गेनिक अंडे (6)",
  "Baby spinach": "बेबी पालक",
  "Cherry tomatoes": "चेरी टमाटर",
  "Cherry tomatoes (250 g)": "चेरी टमाटर (250 ग्राम)",
  Cucumber: "खीरा",
  "Cucumber (500 g)": "खीरा (500 ग्राम)",
  "Milk buns": "मिल्क बन",
  "Milk buns (4)": "मिल्क बन (4)",
  Cookies: "कुकीज़",
  "Cookies (6)": "कुकीज़ (6)",
  "Brown loaf": "ब्राउन ब्रेड",
  Pav: "पाव",
  "Pav (6)": "पाव (6)",
  "White sandwich loaf": "सफ़ेद ब्रेड",
  "Garlic bread": "गार्लिक ब्रेड",
  "Plumber visit": "प्लंबर की विज़िट",
  "Electrical check": "बिजली की जाँच",
  "Tap repair": "नल की मरम्मत",
  "Electrician visit": "इलेक्ट्रीशियन की विज़िट",
  "Fan installation": "पंखा लगाना",
  "Drain inspection": "नाली की जाँच",
  "Colour print": "रंगीन प्रिंट",
  Sketchbook: "स्केचबुक",
  Binding: "बाइंडिंग",
  "B&W print": "ब्लैक एंड व्हाइट प्रिंट",
  "B&W print (A4)": "ब्लैक एंड व्हाइट प्रिंट (A4)",
  Lamination: "लैमिनेशन",
  "Lamination (A4)": "लैमिनेशन (A4)",
  "Spiral binding": "स्पाइरल बाइंडिंग",
  "Masala dosa": "मसाला डोसा",
  "Idli vada": "इडली वड़ा",
  "Rava dosa": "रवा डोसा",
  "Mysore masala dosa": "मैसूर मसाला डोसा",
  "Plain dosa": "सादा डोसा",
  "Ghee masala dosa": "घी मसाला डोसा",
  "Onion rava dosa": "प्याज़ रवा डोसा",
  "Set dosa": "सेट डोसा",
  "Set dosa (3)": "सेट डोसा (3)",
  "Podi dosa": "पोडी डोसा",
  "Onion uttapam": "प्याज़ उत्तपम",
  "Filter coffee": "फ़िल्टर कॉफ़ी",
  Kajal: "काजल",
  Sunscreen: "सनस्क्रीन",
  "Nail polish": "नेल पॉलिश",
  "Liquid eyeliner": "लिक्विड आईलाइनर",
  Lipstick: "लिपस्टिक",
  Mascara: "मस्कारा",
  "Puppy biscuits": "पिल्ले के बिस्कुट",
  "Cat litter": "कैट लिटर",
  "Chew toy": "चबाने का खिलौना",
  "Dog biscuits": "कुत्ते के बिस्कुट",
  "Rope toy": "रस्सी का खिलौना",
  Chai: "चाय",
  "Bun maska": "बन मस्का",
  "Masala chai": "मसाला चाय",
  "Khara bun": "खारा बन",
  "Bun jam": "बन जैम",
  "Money plant": "मनी प्लांट",
  "Terracotta pot": "मिट्टी का गमला",
  "Marigold garland": "गेंदे की माला",
  "Snake plant": "स्नेक प्लांट",
  "Potting mix": "गमले की मिट्टी",
  "Potting mix (1 kg)": "गमले की मिट्टी (1 किलो)",
  "Tulsi plant": "तुलसी का पौधा",
  Thermometer: "थर्मामीटर",
  "Gauze roll": "गॉज़ रोल",
  "Cotton pads": "कॉटन पैड",
  "First aid scissors": "फ़र्स्ट एड कैंची",
  "Micropore tape": "माइक्रोपोर टेप",
  "Disposable masks": "डिस्पोज़ेबल मास्क",
  "Disposable masks (10)": "डिस्पोज़ेबल मास्क (10)",
  "Cycle tune-up": "साइकिल सर्विस",
  "Puncture repair": "पंक्चर बनाना",
  "Chain oil": "चेन का तेल",
  "Brake adjustment": "ब्रेक ठीक करना",
  "Gear tuning": "गियर ठीक करना",
  "Tube replacement labour": "ट्यूब बदलने की मज़दूरी",
  "Ragi flour": "रागी का आटा",
  "Ragi flour (1 kg)": "रागी का आटा (1 किलो)",
  "Dosa batter": "डोसा बैटर",
  "Groundnut oil": "मूँगफली का तेल",
  "Groundnut oil (1 L)": "मूँगफली का तेल (1 लीटर)",
  "Idli batter": "इडली बैटर",
  "Idli batter (1 kg)": "इडली बैटर (1 किलो)",
  "Whole wheat atta": "गेहूँ का आटा",
  "Whole wheat atta (1 kg)": "गेहूँ का आटा (1 किलो)",
  "Rice flour": "चावल का आटा",
  "Rice flour (1 kg)": "चावल का आटा (1 किलो)",
  "Banana loaf": "केले की ब्रेड",
  Brownie: "ब्राउनी",
  "Cinnamon rolls": "दालचीनी रोल",
  "Cinnamon rolls (2)": "दालचीनी रोल (2)",
  "Walnut brownie": "अखरोट ब्राउनी",
  "Chocolate chip cookie": "चॉकलेट चिप कुकी",
  "Blueberry muffin": "ब्लूबेरी मफ़िन",
  "Trouser hem": "पैंट की लंबाई ठीक करना",
  "Zip replacement": "ज़िप बदलना",
  "Sleeve alteration": "आस्तीन ठीक करना",
  "Blouse alteration": "ब्लाउज़ की फ़िटिंग",
  "Waist adjustment": "कमर की फ़िटिंग",
  "Kurta shortening": "कुर्ता छोटा करना",
  "Paneer biryani": "पनीर बिरयानी",
  "Chicken biryani": "चिकन बिरयानी",
  Raita: "रायता",
  "Chicken dum biryani": "चिकन दम बिरयानी",
  "Egg biryani": "अंडा बिरयानी",
  "Veg biryani": "वेज बिरयानी",
  "Chicken kebab": "चिकन कबाब",
  "Mango lassi": "आम की लस्सी",
  "Fresh lime soda": "नींबू सोडा",
  "Watermelon juice": "तरबूज़ का रस",
  "Sweet lime juice": "मौसंबी का रस",
  "Banana shake": "बनाना शेक",
  "Salted lassi": "नमकीन लस्सी",
  "Dog walk": "कुत्ते को टहलाना",
  "Dog walk (30 min)": "कुत्ते को टहलाना (30 मिनट)",
  "Pet sitting": "पालतू जानवर की देखभाल",
  "Pet sitting (1 hr)": "पालतू जानवर की देखभाल (1 घंटे)",
  "Paw balm": "पंजों का बाम",
  "Dog walk (60 min)": "कुत्ते को टहलाना (60 मिनट)",
  "Cat visit": "बिल्ली की देखभाल",
  "Cat visit (30 min)": "बिल्ली की देखभाल (30 मिनट)",
  "Pet sitting (2 hours)": "पालतू जानवर की देखभाल (2 घंटे)",
  "Hair oil": "बालों का तेल",
  "Neem soap": "नीम का साबुन",
  "Aloe gel": "एलोवेरा जेल",
  "Coconut soap": "नारियल का साबुन",
  "Body butter": "बॉडी बटर",
  "Coconut oil": "नारियल तेल",
  "Coconut oil (200 ml)": "नारियल तेल (200 मिली)",
  Lilies: "लिली",
  "Table arrangement": "मेज़ के फूल",
  Orchids: "ऑर्किड",
  "Rose box": "गुलाब का डिब्बा",
  "Bud vase": "छोटा फूलदान",
  "Mixed centrepiece": "फूलों की सजावट",
  "Hot water bag": "गर्म पानी की थैली",
  "Digital scale": "डिजिटल तराज़ू",
  "Ice pack": "आइस पैक",
  "Heating pad": "हीटिंग पैड",
  "Water bottle": "पानी की बोतल",
  "Water bottle (1 L)": "पानी की बोतल (1 लीटर)",
  "Measuring tape": "मापने का फीता",
  "Picture book": "चित्रों की किताब",
  Puzzle: "पहेली",
  Notebook: "कॉपी",
  "Board book": "बोर्ड बुक",
  "Colouring book": "रंग भरने की किताब",
  "Story collection": "कहानियों की किताब",
};

function productLabel(item) {
  return isHindi && Object.hasOwn(itemNames, item) ? itemNames[item] : tr(item);
}
Object.assign(hindi,{
"Test site · Use fictional details only. Save a passkey in your profile for other devices. No real payments.":"परीक्षण साइट · काल्पनिक जानकारी भरें। दूसरे डिवाइस पर लॉग इन के लिए प्रोफ़ाइल में पासकी सहेजें। असली भुगतान न करें।",
"Add tracking & confirm":"ट्रैकिंग जोड़ें और पुष्टि करें","Apply filters":"फ़िल्टर लगाएँ","Awaiting resolution":"समाधान का इंतज़ार है","Browse categories":"श्रेणियाँ देखें","Choose a saved address":"सहेजा हुआ पता चुनें","Create an account":"खाता बनाएँ","Date":"तारीख","Delivery pin ↗":"डिलीवरी की जगह ↗","Download":"डाउनलोड करें","Flat 204, Lotus Apartments":"फ़्लैट 204, लोटस अपार्टमेंट","LocalLoop Business":"LocalLoop व्यापार","Made with care for local streets":"आपके मोहल्ले के लिए बनाया गया","Mark as resolved":"समस्या हल हुई","Near the metro station":"मेट्रो स्टेशन के पास","Next 7 days · Local time":"अगले 7 दिन · स्थानीय समय","Open full PDF":"पूरी पीडीएफ़ खोलें","Pick a shop or service category nearby.":"आसपास की दुकान या सेवा की श्रेणी चुनें।","Preferred time":"पसंदीदा समय","Remove QR":"QR हटाएँ","Resend code":"कोड फिर भेजें","Reset":"रीसेट करें","Reset zoom":"ज़ूम रीसेट करें","Resolution note (optional)":"समाधान की टिप्पणी (वैकल्पिक)","Retry":"फिर कोशिश करें","Review basket":"टोकरी देखें","Store delivery · Ravi":"दुकान की डिलीवरी · रवि","Tell the shop what went wrong and what would help.":"दुकानदार को बताएँ कि क्या समस्या हुई और आप क्या समाधान चाहते हैं।","This conversation is closed.":"यह बातचीत बंद हो गई है।","Today by 5:30 pm":"आज शाम 5:30 बजे तक","Track delivery ↗":"डिलीवरी देखें ↗","Tracking link (optional)":"ट्रैकिंग लिंक (वैकल्पिक)","Waiting for":"इंतज़ार है","Waiting for the business to confirm":"दुकानदार की पुष्टि का इंतज़ार है","What did you agree with the customer?":"ग्राहक से क्या तय हुआ था?","Within":"के अंदर","Your baskets":"आपकी टोकरियाँ","Get verification code":"पुष्टि कोड पाएँ","Use fictional details only":"सिर्फ़ काल्पनिक जानकारी भरें","Verification code":"पुष्टि कोड","Open issue":"खुली समस्या","Resolve issue":"समस्या हल करें","Raise an issue":"समस्या दर्ज करें","Send to shop":"दुकान को भेजें","View issue":"समस्या देखें","What happened?":"क्या हुआ?","Order confirmed":"ऑर्डर की पुष्टि हुई","Required":"ज़रूरी","Add at least one photo so the shop can review the issue.":"दुकानदार को समस्या दिखाने के लिए कम से कम एक फ़ोटो जोड़ें।","Follow up in this chat.":"आगे की बात इसी चैट में करें।","Refresh":"रीफ़्रेश करें","Try again":"फिर कोशिश करें"
})
if(isHindi) {
 document.title=document.title.replace("Neighborhood delivery","मोहल्ले में डिलीवरी").replace("Business","व्यापार")
 const banner=document.querySelector("body > aside:first-of-type")
 if(banner) translateUI(banner)
}

Object.assign(hindi,{"Submitted for review":"समीक्षा के लिए भेजा गया","Indiranagar":"इंदिरानगर","Domlur":"डोमलूर","Ulsoor":"उल्सूर","Koramangala":"कोरमंगला"});

Object.assign(hindi,{
"Built for neighbourhood trade":"मोहल्ले की दुकानों के लिए",
"Check availability or arrange delivery directly with the shop.":"सामान की उपलब्धता और डिलीवरी के बारे में सीधे दुकान से पूछें।",
"Confirm and send":"पुष्टि करके भेजें","Deliver to":"डिलीवरी का पता","Items / service":"सामान या सेवा",
"Order request":"ऑर्डर का अनुरोध","Order requested":"ऑर्डर का अनुरोध भेजा गया","Pick time":"समय चुनें","Time":"समय","Total":"कुल",
"Your neighbourhood’s everyday shops, bakers, chemists, and services — just around the corner with direct chat and free 3 km delivery.":"अपने इलाके की दुकानों, बेकरी, दवा दुकानों और सेवा देने वालों से सीधे बात करें। 3 कि.मी. तक डिलीवरी मुफ़्त है।",
"You’re caught up. Your next request will appear here.":"अभी कोई अनुरोध बाकी नहीं है। अगला अनुरोध यहाँ दिखेगा।",
"© 2026 LocalLoop · Neighbourhood delivery prototype":"© 2026 LocalLoop · स्थानीय डिलीवरी का परीक्षण",
"Neighbourhood delivery prototype":"स्थानीय डिलीवरी का परीक्षण","Completed":"पूरा हुआ"
});
// Apply admin display labels without changing stored option IDs or user input.
function applyShopLabels(labels) {
  const names=new Map();
  for(const [key,label] of Object.entries(labels)) {
    names.set(key,label);
    if(isHindi && Object.hasOwn(hindi,key)) names.set(hindi[key],label);
  }
  if(!names.size)return;
  const seen=editedLabels;
  function apply(n){
    if(n.nodeType===1){n.childNodes.forEach(apply);return}
    if(n.nodeType!==3||seen.get(n)===n.data||!n.parentElement?.closest("button,option[value],.meta,.loc,.location,.cats,.tag,.ticker,small"))return;
    if(n.parentElement.closest("script,style,textarea,.bubble,.title,[translate=no]"))return;
    const value=n.data.split(" · ").map(k=>names.has(k.trim())?k.replace(k.trim(),()=>names.get(k.trim())):k).join(" · ");
    if(value!==n.data){seen.set(n,value);n.data=value}
  }
  apply(document.body);
  new MutationObserver(rs=>rs.forEach(r=>r.type==="characterData"?apply(r.target):r.addedNodes.forEach(apply))).observe(document.body,{subtree:true,childList:true,characterData:true});
}

Object.assign(hindi,{
"1–5 photos, 5 MB each. Use fictional details only.":"1 से 5 फ़ोटो चुनें। हर फ़ोटो 5 एमबी तक हो। केवल काल्पनिक जानकारी दें।",
"Both sides will see these details.":"ये जानकारी ग्राहक और दुकानदार दोनों को दिखेगी।"
});
