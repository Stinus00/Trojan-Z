import React, {useState, useEffect, useRef} from "react";
import {SearchBox} from "@mapbox/search-js-react";
import mapboxgl from "mapbox-gl";
import checkBeforProceedMap from "../../../../../functions/map/checkBeforeProcceedMap";
import MapZonesLayer from "../../../map/layers/MapZonesLayer";
import {ZONECOLOR} from "../../../../api/zones/enums";

const ZonesShowcase = ({zones, hoveredZone, resize, flyCoords, zoneClick}) => {
    mapboxgl.accessToken = Meteor.settings.public.mapbox_key;

    let start = true;

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);

    const markerStateRef = useRef(null)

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
        });

        console.log("⚠️ Current Mapref:", mapRef.current);

        mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

        console.log("NavControl Added");

        mapRef.current.on('click', (e) => {
            const features = mapRef.current.queryRenderedFeatures(e.point, {
                layers: ['disinfection', 'resupply', 'drop-off']
            });

            if (!features.length) return;

            const feature = features[0];

            const zone = feature.properties.zone
            const zoneId = JSON.parse(zone)._id
            zoneClick(zoneId)

            // openZoneModal(feature.properties.zone, feature.state.active)
            console.log(zoneId)
            mapRef.current.setFeatureState(
                {source: 'zones', id: feature.id},
            );

            console.log('Clicked feature:', feature);
        });

        console.log('On Click Added');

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
    }, [resize]);

    useEffect(() => {
        const markerState = markerStateRef.current

        if(markerState)
        {
            markerState.remove()
        }

        if(hoveredZone) {
            const color = ZONECOLOR[hoveredZone.type.toUpperCase().replace('-', '')]
            const lngLat = hoveredZone.lnglat.coordinates

            markerStateRef.current = new mapboxgl.Marker({color})
                .setLngLat(lngLat)
                .addTo(mapRef.current)
        }
    }, [hoveredZone]);
    useEffect(() => {
        if(flyCoords !== undefined && flyCoords.length !== 0)
        {
            mapRef.current.flyTo({
                center: flyCoords,
                essential: true,
                zoom: 14
            })
        }
    }, [flyCoords]);

    return (
        <div className="right-px md:shrink-0">
            <fieldset className="fieldset p-4" style={{width:"100%"}}>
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
                            height: '330px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                        }}
                    />

                    <MapZonesLayer mapRef={mapRef} zones={zones}/>
                </div>
            </fieldset>
        </div>
    )
}

export default ZonesShowcase