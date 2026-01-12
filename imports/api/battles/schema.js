import SimpleSchema from "simpl-schema";
import {BATTLESTATUS} from "./enums";

export const BattlesSchema = new SimpleSchema({
    challengerId: {
        type: String,
        regEx: /^[A-Za-z0-9_-]{17}$/,
    },
    targetId: {
        type: String,
        regEx: /^[A-Za-z0-9_-]{17}$/,
    },
    winner: {
        type: String,
        optional: true
    },
    startTime: {
        type: Date
    },
    endTime: {
        type: Date,
        optional: true
    },
    infectedWinTime: {
        type: Date,
    },
    // modifier: {
    //
    // },
    status: {
        type: BATTLESTATUS,
        defaultValue: BATTLESTATUS.PENDING,
        optional: true
    },
    dronesUsedInfected: {
        type: Number
    },
    createdAt: {
        type: Date,
        defaultValue: new Date(),
    },
    lastEditedAt: {
        type: Date,
        defaultValue: new Date(),
    }
});
