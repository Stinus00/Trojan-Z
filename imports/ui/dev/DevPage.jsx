import React, { useState, useEffect } from 'react';
import MapCircleScanner from "../map/layers/MapCircleScannerLayer";
import MapPlayersLayer from "../map/layers/MapPlayersLayer";
import PlayersPage from "./Page/PlayersPage";
import ZonesPage from "./Page/ZonesPage";
import ItemsPage from "./Page/ItemsPage";
import BattlesPage from "./Page/BattlesPage";

const DevPage = () => {

    const [resize, setResize] = useState(false)

    return (
        <>
            {/* Tabs */}
            <div className="tabs tabs-border ">
                <input type="radio" name="my_tabs_2" className="tab text-xl" aria-label="Players" defaultChecked/>
                    <div className="tab-content border-base-300 bg-base-100 p-10">
                        <PlayersPage />
                    </div>

                <input type="radio" name="my_tabs_2" className="tab text-xl" aria-label="Zones" onClick={() => setResize(true)}/>
                    <div className="tab-content border-base-300 bg-base-100 p-10">
                        <ZonesPage resize={resize} />
                    </div>

                <input type="radio" name="my_tabs_2" className="tab text-xl" aria-label="Items"/>
                    <div className="tab-content border-base-300 bg-base-100 p-10">
                        <ItemsPage />
                    </div>

                <input type="radio" name="my_tabs_2" className="tab text-xl" aria-label="Attacks"/>
                    <div className="tab-content border-base-300 bg-base-100 p-10">
                        <BattlesPage />
                    </div>
            </div>
        </>
    )

};

export default DevPage