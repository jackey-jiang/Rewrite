/*
 * Varlens-only script
 * Endpoint: https://mid.zineapi.com/@varlens/api/user/info/
 * Based on K4Z3X0R/NguyenNgocAnhTu revenuecat_multi.js (2026-10-30), trimmed to Varlens.
 * Scope: only Varlens; all other requests pass through untouched.
 */

(function () {
  var url = ($request && $request.url) || "";
  if (!/^https:\/\/mid\.zineapi\.com\/@varlens\/api\/user\/info\//.test(url)) {
    $done({});
    return;
  }

  var body = ($response && $response.body) || "";
  if (!body) {
    $done({});
    return;
  }

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    $done({});
    return;
  }

  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    $done({});
    return;
  }

  obj.success = true;
  obj.data = Object.assign({}, obj.data || {}, {
    is_pro: true,
    membership: {
      role_name: "pro",
      begin_time: "2022-09-28T15:24:55.421Z",
      end_time: "2099-10-01T15:24:51Z",
      begin_time_ms: 1664378695421,
      end_time_ms: 4094513091000
    }
  });

  console.log("Varlens: injected pro membership");
  $done({ body: JSON.stringify(obj) });
})();
