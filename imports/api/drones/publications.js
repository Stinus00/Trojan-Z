import { Meteor } from 'meteor/meteor';
import { DronesCollection } from './collection';
import { DroneSchema } from "./schema";

DronesCollection.schema = DroneSchema;

Meteor.publish('drones', function () {
    return DronesCollection.find();
});