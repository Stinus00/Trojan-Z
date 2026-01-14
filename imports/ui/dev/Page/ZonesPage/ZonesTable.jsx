import {deleteButton, editButton} from "../../buttons/actionButtons";
import React, {useState} from "react";
import {ZONETYPE} from "/imports/api/zones/enums";
import '/styling/ZonesList.css'

const ZonesTable = ({zones, editZone, deleteZone, flyToZone, sort, setSort, setOpenAddZoneModal, setHoveredZone, itemRefs, highlightedItemId}) => {
    const badgeColor = (zonetype) => {
        switch(zonetype) {
            case ZONETYPE.DISINFECTION:
                return "badge-success"
            case ZONETYPE.DROPOFF:
                return "badge-warning"
            case ZONETYPE.RESUPPLY:
                return "badge-primary"
            default:
                return "badge-neutral"
        }
    }

    function onFilter(name) {
        if(sort.field === name && sort.dir === 1)
            setSort({ field: name, dir: -1 })
        else
            setSort({ field: name, dir: 1 })
    }

    return (
        <div className="overflow-x-auto h-105">
            <table className="table table-pin-rows" onMouseLeave={() => setHoveredZone(null)}>
                {/* head */}
                <thead>
                <tr>
                    <th className="whitespace-nowrap left-0 bg-base-100">
                        <button className="btn btn-ghost" id={'name'} name={'name'}
                                onClick={() => onFilter('name')}>
                            {sort.field === 'name' && filterSVG}
                            {(sort.field === 'name' && sort.dir === 1) && downArrowSVG}
                            {(sort.field === 'name' && sort.dir === -1) && upArrowSVG}
                            Name
                        </button>
                    </th>
                    <th>
                        <button className="btn btn-ghost" id={'type'} name={'type'}
                                onClick={() => onFilter('type')}>
                            {sort.field === 'type' && filterSVG}
                            {(sort.field === 'type' && sort.dir === 1) && downArrowSVG}
                            {(sort.field === 'type' && sort.dir === -1) && upArrowSVG}
                            Type
                        </button>
                    </th>
                    {/*<th>*/}
                    {/*    <button className="btn btn-ghost" name={'id'}*/}
                    {/*            onClick={() => onFilter('_id')}>*/}
                    {/*        {sort.field === '_id' && filterSVG}*/}
                    {/*        {(sort.field === '_id' && sort.dir === 1) && downArrowSVG}*/}
                    {/*        {(sort.field === '_id' && sort.dir === -1) && upArrowSVG}*/}
                    {/*        ID*/}
                    {/*    </button>*/}
                    {/*</th>*/}
                    <th>
                        <button className="btn btn-ghost" name={'location'}
                                onClick={() => onFilter('location')}>
                            {sort.field === 'location' && filterSVG}
                            {(sort.field === 'location' && sort.dir === 1) && downArrowSVG}
                            {(sort.field === 'location' && sort.dir === -1) && upArrowSVG}
                            Location
                        </button>
                    </th>
                    <th>
                        Size
                    </th>
                    <th>
                        <button className="btn btn-success" onClick={() => setOpenAddZoneModal(true)}>
                            {plusSVG}
                            Add
                        </button>
                    </th>
                </tr>
                </thead>
                <tbody>
                {zones !== [] && zones.map((zone) => (
                        <tr className={`${highlightedItemId === zone._id ? 'highlightItem' : ''} hover:bg-base-300 h-full`} key={zone._id}
                            ref={(el) => (itemRefs.current[zone._id] = el)}
                            onMouseEnter={() => setHoveredZone(zone)} onDoubleClick={() => flyToZone(zone.lnglat.coordinates)}>
                            <td className="whitespace-nowrap left-0">{zone.name}</td>
                            <td>
                                <div className={"badge badge-outline badge-soft " + badgeColor(zone.type)}>
                                    {zone.type}</div>
                            </td>
                            {/*<td>{zone._id}</td>*/}
                            <td>
                                {zone.location}
                            </td>
                            <td>{zone.size}</td>
                            <th>
                                {editButton({onClick: () => editZone(zone)})}
                                {deleteButton({onClick: () => deleteZone(zone._id)})}
                            </th>
                        </tr>
                    )
                )}
                </tbody>
            </table>
        </div>
    )
}

