import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import {ZonesCollection} from './collection';
import {BattlesSchema} from "../battles/schema";
import {ZoneSchema} from "./schema";
import {BattlesCollection} from "../battles/collection";
import {adminOnly} from "../accounts/methods";

const metersToRadian = (meters) => meters / 6378137;

Meteor.methods({
    async getZones(page = 1, limit = 10, sort = { field: 'createdAt', dir: 1 }) {

        await adminOnly()

        check(page, Number);
        check(limit, Number);

        const skip = (page - 1) * limit;

        const zones = await ZonesCollection
            .find({ }, {
                skip,
                limit,
                sort: {[sort.field]: sort.dir},
                fields: { name: 1, type: 1, size: 1, location: 1, lnglat: 1, createdAt: 1},
            })
            .fetch();

        // const zones = await ZonesCollection.find().fetch()

        const total = await ZonesCollection.find().countAsync();

        console.log('Total:', total)

        return {zones, total};
    },
    async getZoneById(zoneId) {

        await adminOnly()

        const existing = await ZonesCollection.findOneAsync({
            _id: zoneId
        })

        console.log(existing);

        return await existing;
    },

    async getNearbyZonePositions(ids) {
        check(ids, [String]);
        return ZonesCollection.find(
            { _id: { $in: ids } },
            { fields: { _id: 1, lnglat: 1 } }
        ).fetch();
    },
    async getNearbyZonesLargeArea(coordinates, radiusInMeters){
        console.log("--- Coordinates ZONES: ", coordinates);
        console.log("--------- RadiusInMeters ZONES: ", radiusInMeters);

        const radiusInRadians = metersToRadian(radiusInMeters*10);
        const zonesRaw = ZonesCollection.rawCollection();

        const cursor = zonesRaw.find({
            lnglat: {
                $geoWithin: {
                    $centerSphere: [coordinates, radiusInRadians]
                }
            }
        });

        const zones = await cursor.toArray();
        console.log('Large Area Zones', zones)

        return zones;
    },

    async updateZoneLnglat(zoneId, [lng, lat]) {
        await adminOnly()

        if(!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to update location.');
        }

        const existing = await ZonesCollection.findOneAsync({
            _id: zoneId
        })

        if(!existing)
            throw new Meteor.Error('no-zone-found', `Zone doesn't exist`);

        await ZonesCollection.updateAsync(
            { _id: zoneId },
            { $set: { lnglat: { type: 'Point', coordinates: [lng, lat] } } }
        )

        console.log([lng, lat])
    },

    async addZone({name, type, size, coordinates, location, from}){

        await adminOnly()

        const lnglat = {type: "Point", coordinates}

        ZoneSchema.validate({name, type, size, lnglat, location,
            createdAt: new Date()})

        return await ZonesCollection.insertAsync({
            name,
            type,
            size,
            lnglat,
            location,
            from,
            createdAt: new Date(),
        });
    },
    async editZone(zoneId, {name, type, size, coordinates, location}){
        await adminOnly()

        const lnglat = {type: "Point", coordinates}

        ZoneSchema.validate({name, type, size, lnglat, location,
            createdAt: new Date()})

        return await ZonesCollection.updateAsync({ _id: zoneId },
            { $set: {name, type, size, lnglat, location} });
    },
    async deleteZone(zoneId) {
        await adminOnly()

        ZonesCollection.removeAsync({ _id: zoneId })
    },
});
