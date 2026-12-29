// planner.js - journey planner.
import { toMinutes, fromMinutes } from './time.js';
import { activeServices, isCancelled, isJettyClosed } from './calendar.js';

export function legFare(fares, routeId, stopsTravelled, departHHMM) {
  const r = fares.routes[routeId];
  if (!r) return 0;
  let amount =
    r.type === 'flat'
      ? r.adult
      : (r.adult[Math.max(0, stopsTravelled - 1)] ??
        r.adult[r.adult.length - 1] ??
        0);
  if (toMinutes(departHHMM) >= toMinutes(fares.night_surcharge.from))
    amount += fares.night_surcharge.adult;
  return amount;
}

export function planJourney(data, query) {
  const { network, alerts, fares } = data;
  const { from, to, date, time } = query || {};
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date || '') &&
    (() => {
      const [y, m, d] = date.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
      );
    })();
  if (!validDate || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || ''))
    return { found: false, reason: 'bad-query' };
  const codes = new Set(network.jetties.map((j) => j.code));
  if (!codes.has(from) || !codes.has(to))
    return { found: false, reason: 'unknown-jetty' };
  if (from === to) return { found: false, reason: 'same-jetty' };
  if (date < network.valid_from || date > network.valid_to)
    return { found: false, reason: 'outside-timetable' };
  if (isJettyClosed(alerts, from, date) || isJettyClosed(alerts, to, date))
    return { found: false, reason: 'jetty-closed' };
  const services = activeServices(network, date);
  const trips = network.trips.filter(
    (t) => services.has(t.service) && !isCancelled(alerts, t.id, date),
  );
  const boardable = trips.some((t) =>
    t.stops.some((s, i) => s.jetty === from && i < t.stops.length - 1 && s.dep),
  );
  if (!boardable) return { found: false, reason: 'no-service' };
  const minChange = Object.fromEntries(
    network.jetties.map((j) => [j.code, j.min_change_min]),
  );
  let best = null;
  const startMin = toMinutes(time);
  function consider(legs) {
    const last = legs[legs.length - 1];
    const candidate = {
      found: true,
      depart: legs[0].depart,
      arrive: last.arrive,
      changes: legs.length - 1,
      fare: legs.reduce(
        (s, l) => s + legFare(fares, l.route, l.stopsTravelled, l.depart),
        0,
      ),
      legs: legs.map(({ stopsTravelled, ...l }) => l),
    };
    const key = legs.map((l) => l.trip).join('+');
    const bestKey = best ? best.legs.map((l) => l.trip).join('+') : '';
    if (
      !best ||
      toMinutes(candidate.arrive) < toMinutes(best.arrive) ||
      (candidate.arrive === best.arrive && candidate.changes < best.changes) ||
      (candidate.arrive === best.arrive &&
        candidate.changes === best.changes &&
        toMinutes(candidate.depart) > toMinutes(best.depart)) ||
      (candidate.arrive === best.arrive &&
        candidate.changes === best.changes &&
        candidate.depart === best.depart &&
        key < bestKey)
    )
      best = candidate;
  }
  function search(jetty, earliest, visited, legs) {
    if (legs.length >= 3) return;
    for (const trip of trips) {
      for (let i = 0; i < trip.stops.length - 1; i++) {
        const a = trip.stops[i];
        if (
          a.jetty !== jetty ||
          !a.dep ||
          toMinutes(a.dep) < earliest ||
          isJettyClosed(alerts, jetty, date)
        )
          continue;
        for (let j = i + 1; j < trip.stops.length; j++) {
          const b = trip.stops[j];
          if (
            !b.arr ||
            visited.has(b.jetty) ||
            isJettyClosed(alerts, b.jetty, date)
          )
            continue;
          const leg = {
            trip: trip.id,
            route: trip.route,
            from: jetty,
            to: b.jetty,
            depart: a.dep,
            arrive: b.arr,
            stopsTravelled: j - i,
          };
          const next = [...legs, leg];
          if (b.jetty === to) consider(next);
          else if (next.length < 3)
            search(
              b.jetty,
              toMinutes(b.arr) + (minChange[b.jetty] ?? 5),
              new Set([...visited, b.jetty]),
              next,
            );
        }
      }
    }
  }
  search(from, startMin, new Set([from]), []);
  return best || { found: false, reason: 'no-more-today' };
}
