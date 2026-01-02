import {Meteor} from 'meteor/meteor';
import {check} from 'meteor/check';
import {BattlesCollection} from './collection';
import {BattlesSchema} from "./schema";
import {PlayersCollection} from "../players/collection";
import {BATTLESTATUS} from "./enums";
import {TEAMS} from "../players/enums";
import {DronesCollection} from "../drones/collection";

const battleTimeouts = new Map();

function createBattleStartTimeout(battleId, delay) {
    const timeoutId = Meteor.setTimeout(async () => {
        const battle = await BattlesCollection.findOneAsync(battleId);
        if (battle) {
            let t = new Date();
            t.setSeconds(t.getSeconds() + delay);

            await BattlesCollection.updateAsync(battleId, { $set: { status: BATTLESTATUS.ONGOING }});
            console.log(`Battle ${battleId} expired automatically.`);
        }
        battleTimeouts.delete(battleId);
    }, delay);

    battleTimeouts.set(battleId, timeoutId);

    console.log("Timeout Created:", battleId, delay)
}

function clearBattleStartTimeout(battle, battleId) {
    if (!battle) throw new Meteor.Error("not-found", "Challenge not found");
    if (battle.status !== BATTLESTATUS.PENDING) throw new Meteor.Error("invalid", "Challenge not pending");

    const timeoutId = battleTimeouts.get(battleId);
    if (timeoutId) {
        Meteor.clearTimeout(timeoutId);
        battleTimeouts.delete(battleId);
        console.log(`Cancelled expiration timer for battle ${battleId}`);
    }
}

