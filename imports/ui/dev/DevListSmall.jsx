import React, {useState, useEffect} from 'react';
import '/imports/styling/Settings.css'
import {useNavigate} from "react-router-dom";

const DevListSmall = ({playerInfo, settingsActive}) => {

    const [shouldRender, setShouldRender] = useState(settingsActive);
    const [animationActive, setAnimationActive] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        setAnimationActive(true);
        if (settingsActive) {
            setShouldRender(true);
        } else {
            const timeout = setTimeout(() => setShouldRender(false), 500);
            return () => clearTimeout(timeout);
        }
    }, [settingsActive]);

    const onAnimationEnd = () => {
        setAnimationActive(false);
    }

    const goToSettings = () => {
        navigate('/settings');
    }

    const goToDev = () => {
        navigate('/dev');
    }

    if (!shouldRender || playerInfo === null) return null;

    return (
        <div className={"settings-box " + (animationActive ? (settingsActive ? "animate" : "animateBack") : "")}
             onAnimationEnd={onAnimationEnd}
        >
            <h2>Settings</h2>

            <div className="setting-item">
                {playerInfo.username}
            </div>
            <div className="setting-item">
                {playerInfo.email}
            </div>
            <div className="setting-item">
                {playerInfo.team}
            </div>

            <button className="simple-button"
                    onClick={goToSettings}
            >
                View full settings
            </button>

            <button className="simple-button"
                    onClick={goToDev}
            >
                View Developer Page
            </button>

        </div>

    )
};

export default DevListSmall
