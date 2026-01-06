import {Meteor} from 'meteor/meteor';
import {check} from 'meteor/check';
import {PlayersCollection} from './collection';
import {Roles} from 'meteor/roles'
import {ROLES} from "../accounts/enums";
import {DronesCollection} from "../drones/collection";
import {adminOnly} from "../accounts/methods";

const metersToRadian = (meters) => meters / 6378137;

Meteor.methods({
    async getPlayers(page = 1, limit = 10) {

        await adminOnly()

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

        const player = await PlayersCollection.findOneAsync({
            _id: playerId
        })
        const playerDrone = await  DronesCollection.findOneAsync({
            playerId
        })

        const combined = { ...player, drone: playerDrone }

        console.log(combined);

        return combined;
    },

    async getNearbyPlayerPositions(ids) {
        check(ids, [String]);
        console.log("ids:", ids)

        const players = await PlayersCollection.find(
            { _id: { $in: ids } },
            { fields: { _id: 1, lnglat: 1 } }
        ).fetch()
        const drones = await DronesCollection.find().fetch();

        return players.map(player => ({
            ...player,
            drone: drones.find(d => d.playerId === player._id) || null
        }));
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

        const drones = await DronesCollection.find().fetch();
        const players = await cursor.toArray();

        console.log(drones)

        return players.map(player => ({
            ...player,
            drone: drones.find(d => d.playerId === player._id) || null
        }));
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
    async updateRolesPlayer(playerId, updatedRoles) {
        await adminOnly()

        const allRoles = []
        const roleKeys = Object.keys(ROLES)
        for (let i = 0; i < roleKeys.length; i++) {
            allRoles.push(ROLES[roleKeys[i]])
        }

        await Roles.removeUsersFromRolesAsync(playerId, allRoles)
        await Roles.addUsersToRolesAsync(playerId, updatedRoles);
    },
    async addPointsPlayer(playerId, amount) {
        await PlayersCollection.updateAsync(
            { _id: playerId },
            { $inc: { points: amount } }
        );
    },

    async checkLastVisitTodayTime(playerId) {
        const existing = await PlayersCollection.findOneAsync({
            _id: playerId
        }, {
            fields: { _id: 1, lastVisited: 1 }
        })

        console.log('lastVisited', existing)

        const last = existing.lastVisited

        return !!(last && isToday(last));
    },
    async setLastVisitTime(playerId) {
        await PlayersCollection.updateAsync(
            { _id: playerId },
            { $set: { lastVisited: new Date() } }
        );
    },

    async setRoleAllPlayers() {
        await adminOnly()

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
        await adminOnly()

        PlayersCollection.removeAsync({ _id: playerId })
        Meteor.users.removeAsync({_id: playerId})
    },
});

function isToday(date) {
    const now = new Date()
    const previous = new Date(date)

    const nowString = convertToDate(now)
    const previousString = convertToDate(previous)

    return nowString === previousString;

}
function convertToDate(date) {
    const day = date.getDate()
    const month = date.getMonth()
    const year = date.getFullYear()

    return `${year}-${month}-${day}`
}
