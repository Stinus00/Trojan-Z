import React, {useState, useEffect} from "react";
import AddZoneModal from "./ZonesPage/Modal/AddZoneModal";

import getTotal from "../../../../hooks/getTotal";
import ZonesTable from "./ZonesPage/ZonesTable";
import ZonesShowcase from "./ZonesPage/ZonesShowcase";
import MapZone from "./ZonesPage/Modal/MapZone";
import {MapboxMap} from "../../map/Map";

const ZonesPage = () => {
    const [openAddZoneModal, setOpenAddZoneModal] = useState(false)

    const [zones, setZones] = useState([])

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    useEffect(() => {
        getZones()
    }, [page]);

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

    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-200 flex w-full">
                <ZonesTable zones={zones} deleteZone={deleteZone}
                            openAddZoneModal={openAddZoneModal} setOpenAddZoneModal={setOpenAddZoneModal}/>
                <div className="divider divider-horizontal"></div>
                <ZonesShowcase zones={zones}/>
            </div>
            <br/>
            <div name="pages" className="join">
            <button className={`join-item btn ${page <= 1 ? 'btn-disabled' : ''}`}
                        onClick={() => changePage(page - 1)}>«
                </button>

                {page - 2 > 0 &&
                    <button className="join-item btn" onClick={() => changePage(page - 2)}>{page - 2}</button>}
                {page - 1 > 0 &&
                    <button className="join-item btn" onClick={() => changePage(page - 1)}>{page - 1}</button>}
                <button className="join-item btn btn-active">{page}</button>
                {page + 1 <= totalPages &&
                    <button className="join-item btn" onClick={() => changePage(page + 1)}>{page + 1}</button>}
                {page + 2 <= totalPages &&
                    <button className="join-item btn" onClick={() => changePage(page + 2)}>{page + 2}</button>}

                <button className={`join-item btn ${page >= totalPages ? 'btn-disabled' : ''}`}
                        onClick={() => changePage(page + 1)}>»
                </button>
            </div>

            <AddZoneModal openAddZoneModal={openAddZoneModal} setOpenAddZoneModal={setOpenAddZoneModal} getZones={getZones}/>
        </>
    )
}

export default ZonesPage