import {editSVG, deleteSVG} from "./svg/actionButtonSVG";
import React from "react";

export const editButton = ({onClick}) => {
    return (
            <button className="btn btn-primary btn-square btn-sm mr-2"
                    onClick={onClick}>{editSVG}</button>
        )
}

export const deleteButton = ({onClick}) => {
    return (
        <button className="btn btn-error btn-square btn-sm mr-2"
                onClick={onClick}>{deleteSVG}</button>
    )
}