const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export const ANALYTICS_CONSENT_EVENT = "nestro:analytics-consent";
export const ANALYTICS_CONSENT_STORAGE_KEY = "nestro_analytics_consent";
export const ANALYTICS_CURRENCY = "INR";

function isBrowser() {
  return typeof window !== "undefined";
}

export function getGoogleAnalyticsId() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

  return gaId && GA_ID_PATTERN.test(gaId) ? gaId : null;
}

function readConsentCookie() {
  if (!isBrowser()) {
    return null;
  }

  const cookie = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${ANALYTICS_CONSENT_STORAGE_KEY}=`));

  return cookie?.split("=").slice(1).join("=") || null;
}

export function hasAnalyticsConsent() {
  if (!isBrowser()) {
    return false;
  }

  try {
    const localValue = window.localStorage.getItem(
      ANALYTICS_CONSENT_STORAGE_KEY,
    );
    const cookieValue = readConsentCookie();

    return localValue === "granted" || cookieValue === "granted";
  } catch {
    return readConsentCookie() === "granted";
  }
}

// Returns "granted", "denied", or null when the visitor has not chosen yet.
export function getAnalyticsConsentChoice() {
  if (hasAnalyticsConsent()) {
    return "granted";
  }

  let value = null;
  try {
    value = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
  } catch {
    // Fall back to the cookie when browser storage is unavailable.
  }

  return (value || readConsentCookie()) === "denied" ? "denied" : null;
}

export function isDoNotTrackEnabled() {
  return (
    isBrowser() &&
    (window.navigator.doNotTrack === "1" ||
      window.navigator.doNotTrack === "yes" ||
      window.navigator.globalPrivacyControl === true)
  );
}

export function setAnalyticsConsent(granted) {
  if (!isBrowser()) {
    return false;
  }

  const value = granted ? "granted" : "denied";

  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, value);
  } catch {
    // Cookie storage below still lets a consent manager control tracking.
  }

  document.cookie = `${ANALYTICS_CONSENT_STORAGE_KEY}=${value}; path=/; max-age=31536000; SameSite=Lax`;
  window.dispatchEvent(
    new CustomEvent(ANALYTICS_CONSENT_EVENT, {
      detail: { granted: Boolean(granted) },
    }),
  );

  return Boolean(granted);
}

function isLocalhost(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".local")
  );
}

export function isAnalyticsEnvironmentAllowed() {
  if (!isBrowser()) {
    return false;
  }

  const { hostname, pathname } = window.location;

  return (
    !isDoNotTrackEnabled() &&
    !isLocalhost(hostname) &&
    !pathname.startsWith("/admin")
  );
}

export function canTrackAnalytics() {
  return Boolean(
    getGoogleAnalyticsId() &&
      hasAnalyticsConsent() &&
      isAnalyticsEnvironmentAllowed(),
  );
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function asString(value) {
  if (typeof value === "string" || typeof value === "number") {
    const stringValue = String(value).trim();
    return stringValue || null;
  }

  return null;
}

function getProductId(product = {}) {
  const nestedProduct = product.product_id || product.productId;

  return (
    asString(product._id) ||
    asString(product.id) ||
    asString(nestedProduct?._id) ||
    asString(nestedProduct?.id) ||
    asString(nestedProduct) ||
    asString(product.slug)
  );
}

function getProductName(product = {}) {
  const nestedProduct = product.product_id || product.productId;

  return (
    asString(product.title) ||
    asString(product.name) ||
    asString(nestedProduct?.title) ||
    asString(nestedProduct?.name)
  );
}

function getProductCategory(product = {}) {
  if (isNonEmptyString(product.category)) {
    return product.category.trim();
  }

  return (
    asString(product.category?.name) ||
    asString(product.categoryName) ||
    asString(product.product_id?.category?.name) ||
    asString(product.productId?.category?.name)
  );
}

function toAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function toQuantity(value) {
  const quantity = Number.parseInt(value, 10);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
}

function compactObject(object) {
  return Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== undefined && value !== null),
  );
}

export function productToAnalyticsItem(product, { index, quantity } = {}) {
  const source = product || {};
  const itemId = getProductId(source);
  const itemName = getProductName(source);

  if (!itemId && !itemName) {
    return null;
  }

  const price =
    toAmount(source.salePrice) ??
    toAmount(source.price) ??
    toAmount(source.originalPrice) ??
    toAmount(source.product_id?.salePrice) ??
    toAmount(source.product_id?.price) ??
    toAmount(source.productId?.salePrice) ??
    toAmount(source.productId?.price);

  return compactObject({
    item_id: itemId || undefined,
    item_name: itemName || undefined,
    item_category: getProductCategory(source) || undefined,
    price: price ?? 0,
    quantity: toQuantity(quantity ?? source.qty),
    index: Number.isInteger(index) ? index : undefined,
  });
}

function buildItems(products = []) {
  return products
    .map((product, index) => productToAnalyticsItem(product, { index: index + 1 }))
    .filter(Boolean);
}

function calculateValue(items, providedValue) {
  const explicitValue = toAmount(providedValue);
  if (explicitValue !== null) {
    return explicitValue;
  }

  return items.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );
}

function analyticsQueue() {
  if (!isBrowser()) {
    return [];
  }

  window.__nestroAnalyticsQueue = window.__nestroAnalyticsQueue || [];
  return window.__nestroAnalyticsQueue;
}

export function flushAnalyticsQueue() {
  if (!canTrackAnalytics() || typeof window.gtag !== "function") {
    return;
  }

  const queue = analyticsQueue();
  while (queue.length > 0) {
    const [command, eventName, parameters] = queue.shift();
    window.gtag(command, eventName, parameters);
  }
}

function sendEvent(eventName, parameters) {
  if (!canTrackAnalytics()) {
    return false;
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, parameters);
    return true;
  }

  analyticsQueue().push(["event", eventName, parameters]);
  return true;
}

function readStorage(key) {
  try {
    return window.sessionStorage.getItem(key) || window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, scope = "session") {
  try {
    const storage = scope === "local" ? window.localStorage : window.sessionStorage;
    storage.setItem(key, "1");
  } catch {
    // Tracking remains functional when browser storage is unavailable.
  }
}

function eventSignature(items, value, suffix = "") {
  return `${suffix}:${items
    .map((item) => `${item.item_id || item.item_name}:${item.quantity}:${item.price}`)
    .join("|")}:${value}`;
}

function paymentType(value) {
  const normalized = String(value || "").toLowerCase();

  if (normalized === "cod" || normalized === "cash_on_delivery") {
    return "cash_on_delivery";
  }
  if (normalized === "upi") return "upi";
  if (normalized === "card") return "card";
  return undefined;
}

function authMethod(value) {
  const normalized = String(value || "").toLowerCase();
  return normalized === "email" || normalized === "email_password"
    ? "email"
    : undefined;
}

export function trackPageView(pathname) {
  if (!isBrowser() || !pathname || !pathname.startsWith("/")) {
    return false;
  }

  const safePath = pathname.split("?")[0].split("#")[0];

  return sendEvent("page_view", {
    page_path: safePath,
    page_location: `${window.location.origin}${safePath}`,
    page_title: document.title,
  });
}

export function trackViewItem({ product } = {}) {
  const item = productToAnalyticsItem(product);
  if (!item) {
    return false;
  }

  return sendEvent("view_item", {
    currency: ANALYTICS_CURRENCY,
    value: item.price,
    items: [item],
  });
}

export function trackViewItemList({ itemListId, itemListName, products } = {}) {
  const items = buildItems(products);
  if (!items.length) {
    return false;
  }

  const listId = asString(itemListId);
  const listName = asString(itemListName);
  const listItems = items.map((item) =>
    compactObject({
      ...item,
      item_list_id: listId || undefined,
      item_list_name: listName || undefined,
    }),
  );

  return sendEvent(
    "view_item_list",
    compactObject({
      item_list_id: listId || undefined,
      item_list_name: listName || undefined,
      items: listItems,
    }),
  );
}

export function trackAddToCart({ product, quantity } = {}) {
  const item = productToAnalyticsItem(product, { quantity });
  if (!item) {
    return false;
  }

  return sendEvent("add_to_cart", {
    currency: ANALYTICS_CURRENCY,
    value: item.price * item.quantity,
    items: [item],
  });
}

export function trackRemoveFromCart({ product, quantity } = {}) {
  const item = productToAnalyticsItem(product, { quantity });
  if (!item) {
    return false;
  }

  return sendEvent("remove_from_cart", {
    currency: ANALYTICS_CURRENCY,
    value: item.price * item.quantity,
    items: [item],
  });
}

export function trackViewCart({ items: products, value } = {}) {
  const items = buildItems(products);

  return sendEvent("view_cart", {
    currency: ANALYTICS_CURRENCY,
    value: calculateValue(items, value),
    items,
  });
}

export function trackBeginCheckout({ items: products, value } = {}) {
  const items = buildItems(products);
  const total = calculateValue(items, value);
  const key = `nestro_ga4_checkout_${eventSignature(items, total)}`;

  if (readStorage(key)) {
    return false;
  }

  const sent = sendEvent("begin_checkout", {
    currency: ANALYTICS_CURRENCY,
    value: total,
    items,
  });

  if (sent) {
    writeStorage(key);
  }

  return sent;
}

export function trackAddPaymentInfo({ items: products, value, paymentType: type } = {}) {
  const items = buildItems(products);
  const total = calculateValue(items, value);

  return sendEvent(
    "add_payment_info",
    compactObject({
      currency: ANALYTICS_CURRENCY,
      value: total,
      payment_type: paymentType(type),
      items,
    }),
  );
}

export function trackPurchase({ transactionId, items: products, value, paymentType: type } = {}) {
  const id = asString(transactionId);
  if (!id) {
    return false;
  }

  const storageKey = `nestro_ga4_purchase_${id}`;
  if (readStorage(storageKey)) {
    return false;
  }

  const items = buildItems(products);
  const total = calculateValue(items, value);
  const sent = sendEvent(
    "purchase",
    compactObject({
      transaction_id: id,
      currency: ANALYTICS_CURRENCY,
      value: total,
      payment_type: paymentType(type),
      items,
    }),
  );

  if (sent) {
    writeStorage(storageKey, "local");
  }

  return sent;
}

export function trackSearch({ searchTerm } = {}) {
  const term = asString(searchTerm)?.slice(0, 100);
  const looksLikeEmail = term?.includes("@");
  const looksLikePhone = term?.replace(/\D/g, "").length >= 10;

  if (!term || looksLikeEmail || looksLikePhone) {
    return false;
  }

  return sendEvent("search", { search_term: term });
}

export function trackLogin({ method } = {}) {
  const safeMethod = authMethod(method);
  return safeMethod ? sendEvent("login", { method: safeMethod }) : false;
}

export function trackSignUp({ method } = {}) {
  const safeMethod = authMethod(method);
  return safeMethod ? sendEvent("sign_up", { method: safeMethod }) : false;
}
