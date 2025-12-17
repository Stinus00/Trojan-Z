import React, {useRef, useState, useEffect} from "react";
import {ZONETYPE} from "../../../../../api/zones/enums";
import MapZoneModal from "./MapZoneModal";
import MapZone from "./MapZone";

const UploadGeoJSONModal = ({openGeoJSONModal, setOpenGeoJSONModal, getZones}) => {

    const [geoJSONFile, setGeoJSONFile] = useState(null)

    const topModal = useRef();

    const uploadGeoJSONModal = document.getElementById('upload_geojson_modal');

    if(uploadGeoJSONModal)
        uploadGeoJSONModal.addEventListener('close', () => {
            resetData()
            setOpenAddZoneModal(false)
        });

    useEffect(() => {
        if(uploadGeoJSONModal)
        {
            uploadGeoJSONModal.showModal()

            // topModal.current?.scrollIntoView({block:'nearest'})

            // console.log(lngLat)
        }
    }, [uploadGeoJSONModal]);

    function uploadGeoJSON(e) {

        e.preventDefault()

        Meteor.call('addZone', geoJSONFile)

        getZones()

        resetData()

        uploadGeoJSONModal.close()
    }

    function resetData() {
        // Todo: do something
    }

    // function changeType(type1) {
    //     selectedTypeRef.current = type1;
    //     setType(type1)
    // }
    // function changeSize(size1) {
    //     radiusRef.current = size1;
    //     setSize(size1)
    // }

    const zoneItems =
        Object.values(ZONETYPE).map(type => <option key={type}>{type}</option>);

    return (
        <dialog id="upload_geojson_modal" className="modal modal-bottom sm:modal-middle" onSubmit={(event) => addZone(event)}>
            <form className="modal-box">
                <h3 className="text-lg font-bold" ref={topModal}>Hello!</h3>
                <p className="py-4">Press ESC key or click the button below to close</p>

                <fieldset className="fieldset">
                    <legend className="fieldset-legend">Upload File</legend>
                    {/*<input type="file" className="file-input"/>*/}
                </fieldset>

                <fieldset className="fieldset">
                    <legend className="fieldset-legend">Upload File</legend>
                    <input type="file" required className="file-input"/>
                </fieldset>

                {/*<MapZone lngLat={lngLat} setLngLat={setLngLat}*/}
                {/*         type={selectedTypeRef} radius={radiusRef}*/}
                {/*         openAddZoneModal={openAddZoneModal}*/}
                {/*/>*/}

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

export default UploadGeoJSONModal