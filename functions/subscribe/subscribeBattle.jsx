import React, {useEffect} from "react";
import { useTracker } from 'meteor/react-meteor-data';
import {BattlesCollection} from "../../imports/api/battles/collection";
import {BATTLESTATUS} from "../../imports/api/battles/enums";

export function subscribeBattle(userId, setCurrentBattle) {

    const { battle } = useTracker(() => {
        if (!userId) {
            return { loading: true, battles: [] };
        }

        const handle = Meteor.subscribe('currentBattle');
        const loading = !handle.ready();
        const battle = loading ? undefined : BattlesCollection.findOne({status: {$nin: [BATTLESTATUS.FORFEIT, BATTLESTATUS.ENDED]}});

        return { battle };
    }, [userId]);

    useEffect(() => {
        setCurrentBattle(battle)
    }, [battle]);
}