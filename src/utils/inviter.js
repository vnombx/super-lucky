/** 从 URL 解析邀请人（支持 inviter= / address=，含 hash 路由） */
const INVITER_PARAM_RE = /(?:inviter|address)=(0x[a-fA-F0-9]{40})/i;

export function parseInviterFromUrl(href = location.href) {
  const candidates = [href, location.search, location.hash];
  for (const part of candidates) {
    const match = part.match(INVITER_PARAM_RE);
    if (match) {
      return match[1].toLowerCase();
    }
  }
  return "";
}

/** 应用启动前同步写入 localStorage（不依赖 Vue，避免竞态） */
export function bootstrapInviterFromUrl() {
  const fromUrl = parseInviterFromUrl();
  if (!fromUrl) {
    return "";
  }
  try {
    const raw = localStorage.getItem("userInfo");
    let parsed = {};
    if (raw && raw !== "undefined" && raw !== "null") {
      parsed = JSON.parse(raw);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      parsed = {};
    }
    if (parsed.inviter !== fromUrl) {
      parsed.inviter = fromUrl;
      localStorage.setItem("userInfo", JSON.stringify(parsed));
    }
  } catch (e) {
    console.error("bootstrapInviterFromUrl failed:", e);
  }
  return fromUrl;
}

export function readStoredInviter() {
  try {
    const raw = localStorage.getItem("userInfo");
    if (raw && raw !== "undefined" && raw !== "null") {
      const parsed = JSON.parse(raw);
      if (parsed?.inviter) {
        return String(parsed.inviter).toLowerCase();
      }
    }
  } catch {
    /* ignore */
  }
  return parseInviterFromUrl();
}

/** 若 URL 带邀请参数则写入 userInfo.inviter */
export async function persistInviterFromUrl(setLocalDataAsync, href = location.href) {
  const fromUrl = parseInviterFromUrl(href);
  if (fromUrl) {
    await setLocalDataAsync("inviter", fromUrl);
    return fromUrl;
  }
  return readStoredInviter();
}
