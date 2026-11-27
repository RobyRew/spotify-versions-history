// The archive's website. GitHub Pages keeps the v1 JSON feeds at their old paths and sends people there.
export const SITE = 'https://version-history.spotify.robyrew.com';

/** An old Pages release id, `<fullVersion>-<platform>-<arch>`; group 1 is the numeric version. */
export const RELEASE_ID = /^(\d+\.\d+\.\d+\.\d+)(?:\.[0-9a-z]+)?-[a-z-]+-(?:x64|arm64|x86)$/i;

/** The website page for an old /release/?id= address: /v/desktop/<version>, or /versions. */
export function releaseUrl(id) {
  const match = RELEASE_ID.exec(String(id ?? ''));
  return match ? `${SITE}/v/desktop/${match[1]}` : `${SITE}/versions`;
}

/** releaseUrl as an inline script for the static /release/ page, which reads ?id= in the browser. */
export const releaseRedirectScript =
  `location.replace(${JSON.stringify(SITE)} + ((m) => m ? '/v/desktop/' + m[1] : '/versions')(${RELEASE_ID}.exec(new URLSearchParams(location.search).get('id') || '')));`;
