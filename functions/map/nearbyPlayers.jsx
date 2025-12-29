import React, {useEffect, useRef, useState} from 'react'
import _ from "lodash";

export function nearbyPlayers(userId, coordinates, detectionRadius, setPlayers, mapScannerRef, mapLoaded, timeout) {
    const regionalPlayersRef = useRef([]);
    const [once, setOnce] = useState(false);

    const distance = (a, b) => {
        const R = 6371000;
        const dLat = (b.lat - a.lat) * Math.PI / 180;
        const dLng = (b.lng - a.lng) * Math.PI / 180;
        const lat1 = a.lat * Math.PI / 180;
        const lat2 = b.lat * Math.PI / 180;
        const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(dLng / 2) ** 2;
        return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    };

    useEffect(() => {

        const fetchLarge = () => {
            const coords = coordinates;
            console.log('Player Coordinates:', coords);

            Meteor.call('getNearbyPlayersLargeArea', coords, detectionRadius, (err, res) => {
                if (err) {
                    console.error('Error:', err);
                } else {
                    console.log('Nearby players Large Area:', res);
                    regionalPlayersRef.current = res;
                }
            });
        }

        let interval = null

        if(coordinates[0] !== 0 && coordinates[1] !== 0 && once === false)
        {
            fetchLarge()
            interval = setInterval(fetchLarge, 60_000);
            setOnce(true)
        }
        return () => clearInterval(interval);
    }, [coordinates]);

    useEffect(() => {
        const updatePlayers = () => {

            console.log('----- MAP REGIONAL PLAYERS -----')
            console.log(regionalPlayersRef.current)

            regionalPlayersRef.current.map(item => console.log(item));
            const ids = regionalPlayersRef.current.map(p => p._id);

            Meteor.call('getNearbyPlayerPositions', ids, (err, res) => {
                if (err) {
                    console.error('Error:', err);
                } else {

                    console.log("NearbyPlayers Triggered")

                    // Merge new positions into existing list
                    const updated = regionalPlayersRef.current.map(p => {
                        const latest = res.find(r => r._id === p._id);
                        return latest ? { ...p, ...latest } : p;
                    });
                    regionalPlayersRef.current = updated;

                    // Filter for inner radius
                    const nearby = updated.filter(p => {
                        console.log(p)
                        if (!p.lnglat?.coordinates) return false;
                        const [lng, lat] = coordinates;
                        const [lng2, lat2] = p.lnglat.coordinates;
                        return distance({ lat, lng }, { lat: lat2, lng: lng2 }) <= (detectionRadius * 1000);
                    });

                    mapScannerRef.current.triggerScanAnimation();

                    console.log(updated)

                    setPlayers(updated);
                }
            });
        }

        updatePlayers()

        const interval = setInterval(updatePlayers, timeout);
        return () => clearInterval(interval);
    }, [detectionRadius, mapLoaded]);
}