const MAX_LOGS = 200;
const logBuffer = [];

export function klog(event, data) {
  const entry = {
    t: Date.now(),
    event: String(event || 'event'),
    data: data === undefined ? null : data
  };
  logBuffer.push(entry);
  if (logBuffer.length > MAX_LOGS) {
    logBuffer.shift();
  }
  return entry;
}

export function getKlogEntries() {
  return logBuffer.slice();
}
