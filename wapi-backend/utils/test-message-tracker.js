// Test Message Status Tracker
const testMessageTracker = new Map();

export const registerTestMessage = (wamid) => {
  if (!wamid) return;
  testMessageTracker.set(wamid, {
    status: 'pending',
    timestamp: Date.now()
  });

  // Auto clean up after 2 minutes
  setTimeout(() => {
    testMessageTracker.delete(wamid);
  }, 120000);
};

export const updateTestMessageStatus = (wamid, status, errorDetails = null) => {
  if (!wamid) return;
  const existing = testMessageTracker.get(wamid) || {};
  testMessageTracker.set(wamid, {
    ...existing,
    status,
    errorDetails: errorDetails || existing.errorDetails,
    updatedAt: Date.now()
  });
};

export const waitForTestMessageStatus = async (wamid, timeoutMs = 3500) => {
  if (!wamid) return { status: 'unknown' };
  const startTime = Date.now();
  while (Date.now() - startTime < timeoutMs) {
    const entry = testMessageTracker.get(wamid);
    if (entry && (entry.status === 'delivered' || entry.status === 'failed')) {
      return entry;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return testMessageTracker.get(wamid) || { status: 'sent' };
};

export default {
  registerTestMessage,
  updateTestMessageStatus,
  waitForTestMessageStatus
};
