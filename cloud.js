"use strict";
/* 小羊日历网页版：Neon Auth 登录 + Data API 云端同步（本地优先，未登录只存本机） */
(function () {
  var AUTH = "https://ep-proud-rice-bi9e2t10.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";
  var REST = "https://ep-proud-rice-bi9e2t10.apirest.c-5.ap-southeast-1.aws.neon.tech/neondb/rest/v1";
  var user = null;
  var jwt = null, jwtExp = 0;
  var lastSync = {};      // day_key -> JSON string last known in cloud
  var pushTimer = null;
  var booted = false;

  function $(id) { return document.getElementById(id); }
  function setMsg(t) { var m = $("authMsg"); if (m) m.textContent = t || ""; }
  function setSync(t) { var m = $("authSyncLine"); if (m) m.textContent = t || ""; }

  function authApi(path, opts) {
    opts = opts || {};
    opts.credentials = "include";
    opts.headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    return fetch(AUTH + path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error((j && (j.message || j.error)) || ("请求失败 " + r.status));
        return j;
      });
    });
  }
  function getToken() {
    var now = Date.now();
    if (jwt && jwtExp > now + 30000) return Promise.resolve(jwt);
    return authApi("/token", { method: "GET" }).then(function (j) {
      jwt = j.token;
      try {
        var p = JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        jwtExp = (p.exp || 0) * 1000;
      } catch (e) { jwtExp = now + 600000; }
      return jwt;
    });
  }
  function rest(path, opts) {
    return getToken().then(function (t) {
      opts = opts || {};
      opts.headers = Object.assign({ "Authorization": "Bearer " + t, "Content-Type": "application/json" }, opts.headers || {});
      return fetch(REST + path, opts).then(function (r) {
        if (!r.ok) return r.text().then(function (x) { throw new Error("同步失败 " + r.status + " " + String(x).slice(0, 120)); });
        return r.status === 204 ? null : r.json().catch(function () { return null; });
      });
    });
  }

  function refreshSession() {
    return authApi("/get-session", { method: "GET" }).then(function (j) {
      user = (j && j.user) ? j.user : null;
      renderAuthUI();
      return user;
    }).catch(function () { user = null; renderAuthUI(); return null; });
  }

  function pullMergePush() {
    if (!user) return Promise.resolve();
    setSync("正在同步云端记录…");
    return rest("/day_records?select=day_key,items").then(function (rows) {
      rows = rows || [];
      var cloudKeys = {};
      var changed = false;
      rows.forEach(function (row) {
        cloudKeys[row.day_key] = true;
        var cItems = Array.isArray(row.items) ? row.items : [];
        lastSync[row.day_key] = JSON.stringify(cItems);
        var lItems = (window.store && window.store.days[row.day_key]) || null;
        if (JSON.stringify(lItems || []) !== JSON.stringify(cItems)) {
          if (cItems.length) window.store.days[row.day_key] = cItems;
          else delete window.store.days[row.day_key];
          changed = true;
        }
      });
      if (changed && typeof window.save === "function") { window.save(); if (typeof window.renderAll === "function") window.renderAll(false); }
      // 本地独有的日子推上云
      var ups = [];
      Object.keys((window.store && window.store.days) || {}).forEach(function (k) { if (!cloudKeys[k]) ups.push(upsertDay(k)); });
      return Promise.all(ups).then(function () { setSync("已同步 · 记录保存在云端，换设备登录也能看到"); });
    }).catch(function (e) { setSync("同步没成功：" + e.message + "（记录仍保存在本机）"); });
  }

  function upsertDay(k) {
    var items = (window.store && window.store.days[k]) || [];
    return rest("/day_records", {
      method: "POST",
      headers: { "Prefer": "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ user_id: user.id, day_key: k, items: items, updated_at: new Date().toISOString() })
    }).then(function () { lastSync[k] = JSON.stringify(items); });
  }

  function schedulePush() {
    if (!user) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      if (!user || !window.store) return;
      var days = window.store.days || {};
      var keys = {};
      Object.keys(days).forEach(function (k) { keys[k] = true; });
      Object.keys(lastSync).forEach(function (k) { keys[k] = true; });
      var jobs = [];
      Object.keys(keys).forEach(function (k) {
        var cur = JSON.stringify(days[k] || []);
        if (lastSync[k] !== cur) jobs.push(upsertDay(k).catch(function () {}));
      });
      if (jobs.length) Promise.all(jobs).then(function () { setSync("已同步 · " + new Date().toLocaleTimeString()); });
    }, 900);
  }

  function hookSave() {
    if (typeof window.save !== "function" || window.save.__cloudHooked) return;
    var orig = window.save;
    var wrapped = function () { var r = orig.apply(this, arguments); schedulePush(); return r; };
    wrapped.__cloudHooked = true;
    window.save = wrapped;
  }

  function renderAuthUI() {
    var btn = $("accountBtn");
    var form = $("authForm"), userBox = $("authUser");
    if (!btn || !form || !userBox) return;
    if (user) {
      btn.textContent = user.email || "我的账号";
      form.hidden = true; userBox.hidden = false;
      $("authUserLine").textContent = "已登录：" + (user.email || "");
    } else {
      btn.textContent = "登录 · 记录云同步";
      form.hidden = false; userBox.hidden = true;
    }
  }

  function openAuth() { var o = $("authOverlay"); if (o) { o.hidden = false; document.body.style.overflow = "hidden"; setMsg(""); } }
  function closeAuth() { var o = $("authOverlay"); if (o) { o.hidden = true; document.body.style.overflow = ""; } }

  function doSignIn() {
    var email = $("authEmail").value.trim(), pass = $("authPass").value;
    if (!email || !pass) { setMsg("先填邮箱和密码"); return; }
    setMsg("正在登录…");
    authApi("/sign-in/email", { method: "POST", body: JSON.stringify({ email: email, password: pass }) })
      .then(function () { return refreshSession(); })
      .then(function (u) {
        if (!u) { setMsg("登录没成功，请检查邮箱和密码"); return; }
        setMsg("");
        return pullMergePush().then(function () { setTimeout(closeAuth, 500); });
      })
      .catch(function (e) { setMsg("登录失败：" + e.message); });
  }
  function doSignUp() {
    var email = $("authEmail").value.trim(), pass = $("authPass").value;
    if (!email || !pass) { setMsg("先填邮箱和密码"); return; }
    if (pass.length < 8) { setMsg("密码至少 8 位"); return; }
    setMsg("正在注册…");
    var name = email.split("@")[0] || "小羊主人";
    authApi("/sign-up/email", { method: "POST", body: JSON.stringify({ name: name, email: email, password: pass }) })
      .then(function () { return refreshSession(); })
      .then(function (u) {
        if (!u) { setMsg("注册好了，但还没登录上——可能需要在邮箱里点验证链接，验证后回来登录"); return; }
        setMsg("");
        return pullMergePush().then(function () { setTimeout(closeAuth, 500); });
      })
      .catch(function (e) { setMsg("注册失败：" + e.message); });
  }
  function doSignOut() {
    authApi("/sign-out", { method: "POST", body: "{}" }).catch(function () {}).then(function () {
      user = null; jwt = null; jwtExp = 0; lastSync = {};
      renderAuthUI(); closeAuth();
    });
  }

  function boot() {
    if (booted) return; booted = true;
    var btn = $("accountBtn");
    if (btn) btn.addEventListener("click", openAuth);
    var c = $("authClose"); if (c) c.addEventListener("click", closeAuth);
    var o = $("authOverlay"); if (o) o.addEventListener("click", function (e) { if (e.target === o) closeAuth(); });
    var si = $("authSignIn"); if (si) si.addEventListener("click", doSignIn);
    var su = $("authSignUp"); if (su) su.addEventListener("click", doSignUp);
    var so = $("authSignOut"); if (so) so.addEventListener("click", doSignOut);
    hookSave();
    refreshSession().then(function (u) { if (u) pullMergePush(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  // app.js 的 store/save 在脚本末尾才就绪，稍后再挂一次钩子兜底
  setTimeout(function () { hookSave(); if (user) return; refreshSession().then(function (u) { if (u) pullMergePush(); }); }, 1600);
})();
