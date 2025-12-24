import { PlayersCollection } from '/imports/api/players/collection';
import { Roles } from "meteor/roles";
import {TEAMS} from "../imports/api/players/enums";

console.log('onCreateUser hook loaded');

const ADMIN_EMAIL = "DevUser@gmail.com"

Accounts.onCreateUser(async (options, user) => {

    console.log('onCreateUser fired');

    // const round = await RoundsCollection.findOneAsync({ status: RoundStatus.ONGOING })
    // const promise = await round
    // const roundId = promise._id

    const playerId = await PlayersCollection.insertAsync({
        _id: user._id,
        username: user.username,
        email: user.emails[0].address,
        lnglat: {type: 'Point', coordinates: [0, 0]},
        radius: 50,
        droneCount: 5,
        team: TEAMS.SURVIVOR,
        createdAt: new Date(),
    });

    user.profile = {...options.profile, playerId};

    await Roles.addUsersToRolesAsync(playerId, ["user"]);

    if (user.emails && user.emails[0].address === ADMIN_EMAIL) {
        // Assign the role after insert using defer (roles must be assigned after user is inserted)
        Meteor.defer(() => {
            Roles.addUsersToRolesAsync(user._id, ['admin']);
        });
    }

    return user;
});
