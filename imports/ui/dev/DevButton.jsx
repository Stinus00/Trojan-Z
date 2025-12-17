import React, {useState} from 'react';
import '/imports/styling/Settings.css'

const DevButton = ({settingsActive, setSettingsActive}) => {

    const [animationActive, setAnimationActive] = useState(false);

    const show = () => {
        setSettingsActive(true);
        setAnimationActive(true);
    };

    const hide = () => {
        setSettingsActive(false);
        setAnimationActive(true);
    };

    const onAnimationEnd = () => {
        setAnimationActive(false);
    };

    return (
        <button
            className="settings-button"
            aria-label="DevSmall"
            onClick={settingsActive ? hide : show}
        >
            <img
                src="/images/settings-icon-2.png"
                alt="DevSmall Icon"
                className={"settings-icon " + (animationActive ? (settingsActive ? "animate" : "animateBack") : "")}
                onAnimationEnd={onAnimationEnd}
            />
        </button>
    )
};

export default DevButton
