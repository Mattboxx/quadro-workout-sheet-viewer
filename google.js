(function (root, factory) {
  const locale = root.QuadroLocale || (typeof module === 'object' && module.exports ? require('./i18n.js') : null);
  const api = factory(locale?.t || (text => text));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SchedaGoogle = api;
})(globalThis, function (t) {
  'use strict';
  const SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets/';
  const DRIVE = 'https://www.googleapis.com/drive/v3/';
  const SPREADSHEET = 'application/vnd.google-apps.spreadsheet';
  const STATE = 'scheda:oauth:state';
  const TOKEN = 'scheda:oauth:token';
  const AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';

  function redirectUri(location) { return new URL('./', location.href).href; }

  function authorizationUrl(config, uri, state, prompt) {
    const url = new URL(AUTH);
    url.search = new URLSearchParams({
      client_id: config.clientId, redirect_uri: uri, response_type: 'token',
      scope: SCOPE, state
    });
    if (prompt) url.searchParams.set('prompt', prompt);
    return url.href;
  }

  class GoogleError extends Error {
    constructor(message, status = 0) { super(message); this.name = 'GoogleError'; this.status = status; }
  }

  function errorMessage(status) {
    if (status === 401) return t('Accesso Google scaduto. Accedi di nuovo.');
    if (status === 403 || status === 404) return t('Google non permette l’accesso a questo foglio. Verifica il profilo e riselezionalo.');
    if (status === 429) return t('Google sta limitando le richieste. Riprova tra poco.');
    if (status >= 500) return t('Google non è disponibile. Riprova tra poco.');
    return status ? t('Google ha rifiutato la richiesta ({status}).',{status}) : t('Connessione a Google non disponibile.');
  }

  function sessionRead(storage, key) {
    try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; }
  }

  function makeClient(config, env = globalThis, callbackUrl) {
    const session = env.sessionStorage;
    let remembered;
    try { remembered = env.localStorage; } catch {}
    const configured = /\.apps\.googleusercontent\.com$/.test(config.clientId || '');
    const pickerConfigured = configured && !!config.pickerKey && /^\d+$/.test(config.projectNumber || '');
    const rememberedKey = TOKEN + ':' + config.clientId;
    const now = () => Date.now();
    const active = candidate => !!candidate?.value && Number.isFinite(candidate.until) && candidate.until > now();
    const stored = sessionRead(remembered, rememberedKey), inTab = sessionRead(session, TOKEN);
    let token = active(stored) ? stored : active(inTab) ? inTab : null;
    const listeners = new Set();
    const notifyAuth = () => listeners.forEach(listener => listener());
    if (configured && !active(stored)) try {
      if (token) remembered?.setItem(rememberedKey, JSON.stringify(token));
      else if (stored) remembered?.removeItem(rememberedKey);
    } catch {}
    let authMessage = '';
    let pickerReady;
    let gisReady;
    const uri = callbackUrl || redirectUri(env.location);

    function valid() {
      if (configured && !active(token)) {
        const latest = sessionRead(remembered, rememberedKey);
        if (active(latest)) token = latest;
        else if (token) clearAuth();
      }
      return active(token);
    }

    env.addEventListener?.('storage', event => {
      if (event.key !== rememberedKey && event.key !== null) return;
      const current = sessionRead(remembered, rememberedKey);
      token = active(current) ? current : null;
      try {
        if (token) session.setItem(TOKEN, JSON.stringify(token));
        else session.removeItem(TOKEN);
      } catch {}
      notifyAuth();
    });

    function accept(value, lifetime, scope) {
      if (!value || !String(scope || '').split(/\s+/).includes(SCOPE)) {
        throw new GoogleError(t('L’autorizzazione per il foglio non è stata concessa.'));
      }
      const seconds = Number(lifetime || 3600);
      if (!Number.isFinite(seconds) || seconds <= 0) throw new GoogleError(t('Scadenza della sessione Google non valida.'));
      token = { value, until: now() + Math.max(1, seconds - 30) * 1000 };
      try { session.setItem(TOKEN, JSON.stringify(token)); } catch {}
      try { remembered?.setItem(rememberedKey, JSON.stringify(token)); } catch {}
      notifyAuth();
    }

    function completeRedirect() {
      const fragment = new URLSearchParams(env.location.hash.slice(1));
      if (!fragment.has('access_token') && !fragment.has('error')) return null;
      const pending = sessionRead(session, STATE);
      session.removeItem(STATE);
      const matched = pending && fragment.get('state') === pending.state && now() - pending.at < 20 * 60 * 1000;
      const returnTo = matched && /^[a-z0-9/%-]+$/i.test(pending.route) ? pending.route : 'dati';
      env.history.replaceState(null, '', env.location.pathname + env.location.search + '#' + returnTo);
      if (!matched) authMessage = t('Risposta Google non riconosciuta. Accedi di nuovo.');
      else if (fragment.has('error')) authMessage = t('Google richiede un nuovo accesso. Tocca «Accedi con Google».');
      else {
        try { accept(fragment.get('access_token'), fragment.get('expires_in'), fragment.get('scope')); }
        catch (error) { authMessage = error.message; }
      }
      return { route: returnTo, error: authMessage };
    }
    const callback = completeRedirect();

    function signIn(route = 'dati', prompt = 'select_account') {
      if (!configured) throw new GoogleError(t('Compila config.js con i tre identificatori Google Cloud.'));
      const state = Array.from(env.crypto.getRandomValues(new Uint8Array(24)), x => x.toString(16).padStart(2, '0')).join('');
      session.setItem(STATE, JSON.stringify({ state, route, at: now() }));
      env.location.assign(authorizationUrl(config, uri, state, prompt));
    }

    function script(src) {
      return new Promise((resolve, reject) => {
        const node = env.document.createElement('script');
        const fail = () => {
          clearTimeout(timer);
          node.remove();
          reject(new GoogleError(t('Google non ha caricato il componente di accesso.')));
        };
        const timer = setTimeout(fail, 12000);
        node.src = src;
        node.async = true;
        node.onload = () => { clearTimeout(timer); resolve(); };
        node.onerror = fail;
        env.document.head.append(node);
      });
    }

    function warmGis() {
      if (!configured || env.google?.accounts?.oauth2) return Promise.resolve();
      if (!gisReady) gisReady = script('https://accounts.google.com/gsi/client').catch(error => {
        gisReady = null;
        throw error;
      });
      return gisReady;
    }

    function popupSignIn() {
      if (!configured || !env.google?.accounts?.oauth2) return Promise.reject(new GoogleError(t('Usa l’accesso con reindirizzamento.')));
      return new Promise((resolve, reject) => {
        const client = env.google.accounts.oauth2.initTokenClient({
          client_id: config.clientId, scope: SCOPE, include_granted_scopes: false,
          callback: response => {
            try {
              if (response.error) throw new GoogleError(t('Accesso Google interrotto.'));
              accept(response.access_token, response.expires_in, response.scope);
              resolve();
            } catch (error) { reject(error); }
          },
          error_callback: () => reject(new GoogleError(t('Google ha bloccato il popup. Usa il reindirizzamento.')))
        });
        client.requestAccessToken({ prompt: '' });
      });
    }

    async function request(url, body, binary = false, writing = false, timeoutMs) {
      if (!valid()) throw new GoogleError(errorMessage(401), 401);
      const bearer = token.value;
      const payload = body === undefined ? undefined : JSON.stringify(body);
      const controller = new AbortController();
      const interrupt = () => controller.abort('offline');
      env.addEventListener?.('offline',interrupt,{once:true});
      const timeout = setTimeout(() => controller.abort(), timeoutMs ?? (binary ? 45000 : 15000));
      try {
        const response = await env.fetch(url, {
          method: body === undefined ? 'GET' : 'POST',
          cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
          headers: { Authorization: 'Bearer ' + bearer, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
          body: payload, signal:controller.signal,
          keepalive: !!(writing && payload && new TextEncoder().encode(payload).length <= 60000)
        });
        if (!response.ok) {
          if (response.status === 401 && token?.value === bearer) clearAuth();
          const problem = response.status === 400 ? await response.json().catch(() => null) : null;
          const detail = problem?.error?.message;
          const message = writing ? t('Google Fogli ha respinto il salvataggio.') : t('Google Fogli non ha potuto leggere i dati richiesti.');
          throw new GoogleError(detail ? message + ' ' + detail : errorMessage(response.status), response.status);
        }
        return binary ? await response.arrayBuffer() : await response.json();
      } catch (error) {
        if (controller.signal.aborted && controller.signal.reason !== 'offline') {
          throw new GoogleError(t('Google non ha risposto in tempo.'));
        }
        if (error instanceof GoogleError) throw error;
        throw new GoogleError(errorMessage(0));
      } finally {
        clearTimeout(timeout);
        env.removeEventListener?.('offline',interrupt);
      }
    }

    function url(base, params = {}, ranges = []) {
      const q = new URL(base);
      for (const [key, value] of Object.entries(params)) q.searchParams.set(key, value);
      for (const range of ranges) q.searchParams.append('ranges', range);
      return q;
    }
    const book = id => SHEETS + encodeURIComponent(id);
    const themeFields = 'spreadsheetTheme(themeColors(colorType,color))';
    const protectionFields = 'protectedRanges(range,warningOnly,requestingUserCanEdit,unprotectedRanges)';
    function metadata(id) {
      return request(url(book(id), {
        fields: 'spreadsheetId,properties(title,locale,timeZone,' + themeFields + ')'
          + ',sheets(properties(sheetId,title,gridProperties(rowCount,columnCount),hidden)'
          + ',' + protectionFields + ')'
      }));
    }
    function driveMeta(id) {
      return request(url(DRIVE + 'files/' + encodeURIComponent(id), {
        fields: 'id,name,modifiedTime,version,capabilities(canEdit)', supportsAllDrives: 'true'
      }));
    }
    async function listSheets() {
      const result = await request(url(DRIVE + 'files', {
        q: "trashed = false and mimeType = '" + SPREADSHEET + "'",
        fields: 'files(id,name,isAppAuthorized)', orderBy: 'modifiedTime desc', pageSize: 50,
        supportsAllDrives: 'true', includeItemsFromAllDrives: 'true'
      }));
      return (result.files || []).filter(file => file.isAppAuthorized && file.id && file.name);
    }
    function account() {
      return request(url(DRIVE + 'about', { fields: 'user(displayName,emailAddress)' })).then(data => data.user);
    }
    function grid(id, ranges, cellFields = 'userEnteredValue,effectiveValue', { protection = false } = {}) {
      const sheetFields = protection ? 'properties(title,sheetId,hidden),' + protectionFields : 'properties(title,sheetId)';
      return request(url(book(id), {
        fields: (protection ? 'properties(' + themeFields + '),' : '') +
          'sheets(' + sheetFields + ',data(startRow,startColumn,rowData(values(' + cellFields + '))))'
      }, ranges));
    }
    function values(id, ranges, option = 'UNFORMATTED_VALUE', timeoutMs) {
      return request(url(book(id) + '/values:batchGet', { valueRenderOption: option, dateTimeRenderOption: 'SERIAL_NUMBER' }, ranges), undefined, false, false, timeoutMs)
        .then(result => result.valueRanges || []);
    }
    function write(id, entries, valueInputOption = 'USER_ENTERED') {
      return request(book(id) + '/values:batchUpdate', {
        valueInputOption,
        data: entries.map(entry => ({ range: entry.ref, values: [[entry.value]] }))
      }, false, true);
    }
    function appendRows(id, range, rows) {
      return request(url(book(id) + '/values/' + encodeURIComponent(range) + ':append', { valueInputOption:'RAW', insertDataOption:'INSERT_ROWS' }), { values:rows }, false, true, 45000);
    }
    function clear(id, range) {
      return request(book(id) + '/values:batchClear', { ranges: [range] }, false, true);
    }
    function exportXlsx(id) {
      return request(url(DRIVE + 'files/' + encodeURIComponent(id) + '/export', {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }), undefined, true);
    }

    function chooseFile() {
      if (!pickerConfigured) return Promise.reject(new GoogleError(t('Manca la configurazione di Google Picker.')));
      if (!valid()) return Promise.reject(new GoogleError(errorMessage(401), 401));
      if (!pickerReady) pickerReady = script('https://apis.google.com/js/api.js').then(() => new Promise((resolve, reject) => {
        env.gapi.load('picker', { callback: resolve, onerror: reject, timeout: 10000, ontimeout: reject });
      })).catch(() => { pickerReady = null; throw new GoogleError(t('Caricamento del selettore Google non riuscito. Riprova.')); });
      return pickerReady.then(() => new Promise((resolve, reject) => {
        const p = env.google.picker;
        const view = new p.DocsView(p.ViewId.SPREADSHEETS).setMimeTypes(SPREADSHEET);
        if (p.DocsViewMode?.LIST) view.setMode(p.DocsViewMode.LIST);
        const picker = new p.PickerBuilder().addView(view).setAppId(config.projectNumber).setDeveloperKey(config.pickerKey)
          .setOAuthToken(token.value).setOrigin(env.location.origin).setTitle(t('Scegli una scheda Google'))
          .setCallback(data => {
            if (data[p.Response.ACTION] === p.Action.PICKED) {
              const doc = data[p.Response.DOCUMENTS]?.[0];
              resolve(doc && { id: doc[p.Document.ID], name: doc[p.Document.NAME] });
            }
            if (data[p.Response.ACTION] === p.Action.CANCEL) resolve(null);
            if (p.Action.ERROR && data[p.Response.ACTION] === p.Action.ERROR) {
              picker.setVisible(false);
              reject(new GoogleError(t('Google non è riuscito ad aprire il selettore dei fogli.')));
            }
          }).build();
        picker.setVisible(true);
      }));
    }
    function clearAuth() {
      token = null;
      try { session.removeItem(TOKEN); } catch {}
      try { remembered?.removeItem(rememberedKey); } catch {}
      notifyAuth();
    }
    const expiresAt = () => valid() ? token.until : 0;
    const onAuthChange = listener => { listeners.add(listener); };
    return { configured, pickerConfigured, valid, expiresAt, onAuthChange, callback, signIn, warmGis, popupSignIn, clearAuth,
      metadata, driveMeta, listSheets, account, grid, values, write, appendRows, clear, chooseFile, exportXlsx };
  }

  return { makeClient, GoogleError, authorizationUrl, redirectUri, SCOPE };
});
