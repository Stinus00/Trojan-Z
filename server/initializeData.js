import { Accounts } from 'meteor/accounts-base';
import { PlayersCollection } from '/imports/api/players/collection';
import { Roles } from 'meteor/roles'
import {DronesCollection} from "../imports/api/drones/collection";

async function insertPlayer({ username, email, password}) {
    const userId = Accounts.createUser({
        username: username,
        email: email,
        password: password,
    });

    console.log("New Player Created:", username);
}

async function initializePlayers() {
    await insertPlayer({
        username: 'DevUser',
        email: 'DevUser@gmail.com',
        password: 'DevUser'
    });

    await insertPlayer({
        username: 'TestUser1',
        email: 'TestUser1@gmail.com',
        password: 'TestUser1'
    });
    await insertPlayer({
        username: 'TestUser2',
        email: 'TestUser2@gmail.com',
        password: 'TestUser2'
    });

    await insertPlayer({
        username: 'TestUser3',
        email: 'TestUser3@gmail.com',
        password: 'TestUser3'
    });
}

export async function initializeDatabase()
{
    // Roles

    await Roles.createRoleAsync("user", {unlessExists: true});
    await Roles.createRoleAsync("admin", {unlessExists: true});
    await Roles.createRoleAsync("fake", {unlessExists: true});

    console.log('Roles Initialized');

    // Players

    // // REMOVE ALL FOR TESTING
    // await PlayersCollection.removeAsync({});
    // await DronesCollection.removeAsync({});
    // await Meteor.users.removeAsync({});
    // console.log('All Players Removed');

    try {
        await PlayersCollection.rawCollection().createIndex({ location: '2dsphere' });
        console.log("2dsphere index created.");
    } catch (e) {
        console.error("Index creation error:", e);
    }

    const countPlayers = await PlayersCollection.find().countAsync();
    console.log('Count Players:', countPlayers);

    if (countPlayers === 0) {
        await initializePlayers()
    }

    const adminUsers = await (await Roles.getUsersInRoleAsync(["admin"])).fetchAsync();

    console.log("Admin Users:", adminUsers)

}
