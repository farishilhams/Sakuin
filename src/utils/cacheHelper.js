/**
 * Helper cache lokal berbasis localStorage (SWR: Stale-While-Revalidate)
 * Memungkinkan seluruh halaman langsung tampil seketika tanpa menunggu skeleton/spinner loading
 * saat halaman di-refresh atau tab browser dibuka kembali, lalu menyinkronkan data terbaru di latar belakang.
 */

const CACHE_PREFIX = "sakuin_cache_";

export function getStoredUserId() {
   try {
      const raw = localStorage.getItem("user");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?._id || parsed?.id || null;
   } catch {
      return null;
   }
}

export function getCache(section, userId = getStoredUserId()) {
   if (!section || !userId) return null;
   try {
      const raw = localStorage.getItem(`${CACHE_PREFIX}${section}_${userId}`);
      if (!raw) return null;
      return JSON.parse(raw);
   } catch {
      return null;
   }
}

export function setCache(section, userId, data) {
   const uid = userId || getStoredUserId();
   if (!section || !uid) return;
   try {
      localStorage.setItem(`${CACHE_PREFIX}${section}_${uid}`, JSON.stringify(data));
   } catch (err) {
      console.warn("Gagal menyimpan cache lokal:", err);
   }
}

export function clearUserCaches() {
   try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
         const k = localStorage.key(i);
         if (k && k.startsWith(CACHE_PREFIX)) {
            keysToRemove.push(k);
         }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
   } catch {
      // ignore storage access issues
   }
}
