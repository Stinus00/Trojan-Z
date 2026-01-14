import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

mapboxgl.accessToken = 'YOUR_MAPBOX_TOKEN';

export const DraggableUser = ({mapRef, coordinates, setMarkerCoordinates}) => {
    const markerRef = useRef(null);
    // const [active, setActive] = useState(true)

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
                // setActive(true)
            });
        });
    }, []);

    const clickFunction = () => {
        if (!markerRef.current) return;

        markerRef.current.setLngLat(coordinates);
        setMarkerCoordinates(coordinates)

        mapRef.current.flyTo({
            center: coordinates,
            essential: true,
            zoom: 14
        })

        // setActive(false)
    }

    // if(active)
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
