import React, {useState, useEffect, useRef} from "react";
import AddZoneModal from "./ZonesPage/Modal/AddZoneModal";
import EditZoneModal from "./ZonesPage/Modal/EditZoneModal";

import getTotal from "../../../../functions/getTotal";
import ZonesTable from "./ZonesPage/ZonesTable";
import ZonesShowcase from "./ZonesPage/ZonesShowcase";
import UploadGeoJSONModal from "./ZonesPage/Modal/UploadGeoJSONModal";
import TableNav from "./TableNav";

const ZonesPage = ({resize}) => {
    const [flyCoords, setFlyCoords] = useState([])

    const [openAddZoneModal, setOpenAddZoneModal] = useState(false)
    const [openEditZoneModal, setOpenEditZoneModal] = useState(false)
    const [openUploadGeoJSONModal, setOpenUploadGeoJSONModal] = useState(false)

    const [zones, setZones] = useState([])
    const [hoveredZone, setHoveredZone] = useState(null)
    const [editedZone, setEditZone] = useState(null)

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)
    const [sort, setSort] = useState({
        field: null,
        dir: 1
    });

    useEffect(() => {
        getZones()
    }, [page, amountPerPage, sort]);

    const changePage = (pageNumber) => {
        setPage(pageNumber)
    }

    function getZones() {
        Meteor.call('getZones', page, amountPerPage, sort, (error, result) => {
            if(result) {
                console.log('Zones Found:', result);
                setZones(result.zones)
                setTotalPages(getTotal(result.total, amountPerPage))
            } else {
                console.error(error)
            }
        });
    }

    function editZone(zone) {
        setEditZone(zone)
        setOpenEditZoneModal(true)
    }

    function deleteZone(id) {
        Meteor.call('deleteZone', id)
        getZones()
    }

    function changeAmount(number) {
        setAmountPerPage(number)
    }

    function flyToZone(coords) {
        setFlyCoords(coords)
        setTimeout(() => setFlyCoords([]), 100)
    }

    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/30 bg-base-200 md:flex w-full">

                <ZonesTable zones={zones} flyToZone={flyToZone}
                            editZone={editZone} deleteZone={deleteZone}
                            sort={sort} setSort={setSort}
                            setOpenAddZoneModal={setOpenAddZoneModal}
                            setHoveredZone={setHoveredZone}
                />
                <div className="divider divider-horizontal"/>
                <ZonesShowcase zones={zones} hoveredZone={hoveredZone} resize={resize} flyCoords={flyCoords}/>
            </div>
            <br/>
            <div className="md:flex">

                <TableNav page={page} totalPages={totalPages} changePage={changePage} changeAmount={changeAmount}/>

                <fieldset className="fieldset mr-4">
                    <legend className="fieldset-legend">Upload</legend>
                    <button className="btn btn-success"
                            onClick={() => setOpenUploadGeoJSONModal(!openUploadGeoJSONModal)}>
                        Upload Using Query
                    </button>
                </fieldset>
            </div>

            {/* Modals */}
            <AddZoneModal openAddZoneModal={openAddZoneModal} setOpenAddZoneModal={setOpenAddZoneModal}
                          getZones={getZones}/>
            <EditZoneModal openEditZoneModal={openEditZoneModal} setOpenEditZoneModal={setOpenEditZoneModal}
                           getZones={getZones} zone={editedZone}/>
            <UploadGeoJSONModal openGeoJSONModal={openUploadGeoJSONModal}
                                setOpenGeoJSONModal={setOpenUploadGeoJSONModal} getZones={getZones}/>
        </>
    )
}

export default ZonesPage