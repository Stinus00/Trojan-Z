import React, {useEffect, useState} from 'react'
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {
    const navigate = useNavigate();
    const devPage = () => {
        navigate('/dev');
    }

    return (
        <>
            <button className="btn btn-accent absolute bottom-16 left-5 z-100" onClick={devPage}>
                Dev Page
            </button>
        </>
    )
}

export default LogoutButton