import React, {useEffect, useState} from 'react'
import {Meteor} from "meteor/meteor";

const LogoutButton = () => {
    const logOut = () => {
        Meteor.logout()
    }

    return (
        <>
            <button className="btn btn-error absolute bottom-5 left-5 z-100" onClick={logOut}>
                Log Out
            </button>
        </>
    )
}

export default LogoutButton