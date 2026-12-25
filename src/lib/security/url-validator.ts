import net from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  if (normalized.startsWith("fe80:")) return true; // link-local
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA
  if (normalized.startsWith("::ffff:")) {
    const v4 = normalized.replace("::ffff:", "");
    if (net.isIPv4(v4)) return isPrivateIpv4(v4);
  }
  return false;
}

/**
 * Valida URL externa de streaming/capa contra SSRF, protocolos inseguros e alvos internos.
 */
export function validateSafeExternalUrl(rawUrl: string): {
  valid: boolean;
  reason?: string;
} {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, reason: "URL malformada." };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      reason: "Apenas URLs HTTPS autorizadas são permitidas.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      reason: "Credenciais embutidas na URL não são permitidas.",
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!hostname) {
    return { valid: false, reason: "Hostname ausente." };
  }

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    return {
      valid: false,
      reason: "Endereços internos ou locais são bloqueados (anti-SSRF).",
    };
  }

  const ipType = net.isIP(hostname);
  if (ipType === 4 && isPrivateIpv4(hostname)) {
    return {
      valid: false,
      reason: "Endereços IP privados ou reservados são bloqueados (anti-SSRF).",
    };
  }

  if (ipType === 6 && isPrivateIpv6(hostname)) {
    return {
      valid: false,
      reason: "Endereços IPv6 privados ou loopback são bloqueados (anti-SSRF).",
    };
  }

  return { valid: true };
}
