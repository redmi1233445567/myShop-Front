const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export async function apiRequest(path, options = {}) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE}${cleanPath}`;
  const timeoutMs = options.timeoutMs ?? 20000;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
      signal: options.signal || controller.signal,
      ...options,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === "AbortError") {
      throw new Error(`انتهت مهلة الاتصال بالسيرفر (${url})`);
    }
    throw new Error(`تعذر الوصول إلى السيرفر (${url}): ${err?.message || err}`);
  } finally {
    clearTimeout(timer);
  }

  const rawText = await res.text();
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { message: rawText.slice(0, 200) };
    }
  }

  if (!res.ok) {
    throw new Error(
      data.message || `خطأ HTTP ${res.status} من السيرفر (${url})`
    );
  }

  return data;
}
