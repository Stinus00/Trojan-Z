Fork and clone the project onto your device.
Once cloned onto your device use "meteor npm i" to install all dependencies needed for the project.

This project requires a Mapbox key.
To insert this Mapbox key create a new file in root called "settings.json", and insert the code below, replacing "YOUR_MAPBOX_KEY" with your mapbox key.

{
  "public": {
    "mapbox_key": "YOUR_MAPBOX_KEY"
  }
}

Run the application using "npm run settings"
