/* Browser-only IPS encryption, QR Health Link generation, and IPS downloads. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const encoder = new TextEncoder();
  let qrLibraryPromise = null;
  let latestEncryptedJwe = '';
  let latestIpsBundle = null;

  const b64url = (bytes) => {
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  };
  const randomBytes = (length) => crypto.getRandomValues(new Uint8Array(length));

  async function encryptJwe(bundle) {
    const keyBytes = randomBytes(32);
    const iv = randomBytes(12);
    const protectedHeader = b64url(encoder.encode(JSON.stringify({ alg: 'dir', enc: 'A256GCM', cty: 'application/fhir+json' })));
    const additionalData = encoder.encode(protectedHeader);
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
    const encrypted = new Uint8Array(await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData, tagLength: 128 },
      key,
      encoder.encode(JSON.stringify(bundle))
    ));
    const tag = encrypted.slice(encrypted.length - 16);
    const ciphertext = encrypted.slice(0, encrypted.length - 16);
    return { key: b64url(keyBytes), jwe: [protectedHeader, '', b64url(iv), b64url(ciphertext), b64url(tag)].join('.') };
  }

  function status(message, error = false) {
    const target = $('#health-link-status');
    if (!target) return;
    target.textContent = message;
    target.dataset.state = error ? 'error' : 'info';
  }

  function resetDialog() {
    latestEncryptedJwe = '';
    latestIpsBundle = null;
    const result = $('#health-link-result');
    if (result) result.hidden = true;
    const urlInput = $('#health-link-url');
    if (urlInput) urlInput.value = '';
    const openLink = $('#health-link-open');
    if (openLink) openLink.removeAttribute('href');
    status('Your IPS summary is encrypted directly in your browser using AES-256-GCM — no outside server required.');
  }

  function bytesFromBase64Url(text) {
    const normalized = text.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(normalized + '='.repeat((4 - (normalized.length % 4)) % 4));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  function makeShlink(url, key, exp) {
    const payload = { url, key, exp, flag: 'U', label: 'MyVisit IPS summary' };
    return `shlink:/${b64url(encoder.encode(JSON.stringify(payload)))}`;
  }

  async function deflateBytes(bytes) {
    if (typeof CompressionStream !== 'function') return null;
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const chunks = [];
      const reader = cs.readable.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
      const total = chunks.reduce((acc, c) => acc + c.length, 0);
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) { merged.set(c, offset); offset += c.length; }
      return merged;
    } catch {
      return null;
    }
  }

  function truncate(value, max = 48) {
    const text = String(value || '').trim();
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  }

  function buildCompactSnapshot(patient, bundle, limit = 5) {
    if (patient) {
      return {
        n: truncate(patient.name, 60),
        g: patient.gender || '',
        a: Number.isFinite(patient.age) ? patient.age : null,
        gen: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        enc: truncate(patient.encounter, 56),
        vd: patient.visitDate || '',
        d: (patient.diagnoses || []).slice(0, limit).map((d) => [truncate(d.name, 52), truncate(d.date, 28), d.status || 'Active']),
        al: (patient.allergies || []).slice(0, limit).map(([name, reaction, st]) => [truncate(name, 44), truncate(reaction, 40), st || '']),
        v: (patient.vitals || []).slice(0, limit).map((v) => [truncate(v.label, 28), `${v.value} ${v.unit}`.trim(), v.badge || '']),
        m: (patient.medications || []).slice(0, limit).map(([name, dose, freq]) => [truncate(name, 46), truncate(`${dose} · ${freq}`, 44), 'Active']),
        im: (patient.vaccines || []).slice(0, limit).map(([name, date, st]) => [truncate(name, 44), truncate(date, 24), st || '']),
        ct: (patient.careTeam?.members || []).slice(0, 3).map((m) => [truncate(m.name, 44), truncate([m.role, m.organization].filter(Boolean).join(' · '), 48), ''])
      };
    }
    const patientEntry = (bundle?.entry || []).map((e) => e.resource).find((r) => r?.resourceType === 'Patient');
    const nameObj = patientEntry?.name?.[0];
    const fallbackName = nameObj ? [...(nameObj.given || []), nameObj.family].filter(Boolean).join(' ') : 'Patient Health Summary';
    return {
      n: truncate(fallbackName, 60),
      g: patientEntry?.gender || '',
      a: null,
      gen: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      d: [], al: [], v: [], m: [], im: [], ct: []
    };
  }

  async function createBrowserHealthLink(patient, bundle) {
    const baseViewer = new URL('./summary.html', window.location.href).href;
    for (const limit of [5, 3, 2, 1]) {
      const snapshot = buildCompactSnapshot(patient, bundle, limit);
      const rawJson = encoder.encode(JSON.stringify(snapshot));
      const compressed = await deflateBytes(rawJson);
      const ver = compressed ? 'v1' : 'v0';
      const payloadBytes = compressed || rawJson;
      const keyBytes = randomBytes(32);
      const iv = randomBytes(12);
      const aad = encoder.encode(ver);
      const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
      const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 }, cryptoKey, payloadBytes));
      const link = `${baseViewer}#${ver}.${b64url(iv)}.${b64url(encrypted)}.${b64url(keyBytes)}`;
      if (link.length <= 1850 || limit === 1) return link;
    }
    return baseViewer;
  }

  async function loadQrLibrary() {
    if (window.QRCode?.toCanvas) return;
    if (qrLibraryPromise) return qrLibraryPromise;
    qrLibraryPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = window.MyVisitSmartConfig?.qrLibrary || 'https://cdn.jsdelivr.net/npm/qrcode@1.5.1/build/qrcode.min.js';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.integrity = window.MyVisitSmartConfig?.qrLibraryIntegrity || 'sha384-HGmnkDZJy7mRkoARekrrj0VjEFSh9a0Z8qxGri/kTTAJkgR8hqD1lHsYSh3JdzRi';
      const timeout = window.setTimeout(() => {
        script.remove();
        qrLibraryPromise = null;
        reject(new Error('The QR code tool timed out while loading. Check your network connection and try again.'));
      }, 15000);
      script.onload = () => {
        window.clearTimeout(timeout);
        if (window.QRCode?.toCanvas) resolve();
        else {
          script.remove();
          qrLibraryPromise = null;
          reject(new Error('The QR code tool did not initialize.'));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timeout);
        script.remove();
        qrLibraryPromise = null;
        reject(new Error('Could not load the QR code tool. Check your network connection.'));
      };
      document.head.append(script);
    });
    return qrLibraryPromise;
  }

  async function uploadEncryptedFile(jwe, key) {
    const endpoint = window.MyVisitSmartConfig?.shlCreateEndpoint;
    if (!endpoint) throw new Error('No external SHL hosting endpoint is configured.');
    const expiration = Math.floor(Date.now() / 1000) + (24 * 60 * 60);
    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: 'application/fhir+json', encrypted: jwe, exp: expiration, ttl: 86400, label: 'MyVisit IPS summary' })
      });
    } catch {
      throw new Error('The SHL demo host could not be reached.');
    }
    const responseText = await response.text();
    let result = {};
    try { result = responseText ? JSON.parse(responseText) : {}; } catch { result = { value: responseText }; }
    if (!response.ok) throw new Error(result.message || result.error || `HTTP ${response.status}`);
    const direct = result.shlink || result.shLink || result.link || result.uri;
    if (typeof direct === 'string' && direct.startsWith('shlink:/')) return { shlink: direct, expiration };
    const resourceUrl = result.fileUrl || result.manifestUrl || result.url || (result.id ? `${endpoint.replace(/\/$/, '')}/${encodeURIComponent(result.id)}` : '');
    if (!resourceUrl) throw new Error('No retrieval URL returned.');
    const safeResourceUrl = new URL(resourceUrl, endpoint);
    if (safeResourceUrl.protocol !== 'https:') throw new Error('Non-secure retrieval URL returned.');
    return { shlink: makeShlink(safeResourceUrl.href, key, result.exp || expiration), expiration: result.exp || expiration };
  }

  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function createHealthLink() {
    if (window.MyVisitLiveData?.mode !== 'smart') throw new Error('Sign in with SMART on FHIR before creating a Health Link.');
    const bundle = window.MyVisitLiveData.ipsBundle;
    if (!bundle || bundle.resourceType !== 'Bundle' || bundle.type !== 'document') throw new Error('The IPS document is not available yet. Reconnect to the SMART sandbox and try again.');
    if (!crypto?.subtle || !crypto?.getRandomValues) throw new Error('Secure encryption requires HTTPS or http://localhost.');

    const { key, jwe } = await encryptJwe(bundle);
    latestEncryptedJwe = jwe;
    latestIpsBundle = bundle;

    let qrTarget = '';
    let viewerUrl = '';
    const endpoint = window.MyVisitSmartConfig?.shlCreateEndpoint;
    if (endpoint) {
      try {
        const { shlink } = await uploadEncryptedFile(jwe, key);
        qrTarget = shlink;
        viewerUrl = `${window.MyVisitSmartConfig.shlViewer}${shlink}`;
      } catch {
        qrTarget = '';
      }
    }
    if (!qrTarget) {
      const localEncryptedUrl = await createBrowserHealthLink(window.MyVisitLiveData.patient, bundle);
      qrTarget = localEncryptedUrl;
      viewerUrl = localEncryptedUrl;
    }

    await loadQrLibrary();
    $('#health-link-url').value = qrTarget;
    $('#health-link-open').href = viewerUrl;
    await window.QRCode.toCanvas($('#health-link-qr'), qrTarget, { width: 240, margin: 2, errorCorrectionLevel: 'L' });
    $('#health-link-result').hidden = false;
    status('Your encrypted Health Link and QR code are ready. Scan the QR code or click below to open the summary.');
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-create-health-link], #create-health-link').forEach((button) => {
      button.addEventListener('click', async () => {
        resetDialog();
        status('Encrypting your health summary and generating your QR code…');
        $('#health-link-dialog').showModal();
        try { await createHealthLink(); }
        catch (error) { status(error.message || 'Could not create the Health Link.', true); }
      });
    });
    $('#health-link-close')?.addEventListener('click', () => $('#health-link-dialog').close());
    $('#health-link-copy')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($('#health-link-url').value);
        status('Health Link copied to clipboard.');
      } catch {
        $('#health-link-url').select();
        status('Select and copy the link shown above.');
      }
    });
    $('#health-link-download-jwe')?.addEventListener('click', () => {
      if (!latestEncryptedJwe) return;
      downloadBlob('myvisit-ips-summary.jwe', latestEncryptedJwe, 'application/jose');
      status('Downloaded encrypted IPS file (myvisit-ips-summary.jwe).');
    });
    $('#health-link-download-json')?.addEventListener('click', () => {
      if (!latestIpsBundle) return;
      downloadBlob('myvisit-ips-bundle.json', JSON.stringify(latestIpsBundle, null, 2), 'application/fhir+json');
      status('Downloaded FHIR IPS Bundle (myvisit-ips-bundle.json).');
    });
  });

  window.MyVisitSharing = { createHealthLink, createBrowserHealthLink, encryptJwe, makeShlink, bytesFromBase64Url, resetDialog };
})();
