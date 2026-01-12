import { Meteor } from 'meteor/meteor';
import {VisitedZonesCollection} from './collection';
import {VisitedZoneSchema} from "./schema";

VisitedZonesCollection.schema = VisitedZoneSchema;

Meteor.publish('visited_zones', function () {
    return VisitedZonesCollection.find();
});