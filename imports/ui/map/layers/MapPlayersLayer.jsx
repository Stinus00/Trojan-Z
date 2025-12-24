import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

import 'mapbox-gl/dist/mapbox-gl.css';
import {TEAMS, TEAMCOLORS} from "../../../api/battles/enums";
// import '/imports/styling/PopupStyle.css'

function MapPlayersLayer({mapRef, players}) {
  const [isPlayersLoaded, setPlayersLoaded] = useState(false);

  const popupLockedRef = useRef(null);
  const hoveredFeatureIdRef = useRef(null);

  const map = mapRef.current

  const playerGeoJson = (players) => ({
    type: 'FeatureCollection',
    features: players.map(player => ({
      type: 'Feature',
      id: player._id,
      geometry: player.lnglat,
      properties: {
        _id: player._id,
        username: player.username,
        team: player.team,
        radius: player.radius,
      }
    }))
  });

  const createMapData = (geojson) => {

    map.addSource('players', {
      type: 'geojson',
      generateId: true,
      data: geojson
    });

    console.log(map.getSource('players')._options.data);

    const normalTriangle = createTrianglePNG(64, TEAMCOLORS.ZOMBIE);

    const hoverTriangle = createTrianglePNG(64, TEAMCOLORS.ZOMBIE, '#f00');

    map.loadImage(
        normalTriangle,
        (err, image) => {
        if (err) throw err;
          map.addImage("triangle-marker", image);
    });

    map.loadImage(
        hoverTriangle,
        (err, image) => {
        if (err) throw err;
          map.addImage("triangle-marker-hover", image);
    });

    console.log("add triangle image");

    map.addLayer({
      id: 'survivors',
      type: 'circle',
      slot: 'top',
      source: 'players',
      filter: ['==', ['get', 'team'], TEAMS.SURVIVOR],
      paint: {
        'circle-color': TEAMCOLORS.SURVIVOR,     // blue
        'circle-radius': 8,
        'circle-stroke-width': 6,
        'circle-stroke-color': [
          'case',
          ['boolean', ['feature-state', 'hover'], false],
          '#f00',   // red stroke when hovered
          '#fff'    // white stroke otherwise
        ],
      }
    });

    map.addLayer({
      id: 'zombies',
      type: 'symbol',
      slot: 'top',
      source: 'players',
      filter: ['==', ['get', 'team'], TEAMS.ZOMBIE],
      layout: {
        "icon-image": "triangle-marker",
        'icon-size': 0.4,
        'icon-allow-overlap': true
      }
    });

    console.log('Layers Added');

    map.on('mouseenter', 'zombies', (e) => {
      map.getCanvas().style.cursor = 'pointer';

      map.setLayoutProperty('zombies', 'icon-image', 'triangle-marker-hover');
    });

    console.log('Mouse Enter Added')

    map.on('mouseleave', 'zombies', () => {
      map.getCanvas().style.cursor = '';

      map.setLayoutProperty('zombies', 'icon-image', 'triangle-marker');
    });

    console.log('Mouse Leave Added')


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
    // console.log('Interaction Added MouseClick Map');

    setPlayersLoaded(true)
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
    map.getSource('players').setData(geojson);
    map.moveLayer('survivors')
    map.moveLayer('zombies')
  }

  useEffect(() => {

    console.log(map);

    console.log('Check Players Data', players);

    let geojson
    if(isPlayersLoaded && players)
      geojson = playerGeoJson(players);

    if(map == null) return;

    if (map.getSource('players')) {
      console.log('Player source already exists, skipping');
      updateMapData(geojson);
    }
    else if (!map.getSource('players')) {
      console.log(`Player source doesn't exists, setData`);
      createMapData(geojson);
    }

  }, [players, isPlayersLoaded]);

  return null;
};

function createTrianglePNG(
    size = 64,
    color = TEAMCOLORS.ZOMBIE,
    strokecolor = '#fff',
    strokewidth = 8,
) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = color;

  const h = (Math.sqrt(3) / 2) * size;  // height of triangle

  const centerX = size / 2;
  const topY = (size - h) / 2;
  const bottomY = topY + h;

  const leftX = centerX - (size / 2);
  const rightX = centerX + (size / 2);

  ctx.beginPath();
  ctx.moveTo(centerX, topY);   // Top vertex
  ctx.lineTo(rightX, bottomY); // Bottom-right
  ctx.lineTo(leftX, bottomY);  // Bottom-left
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = strokewidth;
  ctx.strokeStyle = strokecolor;
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

export default MapPlayersLayer;