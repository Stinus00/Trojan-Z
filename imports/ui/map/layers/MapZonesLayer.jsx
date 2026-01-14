import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from "react-dom/client";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import * as turf from "@turf/turf";
import {ZONECOLOR, ZONETYPE} from "../../../api/zones/enums";
import ZoneActionModal from "./popups/ZoneActionModal";
import _ from "lodash";

// import '/imports/styling/PopupStyle.css'

function MapZonesLayer({mapRef, zones, coordinates, markerCoordinates, isAdmin}) {
  const [isZonesLoaded, setIsZonesLoaded] = useState(false);
  const [geoJson, setGeoJson] = useState([])

  const map = mapRef.current

  const zoneFeatureCollection = (zones) => {
    let featureList = []

    for (const id in zones) {

      const zone = zones[id]
      const center = zone.lnglat.coordinates;
      const options = {steps: 30, units: "meters", properties: {type: zone.type, name: zone.name, zone}};
      const circle = turf.circle(center, zone.size, options);

      featureList.push(circle)
    }

    return turf.featureCollection(featureList)
  };

  const createMapData = (geojson) => {
    // mapRef.current.on('load', function() {
      map.addSource('zones', {
        type: 'geojson',
        generateId: true,
        data: geojson
      });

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

      console.log('Zones Layers Added');
    // })
    map.on('click', (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['disinfection', 'resupply', 'drop-off']
      });

      setIsZonesLoaded(true)
    })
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

      setGeoJson(geojson)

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

  function checkPointInZones() {
    if(!mapRef.current)
      return
    const features = map.queryRenderedFeatures({
      layers: ['disinfection', 'resupply', 'drop-off'] });
    if(geoJson)
    {
      for (const key in features) {
        const feature = features[key]

        let inside

        console.log('admin', isAdmin);

        if(isAdmin)
          inside = turf.booleanPointInPolygon(markerCoordinates, feature)
        else
          inside = turf.booleanPointInPolygon(coordinates, feature);

        if (inside) {
          map.setFeatureState(
              { source: 'zones', id: feature.id },
              { active: true }
          );
        }
        else {
          map.setFeatureState(
              { source: 'zones', id: feature.id },
              { active: false }
          )
        }
      }
    }
    return null;
  }

  useEffect(() => {
    checkPointInZones()
  }, [coordinates, markerCoordinates]);

  return null;
}

export default MapZonesLayer;