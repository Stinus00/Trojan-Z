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
            setOpenGeoJSONModal(false)
        });

    useEffect(() => {
        if(openGeoJSONModal)
        {
            uploadGeoJSONModal.showModal()

            // topModal.current?.scrollIntoView({block:'nearest'})

            // console.log(lngLat)
        }
    }, [openGeoJSONModal]);

    function uploadGeoJSON(e) {

        e.preventDefault()

        // Meteor.call('addZone', geoJSONFile)

        getZones()

        resetData()

        uploadGeoJSONModal.close()
    }

    const handleChange = e => {
        const fileReader = new FileReader();
        fileReader.readAsText(e.target.files[0]);
        fileReader.onload = e => {
            console.log("e.target.result", e.target.result);
            setGeoJSONFile(e.target.result);
        };
    };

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
        <dialog id="upload_geojson_modal" className="modal modal-bottom sm:modal-middle" onSubmit={(event) => uploadGeoJSON(event)}>
            <form className="modal-box">
                <h3 className="text-lg font-bold" ref={topModal}>Hello!</h3>
                <p className="py-4">Press ESC key or click the button below to close</p>

                {/*<fieldset className="fieldset">*/}
                {/*    <legend className="fieldset-legend">Upload GeoJSON file</legend>*/}
                {/*    <input type="file" className="file-input" accept=".geojson" onChange={e => handleChange(e)}/>*/}
                {/*    <label className="label">Max size 2MB</label>*/}
                {/*</fieldset>*/}
                <br/>

                <div className="mockup-code w-full h-full right-px mr-4">
                  <pre
                      data-prefix="~">
                      <b>QUERY</b>
                      <p></p>
                      <code className="text-balance">
                          <textarea className="textarea textarea-ghost w-full" placeholder="No Query Given" style={{outlineWidth: 0, backgroundColor: "black"}}></textarea>
                      </code>
                  </pre>
                </div>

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