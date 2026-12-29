// calendar.js - service and alert rules.
export function weekdayIndex(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}
export function activeServices(network, dateStr) {
  const i = weekdayIndex(dateStr);
  const active = new Set((network.services || []).filter(s => s.days[i] === 1).map(s => s.id));
  const ex = (network.service_exceptions || []).find(x => x.date === dateStr);
  if (ex) {
    for (const id of ex.remove || []) active.delete(id);
    for (const id of ex.add || []) active.add(id);
  }
  return active;
}
export function isCancelled(alerts, tripId, dateStr) {
  return ((alerts && alerts.alerts) || alerts || []).some(a => a.type === 'cancellation' && (a.trip_ids || []).includes(tripId) && (a.dates || []).includes(dateStr));
}
export function isJettyClosed(alerts, jettyCode, dateStr) {
  return ((alerts && alerts.alerts) || alerts || []).some(a => a.type === 'jetty_closed' && a.jetty === jettyCode && dateStr >= a.from && dateStr <= a.to);
}
