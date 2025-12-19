import {editSVG, deleteSVG, resetPasswordSVG} from "./svg/actionButtonSVG";
import React, {useState} from "react";

export const editButton = ({onClick}) => {
    return (
            <div className="tooltip"
                 data-tip={"Edit"}>
                <button className="btn btn-primary btn-square btn-sm mr-2"
                        onClick={onClick}>{editSVG}</button>
            </div>
        )
}

export const deleteButton = ({onClick}) => {
    return (
        <div className="tooltip tooltip-error"
             data-tip={"Delete"}>
            <button className="btn btn-error btn-square btn-sm mr-2"
                    onClick={onClick}>{deleteSVG}</button>
        </div>
    )
}

export const resetPasswordButton = ({onClick}) => {
    return (
        <div className="tooltip tooltip-warning"
             data-tip={"Reset Password"}>
            <button className="btn btn-warning btn-square btn-sm mr-2"
                    onClick={onClick}>{resetPasswordSVG}</button>
        </div>
    )
}