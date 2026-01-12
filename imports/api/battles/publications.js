import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check'
import _ from 'lodash';
import {BattlesCollection} from './collection';
import {BattlesSchema} from "./schema";
import {PlayersCollection} from "../players/collection";
import {BATTLESTATUS} from "./enums";

BattlesCollection.schema = BattlesSchema;

Meteor.publish('battles.all', async function (page = 1, limit = 5) {

    check(page, Number);
    check(limit, Number);

    console.log(page)
    console.log(limit)

    let skip = (page - 1) * limit;
    if (skip < 0)
        skip = 0

    console.log('skip battles.all', skip)

    const battlesCursor = BattlesCollection.find({}, {
        sort: {createdAt: -1},
        limit,
        skip,
    })

    const playerIds = [];

    for await (const battle of battlesCursor) {
        if (battle.challengerId) playerIds.push(battle.challengerId);
        if (battle.targetId) playerIds.push(battle.targetId);
    }

    const uniquePlayerIds = _.uniq(playerIds);
    console.log('Unique', uniquePlayerIds);

    const playerCursors = PlayersCollection.find(
        {_id: {$in: uniquePlayerIds}},
        {
            fields: {
                username: 1,
                email: 1,
                team: 1
            }
        }
    );
    return [battlesCursor, playerCursors];
});

Meteor.publish('currentBattle', function () {
    if (!this.userId) return this.ready();

    return BattlesCollection.find({
            $or: [
                {challengerId: this.userId},
                {targetId: this.userId}
            ],
            status: {$nin: [BATTLESTATUS.ENDED]}
        },
        { sort: { createdAt: -1 } }
    );
});