async function insertBattle({challengerId, targetId, startTime, infectedWinTime, dronesUsed, status = BATTLESTATUS.PENDING }) {
    BattlesSchema.validate({challengerId, targetId, status,
        startTime, infectedWinTime, dronesUsedInfected: dronesUsed,
        createdAt: new Date(), lastEditedAt: new Date()})

    return await BattlesCollection.insertAsync({
        challengerId,
        targetId,
        status,
        startTime,
        infectedWinTime,
        dronesUsedInfected: dronesUsed,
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

    async battlePlayer({targetId, challengerDrones, targetDrones, startTimeModifierSeconds = 20 /* 20 Seconds */}) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to send battles.');
        }

        // Initialize Time Variables
        const millisecondsSeconds = 1000
        const minutesSeconds = 60

        // Set a start time
        const startTimeModifier = startTimeModifierSeconds * millisecondsSeconds
        const startTime = new Date()
        let time = startTime.getTime() + startTimeModifier
        startTime.setTime(time)

        // Set drone diff
        const droneDiff =  challengerDrones - targetDrones

        // Check if the challenger is the target id
        const challengerId = this.userId;
        if (challengerId === targetId) {
            throw new Meteor.Error('invalid-battle', 'You cannot battle yourself.');
        }

        // Check if a battle with either player already exists
        const existing = await BattlesCollection.findOneAsync({
            challengerId: challengerId,
            targetId: targetId,
            status: {$in: [BATTLESTATUS.PENDING,BATTLESTATUS.ONGOING]},
        });
        console.log('Check If Exists', existing);
        if (existing) {
            throw new Meteor.Error('already-battled', 'Player already in a battle');
        }

        // Get the infected win time to know how many units should be removed from Survivor
        const winTime = getInfectedWinTime(startTime, droneDiff)
        const battleMinutes = winTime.battleMinutes
        const returnDronesAmount = winTime.returnDronesAmount

        // Set infected win time
        const addMilliseconds = battleMinutes * minutesSeconds * millisecondsSeconds
        const infectedWinTime = new Date(startTime.getTime() + addMilliseconds);
        // Get drones used
        const dronesUsed = challengerDrones - returnDronesAmount

        const battleId = await insertBattle({ challengerId, targetId, startTime, infectedWinTime, dronesUsed, battleMinutes });

        if(returnDronesAmount > 0)
        {
            await DronesCollection.updateAsync({
                playerId: this.userId
            }, {
                $set: { droneAmount: returnDronesAmount }
            })
        }

        // Set a delay from when the battle starts compared to now
        const delay = startTime.getTime() - new Date().getTime()

        // Create a timeout to start the battle at the delay
        createBattleStartTimeout(battleId, delay)

        return battleId
    },

    // // Old Code
    // async acceptBattle(battleId,
    //                       startTimeModifierSeconds = 15 /* 15 Seconds */,
    //                       endTimeModifierSeconds = 1200 /* 20 Minutes */) {
    //     if (!this.userId) {
    //         throw new Meteor.Error('not-authorized', 'You must be logged in to forfeit battles.');
    //     }
    //
    //     const battle = await BattlesCollection.findOneAsync({_id: battleId}, {fields: {status: 1}});
    //     clearBattleStartTimeout(battle, battleId)
    //
    //     const startTimeModifier = startTimeModifierSeconds * 1000
    //     const endTimeModifier = endTimeModifierSeconds * 1000
    //
    //     const startTime = new Date()
    //     startTime.setTime(startTime.getTime() + startTimeModifier);
    //     const endTime = new Date(startTime.getTime() + endTimeModifier)
    //
    //     const delay = endTime.getTime() - new Date().getTime()
    //
    //     createBattleStartTimeout(battleId, delay)
    //
    //     await BattlesCollection.updateAsync({_id: battleId}, {$set: {status: BATTLESTATUS.ONGOING, startTime: startTime, endTime: endTime}})
    //
    //     console.log(`Challenge ${battleId} accepted.`);
    // },

    async forfeitBattle(battleId) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to forfeit battles.');
        }

        const battle = await BattlesCollection.findOneAsync({_id: battleId}, {fields: {targetId: 1, status: 1}})

        clearBattleStartTimeout(battle, battleId)

        await PlayersCollection.updateAsync({_id: battle.targetId}, {$set: {team: TEAMS.ZOMBIE}})

        await BattlesCollection.updateAsync({_id: battleId}, {$set: {status: BATTLESTATUS.FORFEIT}})
    },

    // // Old Code
    // async setWinner(battleId){
    //     if (!this.userId) {
    //         throw new Meteor.Error('not-authorized', 'You must be logged in to be declared a winner.');
    //     }
    //
    //     // Set winner to this user
    //     const winner = this.userId
    //     const battle = await BattlesCollection.find({_id: battleId}, {fields: {challengerId: 1, targetId: 1}}).fetch()
    //
    //     if(battle.challengerId === winner)
    //     {
    //         await PlayersCollection.updateAsync({_id: battle.targetId}, {$set: {team: TEAMS.ZOMBIE}})
    //     }
    //
    //     await BattlesCollection.updateAsync({_id: battleId}, {$set: {winner, status: BATTLESTATUS.ENDED, endTime: new Date()}})
    // },

    async survivorWin(battleId, survivorId = this.userId) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to send battles.');
        }

        // Get Battle
        const battle = await BattlesCollection.findOneAsync({
            _id: battleId
        }, {
            fields: {
                startTime: 1,
                infectedWinTime: 1,
            }
        })

        // Get Survivor
        const survivor = await DronesCollection.findOneAsync({
            playerId: survivorId
        }, {
            fields: {
                droneAmount: 1
            }
        })

        // Get amount of drones lost and remove them from total
        const endTime = new Date()
        const dronesLost = getDronesLost(battle.startTime, endTime, battle.infectedWinTime, survivor.droneAmount)
        const newDroneAmount = survivor.droneAmount - dronesLost

        // Update both documents
        await BattlesCollection.updateAsync({
            _id: battleId
        }, { $set:
                {
                    endTime,
                    winner: this.userId
                }
        })
        await DronesCollection.updateAsync({
            playerId: survivorId
        }, { $set: { droneAmount: newDroneAmount }})

        return dronesLost
    },
    async survivorLose(battleId, survivorId = this.userId) {
        if (!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to send battles.');
        }

        // Set starting variables
        const startingDronesInfected = 5
        const endTime = new Date()

        // Get Battle
        const battle = await BattlesCollection.findOneAsync({
            _id: battleId
        }, {
            fields: {
                challengerId: 1,
                dronesUsedInfected: 1
            }
        })

        // Get Players
        const survivor = await DronesCollection.findOneAsync({
            playerId: survivorId
        }, {
            fields: {
                droneAmount: 1,
            }
        })
        // const infected = await

        // Give reward to Infected
        const { returnDronesAmount, points } = calculateRewardInfected(survivor.droneAmount, battle.dronesUsedInfected)

        // Update documents
        // // Set Winner
        await BattlesCollection.updateAsync({
            _id: battleId
        }, { $set:
                {
                    status: BATTLESTATUS.ENDED,
                    endTime,
                    winner: battle.challengerId
                }
        })
        // Update Drones
        // // Set survivor drones to startingDronesInfected to prepare to become an Infected
        await DronesCollection.updateAsync({
            playerId: survivorId
        }, { $set: { droneAmount: startingDronesInfected }})
        // // Add drones back from winning challenge
        await DronesCollection.updateAsync({
            playerId: battle.challengerId
        }, { $inc: { droneAmount: returnDronesAmount }})

        // Update Players
        // // Set survivor to Zombie
        await PlayersCollection.updateAsync({
            _id: survivorId
        }, { $set: { team: TEAMS.ZOMBIE }})
        // // Give Zombie points
        await PlayersCollection.updateAsync({
            _id: battle.challengerId
        }, { $inc: { points }})
    },

    async getServerTime() {
        return new Date();
    }
});