const filterSVG = (
    <svg width="16" height="16" viewBox="0 0 24.00 24.00" fill="none"
         className="stroke-current"
         xmlns="http://www.w3.org/2000/svg">
        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
        <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"
           strokeWidth="4.8">
            <path
                d="M3 4.6C3 4.03995 3 3.75992 3.10899 3.54601C3.20487 3.35785 3.35785 3.20487 3.54601 3.10899C3.75992 3 4.03995 3 4.6 3H19.4C19.9601 3 20.2401 3 20.454 3.10899C20.6422 3.20487 20.7951 3.35785 20.891 3.54601C21 3.75992 21 4.03995 21 4.6V6.33726C21 6.58185 21 6.70414 20.9724 6.81923C20.9479 6.92127 20.9075 7.01881 20.8526 7.10828C20.7908 7.2092 20.7043 7.29568 20.5314 7.46863L14.4686 13.5314C14.2957 13.7043 14.2092 13.7908 14.1474 13.8917C14.0925 13.9812 14.0521 14.0787 14.0276 14.1808C14 14.2959 14 14.4182 14 14.6627V17L10 21V14.6627C10 14.4182 10 14.2959 9.97237 14.1808C9.94787 14.0787 9.90747 13.9812 9.85264 13.8917C9.7908 13.7908 9.70432 13.7043 9.53137 13.5314L3.46863 7.46863C3.29568 7.29568 3.2092 7.2092 3.14736 7.10828C3.09253 7.01881 3.05213 6.92127 3.02763 6.81923C3 6.70414 3 6.58185 3 6.33726V4.6Z"
                strokeWidth="2" strokeLinecap="round"
                strokeLinejoin="round"></path>
        </g>
        <g id="SVGRepo_iconCarrier">
            <path
                d="M3 4.6C3 4.03995 3 3.75992 3.10899 3.54601C3.20487 3.35785 3.35785 3.20487 3.54601 3.10899C3.75992 3 4.03995 3 4.6 3H19.4C19.9601 3 20.2401 3 20.454 3.10899C20.6422 3.20487 20.7951 3.35785 20.891 3.54601C21 3.75992 21 4.03995 21 4.6V6.33726C21 6.58185 21 6.70414 20.9724 6.81923C20.9479 6.92127 20.9075 7.01881 20.8526 7.10828C20.7908 7.2092 20.7043 7.29568 20.5314 7.46863L14.4686 13.5314C14.2957 13.7043 14.2092 13.7908 14.1474 13.8917C14.0925 13.9812 14.0521 14.0787 14.0276 14.1808C14 14.2959 14 14.4182 14 14.6627V17L10 21V14.6627C10 14.4182 10 14.2959 9.97237 14.1808C9.94787 14.0787 9.90747 13.9812 9.85264 13.8917C9.7908 13.7908 9.70432 13.7043 9.53137 13.5314L3.46863 7.46863C3.29568 7.29568 3.2092 7.2092 3.14736 7.10828C3.09253 7.01881 3.05213 6.92127 3.02763 6.81923C3 6.70414 3 6.58185 3 6.33726V4.6Z"
                strokeWidth="0.00024000000000000003" strokeLinecap="round"
                strokeLinejoin="round"></path>
        </g>
    </svg>
)

