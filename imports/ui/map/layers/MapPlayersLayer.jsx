import React, { useEffect, useRef, useState } from 'react';
import turf from '@turf/turf';
import 'mapbox-gl/dist/mapbox-gl.css';
import {TEAMS, TEAMCOLORS} from "../../../api/battles/enums";
// import '/imports/styling/PopupStyle.css'

function MapPlayersLayer({mapRef, players, setClickedZone, setClickedPlayer}) {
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
        player
      }
    }))
  });

  const createMapData = (geojsonPlayers, geojsonDrones) => {

    // mapRef.current.on('load', function() {
      console.log(geojsonPlayers)

      map.addSource('players', {
        type: 'geojson',
        generateId: true,
        data: geojsonPlayers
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

      console.log("Added Triangle image");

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

      console.log('Player Layers Added');

      map.addSource('drones', {
        type: 'geojson',
        data: geojsonDrones,
      });

      map.addLayer({
        id: "survivor-drones",
        type: "circle",
        source: "drones",
        filter: ['==', ['get', 'team'], TEAMS.SURVIVOR],
        paint: {
          'circle-color': TEAMCOLORS.SURVIVOR,
          'circle-radius': 3,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#fff'
        }
      });

      map.addLayer({
        id: 'zombie-drones',
        type: 'symbol',
        source: 'drones',
        filter: ['==', ['get', 'team'], TEAMS.ZOMBIE],
        layout: {
          "icon-image": "triangle-marker",
          'icon-size': 0.15,
          'icon-allow-overlap': true
        }
      });

      console.log('Drones Layers Added');
    // })

    map.on('mouseenter', 'zombies', (e) => {
      map.setLayoutProperty('zombies', 'icon-image', 'triangle-marker-hover');
    });

    map.on('mouseenter', 'survivors', e => {
      if (e.features.length > 0) {
        if (hoveredFeatureIdRef.current !== null) {
          mapRef.current.setFeatureState(
              { source: 'players', id: hoveredFeatureIdRef.current },
              { hover: false }
          );
        }
        hoveredFeatureIdRef.current = e.features[0].id;
        mapRef.current.setFeatureState(
            { source: 'players', id: hoveredFeatureIdRef.current },
            { hover: true }
        );
      }
    })

    console.log('Mouse Enter Added')

    map.on('mouseleave', 'zombies', () => {
      map.setLayoutProperty('zombies', 'icon-image', 'triangle-marker');
    });

    map.on('mouseleave', 'survivors', () => {
        if (hoveredFeatureIdRef.current !== null) {
          mapRef.current.setFeatureState(
              { source: 'players', id: hoveredFeatureIdRef.current },
              { hover: false }
          );
        }
    });

    console.log('Mouse Leave Added')

    map.on('mousemove', (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['survivors', 'zombies', 'disinfection', 'resupply', 'drop-off']
      });

      map.getCanvas().style.cursor = features.length
          ? 'pointer'
          : '';
    });

    console.log('Mouse Move Added')

    map.on('click', (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['survivors', 'zombies', 'disinfection', 'resupply', 'drop-off']
      });

      if (!features.length) return;

      const feature = features[0];
      const layerId = feature.layer.id;

      switch (layerId) {
        case 'disinfection':
        case 'resupply':
        case 'drop-off':
          openZoneModal(feature.properties.zone, feature.state.active)
          console.log(feature.id)
          map.setFeatureState(
                {source: 'zones', id: feature.id},
            );
          break;

        case 'zombies':
        case 'survivors':
          openPlayerModal(feature.properties.player)
          break;
      }

      console.log('Clicked feature:', feature);
    });

    console.log('On Click Added');

    setPlayersLoaded(true)
  }

  const updateMapData = (geojson, geojsonDrones) => {
    console.log(geojson)
    map.getSource('players').setData(geojson);
    console.log(geojsonDrones)
    map.getSource('drones').setData(geojsonDrones);

    // Move layers above Zones
    map.moveLayer('survivors')
    map.moveLayer('zombies')
    map.moveLayer('survivor-drones')
    map.moveLayer('zombie-drones')
  }

  const openZoneModal = (zone, inRange) => {
    setClickedZone({zone, inRange})
  }

  const openPlayerModal = (player) => {
    setClickedPlayer({player})
  }

  useEffect(() => {

    console.log(map);

    console.log('Check Players Data', players);

    let geojson
    let geojsonDrones
    if(isPlayersLoaded && players)
    {
      geojson = playerGeoJson(players)
      geojsonDrones = generateAllPlayerDrones(players);

    }

    if(map == null) return;

    if (map.getSource('players') && map.getSource('drones')) {
      console.log('Player source already exists, skipping');
      updateMapData(geojson, geojsonDrones);
    }
    else if (!map.getSource('players')) {
      console.log(`Player source doesn't exists, setData`);
      createMapData(geojson, geojsonDrones);
    }

  }, [players, isPlayersLoaded]);

  return null;
};

export default MapPlayersLayer;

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

function generateAllPlayerDrones(players) {
  const features = [];

  players.forEach(player => {
    const lng = player.lnglat.coordinates[0]
    const lat = player.lnglat.coordinates[1]
    const radius = 9;
    const droneCount = player.drone.droneCount
    const disabled = player.drone.dronesDisabled

    if(disabled)
      return;

    const center = turf.point([lng, lat]);

    for (let i = 0; i < droneCount; i++) {
      const bearing = (360 / droneCount) * i;

      const drone = turf.destination(
          center,
          radius / 1000, // meters → km
          bearing
      );

      drone.properties = {
        playerId: player._id,
        team: player.team
      };

      features.push(drone);
    }
  });

  return turf.featureCollection(features);
}
