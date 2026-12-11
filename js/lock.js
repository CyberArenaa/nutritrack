// App lock: Face ID / Touch ID / fingerprint through WebAuthn (platform authenticator),
// with a 4-digit backup code. Everything stays on the device: no server, no account.
// Note: without a server this is a privacy lock (keeps people out of the screen),
// not encryption of the data.

const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));

export async function bioAvailable() {
  try {
    return !!(window.PublicKeyCredential && window.isSecureContext &&
      await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch (e) { return false; }
}

/** Registers Face ID / fingerprint for this app. Returns the credential id (base64) or null. */
export async function bioRegister(name) {
  if (!(await bioAvailable())) return null;
  try {
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: rand(32),
      rp: { name: 'NutriTrack' },
      user: { id: rand(16), name: name || 'me', displayName: name || 'me' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000, attestation: 'none',
    } });
    return cred ? b64(cred.rawId) : null;
  } catch (e) { return null; }
}

/** Asks for Face ID / fingerprint. Resolves true when the person was verified. */
export async function bioVerify(credId) {
  if (!credId) return false;
  try {
    const r = await navigator.credentials.get({ publicKey: {
      challenge: rand(32),
      allowCredentials: [{ type: 'public-key', id: unb64(credId), transports: ['internal'] }],
      userVerification: 'required', timeout: 60000,
    } });
    return !!(r && r.response && new Uint8Array(r.response.authenticatorData)[32] & 0x04); // UV flag
  } catch (e) { return false; }
}

export async function hashPin(pin, salt) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
  return b64(d);
}
export const newSalt = () => b64(rand(12));
