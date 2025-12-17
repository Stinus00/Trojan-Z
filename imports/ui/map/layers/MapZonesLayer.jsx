import {useEffect, useRef, useState} from 'react';

import 'mapbox-gl/dist/mapbox-gl.css';
import * as turf from "@turf/turf";
import {ZONECOLOR, ZONETYPE} from "../../../api/zones/enums";

// import '/imports/styling/PopupStyle.css'

function MapZonesLayer({mapRef, zones}) {
  const [isZonesLoaded, setIsZonesLoaded] = useState(false);

  const popupLockedRef = useRef(null);
  const hoveredFeatureIdRef = useRef(null);

  const map = mapRef.current

  const zoneFeatureCollection = (zones) => {
    let featureList = []

    for (const id in zones) {

      const zone = zones[id]
      const center = zone.lnglat.coordinates;
      const options = {steps: 30, units: "meters", properties: {type: zone.type}};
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
    //
    // map.on('mouseenter', 'players', (e) => {
    //   map.getCanvas().style.cursor = 'pointer';
    //
    //   const feature = e.features ? e.features[0] : null;
    //   if (!feature) return;
    //
    //   const featureId = feature.id;
    //
    //   hoveredFeatureIdRef.current = featureId;
    //
    //   map.setFeatureState(
    //       { source: 'players', id: featureId },
    //       { hover: true }
    //   );
    //
    //   const coordinates = feature.geometry.coordinates.slice();
    //   const _id = feature.properties._id;
    //   const username = feature.properties.username;
    //   const team = feature.properties.team;
    //
    //   popup
    //       .setLngLat(coordinates)
    //       .setHTML(getPopupHTML(_id, username, team))
    //       .addTo(map);
    // });
    //
    // console.log('Interaction Added MouseEnter');
    //
    // map.on('mouseleave', 'players', (e) => {
    //   map.getCanvas().style.cursor = '';
    //
    //   const hoveredFeatureId = hoveredFeatureIdRef.current
    //
    //   map.setFeatureState(
    //       { source: 'players', id: hoveredFeatureId },
    //       { hover: false }
    //   );
    //
    //   if (popupLockedRef.current !== hoveredFeatureId) {
    //     popup.remove();
    //     popupLockedRef.current = null;
    //   }
    //
    //   hoveredFeatureIdRef.current = null
    // });
    //
    // console.log('Interaction Added MouseLeave');
    //
    // map.on('click', 'players', (e) => {
    //   const feature = e.features ? e.features[0] : null;
    //   if (!feature) return;
    //
    //   const clickedId = feature.id;
    //
    //   if (popupLockedRef.current !== null) {
    //     map.setFeatureState(
    //         { source: 'players', id: popupLockedRef.current },
    //         { selected: false }
    //     );
    //   }
    //
    //   popupLockedRef.current = clickedId;
    //
    //   map.setFeatureState(
    //       { source: 'players', id: clickedId },
    //       { selected: true }
    //   );
    //
    //   const coordinates = feature.geometry.coordinates.slice();
    //   const username = feature.properties.username;
    //   const team = feature.properties.team;
    //   const playerId = feature.properties._id;
    //   const roundId = feature.properties.roundId;
    //
    //   console.warn(roundId)
    //
    //   setTimeout(() => {
    //     const challengeBtn = document.getElementById('challenge-player-btn');
    //     if (challengeBtn) {
    //       console.log('Challenge Button ', challengeBtn);
    //       challengeBtn.addEventListener('click', () => {
    //         Meteor.call('challengePlayer', {roundId, targetId: playerId}, (err, res) => {
    //           if (err) {
    //             alert(`Challenge failed: ${err.reason}`);
    //           } else {
    //             alert(`Challenge sent to ${username}!`);
    //           }
    //         });
    //       });
    //     }
    //   }, 100);
    // });
    //
    // console.log('Interaction Added MouseClick');
    //
    // map.on('click', (e) => {
    //   const features = map.queryRenderedFeatures(e.point, {
    //     layers: ['players']
    //   });
    //
    //   if (features.length === 0 && popupLockedRef.current !== null) {
    //     popup.remove();
    //     popupLockedRef.current = null;
    //   }
    // });
    //
    //
    // console.log('Interaction Added MouseClick Map');

    setIsZonesLoaded(true)
  }

  // const getPopupHTML = (_id, username, team) => {
  //   if(_id === Meteor.userId()
  //       // || team === TEAMS.ZOMBIE || userInfo.team === TEAMS.SURVIVOR
  //   ) {
  //     return `<p><strong>${username}</strong></p>
  //             <p>${team}</p>`
  //   }
  //
  //   return `<p><strong>${username}</strong></p>
  //           <p>${team}</p>
  //           <button id="challenge-player-btn" class="challengeButton">Start Chase</button>`
  // }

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