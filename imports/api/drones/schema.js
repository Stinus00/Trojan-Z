import SimpleSchema from "simpl-schema";

export const DroneSchema = new SimpleSchema({
    playerId: {
        type: String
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