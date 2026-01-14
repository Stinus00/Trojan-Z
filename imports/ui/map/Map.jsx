import React, {useRef, useEffect, useState} from 'react';
import { Meteor } from "meteor/meteor";
import { Tracker } from 'meteor/tracker'
import { useNavigate } from "react-router-dom";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

import MapPlayersLayer from "./layers/MapPlayersLayer";
import MapCircleScanner from "./layers/MapCircleScannerLayer";
import MapZonesLayer from "./layers/MapZonesLayer";
import {DraggableUser} from "./layers/DraggableUser";

import ZoneActionModal from "./layers/popups/ZoneActionModal";
import PointPopup from "./layers/popups/PointsPopup";
import PlayerActionModal from "./layers/popups/BattleActionModal";

import {nearbyPlayers} from "/functions/map/nearbyPlayers";
import {nearbyZones} from "/functions/map/nearbyZones";
import {updatePlayerLocation} from "/functions/map/updatePlayerLocation";
import checkBeforeProceedMap from "/functions/map/checkBeforeProcceedMap";

import DronesTimer from "./ui/DronesTimer";
import LogoutButton from "./ui/LogoutButton";
import {BattleTimer} from "./ui/BattleTimer";
import OpenStreetmapCredits from "./ui/OpenStreetmapCredits";
import AdminPageButton from "./ui/AdminPageButton";

export const MapboxMap = ({isAdmin}) => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    let start = true;

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const mapScannerRef = useRef(null);

    const [coordinates, setCoordinates] = useState([0, 0])
    const [markerCoordinates, setMarkerCoordinates] = useState([0, 0])
    const [playerHeading, setPlayerHeading] = useState(0)
    const detectionRadius = 100;

    const [clickedZone, setClickedZone] = useState(null)
    const [clickedPlayer, setClickedPlayer] = useState(null)
    const [mapLoaded, setMapLoaded] = useState(false);

    const [players, setPlayers] = useState(null)
    const [zones, setZones] = useState(null)

    const [currentBattle, setCurrentBattle] = useState(null)

    const [pointPopups, setPointPopups] = useState([])

    const userId = Meteor.userId();

    let navigate = useNavigate();

    // Tracker Autorun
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
        if (!navigator.geolocation) return;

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
                maximumAge: 0,
                timeout: 10000
            }
        )
    }
    getLngLat()

    let timeout = 5_000

    updatePlayerLocation(setCoordinates, timeout)
    nearbyPlayers(userId, coordinates, detectionRadius, setPlayers, mapScannerRef, mapLoaded, timeout)
    nearbyZones(userId, coordinates, detectionRadius, setZones, mapLoaded, timeout)

    function hideControl() {
        const control = document.getElementsByClassName('mapboxgl-ctrl-top-right')[0]
        if (control)
            control.style.display = 'none';
    }

    useEffect(() => {

        if (!start || !checkBeforeProceedMap(mapContainerRef, mapRef))
            return;

        // Init Map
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

            if(isAdmin)
            {
                mapRef.current.scrollZoom.enable()
                mapRef.current.touchZoomRotate.enable()
                mapRef.current.dragPan.enable()
            }
        });

        mapRef.current.on('error', (e) => {
            console.error('Map error:', e.error);
        });

        mapRef.current.resize();

        console.log("Mapref Resize");

        start = false;

        hideControl()

        return () => {
            mapRef.current = null
        }
    }, [start]);

    useEffect(() => {
        if(isAdmin) {
            mapRef.current.scrollZoom.enable()
            mapRef.current.touchZoomRotate.enable()
            mapRef.current.dragPan.enable()
            console.log('isAdmin');
        }
    }, [isAdmin]);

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
        if (clickedZone) {
            const zoneActionModal = document.getElementById('zone_action_modal');
            zoneActionModal.showModal()
        }
    }, [clickedZone]);
    useEffect(() => {
        if (clickedPlayer) {
            const playerActionModal = document.getElementById('player_action_modal');
            playerActionModal.showModal()
        }
    }, [clickedPlayer]);

    window.addEventListener("deviceorientationabsolute", e => {
        if (e.alpha != null) {
            const heading = 360 - e.alpha; // convert to compass bearing
            setPlayerHeading(heading);
        }
    });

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

            {mapLoaded && <MapCircleScanner ref={mapScannerRef} mapRef={mapRef} coordinates={coordinates}
                                            detectionRadius={detectionRadius}/>}
            {mapLoaded && <MapZonesLayer zones={zones} mapRef={mapRef} coordinates={coordinates}
                                         markerCoordinates={markerCoordinates} isAdmin={isAdmin}/>}
            {mapLoaded && <MapPlayersLayer players={players} mapRef={mapRef} setClickedZone={setClickedZone}
                                           setClickedPlayer={setClickedPlayer}/>}
            {isAdmin && <DraggableUser mapRef={mapRef} coordinates={coordinates} setMarkerCoordinates={setMarkerCoordinates}/>}

            <ZoneActionModal zoneFeatures={clickedZone} setClickedZone={setClickedZone}
                             setPointPopups={setPointPopups} currentBattle={currentBattle}/>
            <PlayerActionModal playerFeatures={clickedPlayer} setClickedPlayer={setClickedPlayer}/>
            <PointPopup pointPopups={pointPopups}/>

            <DronesTimer/>
            <LogoutButton/>
            {isAdmin && <AdminPageButton/>}

            <BattleTimer currentBattle={currentBattle} setCurrentBattle={setCurrentBattle}/>

            <OpenStreetmapCredits/>
        </>
    )
}

