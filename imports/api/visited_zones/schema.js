import SimpleSchema from "simpl-schema";
import {ZONETYPE} from "./enums";

export const VisitedZoneSchema = new SimpleSchema({
    zoneId: {
        type: String
    },
    playerId: {
        type: String
    },
    createdAt: {
        type: Date,
        defaultValue: new Date(),
        optional: true
    },
});