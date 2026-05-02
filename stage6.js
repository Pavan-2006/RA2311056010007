const axios = require("axios");
const { MinPriorityQueue } = require("@datastructures-js/priority-queue");

// 🔑 PUT YOUR TOKEN HERE
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJtczQ0NTlAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwMDYyMiwiaWF0IjoxNzc3Njk5NzIyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiZmU0OGI0NTQtZDEzMS00ZTUwLTk1YzUtMWNlNWZlMTU4MjEwIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2FtYXlhbWFudGh1bGEgbW9oYW5hIHJhdG5hIHNyaSBwYXZhbiIsInN1YiI6ImYwMGJhNGFkLWFmNDQtNDE1My04NzFmLWI2NzI5OGI0OGI5YiJ9LCJlbWFpbCI6Im1zNDQ1OUBzcm1pc3QuZWR1LmluIiwibmFtZSI6InNhbWF5YW1hbnRodWxhIG1vaGFuYSByYXRuYSBzcmkgcGF2YW4iLCJyb2xsTm8iOiJyYTIzMTEwNTYwMTAwMDciLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJmMDBiYTRhZC1hZjQ0LTQxNTMtODcxZi1iNjcyOThiNDhiOWIiLCJjbGllbnRTZWNyZXQiOiJOdXBoS2pzY1RXQnlTcHNXIn0.Kh1IfAhTBBHzc8EPCvVCCghmkm56MBSAsZm2hKmn0Bc";
// API
const API_URL = "http://20.207.122.201/evaluation-service/notifications";

// Priority weights
const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

// Fetch notifications
async function fetchNotifications() {
  try {
    const res = await axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    });
    return res.data.notifications;
  } catch (err) {
    console.error("API Error:", err.message);
    return [];
  }
}

// Calculate priority
function getPriority(n) {
  const weight = TYPE_WEIGHT[n.Type] || 0;
  const time = new Date(n.Timestamp).getTime();
  return weight * 1e12 + time;
}

// Main logic
async function getTop10() {
  const data = await fetchNotifications();

const pq = new MinPriorityQueue((x) => x.priority);

  for (let n of data) {
    const item = {
      ...n,
      priority: getPriority(n),
    };

    pq.enqueue(item);

    if (pq.size() > 10) {
      pq.dequeue();
    }
  }

  const result = pq.toArray().map(x => x.element)
    .sort((a, b) => b.priority - a.priority);

  return result;
}

// Run
(async () => {
  const top = await getTop10();

  console.log("\n🔥 TOP 10 NOTIFICATIONS:\n");

  top.forEach((n, i) => {
    console.log(`${i + 1}. [${n.Type}] ${n.Message} | ${n.Timestamp}`);
  });
})();