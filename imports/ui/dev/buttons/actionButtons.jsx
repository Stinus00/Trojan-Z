import {editSVG, deleteSVG, resetPasswordSVG} from "./svg/actionButtonSVG";
import React, {useState} from "react";

export const editButton = ({onClick, tooltip="Edit"}) => {
    return (
            <div className="tooltip"
                 data-tip={tooltip}>
                <button className="btn btn-primary btn-square btn-sm mr-2"
                        onClick={onClick}>{editSVG}</button>
            </div>
        )
}

export const deleteButton = ({onClick, tooltip="Delete"}) => {
    return (
        <div className="tooltip tooltip-error"
             data-tip={tooltip}>
            <button className="btn btn-error btn-square btn-sm mr-2"
                    onClick={onClick}>{deleteSVG}</button>
        </div>
    )
}

export const resetPasswordButton = ({onClick, tooltip="Reset Password"}) => {
    return (
        <div className="tooltip tooltip-warning"
             data-tip={tooltip}>
            <button className="btn btn-warning btn-square btn-sm mr-2"
                    onClick={onClick}>{resetPasswordSVG}</button>
        </div>
    )
}