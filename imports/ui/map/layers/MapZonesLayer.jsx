import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from "react-dom/client";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import * as turf from "@turf/turf";
import {ZONECOLOR, ZONETYPE} from "../../../api/zones/enums";
import ZoneActionModal from "./popups/ZoneActionModal";

// import '/imports/styling/PopupStyle.css'

function MapZonesLayer({mapRef, zones, setClickedZone}) {
  const [isZonesLoaded, setIsZonesLoaded] = useState(false);

  const popupLockedRef = useRef(null);
  const clickedFeatureIdRef = useRef(null);

  const map = mapRef.current

  const zoneFeatureCollection = (zones) => {
    let featureList = []

    for (const id in zones) {

      const zone = zones[id]
      const center = zone.lnglat.coordinates;
      const options = {steps: 30, units: "meters", properties: {type: zone.type, zone}};
      const circle = turf.circle(center, zone.size, options);

      featureList.push(circle)
    }

    return turf.featureCollection(featureList)
  };

  const createMapData = (geojson) => {

    map.addSource('zones', {
      type: 'geojson',
      generateId: true,
      data: geojson
    });

    console.log(map.getSource('zones')._options.data);

    mapRef.current.addLayer({
      id: 'outline',
      type: 'line',
      slot: 'middle',
      source: 'zones',
      layout: {},
      paint: {
        'line-color':
            ['match',
              ['get', 'type'],
              ZONETYPE.NONE, ZONECOLOR.NONE,
              ZONETYPE.DISINFECTION, ZONECOLOR.DISINFECTION,
              ZONETYPE.RESUPPLY, ZONECOLOR.RESUPPLY,
              ZONETYPE.DROPOFF, ZONECOLOR.DROPOFF,
              '#fff']
        ,
        'line-width': 2
      }
    });

    mapRef.current.addLayer({
      id: 'disinfection',
      type: 'fill',
      slot: 'top',
      source: 'zones',
      layout: {},
      filter: ['==', ['get', 'type'], ZONETYPE.DISINFECTION],
      paint: {
        'fill-color': ZONECOLOR.DISINFECTION,
        'fill-opacity': 0.5
      }
    });
    map.addLayer({
      id: 'drop-off',
      type: 'fill',
      slot: 'top',
      source: 'zones',
      filter: ['==', ['get', 'type'], ZONETYPE.DROPOFF],
      paint: {
        'fill-color': ZONECOLOR.DROPOFF,
        'fill-opacity': 0.5
      }
    });
    map.addLayer({
      id: 'resupply',
      type: 'fill',
      slot: 'top',
      source: 'zones',
      filter: ['==', ['get', 'type'], ZONETYPE.RESUPPLY],
      paint: {
        'fill-color': ZONECOLOR.RESUPPLY,
        'fill-opacity': 0.5
      }
    });

    console.log('Layers Added');

    // const popup = new mapboxgl.Popup({
    //   closeButton: false,
    //   closeOnClick: false
    // });

    map.on('mouseenter', ['disinfection', 'resupply', 'drop-off'], (e) => {
      map.getCanvas().style.cursor = 'pointer';
    });

    console.log('Interaction Added MouseEnter');

    map.on('mouseleave', ['disinfection', 'resupply', 'drop-off'], (e) => {
      map.getCanvas().style.cursor = 'grab'
    });

    console.log('Interaction Added MouseLeave');

    map.on('click', ['disinfection', 'resupply', 'drop-off'], (e) => {
      const feature = e.features ? e.features[0] : null;
      if (!feature) return;

      const featureId = feature.id;

      clickedFeatureIdRef.current = featureId;

        let polygon = turf.polygon(feature.geometry.coordinates)
        let centroid = turf.centroid(polygon)

        const coordinates = centroid.geometry.coordinates.slice();
        // const _id = feature.properties._id;
        // const username = feature.properties.username;
        const type = feature.properties.type;

        // const popupDom = document.createElement("div")
        // const root = createRoot(popupDom);
        // root.render(getPopupHTML('test', coordinates, type, feature.properties.zone));

        openModal(feature.properties.zone)

        // popup
        //     .setLngLat(coordinates)
        //     .setDOMContent(popupDom)
        //     .addTo(map);

      map.setFeatureState(
          {source: 'zones', id: featureId},
      );

      console.log(feature)
    });

    console.log('Interaction Added MouseClick Zone');

    map.on('click', (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['disinfection', 'resupply', 'drop-off']
      });

      if (features.length === 0) {
        // popup.remove();
        // popupLockedRef.current = null;
      }

      setIsZonesLoaded(true)
    })
  }

  const openModal = (zone) => {
    setClickedZone(zone)
  }

  const updateMapData = (geojson) => {
    console.log(geojson)
    map.getSource('zones').setData(geojson);
  }

  useEffect(() => {

    console.log(map);

    console.log('Check Zones Data', zones);

    let geojson
    if(zones)
    {
      geojson = zoneFeatureCollection(zones);

      if(map == null) return;

      if (map.getSource('zones')) {
        console.log('Zones source already exists, skipping');
        updateMapData(geojson);
      }
      else if (!map.getSource('zones')) {
        console.log(`Zones source doesn't exists, setData`);
        createMapData(geojson);
      }
    }
  }, [zones, isZonesLoaded]);

  return null;
}

export default MapZonesLayer;