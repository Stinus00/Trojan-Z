import {Meteor} from 'meteor/meteor';
import {check} from 'meteor/check';
import {DronesCollection} from './collection';

Meteor.methods({
    async addDrones(playerId, drones = 3) {
        await DronesCollection.updateAsync(
            { playerId },
            {
                $inc: { droneCount: drones }
            }
        )
    },
    async disableDrones(playerId) {
        await DronesCollection.updateAsync(
        { playerId},
        {
            $set: { dronesDisabled: true }
        })
    },
    async enableDrones(playerId) {
        await DronesCollection.updateAsync(
        { playerId},
        {
            $set: { dronesDisabled: false }
        })
    },

    async healTarget(playerId, healing = 50, days = 0) {

        const drone = await DronesCollection.findOneAsync(
            { playerId },
            {
                fields: { healthDrones: 1}
            })

        const currentHealth = drone.healthDrones

        let newHealth = currentHealth + healing
        let newHealing = healing
        if(newHealth > 100)
        {
            newHealth = 100
            newHealing = 100-currentHealth
        }

        let newDate
        if(days > 0)
            newDate = getDateHealing(newHealth, days)
        else
            newDate = getDateHealing(newHealth)

        console.log(new Date())
        console.log(newDate)

        await DronesCollection.updateAsync(
            { playerId },
            {
                $set: {
                    endTimeDrones: newDate,
                    lastUpdateTimeDrones: new Date(),
                    startTimeDrones: new Date(),
                    startHealthDrones: newHealth,
                },
                $inc: {
                    healthDrones: newHealing,
                }
            }
        )

        return healing;
    },
    async getDroneInfo(playerId) {
        const player = await DronesCollection.findOneAsync(
            { playerId },
            {
                fields: {
                    healthDrones: 1,
                    startHealthDrones: 1,
                    startTimeDrones: 1,
                    endTimeDrones: 1,
                    lastUpdateTimeDrones: 1,
                    dronesDisabled: 1,
                }
            })

        return {
            currentHealth: player.healthDrones,
            startHealth: player.startHealthDrones,
            startDate: player.startTimeDrones,
            endDate: player.endTimeDrones,
            lastUpdateDate: player.lastUpdateTimeDrones,
            dronesDisabled: player.dronesDisabled
        }
    },
    async updateDroneHealth(playerId, health) {
        await DronesCollection.updateAsync(
            { playerId },
            {
                $set: {
                    lastUpdateTimeDrones: new Date(),
                    healthDrones: health
                },
            }
        )
    },
});

function getDateHealing(newHealth, days = 1.5) {
    const increment = (days * newHealth) / 100

    const date = new Date()
    return new Date(date.getTime() + increment * 24 * 60 * 60 * 1000)
}
