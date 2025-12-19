import React, {useState, useEffect} from "react";
import AddZoneModal from "./ZonesPage/Modal/AddZoneModal";
import EditZoneModal from "./ZonesPage/Modal/EditZoneModal";

import getTotal from "../../../../functions/getTotal";
import ZonesTable from "./ZonesPage/ZonesTable";
import ZonesShowcase from "./ZonesPage/ZonesShowcase";
import MapZone from "./ZonesPage/Modal/MapZone";
import {MapboxMap} from "../../map/Map";
import UploadGeoJSONModal from "./ZonesPage/Modal/UploadGeoJSONModal";
import TableNav from "./TableNav";

const ZonesPage = ({resize}) => {
    const [openAddZoneModal, setOpenAddZoneModal] = useState(false)
    const [openEditZoneModal, setOpenEditZoneModal] = useState(false)
    const [openUploadGeoJSONModal, setOpenUploadGeoJSONModal] = useState(false)

    const [zones, setZones] = useState([])
    const [hoveredZone, setHoveredZone] = useState(null)

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    useEffect(() => {
        getZones()
    }, [page, amountPerPage]);

    const changePage = (pageNumber) => {
        setPage(pageNumber)
    }

    function getZones() {
        Meteor.call('getZones', page, amountPerPage, (error, result) => {
            if(result) {
                console.log('Zones Found:', result);
                setZones(result.zones)
                setTotalPages(getTotal(result.total, amountPerPage))
            } else {
                console.error(error)
            }
        });
    }

    function deleteZone(id) {
        Meteor.call('deleteZone', id)
        getZones()
    }

    function changeAmount(number) {
        setAmountPerPage(number)
    }

    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/30 bg-base-200 flex w-full">

                <ZonesTable zones={zones} deleteZone={deleteZone}
                            setOpenAddZoneModal={setOpenAddZoneModal}
                            setOpenEditZoneModal={setOpenEditZoneModal}
                            setHoveredZone={setHoveredZone}
                />
                <div className="divider divider-horizontal"/>
                <ZonesShowcase zones={zones} hoveredZone={hoveredZone} resize={resize}/>
            </div>
            <br/>
            <div className="join">

                <TableNav page={page} totalPages={totalPages} changePage={changePage} changeAmount={changeAmount}/>

                <fieldset className="fieldset ml-4">
                    <legend className="fieldset-legend">Upload</legend>
                    <button className="btn btn-success"
                            onClick={() => setOpenUploadGeoJSONModal(!openUploadGeoJSONModal)}>
                        Upload GeoJSON
                    </button>
                </fieldset>
            </div>

            {/* Modals */}
            <AddZoneModal openAddZoneModal={openAddZoneModal} setOpenAddZoneModal={setOpenAddZoneModal}
                          getZones={getZones}/>
            <EditZoneModal openEditZoneModal={openEditZoneModal} setOpenEditZoneModal={setOpenEditZoneModal}
                           getZones={getZones} zone={hoveredZone}/>
            <UploadGeoJSONModal openGeoJSONModal={openUploadGeoJSONModal}
                                setOpenGeoJSONModal={setOpenUploadGeoJSONModal} getZones={getZones}/>
        </>
    )
}

export default ZonesPage