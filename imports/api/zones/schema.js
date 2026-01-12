import SimpleSchema from "simpl-schema";
import {ZONETYPE} from "./enums";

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

export const ZoneSchema = new SimpleSchema({
    name: {
        type: String
    },
    lnglat: {
        type: GeoJSONPointSchema
    },
    location: {
        type: String
    },
    size: {
        type: SimpleSchema.Integer,
        defaultValue: 200,
        min: 0,
        optional: true
    },
    type: {
        type: ZONETYPE ,
        defaultValue: ZONETYPE.NONE,
    },
    createdAt: {
        type: Date,
        defaultValue: new Date(),
        optional: true
    },
});