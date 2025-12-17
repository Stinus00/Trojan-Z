import { Meteor } from 'meteor/meteor';
import {BattlesCollection} from './collection';
import {BattlesSchema} from "./schema";

BattlesCollection.schema = BattlesSchema;

Meteor.publish('battlesRound', function (roundId) {
    if(!this.userId) return this.ready();
    return BattlesCollection.find({roundId: roundId})
});

Meteor.publish('myBattles', function () {
    if (!this.userId) return this.ready();
    return BattlesCollection.find({
        $or: [
            { challengerId: this.userId },
            { targetPlayerId: this.userId }
        ]
    });
});

Meteor.publish('currentBattles', function () {
    if (!this.userId) return this.ready();

    return BattlesCollection.find({
        $or: [
            {challengerId: this.userId},
            {targetId: this.userId}
        ],
        status: {$nin: [BattleStatus.FINISHED]}
    },
        { sort: { createdAt: -1 } }
    );
});