const plusSVG = (
    <svg width="20" height="20" viewBox="0 0 32.00 32.00" version="1.1"
         xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink"
         xmlns:sketch="http://www.bohemiancoding.com/sketch/ns" fill="#000"
         transform="matrix(-1, 0, 0, 1, 0, 0)">
        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
        <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"
           stroke="#CCCCCC" strokeWidth="6.4"><title>plus</title>
            <desc>Created with Sketch Beta.</desc>
            <defs></defs>
            <g id="Page-1" strokeWidth="0.032" fill="#000" fillRule="evenodd"
               sketch:type="MSPage">
                <g id="Icon-Set" sketch:type="MSLayerGroup"
                   transform="translate(-360.000000, -1035.000000)" fill="#000">
                    <path
                        d="M388,1053 L378,1053 L378,1063 C378,1064.1 377.104,1065 376,1065 C374.896,1065 374,1064.1 374,1063 L374,1053 L364,1053 C362.896,1053 362,1052.1 362,1051 C362,1049.9 362.896,1049 364,1049 L374,1049 L374,1039 C374,1037.9 374.896,1037 376,1037 C377.104,1037 378,1037.9 378,1039 L378,1049 L388,1049 C389.104,1049 390,1049.9 390,1051 C390,1052.1 389.104,1053 388,1053 L388,1053 Z M388,1047 L380,1047 L380,1039 C380,1036.79 378.209,1035 376,1035 C373.791,1035 372,1036.79 372,1039 L372,1047 L364,1047 C361.791,1047 360,1048.79 360,1051 C360,1053.21 361.791,1055 364,1055 L372,1055 L372,1063 C372,1065.21 373.791,1067 376,1067 C378.209,1067 380,1065.21 380,1063 L380,1055 L388,1055 C390.209,1055 392,1053.21 392,1051 C392,1048.79 390.209,1047 388,1047 L388,1047 Z"
                        id="plus" sketch:type="MSShapeGroup"></path>
                </g>
            </g>
        </g>
        <g id="SVGRepo_iconCarrier"><title>plus</title>
            <desc>Created with Sketch Beta.</desc>
            <defs></defs>
            <g id="Page-1" strokeWidth="0.032" fill="none" fillRule="evenodd"
               sketch:type="MSPage">
                <g id="Icon-Set" sketch:type="MSLayerGroup"
                   transform="translate(-360.000000, -1035.000000)" fill="#000">
                    <path
                        d="M388,1053 L378,1053 L378,1063 C378,1064.1 377.104,1065 376,1065 C374.896,1065 374,1064.1 374,1063 L374,1053 L364,1053 C362.896,1053 362,1052.1 362,1051 C362,1049.9 362.896,1049 364,1049 L374,1049 L374,1039 C374,1037.9 374.896,1037 376,1037 C377.104,1037 378,1037.9 378,1039 L378,1049 L388,1049 C389.104,1049 390,1049.9 390,1051 C390,1052.1 389.104,1053 388,1053 L388,1053 Z M388,1047 L380,1047 L380,1039 C380,1036.79 378.209,1035 376,1035 C373.791,1035 372,1036.79 372,1039 L372,1047 L364,1047 C361.791,1047 360,1048.79 360,1051 C360,1053.21 361.791,1055 364,1055 L372,1055 L372,1063 C372,1065.21 373.791,1067 376,1067 C378.209,1067 380,1065.21 380,1063 L380,1055 L388,1055 C390.209,1055 392,1053.21 392,1051 C392,1048.79 390.209,1047 388,1047 L388,1047 Z"
                        id="plus" sketch:type="MSShapeGroup"></path>
                </g>
            </g>
        </g>
    </svg>
)

const upArrowSVG = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
         className="stroke-current"
         style={{marginLeft: '-12px'}}
    >
        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
        <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
        <g id="SVGRepo_iconCarrier">
            <path d="M16 14L12 10L8 14" strokeWidth="2" strokeLinecap="round"
                  strokeLinejoin="round"></path>
        </g>
    </svg>
)

const downArrowSVG = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
         className="stroke-current"
         style={{marginLeft: '-12px'}}
    >
        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
        <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
        <g id="SVGRepo_iconCarrier">
            <path d="M8 10L12 14L16 10" strokeWidth="2" strokeLinecap="round"
                  strokeLinejoin="round"></path>
        </g>
    </svg>
)

export default ZonesTable