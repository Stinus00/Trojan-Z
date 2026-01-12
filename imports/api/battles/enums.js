export const BATTLESTATUS = Object.freeze({
    NONE: 'none',
    PENDING: 'pending',
    ONGOING: 'ongoing',
    FORFEIT: 'forfeit',
    ENDED: 'ended'
});

export const BATTLESTATUSCOLOR = Object.freeze({
    NONE: 'text-base-content/50',
    PENDING: 'badge-accent',
    ONGOING: 'badge-secondary',
    FORFEIT: 'badge-warning',
    ENDED: 'badge-error'
});

export const TEAMS = Object.freeze({
    NONE: 'none',
    SURVIVOR: 'survivor',
    ZOMBIE: 'zombie'
});

export const TEAMCOLORS = Object.freeze({
    NONE: '#000000',
    SURVIVOR: '#006fcc',
    ZOMBIE: '#438100'
});

export const TEAMICON = Object.freeze({
    NONE: 'none',
    SURVIVOR: 'PLACEHOLDER-circle',
    ZOMBIE: 'PLACEHOLDER-triangle'
})