const PREFIX = "pedeai-last-order:";

export function setLastOrder(slug: string, token: string) {
  try {
    localStorage.setItem(`${PREFIX}${slug}`, token);
  } catch {
    // localStorage indisponível (modo privado, etc.) — não bloqueia o fluxo.
  }
}

export function getLastOrder(slug: string): string | null {
  try {
    return localStorage.getItem(`${PREFIX}${slug}`);
  } catch {
    return null;
  }
}
