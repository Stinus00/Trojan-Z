import React, {useRef, useState, useEffect} from "react";
import {ZONETYPE} from "../../../../../api/zones/enums";
import MapZoneModal from "./MapZoneModal";
import MapZone from "./MapZone";

const AddZoneModal = ({openAddZoneModal, setOpenAddZoneModal, getZones}) => {

    const [name, setName] = useState("")
    const [location, setLocation] = useState("")
    const [type, setType] = useState("none")
    const [size, setSize] = useState(30)
    const [lngLat, setLngLat] = useState(null)

    const topModal = useRef();
    const selectedTypeRef = useRef(ZONETYPE.NONE);
    const radiusRef = useRef(size);

    const addZoneModal = document.getElementById('add_zone_modal');

    if(addZoneModal)
        addZoneModal.addEventListener('close', () => {
            resetData()
            setOpenAddZoneModal(false)
        });

    useEffect(() => {
        if(openAddZoneModal)
        {
            addZoneModal.showModal()

            topModal.current?.scrollIntoView({block:'nearest'})

            console.log(lngLat)
            console.log(openAddZoneModal)
        }
    }, [openAddZoneModal]);

    function addZone(e) {

        e.preventDefault()

        const details =
            {   name,
                coordinates: [lngLat.lng,lngLat.lat],
                type,
                size,
                location
            }

        Meteor.call('addZone', details)

        getZones()

        resetData()

        add_zone_modal.close()
    }

    function resetData() {
        setName("")
        setLngLat(null)
        setSize(30)
        setType(ZONETYPE.NONE)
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
    <dialog id="add_zone_modal" className="modal modal-bottom sm:modal-middle" onSubmit={(event) => addZone(event)}>
        <form className="modal-box">
            <h3 className="text-lg font-bold" ref={topModal}>Hello!</h3>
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
                <select defaultValue={type} className="select"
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
                     openModal={openAddZoneModal}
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
                <button className="btn" type="submit">Add</button>
                <form method="dialog">
                    <button className="btn">Close</button>
                </form>
            </div>
        </form>
    </dialog>
    )
}

export default AddZoneModal