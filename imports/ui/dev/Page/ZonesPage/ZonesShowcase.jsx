import React, {useState, useEffect, useRef} from "react";
import {SearchBox} from "@mapbox/search-js-react";
import mapboxgl from "mapbox-gl";
import checkBeforProceedMap from "../../../../../functions/map/checkBeforeProcceedMap";
import {ZONECOLOR} from "../../../../api/zones/enums";
import * as turf from "@turf/turf";
import MapZonesLayer from "../../../map/layers/MapZonesLayer";

const ZonesShowcase = ({zones}) => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    let start = true;

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const [searchValue, setSearchValue] = useState('');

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

        mapRef.current.on('load', () => {
            mapRef.current.resize();

            console.log("✅ Map loaded.");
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

        console.log(mapRef)
        console.log(mapContainerRef)

        return () => {
            mapRef.current = null
        }
    }, [start]);

    useEffect(() => {
        mapRef.current.resize();
    }, [zones]);

    return (
        <fieldset className="fieldset p-4">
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

                <div
                    ref={mapContainerRef}
                    style={{
                        width: '300px',
                        height: '400px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                />

                <MapZonesLayer mapRef={mapRef} zones={zones}/>
            </div>
        </fieldset>
    )
}

export default ZonesShowcase