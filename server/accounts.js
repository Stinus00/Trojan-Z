import { PlayersCollection } from '/imports/api/players/collection';
import { Roles } from "meteor/roles";
import {TEAMS} from "../imports/api/players/enums";
import {DronesCollection} from "../imports/api/drones/collection";

console.log('onCreateUser hook loaded');

const ADMIN_EMAIL = "DevUser@gmail.com"
const FAKE_EMAILS = ["DevUser@gmail.com", "TestUser1@gmail.com", "TestUser2@gmail.com", "TestUser3@gmail.com"]
const ZOMBIE_EMAILS = ["TestUser1@gmail.com"]

Accounts.onCreateUser(async (options, user) => {

    console.log('onCreateUser fired');

    const zombieChance = 3 // 1/chances chance to become zombie

    let team = TEAMS.SURVIVOR
    if(getRandomInt(zombieChance) === 0)
        team = TEAMS.ZOMBIE

    const playerId = await PlayersCollection.insertAsync({
        _id: user._id,
        username: user.username,
        email: user.emails[0].address,
        lnglat: {type: 'Point', coordinates: [0, 0]},
        radius: 50,
        points: 0,
        team,
        createdAt: new Date(),
    });

    await DronesCollection.insertAsync({
        playerId,
        droneCount: 5,
        healthDrones: 100,
        startHealthDrones: 100,

        startTimeDrones: new Date(),
        lastUpdateTimeDrones: new Date(),
        endTimeDrones: addDays(new Date(), 3),
        dronesDisabled: false,

        createdAt: new Date()
    })

    user.profile = {...options.profile, playerId};

    await Roles.addUsersToRolesAsync(playerId, ["user"]);

    if (user.emails && user.emails[0].address === ADMIN_EMAIL) {
        Meteor.defer(() => {
            Roles.addUsersToRolesAsync(user._id, ['admin']);
        });
    }

    if (user.emails && FAKE_EMAILS.includes(user.emails[0].address)) {
        Meteor.defer(() => {
            Roles.addUsersToRolesAsync(user._id, ['fake'])
        })
        PlayersCollection.updateAsync({
            _id: user._id
        }, {
            $set: {
                team: TEAMS.SURVIVOR
            }
        })
    }

    if (user.emails && ZOMBIE_EMAILS.includes(user.emails[0].address)) {
        PlayersCollection.updateAsync({
            _id: user._id
        }, {
            $set: {
                team: TEAMS.ZOMBIE
            }
        })
    }

    return user;
});

function addDays(date, days) {
    let result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

function getRandomInt(max)
{
    return Math.floor(Math.random() * max)
}
