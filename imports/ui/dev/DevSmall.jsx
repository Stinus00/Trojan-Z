import { Meteor } from 'meteor/meteor';
import React, { useState } from 'react';
import SettingsButton from "./SettingsButton";
import DevListSmall from "./DevListSmall";

const DevSmall = () => {
    const [settingsActive, setSettingsActive] = useState(false);

    const [playerInfo, setPlayerInfo] = useState(null);

    if(!playerInfo)
    {
        Meteor.call('getPlayerById', (error, result) => {
            if (error) {
                console.error('Error:', error);
            } else {
                console.log('User Data:', result);
                setPlayerInfo(result);
            }
        });
    }

    return (
        <div className="settings">
            <SettingsButton settingsActive={settingsActive} setSettingsActive={setSettingsActive}/>
            {playerInfo &&
                <DevListSmall playerInfo={playerInfo}
                              settingsActive={settingsActive}
            />
        }
        </div>
    );
};

export default DevSmall;