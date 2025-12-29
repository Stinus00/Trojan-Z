import React, {useRef, useEffect, useState} from 'react';
import { Meteor } from "meteor/meteor";
import { Tracker } from 'meteor/tracker'
import { useNavigate } from "react-router-dom";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapCircleScanner from "./layers/MapCircleScannerLayer";
import {updatePlayerLocation} from "/functions/map/updatePlayerLocation";

import _ from "lodash";
import {TEAMS} from "../../api/battles/enums";
import MapPlayersLayer from "./layers/MapPlayersLayer";
import MapZonesLayer from "./layers/MapZonesLayer";

import {nearbyPlayers} from "/functions/map/nearbyPlayers";
import {nearbyZones} from "../../../functions/map/nearbyZones";
import checkBeforProceedMap from "../../../functions/map/checkBeforeProcceedMap";
import ZoneActionModal from "./layers/popups/ZoneActionModal";
import PoinstPopup from "./layers/popups/PointsPopup";
import DronesTimer from "./DronesTimer";

export const MapboxMap = () => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    let start = true;

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const mapScannerRef = useRef(null);

    const [coordinates, setCoordinates] = useState([0,0])
    const [playerHeading, setPlayerHeading] = useState(0)
    const detectionRadius = 100;

    const [clickedZone, setClickedZone] = useState(null)
    const [mapLoaded, setMapLoaded] = useState(false);

    const [players, setPlayers] = useState(null)
    const [zones, setZones] = useState(null)

    const [pointPopups, setPointPopups] = useState([])

    const userId = Meteor.userId();

    let navigate = useNavigate();

    Tracker.autorun(() => {
        const userId = Meteor.userId();
        if (!userId) {
            // User is logged out
            localStorage.removeItem('userInfo');
            localStorage.removeItem('next-round');
            console.log('User logged out (via Tracker) and localStorage cleared');

            navigate('/')
        }
    });

    function getLngLat() {

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                setCoordinates([lng, lat])
            },
            (error) => {
                console.error("Geolocation error:", error);
            },
            {
                enableHighAccuracy: true,
                maximumAge: 0
            }
        )
    }

    getLngLat()

    let timeout = 5_000

    updatePlayerLocation(setCoordinates, timeout)
    nearbyPlayers(userId, coordinates, detectionRadius, setPlayers, mapScannerRef, mapLoaded, timeout)
    nearbyZones(userId, coordinates, detectionRadius, setZones, mapScannerRef, mapLoaded, timeout)

    function initializeMap() {
        console.log("✅ Initializing map...");

        mapRef.current = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: 'mapbox://styles/mapbox/streets-v11',
            center: [5.706, 51.251],
            zoom: 17,
            minZoom: 17,
            maxZoom: 17,
            scrollZoom: false,
            doubleClickZoom: false,
            pitchWithRotate: false,
            touchZoomRotate: false,
            dragPan: false,
            dragRotate: true,
        });

        console.log("⚠️ Current Mapref:", mapRef.current);

        mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

        console.log("NavControl Added");

        const geoLocation = new mapboxgl.GeolocateControl({
            positionOptions: {
                enableHighAccuracy: true,
            },
            fitBoundsOptions: {linear: true, minZoom: 18, maxZoom: 18},
            trackUserLocation: true,
            showAccuracyCircle: false,
            showUserHeading: true,
        });

        mapRef.current.addControl(geoLocation);

        console.log("GeolocateControl Added");

        mapRef.current.on('load', () => {
            console.log("✅ Map loaded.");
            setMapLoaded(true);
            geoLocation.trigger();
        });

        mapRef.current.on('error', (e) => {
            console.error('Map error:', e.error);
        });

        mapRef.current.resize();

        console.log("Mapref Resize");
    }

    useEffect(() => {

        if(!start || !checkBeforProceedMap(mapContainerRef, mapRef))
            return;

        initializeMap()

        start = false;

        return () => {
            mapRef.current = null
        }
    }, [start]);

    useEffect(() => {
        if (!mapRef.current) return;

        mapRef.current.easeTo({
            center: coordinates,
            bearing: playerHeading,
            duration: 100,     // smooth but responsive
            easing: t => t,
            essential: true,
        });
    }, [coordinates, playerHeading]);

    useEffect(() => {
        if(clickedZone)
        {
            const zoneActionModal = document.getElementById('zone_action_modal');
            zoneActionModal.showModal()
        }
    }, [clickedZone]);

    window.addEventListener("deviceorientationabsolute", e => {
        if (e.alpha != null) {
            const heading = 360 - e.alpha; // convert to compass bearing
            setPlayerHeading(heading);
        }
    });

    const playersMock = [
        {
            _id: 20,
            username: 'Do the Tutorial 1',
            email: 'https://react-tutorial.meteor.com/simple-todos/01-creating-app.html',
            lnglat:
                {
                    type : "Point",
                    coordinates : [5.705175124577457, 51.25469939424306 ]
                },
            radius : '50',
            team : TEAMS.ZOMBIE
        },
        {
            _id: 40,
            username: 'Do the Tutorial 2',
            email: 'https://react-tutorial.meteor.com/simple-todos/01-creating-app.html',
            lnglat:
                {
                    type : "Point",
                    coordinates : [5.704175124577457, 51.25469939424306 ]
                },
            radius : '50',
            team : TEAMS.SURVIVOR
        }
    ]

    return (
        <>
            <div
                ref={mapContainerRef}
                style={{
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100vw',
                    height: '100vh',
                    borderRadius: '8px',
                    overflow: 'hidden',
                }}
            />

            {mapLoaded && <MapCircleScanner ref={mapScannerRef} mapRef={mapRef} coordinates={coordinates} detectionRadius={detectionRadius}/>}
            {mapLoaded && <MapZonesLayer zones={zones} mapRef={mapRef} coordinates={coordinates}/>}
            {mapLoaded && <MapPlayersLayer players={players} mapRef={mapRef} setClickedZone={setClickedZone}/>}

            {mapLoaded && <ZoneActionModal zoneFeatures={clickedZone} setClickedZone={setClickedZone} setPointPopups={setPointPopups}/>}
            <PoinstPopup pointPopups={pointPopups}/>
            <DronesTimer/>
        </>
    )
}