function getInfectedWinTime(startTime, droneDiff, challengeTimeMinutes = 0.5 /* 10 minutes */) {
    // Sets a minimum time the challenge can't go under
    const minimumTimeMinutes = 0

    //  Every drone diff removes 30 seconds from the time
    const timeDronesRemove = 0.5 // 30 seconds
    const newChallengeMinutes = challengeTimeMinutes - (droneDiff*timeDronesRemove)

    console.log(newChallengeMinutes)

    if(newChallengeMinutes < minimumTimeMinutes)
    {
        // Return drones to Infected if time exceeds minimum time
        const returnDronesTime = minimumTimeMinutes - newChallengeMinutes
        const returnDronesAmount = returnDronesTime / 0.5

        return {battleMinutes: minimumTimeMinutes, returnDronesAmount}
    }

    return {battleMinutes: newChallengeMinutes, returnDronesAmount: 0}
}

function convertMinutesToMilSeconds(minutes) {
    return minutes * 60 * 1000
}

function getDronesLost(startTime, endTime, infectedWinTime, droneAmount) {
    // Convert dates to milliseconds
    const startTimeNumber = startTime.getTime()
    const endTimeNumber = endTime.getTime()
    const infectedWinTimeNumber = infectedWinTime.getTime() // Survivor converts and loses all units.

    // Get difference in time to get the amount of units lost
    const fullTime = infectedWinTimeNumber - startTimeNumber
    const timeTaken = endTimeNumber - startTimeNumber

    // Get percentage and apply it to droneamount
    const percentageDronesBroken = timeTaken / fullTime
    const dronesLost = droneAmount * percentageDronesBroken

    return dronesLost
}

function calculateRewardInfected(survivorDrones, dronesUsedInfected) {
    // Set default variables
    const pointAmountPerSurvivorDrone = 50

    // Caclulate drones
    const returnDronesAmount = dronesUsedInfected - survivorDrones
    // Calculate points
    const points = pointAmountPerSurvivorDrone * survivorDrones

    return {returnDronesAmount, points}
}
