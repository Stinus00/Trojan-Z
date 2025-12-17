import React, {useEffect, useState} from 'react'
import _ from "lodash";

export function updatePlayerLocation(setCoordinates, mapLoaded) {
    let lastSent = null;

    useEffect(() => {
        const updateCoordinates = () => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    setCoordinates([lng, lat])

                    if (!_.isEqual([lng, lat], lastSent)) {
                        Meteor.call('updatePlayerLnglat', [lng, lat])
                        lastSent = [lng, lat];
                    }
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
        updateCoordinates()

        const interval = setInterval(updateCoordinates, 10_000);
        console.log(interval)
        return () => clearInterval(interval);
    }, []);
}