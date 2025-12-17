import { Meteor } from 'meteor/meteor';
import {ZonesCollection} from './collection';
import {ZoneSchema} from "./schema";

ZonesCollection.schema = ZoneSchema;

Meteor.publish('zones', function () {
    return ZonesCollection.find();
});