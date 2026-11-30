/*
 * DazzCam-only iTunes receipt script
 * Based on: https://github.com/K4Z3X0R/NguyenNgocAnhTu/blob/master/Module/js/iTunes.js
 * Upstream date: 2026-07-16
 * Target: Dazz Cam - Vintage Camera (App Store ID 1422471180)
 * Product: com.haocai.dazzcam.forever (lifetime)
 * Scope: only Dazz Cam; all other apps pass through untouched.
 */

(function () {
  var body = ($response && $response.body) || "";
  if (!body) {
    $done({});
    return;
  }

  var ddm = null;
  function tryParse(raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  ddm = tryParse(body);
  if (!ddm) {
    var first = body.indexOf("{");
    var last = body.lastIndexOf("}");
    if (first !== -1 && last !== -1) {
      ddm = tryParse(body.substring(first, last + 1));
    }
  }
  if (!ddm) {
    var match = body.match(/\{[\s\S]*\}/);
    if (match) {
      ddm = tryParse(match[0]);
    }
  }
  if (!ddm || typeof ddm !== "object" || Array.isArray(ddm) || !ddm.receipt) {
    $done({});
    return;
  }

  var reqHeaders = ($request && $request.headers) || {};
  var ua = reqHeaders["User-Agent"] || reqHeaders["user-agent"] || "";
  var bundleId = ddm.receipt.bundle_id || ddm.receipt.Bundle_Id || "";
  var appleId = String(ddm.receipt.app_item_id || ddm.receipt.adam_id || "");

  var bundleMatch = /^dazz\.camera/i.test(bundleId) || /^com\.haocai\.dazz/i.test(bundleId);
  var idMatch = appleId === "1422471180";
  var uaMatch = /^dazz/i.test(ua) || /dazzcam/i.test(ua);
  var isDazzCam = bundleMatch || idMatch || (!bundleId && uaMatch);

  if (!isDazzCam) {
    $done({});
    return;
  }

  var PRODUCT_ID = "com.haocai.dazzcam.forever";
  var now = new Date("2025-09-09T09:09:09Z");
  var originalPurchase = new Date(now.getTime() - 1000);
  var transactionId = "49000" + rand(10);

  function rand(len) {
    var s = "";
    for (var i = 0; i < len; i++) {
      s += Math.floor(Math.random() * 10);
    }
    return s;
  }

  function format(time) {
    return time.toISOString().replace(/\.\d{3}Z$/, "Z").replace("T", " ").replace("Z", " Etc/GMT");
  }

  function formatPST(time) {
    var pst = new Date(time.getTime() - 7 * 3600 * 1000);
    return pst.toISOString().replace(/\.\d{3}Z$/, "Z").replace("T", " ").replace("Z", " America/Los_Angeles");
  }

  function fakeReceipt() {
    var token = "receipt_" + Date.now() + "_" + Math.random();
    var raw = token + token;
    if (typeof btoa === "function") {
      return btoa(raw);
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(raw, "utf8").toString("base64");
    }
    return raw;
  }

  var item = {
    quantity: "1",
    transaction_id: transactionId,
    original_transaction_id: transactionId,
    purchase_date: format(now),
    purchase_date_ms: String(now.getTime()),
    purchase_date_pst: formatPST(now),
    product_id: PRODUCT_ID,
    is_trial_period: "false",
    is_in_intro_offer_period: "false",
    in_app_ownership_type: "PURCHASED",
    web_order_line_item_id: "49000" + rand(10),
    original_purchase_date: format(originalPurchase),
    original_purchase_date_ms: String(originalPurchase.getTime()),
    original_purchase_date_pst: formatPST(originalPurchase)
  };

  ddm.receipt.in_app = [item];
  ddm.latest_receipt_info = [item];
  ddm.pending_renewal_info = [{
    product_id: PRODUCT_ID,
    original_transaction_id: transactionId,
    auto_renew_product_id: PRODUCT_ID,
    auto_renew_status: "1"
  }];
  ddm.latest_receipt = fakeReceipt();

  var out = { body: JSON.stringify(ddm) };
  try {
    if ($response && $response.headers) {
      var headers = Object.assign({}, $response.headers);
      headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
      headers["Pragma"] = "no-cache";
      delete headers["ETag"];
      delete headers["etag"];
      delete headers["If-None-Match"];
      delete headers["if-none-match"];
      out.headers = headers;
    }
  } catch (e) {}

  console.log("DazzCam: injected " + PRODUCT_ID);
  $done(out);
})();
