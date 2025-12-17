import React, {useEffect, useRef, useState} from 'react'
import _ from "lodash";
import getTotal from "../../hooks/getTotal";

export function nearbyZones(userId, coordinates, detectionRadius, setZones, mapScannerRef, mapLoaded) {
    // const regionalPlayersRef = useRef([]);
    //
    // const distance = (a, b) => {
    //     const R = 6371000;
    //     const dLat = (b.lat - a.lat) * Math.PI / 180;
    //     const dLng = (b.lng - a.lng) * Math.PI / 180;
    //     const lat1 = a.lat * Math.PI / 180;
    //     const lat2 = b.lat * Math.PI / 180;
    //     const h = Math.sin(dLat / 2) ** 2 +
    //         Math.cos(lat1) * Math.cos(lat2) *
    //         Math.sin(dLng / 2) ** 2;
    //     return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    // };
    //
    // useEffect(() => {
    //
    //     const fetchLarge = () => {
    //         const coords = coordinates;
    //         console.log('Player Coordinates:', coords);
    //
    //         Meteor.call('getNearbyPlayersLargeArea', coords, detectionRadius, (err, res) => {
    //             if (err) {
    //                 console.error('Error:', err);
    //             } else {
    //                 console.log('Nearby players:', res);
    //                 regionalPlayersRef.current = res;
    //             }
    //         });
    //     }
    //
    //     fetchLarge()
    //
    //     let interval = null
    //
    //     if(coordinates !== [0,0])
    //         interval = setInterval(fetchLarge, 60_000);
    //     return () => clearInterval(interval);
    // }, [detectionRadius]);
    //
    // useEffect(() => {
    //     const updatePlayers = () => {
    //         const ids = regionalPlayersRef.current.map(p => p._id);
    //
    //         Meteor.call('getNearbyPlayerPositions', ids, (err, res) => {
    //             if (err) {
    //                 console.error('Error:', err);
    //             } else {
    //
    //                 console.log("NearbyPlayers Triggered")
    //
    //                 // Merge new positions into existing list
    //                 const updated = regionalPlayersRef.current.map(p => {
    //                     const latest = res.find(r => r._id === p._id);
    //                     return latest ? { ...p, ...latest } : p;
    //                 });
    //                 regionalPlayersRef.current = updated;
    //
    //                 // Filter for inner radius
    //                 const nearby = updated.filter(p => {
    //                     if (!p.location?.coordinates) return false;
    //                     const [lng, lat] = coordinates;
    //                     const [lng2, lat2] = p.location.coordinates;
    //                     return distance({ lat, lng }, { lat: lat2, lng: lng2 }) <= (detectionRadius * 10);
    //                 });
    //
    //                 mapScannerRef.current.triggerScanAnimation();
    //
    //                 setPlayers(nearby);
    //             }
    //         });
    //     }
    //
    //     updatePlayers()
    //
    //     const interval = setInterval(updatePlayers, 10_000);
    //     return () => clearInterval(interval);
    // }, [detectionRadius, mapLoaded]);

    useEffect(() => {
        if(mapLoaded)
        {
            getZones()
        }
    }, [mapLoaded]);

    function getZones() {
        Meteor.call('getZones', (error, result) => {
            if(result) {
                console.log('Zones Found:', result);
                setZones(result.zones)
            } else {
                console.error(error)
            }
        });
    }
}