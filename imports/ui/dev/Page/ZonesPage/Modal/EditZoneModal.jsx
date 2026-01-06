import React, {useRef, useState, useEffect} from "react";
import {ZONETYPE} from "../../../../../api/zones/enums";
import MapZoneModal from "./MapZoneModal";
import MapZone from "./MapZone";

const EditZoneModal = ({zone, openEditZoneModal, setOpenEditZoneModal, getZones}) => {

    const [id, setId] = useState('')
    const [name, setName] = useState("")
    const [location, setLocation] = useState("")
    const [type, setType] = useState("none")
    const [size, setSize] = useState(30)
    const [lngLat, setLngLat] = useState(null)

    const topModal = useRef();
    const selectedTypeRef = useRef(ZONETYPE.NONE);
    const radiusRef = useRef(size);

    const editZoneModal = document.getElementById('edit_zone_modal');

    // if(editZoneModal)
    //     editZoneModal.addEventListener('close', () => {
    //         setData()
    //         console.log('testtest')
    //         setOpenEditZoneModal(false)
    //     });

    useEffect(() => {
        if(openEditZoneModal)
        {
            editZoneModal.showModal()

            topModal.current?.scrollIntoView({block:'nearest'})

            console.log(openEditZoneModal)

            setOpenEditZoneModal(false)
            setData()
        }
    }, [openEditZoneModal]);

    function editZone(e) {

        e.preventDefault()

        const details =
            {   name,
                coordinates: [lngLat.lng,lngLat.lat],
                type,
                size,
                location
            }
            
        Meteor.call('editZone', id, details)

        getZones()

        // setData()

        setOpenEditZoneModal(false)
        editZoneModal.close()
    }

    function setData() {
        console.log(zone)

        setId(zone._id)

        setName(zone.name)

        const lnglatCoords = {lng: zone.lnglat.coordinates[0], lat:zone.lnglat.coordinates[1]}
        setLngLat(lnglatCoords)

        radiusRef.current = zone.size;
        setSize(zone.size)

        selectedTypeRef.current = zone.type;
        setType(zone.type)
    }

    function changeType(type1) {
        selectedTypeRef.current = type1;
        setType(type1)
    }
    function changeSize(size1) {
        radiusRef.current = size1;
        setSize(size1)
    }

    const zoneItems =
        Object.values(ZONETYPE).map(type => <option key={type}>{type}</option>);

    return (
    <dialog id="edit_zone_modal" className="modal modal-bottom sm:modal-middle" onSubmit={(event) => editZone(event)}>
        <form className="modal-box">
            <h3 className="text-lg font-bold" ref={topModal}>EDIT!</h3>
            <p className="py-4">Press ESC key or click the button below to close</p>

            <fieldset className="fieldset">
                <legend className="fieldset-legend">Name</legend>
                <input type="text" placeholder="Type here"
                       className="input validator"
                       minLength='1'
                       required
                       value={name}
                       onChange={(e) => setName(e.target.value)}
                />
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

            <fieldset className="fieldset">
                <legend className="fieldset-legend">Types</legend>
                <select value={type} className="select"
                        required
                        onChange={(e) => changeType(e.target.value)}>
                    {zoneItems}
                </select>
            </fieldset>

            <fieldset className="fieldset">
                <legend className="fieldset-legend">Size (Meters)</legend>
                <input
                    type="number"
                    className="input validator"
                    required
                    placeholder="Type a number between 20 and 100"
                    min="20"
                    max="100"
                    title="Must be between be 20 and 100"
                    value={size}
                    onChange={(e) => changeSize(Number(e.target.value))}
                />
                <p className="validator-hint">Must be between be 20 and 100</p>
            </fieldset>

            <MapZone lngLat={lngLat} setLngLat={setLngLat}
                     type={selectedTypeRef} radius={radiusRef}
                     openModal={openEditZoneModal}
            />

            <fieldset className="fieldset">
                <legend className="fieldset-legend">Coordinates</legend>
                <input
                    type="text"
                    className="input validator"
                    required
                    minLength='5'
                    placeholder="No Coordinate Selected"
                    readOnly
                    value={lngLat ? `[${lngLat.lng},${lngLat.lat}]` : ''}
                />
                <p className="validator-hint">Select a spot on the map</p>
            </fieldset>

            <div className="modal-action">
                <button className="btn" type="submit">Edit</button>
                <form method="dialog">
                    <button className="btn">Close</button>
                </form>
            </div>
        </form>
    </dialog>
    )
}

export default EditZoneModal