import {Meteor} from 'meteor/meteor';
import {check} from 'meteor/check';
import {BattlesCollection} from './collection';
import {BattlesSchema} from "./schema";
import {PlayersCollection} from "../players/collection";
import {BATTLESTATUS} from "./enums";
import {TEAMS} from "../players/enums";

const battleTimeouts = new Map();

function createTimeout(battleId, delay, challengerId) {
    const timeoutId = Meteor.setTimeout(async () => {
        const battle = await BattlesCollection.findOneAsync(battleId);
        if (battle) {
            let t = new Date();
            t.setSeconds(t.getSeconds() + delay);

            await BattlesCollection.updateAsync(battleId, { $set: { status: BATTLESTATUS.FORFEIT, winner: challengerId, endTime: t }});
            console.log(`Battle ${battleId} expired automatically.`);
        }
        battleTimeouts.delete(battleId);
    }, delay);

    battleTimeouts.set(battleId, timeoutId);

    console.log("Timeout Created:", battleId, delay)
}

function clearTimeout(battle, battleId) {
    if (!battle) throw new Meteor.Error("not-found", "Challenge not found");
    if (battle.status !== BATTLESTATUS.PENDING) throw new Meteor.Error("invalid", "Challenge not pending");

    const timeoutId = battleTimeouts.get(battleId);
    if (timeoutId) {
        Meteor.clearTimeout(timeoutId);
        battleTimeouts.delete(battleId);
        console.log(`Cancelled expiration timer for battle ${battleId}`);
    }
}

async function insertBattle({challengerId, targetId, startTime, status = BATTLESTATUS.PENDING }) {
    BattlesSchema.validate({challengerId, targetId, status, startTime,
        createdAt: new Date(), lastEditedAt: new Date()})

    return await BattlesCollection.insertAsync({
        challengerId,
        targetId,
        status,
        startTime,
        createdAt: new Date(),
        lastEditedAt: new Date()
    });
}

Meteor.methods({
    async getBattles(page = 1, limit = 10) {

        check(page, Number);
        check(limit, Number);

        const skip = (page - 1) * limit;

        console.log(skip)

        const battlesPromise = await BattlesCollection
            .find({ },
                {
                    skip,
                    limit,
                    sort: { createdAt: -1 }
                })
            .fetch()

        for (const battleKey in battlesPromise) {
            const battle = battlesPromise[battleKey]

            const challengerInfo = await PlayersCollection
                .findOneAsync({ _id: battle.challengerId })
            const targetInfo = await PlayersCollection
                .findOneAsync({ _id: battle.targetId })

            battlesPromise[battleKey] = {...battle, challengerInfo, targetInfo}
        }

        const total = await BattlesCollection.find().countAsync();

        console.log('All Challenges', battlesPromise);
        console.log('Total Challenges', total);

        const battles = await battlesPromise;

        return {battles, total};
    },
    async getTotalBattles() {
        return await BattlesCollection.find().countAsync()
    },

    async battlePlayer({targetId, startTimeModifierSeconds = 15 /* 5 Seconds */, itemModifier = null}) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to send battles.');
        }

        const startTimeModifier = startTimeModifierSeconds * 1000

        const startTime = new Date()
        let time = startTime.getTime() + startTimeModifier
        startTime.setTime(time)

        const challengerId = this.userId;

        if (challengerId === targetId) {
            throw new Meteor.Error('invalid-battle', 'You cannot battle yourself.');
        }

        const existing = await BattlesCollection.findOneAsync({
            challengerId: challengerId,
            targetId: targetId,
            status: {$in: [BATTLESTATUS.PENDING,BATTLESTATUS.ONGOING]},
        });

        console.log('Check If Exists', existing);

        if (existing) {
            throw new Meteor.Error('already-battled', 'Player already in a battle');
        }

        const battleId = await insertBattle({ challengerId, targetId, startTime });

        const delay = startTime.getTime() - new Date().getTime()

        createTimeout(battleId, delay, challengerId)

        return battleId
    },

    async acceptBattle(battleId,
                          startTimeModifierSeconds = 15 /* 15 Seconds */,
                          endTimeModifierSeconds = 1200 /* 20 Minutes */) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to forfeit battles.');
        }

        const battle = await BattlesCollection.findOneAsync({_id: battleId}, {fields: {status: 1}});
        clearTimeout(battle, battleId)

        const startTimeModifier = startTimeModifierSeconds * 1000
        const endTimeModifier = endTimeModifierSeconds * 1000

        const startTime = new Date()
        startTime.setTime(startTime.getTime() + startTimeModifier);
        const endTime = new Date(startTime.getTime() + endTimeModifier)

        const delay = endTime.getTime() - new Date().getTime()

        createTimeout(battleId, delay)

        await BattlesCollection.updateAsync({_id: battleId}, {$set: {status: BATTLESTATUS.ONGOING, startTime: startTime, endTime: endTime}})

        console.log(`Challenge ${battleId} accepted.`);
    },

    async forfeitBattle(battleId) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to forfeit battles.');
        }

        const battle = await BattlesCollection.findOneAsync({_id: battleId}, {fields: {targetId: 1, status: 1}})

        clearTimeout(battle, battleId)

        await PlayersCollection.updateAsync({_id: battle.targetId}, {$set: {team: TEAMS.ZOMBIE}})

        await BattlesCollection.updateAsync({_id: battleId}, {$set: {status: BATTLESTATUS.FORFEIT}})
    },

    async setWinner(battleId){
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to be declared a winner.');
        }

        const winner = this.userId
        const battle = await BattlesCollection.find({_id: battleId}, {fields: {battlerId: 1, targetId: 1}}).fetch()

        if(battle.battlerId === winner)
        {
            await PlayersCollection.updateAsync({_id: battle.targetId}, {$set: {team: TEAMS.ZOMBIE}})
        }

        await BattlesCollection.updateAsync({_id: battleId}, {$set: {winner: winner, status: BATTLESTATUS.FINISHED}})
    },

    async getServerTime() {
        return new Date();
    }
});
