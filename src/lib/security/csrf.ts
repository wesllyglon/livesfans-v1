/**
 * Verifica proteção CSRF básica comparando Origin/Referer com o Host esperado em mutações.
 */
export function isTrustedMutationOrigin(params: {
  originHeader: string | null;
  hostHeader: string | null;
}): boolean {
  if (!params.originHeader) {
    // Requisições server-to-server ou webhooks sem Origin são tratadas por assinatura dedicada
    return true;
  }

  if (!params.hostHeader) return false;

  try {
    const originUrl = new URL(params.originHeader);
    return originUrl.host.toLowerCase() === params.hostHeader.toLowerCase();
  } catch {
    return false;
  }
}
