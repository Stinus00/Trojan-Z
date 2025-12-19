import React, {useEffect, useRef, useState} from "react";
import {ZONECOLOR, ZONETYPE} from "../../../../../api/zones/enums";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import {SearchBox} from "@mapbox/search-js-react";

import * as turf from '@turf/turf'
import checkBeforProceedMap from "../../../../../../functions/map/checkBeforeProcceedMap";

const MapZone = ({lngLat, setLngLat, type, radius, openModal}) => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    let start = true;
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const [searchValue, setSearchValue] = useState('');

    const markerStateRef = useRef(null)

    const handleChange = (d) => {
        console.log(d)
        setSearchValue(d);
    };

    function initializeMap() {
        console.log("✅ Initializing map...");

        mapRef.current = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: 'mapbox://styles/mapbox/streets-v11',
            center: [5.706, 51.251],
            zoom: 12,
            pitchWithRotate: false,
            touchZoomRotate: false,
        });

        console.log("⚠️ Current Mapref:", mapRef.current);

        mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

        console.log("NavControl Added");

        mapRef.current.on('click', evt => {
            const color = getColor(type)

            const coords = evt.lngLat
            setLngLat(coords)

            let markerState = markerStateRef.current

            if(markerState)
            {
                markerState.remove()
            }

            markerStateRef.current = new mapboxgl.Marker({color})
                .setLngLat(coords)
                .addTo(mapRef.current)

            console.log(markerStateRef.current)

            const center = [coords.lng, coords.lat];
            const options = { steps: 30, units: "meters", properties: { foo: "bar" } };
            const circle = turf.circle(center, radius.current, options);

            if(!mapRef.current.getSource('circle')) {

                initializeSources(coords, circle, color)
            } else {
                mapRef.current.getSource('circle').setData(circle)
            }
        });

        mapRef.current.on('load', () => {
            console.log("✅ Map loaded.");
        });

        mapRef.current.on('error', (e) => {
            console.error('Map error:', e.error);
        });

        mapRef.current.resize();

        console.log("Mapref Resize");
    }

    function initializeSources(coords, circle, color) {
        console.log(radius.current)
        console.log(circle)

        if(!mapRef.current.getSource('circle')) {
            mapRef.current.addSource('circle', {
                type: 'geojson',
                data:
                circle
            });

            mapRef.current.addLayer({
                id: 'circleFill',
                type: 'fill',
                source: 'circle',
                layout: {},
                paint: {
                    'fill-color': color,
                    'fill-opacity': 0.5
                }
            });

            mapRef.current.addLayer({
                id: 'circleOutline',
                type: 'line',
                source: 'circle',
                layout: {},
                paint: {
                    'line-color': color,
                    'line-width': 2
                }
            });
        }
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
        let markerState = markerStateRef.current

        const color = getColor(type)

        if(markerState)
        {
            markerState.remove()

            markerStateRef.current = new mapboxgl.Marker({color})
                .setLngLat(lngLat)
                .addTo(mapRef.current)
        }

        if(mapRef.current.getSource('circle'))
        {
            mapRef.current.setPaintProperty('circleFill', 'fill-color', color);
            mapRef.current.setPaintProperty('circleOutline', 'line-color', color);
        }
    }, [type.current]);
    useEffect(() => {
        if(mapRef.current.getSource('circle'))
        {
            const center = [lngLat.lng, lngLat.lat];
            const options = { steps: 30, units: "meters", properties: { foo: "bar" } };
            const circle = turf.circle(center, radius.current, options);

            mapRef.current.getSource('circle').setData(circle)
        }
    }, [radius.current]);

    useEffect(() => {

        if(mapRef.current.getSource('circle'))
        {
            mapRef.current.removeLayer('circleFill')
            mapRef.current.removeLayer('circleOutline')

            mapRef.current.removeSource('circle')
        }

        if(lngLat) {
            const coords = lngLat
            const color = getColor(type)

            let markerState = markerStateRef.current

            if(markerState)
            {
                markerState.remove()
            }

            markerStateRef.current = new mapboxgl.Marker({color})
                .setLngLat(coords)
                .addTo(mapRef.current)

            const center = [coords.lng, coords.lat];
            const options = { steps: 30, units: "meters", properties: { foo: "bar" } };
            const circle = turf.circle(center, radius.current, options);

            initializeSources(coords, circle, color)
        } else {
            if(markerStateRef.current)
            {
                markerStateRef.current.remove()
                markerStateRef.current = null
            }
        }


    }, [openModal]);

    return (
        <fieldset className="modal-box">
            <h3 className="text-lg font-bold">Add Location</h3>
            <p className="py-4">Search for a location and click on the map to select a zone location</p>

            <div>
                <SearchBox
                    options={{
                        proximity: {
                            lng: -122.431297,
                            lat: 37.773972,
                        },
                    }}
                    value={searchValue}
                    onChange={handleChange}
                    map={mapRef.current}
                    mapboxgl={mapboxgl}
                    accessToken={Meteor.settings.public.mapbox_key}
                />

                <div className={"modal-box p-0"}
                     ref={mapContainerRef}
                     style={{
                         width: '100%',
                         height: '300px',
                         borderRadius: '8px',
                         overflow: 'hidden',
                     }}
                />
            </div>
        </fieldset>
    )
}

export default MapZone

function getColor(type)
{
    return ZONECOLOR[type.current.toUpperCase().replace('-', '')]
}