import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

mapboxgl.accessToken = 'YOUR_MAPBOX_TOKEN';

export const DraggableUser = ({mapRef, setMarkerCoordinates}) => {
    const markerRef = useRef(null);
    const [active, setActive] = useState(false)

    useEffect(() => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(({ coords }) => {
            const { latitude, longitude } = coords;

            // Draggable user marker
            markerRef.current = new mapboxgl.Marker({
                draggable: true,
                color: '#1E90FF',
            })
                .setLngLat([longitude, latitude])
                .addTo(mapRef.current);

            markerRef.current.on('dragend', () => {
                const { lng, lat } = markerRef.current.getLngLat();

                console.log('User moved location to:', lng, lat);

                setMarkerCoordinates([lng, lat])
                setActive(true)
                // Save wherever you want
                // Meteor.call('user.updateLocation', lng, lat);
            });
        });
    }, []);

    const clickFunction = () => {
        if (!markerRef.current) return;

        console.warn("BANANA1")
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const position = [coords.longitude, coords.latitude];

                markerRef.current.setLngLat(position);

                setMarkerCoordinates(position)
            },
            (err) => {
                console.error('Geolocation error:', err);
            },
            {
                maximumAge: 0,
                timeout: 10000,
            }
        );

        console.warn("BANAN4")
        setActive(false)
    }

    if(active)
        return (
            <>
                <button className={"btn btn-primary absolute bottom-10 right-5"}
                        onClick={clickFunction}
                >
                    Return Marker
                </button>
            </>
        )
};
