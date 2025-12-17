import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { PlayersCollection } from './collection';
import { Roles } from 'meteor/roles'

const metersToRadian = (meters) => meters / 6378137;

Meteor.methods({
    async getPlayers(page = 1, limit = 10) {

        check(page, Number);
        check(limit, Number);

        const skip = (page - 1) * limit;

        const players = await PlayersCollection
            .find({ }, {
                skip,
                limit,
                sort: { createdAt: 1 },
                fields: { username: 1, email: 1, team: 1, createdAt: 1},
            })
            .fetch();

        // const players = await PlayersCollection.find().fetch()

        const playersWithRoles = await Promise.all(
            players.map(async (player) => {
                const roles = await Roles.getRolesForUserAsync(player._id);
                return {
                    ...player,
                    roles,
                };
            })
        );

        console.log('All Players', playersWithRoles);

        const playersPromise = await playersWithRoles;

        const total = await PlayersCollection.find().countAsync();

        console.log('Total:', total)

        return {playersPromise, total};
    },

    async getPlayerById(playerId = this.userId) {

        const existing = await PlayersCollection.findOneAsync({
            _id: playerId
        })

        console.log(existing);

        return await existing;
    },

    async getNearbyPlayerPositions(ids) {
        check(ids, [String]);
        return PlayersCollection.find(
            { _id: { $in: ids } },
            { fields: { _id: 1, lnglat: 1 } }
        ).fetch();
    },

    async getNearbyPlayersLargeArea(coordinates, radiusInMeters){

        console.log("--- Coordinates: ", coordinates);
        console.log("--------- RadiusInMeters: ", radiusInMeters);

        const radiusInRadians = metersToRadian(radiusInMeters*10);
        const playersRaw = PlayersCollection.rawCollection();

        const cursor = playersRaw.find({
            lnglat: {
                $geoWithin: {
                    $centerSphere: [coordinates, radiusInRadians]
                }
            }
        }, {
            fields: { _id: 1, name: 1, lnglat: 1, team: 1, roundId: 1 }
        });

        return await cursor.toArray();
    },

    async updatePlayerLnglat([lng, lat]) {
        if(!this.userId) {
            throw new Meteor.Error('not-authorized', 'You must be logged in to update location.');
        }

        const playerId = this.userId

        const existing = await PlayersCollection.findOneAsync({
            _id: playerId
        })

        if(!existing)
            throw new Meteor.Error('no-player-found', `Player doesn't exist`);

        await PlayersCollection.updateAsync(
            { _id: playerId },
            { $set: { lnglat: { type: 'Point', coordinates: [lng, lat] } } }
        )

        console.log([lng, lat])
    },

    async setRoleAllPlayers() {
        const players = await PlayersCollection.find().fetch()

        const playersWithRoles = await Promise.all(
            players.map(async (player) => {
                const roles = await Roles.getRolesForUserAsync(player._id);
                if(!roles.length)
                {
                    await Roles.addUsersToRolesAsync(player._id, ["user"]);
                }
                return {
                    ...player,
                    roles,
                };
            })
        );

        console.log('Updated List', playersWithRoles)
    },

    async deletePlayer(playerId) {
        PlayersCollection.removeAsync({ _id: playerId })
        Meteor.users.removeAsync({_id: playerId})
    },
});
