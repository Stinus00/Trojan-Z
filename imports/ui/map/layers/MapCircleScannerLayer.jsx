import {useEffect, useImperativeHandle, forwardRef} from "react";

const MapCircleScannerLayer = ({mapRef, coordinates, detectionRadius}, ref) => {
    function createPulsingCircle() {

        const layerId = 'pulse-layer';
        const sourceId = 'pulse-source';

        if (!mapRef.current.getLayer(layerId)) {
            mapRef.current.addSource(sourceId, {
                type: 'geojson',
                data: {
                    type: 'FeatureCollection',
                    features: [{
                        type: 'Feature',
                        geometry: {
                            type: 'Point',
                            coordinates: coordinates
                        },
                    }],
                },
            });

            mapRef.current.addLayer({
                id: layerId,
                type: 'circle',
                source: 'pulse-source',
                paint: {
                    'circle-color': 'rgba(50,205,50, 0.5)',

                    'circle-radius': 0,

                    'circle-stroke-color': 'rgba(50,205,50, 1)',
                    'circle-stroke-width': 2,
                },
            });
        }

        if(mapRef.current.getLayer(layerId)) {
            const source = mapRef.current.getSource('pulse-source');

            if (!source) return;

            const updatedData = {
                type: 'FeatureCollection',
                features: [{
                    type: 'Feature',
                    geometry: {
                        type: 'Point',
                        coordinates: coordinates,
                    },
                    properties: {
                        id: 'pulse',
                    },
                }],
            };

            source.setData(updatedData);

            mapRef.current.setLayoutProperty('pulse-layer', 'visibility', 'visible');

        }

        function startPulseOnce() {
            let start;
            const duration = 2000;

            function animate(timestamp) {
                if (!start) start = timestamp;
                const elapsed = timestamp - start;
                const t = Math.min(elapsed / duration, 1);
                const easedT = 1 - Math.pow(1 - t, 4);

                const opacity = 1 - easedT;

                const center = mapRef.current.getCenter();
                const zoom = mapRef.current.getZoom();

                const radius = detectionRadius * easedT;
                const metersPerPixel = metersPerPixelAtLatitude(center.lat, zoom)
                const pixelRadius = radius / metersPerPixel;

                if (mapRef.current.getLayer('pulse-layer')) {
                    mapRef.current.setPaintProperty('pulse-layer', 'circle-radius', pixelRadius);
                    mapRef.current.setPaintProperty('pulse-layer', 'circle-color', `rgba(50,205,50,${opacity - 0.1})`);
                    mapRef.current.setPaintProperty('pulse-layer', 'circle-stroke-color', `rgba(50,205,50,${opacity})`);
                }

                if (easedT < 1) {
                    requestAnimationFrame(animate);
                } else {
                    if (mapRef.current.getLayer('pulse-layer')) {
                        mapRef.current.setPaintProperty('pulse-layer', 'circle-radius', 0);
                        mapRef.current.setLayoutProperty('pulse-layer', 'visibility', 'none');
                    }
                }
            }

            requestAnimationFrame(animate);
        }

        startPulseOnce()

    }

    function metersPerPixelAtLatitude(latitude, zoom) {
        const earthCircumference = 40075017; // meters
        return earthCircumference * Math.cos(latitude * Math.PI / 180) / Math.pow(2, zoom + 8);
    }

    useEffect(() => {
        console.log("Coordinates Changed ", coordinates)
    }, [coordinates]);

    useImperativeHandle(ref, () => ({
        triggerScanAnimation: createPulsingCircle,
    }));

    return null;
}

export default forwardRef(MapCircleScannerLayer);