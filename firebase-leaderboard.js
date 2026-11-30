(() => {
  const MODES = ["speedrun", "survival", "orbital", "gravity"];
  const config = window.KRYPTON_FIREBASE_CONFIG;
  const ready = !!(window.firebase && config && config.apiKey && config.apiKey !== "PASTE_API_KEY" && config.projectId && config.projectId !== "YOUR_PROJECT_ID");
  let db = null;
  if (ready) {
    try {
      if (!firebase.apps.length) firebase.initializeApp(config);
      db = firebase.firestore();
    } catch (error) {
      console.error("Firebase initialization failed:", error);
    }
  }
  function docId(entry) {
    const raw = `${String(entry.name).trim().toLocaleLowerCase("vi-VN")}|${String(entry.className).trim().toLocaleLowerCase("vi-VN")}`;
    return encodeURIComponent(raw).replaceAll(".", "%2E");
  }
  function subscribe(mode, onChange, onError) {
    if (!db || !MODES.includes(mode)) return () => {};
    return db.collection("leaderboards").doc(mode).collection("entries")
      .orderBy("value", mode === "speedrun" ? "asc" : "desc")
      .limit(20)
      .onSnapshot((snapshot) => onChange(snapshot.docs.map((doc) => doc.data())), onError);
  }
  async function submit(mode, entry) {
    if (!db || !MODES.includes(mode)) return false;
    const ref = db.collection("leaderboards").doc(mode).collection("entries").doc(docId(entry));
    await db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);
      const old = snapshot.exists ? snapshot.data() : null;
      const better = !old || (mode === "speedrun" ? Number(entry.value) < Number(old.value) : Number(entry.value) > Number(old.value));
      if (!better) return;
      tx.set(ref, {
        name: String(entry.name).slice(0, 40),
        className: String(entry.className).slice(0, 20),
        value: Number(entry.value),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });
    return true;
  }
  window.KryptonLeaderboard = { enabled: !!db, subscribe, submit };
  if (!db) console.warn("Firebase chưa được cấu hình. Leaderboard hiện chỉ lưu trên thiết bị này.");
})();
