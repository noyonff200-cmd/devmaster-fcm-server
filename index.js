
const admin = require("firebase-admin");

const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_ACCOUNT
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.DATABASE_URL
});

async function sendNotification() {
  const snapshot = await admin
    .database()
    .ref("Notifications")
    .orderByChild("sent")
    .equalTo(false)
    .once("value");

  if (!snapshot.exists()) {
    console.log("No new notifications");
    return;
  }

  const updates = {};

  for (const [id, item] of Object.entries(snapshot.val())) {
    const message = {
      topic: "all_users",
      notification: {
        title: item.title || "Notice",
        body: item.body || ""
      }
    };

    await admin.messaging().send(message);
    updates[`Notifications/${id}/sent`] = true;
    console.log("Sent:", id);
  }

  await admin.database().ref().update(updates);
}

sendNotification().catch(error => {
  console.error(error);
  process.exit(1);
});
