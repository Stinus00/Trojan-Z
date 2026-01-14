import React, {useEffect, useState} from 'react'
import _ from "lodash";

export function updatePlayerLocation(setCoordinates, timeout) {
    let lastSent = null;

    useEffect(() => {
        if (!navigator.geolocation) return;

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
                    maximumAge: 0,
                    timeout: 10000
                }
            )
        }
        updateCoordinates()

        const interval = setInterval(updateCoordinates, timeout);
        console.log(interval)
        return () => clearInterval(interval);
    }, []);
}