const form = document.querySelector('#boat-form');
const fromSelect = document.querySelector('#from');
const toSelect = document.querySelector('#to');
const results = document.querySelector('#results');

let networkData;

async function loadNetwork() {
  try {
    const response = await fetch('./data/network.json');
    if (!response.ok) {
      throw new Error(`Could not load network.json (${response.status}).`);
    }

    networkData = await response.json();
    fillJettyLists(networkData.jetties);
  } catch (error) {
    results.innerHTML = '';
    const message = document.createElement('p');
    message.className = 'message error';
    message.textContent =
      'The boat data could not be loaded. Run the project using a local web server and try again.';
    results.append(message);
    console.error(error);
  }
}

function fillJettyLists(jetties) {
  for (const jetty of jetties) {
    for (const select of [fromSelect, toSelect]) {
      const option = document.createElement('option');
      option.value = jetty.code;
      option.textContent = jetty.name;
      select.append(option);
    }
  }
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function findDirectBoats(fromCode, toCode) {
  const routeNames = new Map(
    networkData.routes.map((route) => [route.id, route.name]),
  );
  const serviceLabels = new Map(
    networkData.services.map((service) => [service.id, service.label]),
  );
  const matches = [];

  for (const trip of networkData.trips) {
    const fromIndex = trip.stops.findIndex((stop) => stop.jetty === fromCode);
    const toIndex = trip.stops.findIndex((stop) => stop.jetty === toCode);

    // The destination must appear after the starting jetty on the same trip.
    if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) {
      continue;
    }

    const departure = trip.stops[fromIndex].dep;
    const arrival = trip.stops[toIndex].arr;

    // A boat cannot be boarded at its final stop or left at its first stop.
    if (departure === null || arrival === null) {
      continue;
    }

    matches.push({
      tripId: trip.id,
      departure,
      arrival,
      route: routeNames.get(trip.route) || trip.route,
      days: serviceLabels.get(trip.service) || 'Operating days not listed',
    });
  }

  return matches.sort(
    (a, b) => timeToMinutes(a.departure) - timeToMinutes(b.departure),
  );
}

function showResults(fromCode, toCode) {
  results.innerHTML = '';

  if (fromCode === toCode) {
    const message = document.createElement('p');
    message.className = 'message';
    message.textContent =
      'Your starting point and destination are the same. Please choose two different jetties.';
    results.append(message);
    return;
  }

  const boats = findDirectBoats(fromCode, toCode);

  if (boats.length === 0) {
    const message = document.createElement('p');
    message.className = 'message';
    message.textContent = 'There is no direct boat between these two jetties.';
    results.append(message);
    return;
  }

  const heading = document.createElement('h2');
  heading.textContent = `${boats.length} direct boat${boats.length === 1 ? '' : 's'} found`;
  results.append(heading);

  for (const boat of boats) {
    const card = document.createElement('article');
    card.className = 'boat-card';

    const routeHeading = document.createElement('h3');
    routeHeading.textContent = boat.route;

    const times = document.createElement('p');
    times.className = 'times';
    times.textContent = `${boat.departure} → ${boat.arrival}`;

    const days = document.createElement('p');
    days.textContent = `Operating days: ${boat.days}`;

    const id = document.createElement('p');
    id.className = 'trip-id';
    id.textContent = `Trip: ${boat.tripId}`;

    card.append(routeHeading, times, days, id);
    results.append(card);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!networkData) return;
  showResults(fromSelect.value, toSelect.value);
});

loadNetwork();
