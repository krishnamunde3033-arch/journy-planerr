# Task 3: Journey Planner in JavaScript

A small, mobile-friendly direct-boat finder using the supplied fictional Nadipaar Ferries timetable.

## Run locally

Open this folder in a terminal and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/` in your browser. The page loads `data/network.json` with `fetch()`, so do not open `index.html` directly as a `file://` URL.

## How it works

The program loads the jetty and trip information from `data/network.json` using JavaScript's `fetch()` function. It fills the From and To dropdown lists with the jetty names and codes from the file. When the user clicks Show boats, the program checks every trip in the timetable. It finds the positions of the selected starting jetty and destination jetty in each trip's stops. A trip is a direct boat only when both jetties are present and the starting jetty comes before the destination. The program reads the departure time from the starting stop and the arrival time from the destination stop, then adds the route name and operating-day label. Finally, it sorts matching boats by departure time and displays them, or explains when the places are the same or no direct boat is available.

## Publish with GitHub Pages

1. Create a public GitHub repository.
2. Upload the contents of this `starter` folder to the repository's root (so `index.html` is at the top level).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site and open the URL shown in the Pages settings.
