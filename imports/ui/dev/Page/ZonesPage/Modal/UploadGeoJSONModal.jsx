import React, {useRef, useState, useEffect} from "react";
import {ZONETYPE} from "../../../../../api/zones/enums";
import MapZoneModal from "./MapZoneModal";
import MapZone from "./MapZone";
import ZonesShowcase from "../ZonesShowcase";

const UploadGeoJSONModal = ({openGeoJSONModal, setOpenGeoJSONModal, getZones}) => {

    const [location, setLocation] = useState("")

    const [type, setType] = useState("none")
    const [preset, setPreset] = useState({})

    const [query, setQuery] = useState('')
    const [queryName, setQueryName] = useState("")
    const [locations, setLocations] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [resize, setResize] = useState(false)

    const selectedTypeRef = useRef(ZONETYPE.NONE);
    const selectedPresetRef = useRef(ZONETYPE.NONE);
    const topModal = useRef();
    const uploadGeoJSONModal = document.getElementById('upload_geojson_modal');

    if(uploadGeoJSONModal)
        uploadGeoJSONModal.addEventListener('close', () => {
            resetData()
            setOpenGeoJSONModal(false)
        });

    useEffect(() => {
        if(openGeoJSONModal)
        {
            uploadGeoJSONModal.showModal()
            setResize(true)
        }
    }, [openGeoJSONModal]);

    useEffect(() => {
        console.log(error)
        if(error.error === 504)
        {
            console.log('Retrying Data Fetch')
            fetchData()
        }
        if(error.error)
            setLocations([])
        setLoading(false)
    }, [error]);

    function loadPreset(){
        setQuery(preset.query)
        setQueryName(preset.name)
        setLocations([])
    }

    function changeType(type1) {
        selectedTypeRef.current = type1;
        setType(type1)
    }
    function changePreset(preset1) {
        selectedPresetRef.current = preset1;

        const disinfectionQuery =
            `[out:json][timeout:10];

// Get the administrative area
area["name"="(LOCATION NAME - edit yourself)"]->.searchArea;
        
// Get all Churches and Healthcare buildings
(
    nwr["building"="church"](area.searchArea);
    nwr["healthcare"](area.searchArea);
);
        
out center;`;
        const resupplyQuery =
            `[out:json][timeout:10];
        
// Get the administrative area
area["name"="(LOCATION NAME - edit yourself)"]->.searchArea;
        
// Get all Supermarkets
(
     nwr["shop"="supermarket"](area.searchArea);
);
out center;`;
        const dropOffQuery =
            `[out:json][timeout:10];
        
// Get the administrative area
area["name"="(LOCATION NAME - edit yourself)"]->.searchArea;
        
// Get all playgrounds
(
    nwr["leisure"="playground"](area.searchArea);
);
out center;`;
        const noPresetQuery =
            `[out:json][timeout:10];
        
// Get the administrative area
area["name"="(LOCATION NAME - edit yourself)"]->.searchArea;
        
(
     
);
out center;`

        let type1 = ZONETYPE.NONE

        switch (preset1) {
            case "Preset disinfection":
                setPreset({query: disinfectionQuery, name: preset1})
                type1 = ZONETYPE.DISINFECTION
                setType(type1)
                selectedTypeRef.current = type1
                break;
            case "Preset drop-off":
                setPreset({query: dropOffQuery, name: preset1})
                type1 = ZONETYPE.DROPOFF
                setType(type1)
                selectedTypeRef.current = type1
                break;
            case "Preset resupply":
                setPreset({query: resupplyQuery, name: type1})
                type1 = ZONETYPE.RESUPPLY
                setType(type1)
                selectedTypeRef.current = type1
                break;
            default:
                setPreset({query: noPresetQuery, name: type1})
                type1 = ZONETYPE.NONE
                setType(type1)
                selectedTypeRef.current = type1
                break;
        }
    }

    function uploadQuery(e) {

        // Create all items gained from query (locations)
        e.preventDefault()

        convertToZoneObject(locations).map(zone => {
            console.log("Zone", zone)

            Meteor.call('addZone', {
                name: zone.name,
                type: zone.type,
                coordinates: zone.lnglat.coordinates,
                size: zone.size,
                location,
                from: 'This zone is made available under the Open Database License: http://opendatacommons.org/licenses/odbl/1.0/. Any rights in individual contents of the database are licensed under the Database Contents License: http://opendatacommons.org/licenses/dbcl/1.0/'})
        })

        getZones()

        resetData()

        uploadGeoJSONModal.close()
    }

    function resetData() {
        // Todo: do something
        setResize(false)
        setLocations([])
        setLocation('')
        setType('none')
        setPreset({})
        setQuery('')
        setQueryName('')
        setError('')

        selectedPresetRef.current = ZONETYPE.NONE
        selectedTypeRef.current = ZONETYPE.NONE
    }

    const zoneItems =
        Object.values(ZONETYPE).map(type => <option key={type}>{type}</option>);
    const presetZoneItems =
        Object.values(ZONETYPE).map(type => <option key={type}>Preset {type}</option>);

    const fetchData = () => {
        setLoading(true)

        fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query
        })
            .then((res) => {
                console.log(res)
                if(res.status !== 200)
                    throw new Meteor.Error(res.status, res.statusText)
                setError('');
                return res.json()
            })
            .then((data) => {
                console.log(data)
                console.log(data.elements)
                setLoading(false)
                setLocations(data.elements)
            })
            .catch((error) => {
                console.log(error)
                setError(error)
            })
    }

    function convertToZoneObject() {
        const zones = []

        locations.map(location => {
            let coords = [0,0]
            if(location.type === "node")
                coords = [location.lon, location.lat]
            else if(location.type === "way" || location.type === "relation")
                coords = [location.center.lon, location.center.lat]

            const zone = {
                lnglat: {
                    coordinates : [0,0]
                },
                type: ZONETYPE.NONE,
                name: "No Name",
                size: 30
            }

            if(location.tags.name)
                zone.name = location.tags.name

            zone.lnglat.coordinates = coords
            zone.type = type

            zones.push(zone)
        })

        return zones
    }

    return (
        <dialog id="upload_geojson_modal" className="modal modal-bottom sm:modal-middle" onSubmit={(event) => uploadQuery(event)}>
            <form className="modal-box max-w-5xl w-full">
                <h3 className="text-lg font-bold" ref={topModal}>Hello!</h3>
                <p className="py-4">Press ESC key or click the button below to close</p>

                <br/>
                <div className="flex">
                    <div className="w-full">
                        <div className="mt-2">
                            <button className="btn btn-primary mr-2"
                                    type="button"
                                    onClick={loadPreset}>Load Preset
                            </button>
                            <select defaultValue={type} className="select"
                                    required
                                    onChange={(e) => changePreset(e.target.value)}>
                                {presetZoneItems}
                            </select>
                        </div>

                        <div className="mockup-code w-fullright-px mr-4">
                            <pre
                                data-prefix="~">
                                <b>EDIT QUERY - {queryName}</b>
                                <p></p>
                                <code className="text-balance">
                                    <textarea className="textarea textarea-ghost w-full" placeholder="No Query Given"
                                              style={{outlineWidth: 0, backgroundColor: "black"}}
                                              value={query}
                                              onChange={e => setQuery(e.target.value)}/>
                                </code>
                            </pre>
                        </div>
                        <button className="btn btn-success mr-2"
                                type="button"
                                onClick={fetchData}>Use Query
                        </button>
                        <div className="mt-2">
                            <fieldset className="fieldset">
                                <legend className="fieldset-legend">ZoneType</legend>
                                <select defaultValue={type} className="select"
                                        value={type}
                                        required
                                        onChange={(e) => changeType(e.target.value)}>
                                    {zoneItems}
                                </select>
                            </fieldset>
                            <fieldset className="fieldset">
                                <legend className="fieldset-legend">Location</legend>
                                <input type="text" placeholder="Type here"
                                       className="input validator"
                                       minLength='1'
                                       required
                                       value={location}
                                       onChange={(e) => setLocation(e.target.value)}
                                />
                            </fieldset>
                        </div>
                    </div>

                    <div className="w-full h-full">
                        <ZonesShowcase zones={convertToZoneObject(locations)} resize={resize}/>

                        <div className="mockup-code">
                            <pre>
                                <b>LOGS - {queryName}</b>
                                <p></p>
                                {
                                    loading &&
                                    <p className="text-lg"><span
                                        className="loading loading-spinner loading-md ml-4"/> Loading Data
                                    </p>
                                }

                                {error !== '' &&
                                    <div className="ml-8" style={{color: "#fd2c2c"}}>
                                        <p className="text-2xl">ERROR</p>
                                        <p className="text-xl">{error.toString()}</p>
                                        {error.error === 504 &&
                                            <p><span className="loading loading-spinner loading-md"/> Retrying</p>}
                                        <pre>
                                                {JSON.stringify(error, null, 4)}
                                            </pre>
                                    </div>
                                }

                                <div className="h-100 overflow-y-auto">
                                {convertToZoneObject(locations).map((zone, idx) => {
                                    return (
                                        <div key={idx}>
                                        <pre className="text-balance">
                                            Name: {zone.name} -
                                            [{zone.lnglat.coordinates.toString()}]
                                        </pre>
                                        </div>
                                    )
                                })}
                            </div>
                            </pre>
                        </div>
                    </div>
                </div>
                <div className="modal-action">
                    <button className="btn" type="submit" disabled={loading}>Add</button>
                    <form method="dialog">
                        <button className="btn">Close</button>
                    </form>
                </div>
            </form>
        </dialog>
    )
}

export default UploadGeoJSONModal