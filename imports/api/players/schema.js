import SimpleSchema from "simpl-schema";
import {TEAMS} from "./enums";

export const GeoJSONPointSchema = new SimpleSchema({
    type: {
        type: String,
        allowedValues: ['Point'],
    },
    coordinates: {
        type: Array,
    },
    'coordinates.$': {
        type: Number,
    },
});

export const PlayerSchema = new SimpleSchema({
    username: {
        type: String
    },
    email: {
        type: String
    },
    lnglat: {
        type: GeoJSONPointSchema
    },
    radius: {
        type: SimpleSchema.Integer,
        defaultValue: 200,
        min: 0,
        optional: true
    },
    team: {
        type: TEAMS,
        defaultValue: TEAMS.SURVIVOR,
    },

    droneCount: {
        type: SimpleSchema.Integer,
        defaultValue: 5,
    },
    healthDrones: {
        type: Number,
        defaultValue: 100,
    },
    startHealthDrones: {
        type: Number,
    },
    startTimeDrones : {
        type: Date,
    },
    lastUpdateTimeDrones : {
        type: Date,
    },
    endTimeDrones: {
        type: Date,
    },
    dronesDisabled: {
        type: Boolean,
        defaultValue: false
    },

    createdAt: {
        type: Date,
        defaultValue: new Date(),
        optional: true
    },
});