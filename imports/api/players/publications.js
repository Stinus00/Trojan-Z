import { Meteor } from 'meteor/meteor';
import { PlayersCollection } from './collection';
import { PlayerSchema } from "./schema";

PlayersCollection.schema = PlayerSchema;

Meteor.publish('players', function () {
    return PlayersCollection.find();
});