import {Meteor} from 'meteor/meteor';
import {check, Match} from 'meteor/check';
import {VisitedZonesCollection} from './collection';
import {VisitedZoneSchema} from "./schema";

const metersToRadian = (meters) => meters / 6378137;

Meteor.methods({
    async getVisitedZonesPlayer(playerId) {
        const visitedZones = await VisitedZonesCollection
            .find({ playerId })
            .fetch();

        const total = await VisitedZonesCollection.find().countAsync();

        console.log('Total:', total)

        return {visitedZones, total};
    },

    async checkVisitedZonePlayer(zoneId, playerId) {
        const existing = await VisitedZonesCollection.findOneAsync({
            zoneId,
            playerId
        })

        return !!existing;
    },

    async addVisited(zoneId, playerId){
        console.log(zoneId, playerId)

        VisitedZoneSchema.validate({zoneId, playerId, createdAt: new Date()})

        return await VisitedZonesCollection.insertAsync({
            zoneId, playerId, createdAt: new Date()
        });
    },
});
