import React, {useEffect, useRef, useState} from "react";
import {ZONETYPE} from "../../../../../api/zones/enums";

import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import {SearchBox} from "@mapbox/search-js-react";

const MapZoneModal = ({openMapZoneModal, setOpenMapZoneModal, lngLat, setLngLat}) => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    const [mapLoaded, setMapLoaded] = useState(false);

    let start = true;
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const [value, setValue] = useState('');

    let markerState = null

    const [newLngLat, setNewLngLat] = useState(lngLat)

    const handleChange = (d) => {
        console.log(d)
        setValue(d);
    };

    useEffect(() => {
        console.log('test')
        if(openMapZoneModal)
        {
            map_zone_modal.showModal()
            setOpenMapZoneModal(false)
            mapRef.current.resize();

            setNewLngLat(lngLat)
        }
    }, [openMapZoneModal]);

    function addZone() {

        // -- Test -- //

        const testDetails =
            {   name: 'Test',
                coordinates: [50,50],
                type: ZONETYPE.RESUPPLY,
                size: 50}

        Meteor.call('addZone', testDetails)
    }

    function checkForProceed() {
        if (!mapContainerRef.current) {
            console.error("❌ mapContainerRef is null");
            return false;
        }

        if(mapRef.current) {
            console.error("❌ Map already initialized.");
            return false;
        }

        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) {
            console.warn("❌ WebGL is NOT supported in this WebView!");
            return false
        }
        else
        {
            console.log("✅ WebGL is supported");
        }
        return true
    }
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
            console.log(evt.point, evt.lngLat);

            setNewLngLat(evt.lngLat)

            if(markerState)
            {
                markerState.remove()
            }

            markerState = new mapboxgl.Marker()
                .setLngLat(evt.lngLat)
                .addTo(mapRef.current)
        });

        mapRef.current.on('load', () => {
            console.log("✅ Map loaded.");
            setMapLoaded(true);
        });

        mapRef.current.on('error', (e) => {
            console.error('Map error:', e.error);
        });

        mapRef.current.resize();

        console.log("Mapref Resize");
    }

    useEffect(() => {

        if(!start || !checkForProceed())
            return;

        initializeMap()

        start = false;

        return () => {
            mapRef.current = null
        }
    }, [start]);

    return (
    <dialog id="map_zone_modal" className="modal modal-top sm:modal-middle">
        <div className="modal-box">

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
                    value={value}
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

            <fieldset className="fieldset">
                <legend className="fieldset-legend">Location</legend>
                <input
                    type="text"
                    className="input"
                    disabled
                    required
                    placeholder="[0,0]"
                    value={`[${newLngLat.lng},${newLngLat.lat}]`}
                />
            </fieldset>

            <div className="modal-action">
                <form method="dialog">
                    <button className="btn btn-success" style={{marginRight: '10px'}} onClick={() => setLngLat(newLngLat)}>Add</button>
                    <button className="btn btn-error">Close</button>
                </form>
            </div>
        </div>
    </dialog>
    )
}

export default MapZoneModal