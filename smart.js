/* Lazy-loaded official SMART client integration for this build-free browser app. */
(() => {
  const config = window.MyVisitSmartConfig;
  let libraryPromise;

  function setLaunchStatus(message, state = 'info') {
    const status = document.querySelector('#smart-launch-status');
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  }

  function loadLibrary() {
    if (window.FHIR?.oauth2) return Promise.resolve(window.FHIR);
    if (libraryPromise) return libraryPromise;
    libraryPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = config.clientLibrary;
      script.async = true;
      script.crossOrigin = 'anonymous';
      if (config.clientLibraryIntegrity) script.integrity = config.clientLibraryIntegrity;
      const timeout = window.setTimeout(() => {
        script.remove();
        libraryPromise = null;
        reject(new Error('The SMART client library timed out while loading. Check your network connection and try again.'));
      }, 15000);
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.FHIR?.oauth2) resolve(window.FHIR);
        else {
          script.remove();
          libraryPromise = null;
          reject(new Error('The SMART client library loaded but did not expose FHIR.oauth2.'));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timeout);
        script.remove();
        libraryPromise = null;
        reject(new Error('The SMART client library could not be loaded. Check your network connection and try again.'));
      };
      document.head.append(script);
    });
    return libraryPromise;
  }

  async function authorize() {
    if (!config?.clientId || !config.scope || !config.redirectUri || !config.clientLibrary) {
      throw new Error('SMART launch configuration is incomplete. Check smartConfig.js and reload MyVisit.');
    }
    const url = new URL(window.location.href);
    const launchContext = url.searchParams.has('launch');
    const issuer = url.searchParams.get('iss') || config.iss;
    if (!['http:','https:'].includes(url.protocol)) {
      throw new Error('SMART authorization needs an HTTP(S) URL. Open MyVisit at http://localhost:8000/index.html or an HTTPS URL; file:// pages cannot complete OAuth.');
    }
    if (!issuer) throw new Error('No FHIR server was supplied. Add an iss launch parameter or configure the SMART sandbox URL.');
    const normalizeIssuer = (value) => String(value).replace(/\/+$/, '');
    if (!config.allowedIssuers.some((allowed) => normalizeIssuer(allowed) === normalizeIssuer(issuer))) {
      throw new Error('This demo accepts only the configured SMART Health IT sandbox issuer. Do not connect a production EHR or real patient data.');
    }
    setLaunchStatus('Loading the SMART client library…');
    await loadLibrary();
    const resolvedScope = launchContext
      ? (/\blaunch\/patient\b/.test(config.scope) ? config.scope.replace(/\blaunch\/patient\b/g, 'launch') : (`launch ${config.scope}`).trim())
      : config.scope;
    const options = {
      clientId: config.clientId,
      redirectUri: config.redirectUri,
      scope: resolvedScope,
      pkceMode: 'required'
    };
    if (!launchContext) options.iss = issuer;
    setLaunchStatus('Redirecting to the SMART Health IT sandbox…');
    await window.FHIR.oauth2.authorize(options);
  }

  async function ready() {
    await loadLibrary();
    return window.FHIR.oauth2.ready();
  }

  function clearSession() {
    for (const storage of [window.sessionStorage, window.localStorage]) {
      try {
        const rawStateKey = storage.getItem('SMART_KEY');
        if (rawStateKey) {
          storage.removeItem(rawStateKey);
          try {
            const parsedKey = JSON.parse(rawStateKey);
            if (typeof parsedKey === 'string' && parsedKey) storage.removeItem(parsedKey);
          } catch { /* SMART_KEY was not JSON-encoded. */ }
        }
        storage.removeItem('SMART_KEY');
        for (const key of Object.keys(storage)) {
          if (key.startsWith('fhirclient:') || key.startsWith('fhirclient-')) storage.removeItem(key);
        }
      } catch { /* Storage can be unavailable in restricted browser contexts. */ }
    }
    try { window.sessionStorage.clear(); } catch { /* Storage can be unavailable. */ }
  }

  function stripOAuthParams() {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      for (const param of ['code', 'state', 'error', 'error_description', 'session_state']) {
        if (url.searchParams.has(param)) {
          url.searchParams.delete(param);
          changed = true;
        }
      }
      if (changed) {
        window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
      }
    } catch { /* History API can be unavailable in restricted contexts. */ }
  }

  window.MyVisitSmart = { authorize, ready, clearSession, stripOAuthParams };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const isEhrLaunch = /(?:^|\/)launch\.html$/.test(window.location.pathname) && params.has('iss') && params.has('launch');
    const button = document.querySelector('[data-smart-launch]');
    if (button) button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      setLaunchStatus('Connecting to the SMART Health IT sandbox…');
      try { await authorize(); }
      catch (error) {
        setLaunchStatus(error.message || 'SMART authorization could not be started.', 'error');
        button.disabled = false;
      }
    });
    if (isEhrLaunch) {
      setLaunchStatus('Starting secure EHR authorization…');
      authorize().catch((error) => setLaunchStatus(error.message || 'SMART authorization could not be started.', 'error'));
    }
  });
})();
