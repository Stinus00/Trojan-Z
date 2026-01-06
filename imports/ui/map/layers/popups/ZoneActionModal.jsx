import React from "react";
import { Meteor } from "meteor/meteor";
import { LuPackage, LuHeart, LuUser } from "react-icons/lu";

const ZoneActionModal = ({zoneFeatures, setClickedZone, setPointPopups, currentBattle}) => {
    const close = () => {
        const zoneActionModal = document.getElementById('zone_action_modal');
        setClickedZone(null)
        zoneActionModal.close()
    }
    const click = async (action, basePoints) => {
        const zoneActionModal = document.getElementById('zone_action_modal');

        const bonuses= []

        if(basePoints > 0)
            bonuses.push({label: "Base Points", points: basePoints})

        await getDiscoveryPoints(bonuses, zoneJSON, 20)
        await getDailyVisitPoints(bonuses, 30)

        // Count all points
        let totalPoints = 0
        for (const bonusKey in bonuses) {
            totalPoints += bonuses[bonusKey].points
        }

        // Add points to player
        Meteor.call('addPointsPlayer', Meteor.userId(), totalPoints, (err, res) => {
            if(err)
                console.error(err)
        })

        const now = Date.now()

        let message = ''

        // Todo Do Something
        switch (action) {
            case 'units': {
                // = Drop-off
                // + Todo: Add drones
                // + Todo: Restore a bit of health

                // Adds drones to player
                const droneCount = 2
                Meteor.call('addDrones', Meteor.userId(), droneCount, (err, res) => {
                    if(err)
                        console.error(err)
                    else
                        console.log('drones added', res)
                })

                message += `${droneCount} Drones gained\n`

                // Restores health to player
                // Sets end date to a later date depending on health gained
                const healing = 20
                Meteor.call('healTarget', Meteor.userId(), healing, (err, res) => {
                    if(err)
                        console.error(err)
                })
                message += `Healed ${healing} health points\n`

                break;
            }
            case 'heal': {
                // = Disinfection
                // + Todo: Restore health
                // // + Todo: Set end timer to later date
                // // + Todo: Add Health

                // Restores health to player
                // Sets end date to a later date depending on health gained
                const healing = 50
                Meteor.call('healTarget', Meteor.userId(), healing, (err, res) => {
                    if(err)
                        console.error(err)
                    else
                    {
                        console.log('healing', res)
                    }
                })
                message += `Healed ${healing} health points\n`

                // Todo: Stop infection
                // // Todo: Stop battle
                // // Todo: Set winner

                if(currentBattle && Meteor.userId() === currentBattle.targetId)
                {
                    Meteor.call('survivorWin', currentBattle._id, Meteor.userId())
                }
                break;
            }
            case 'items': {
                // - Resupply
                // Todo: Give player Items
                message += 'test'
                // For now just gives points
                break;
            }
        }

        // Create points popup
        await createPointsPopup(basePoints, bonuses, totalPoints, now, setPointPopups, getZoneColor(), message)

        setClickedZone(null)
        zoneActionModal.close()
    }

    const getZoneColor = () => {
        switch (zoneJSON.type) {
            case 'drop-off':
                return 'bg-amber-600';
            case 'disinfection':
                return 'bg-green-600';
            case 'resupply':
                return 'bg-blue-600';
            default:
                return 'bg-gray-600';
        }
    };

    const getActionInfo = () => {
        switch (zoneJSON.type) {
            case 'drop-off':
                return {
                    icon: LuUser,
                    title: 'Recruit Units',
                    description: 'Recruit 1-3 additional units to your squad',
                    action: 'units',
                    buttonText: 'Recruit Units',
                    buttonColor: 'bg-amber-600 hover:bg-amber-700',
                    points: 0,
                    cooldownMinutes: 10
                };
            case 'disinfection':
                return {
                    icon: LuHeart,
                    title: 'Heal Units',
                    description: 'Restore health to your units',
                    action: 'heal',
                    buttonText: 'Heal Units',
                    buttonColor: 'bg-green-600 hover:bg-green-700',
                    points: 0,
                    cooldownMinutes: 5
                };
            case 'resupply':
                return {
                    icon: LuPackage,
                    title: 'Collect Items',
                    description: 'Gather supplies and equipment',
                    action: 'items',
                    buttonText: 'Collect Items',
                    buttonColor: 'bg-blue-600 hover:bg-blue-700',
                    points: 100,
                    cooldownMinutes: 0
                };
        }
    };

    // const isOnCooldown = cooldownInfo.isOnCooldown;
    // const remainingTime = cooldownInfo.remainingTime;

    if(!zoneFeatures || !zoneFeatures.zone)
        return

    console.log(zoneFeatures)

    const zoneJSON = JSON.parse(zoneFeatures.zone)

    const actionInfo = getActionInfo();
    const Icon = actionInfo.icon;

    return (
        <>
            <dialog id="zone_action_modal" className="modal modal-bottom sm:modal-middle"
                    onSubmit={e => submit(e)}>
                {/* Backdrop */}
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => close()}
                />

                {/* Modal */}
                <div
                    className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 max-w-md mx-4 w-full ml-0">
                    <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-xl">
                        {/* Header */}
                        <div className={`${getZoneColor()} p-4 rounded-t-lg flex items-center justify-between`}>
                            <h2 className="text-white">{zoneJSON.name}</h2>
                            <button
                                onClick={() => close()}
                                className="cursor-pointer text-white hover:bg-white/10 p-1 rounded transition-colors"
                            >
                                X
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className={`${getZoneColor()} p-3 rounded-lg`}>
                                    <Icon className={"w-8 h-8"}/>
                                </div>
                                <div>
                                    <h3 className="text-white">{actionInfo.title}</h3>
                                    <p className="text-slate-400 text-sm">{actionInfo.description}</p>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Type:</span>
                                    <span className="text-white capitalize">{zoneJSON.type}</span>
                                </div>
                            </div>

                            {!zoneFeatures.inRange && (
                                <div className="bg-red-500/10 border border-red-500/50 rounded p-3">
                                    <p className="text-red-500 text-sm">You are not in this zone</p>
                                </div>
                            )}

                            {/*{isOnCooldown && (*/}
                            {/*    <div className="bg-red-500/10 border border-red-500/50 rounded p-3">*/}
                            {/*        <p className="text-red-500 text-sm">This zone is on cooldown for {formatTime(remainingTime)}</p>*/}
                            {/*    </div>*/}
                            {/*)}*/}

                            <button
                                onClick={() => {
                                    if (zoneFeatures.inRange
                                        // && !isOnCooldown
                                    ) {
                                        click(actionInfo.action, actionInfo.points).then(console.log('clicked'));
                                    }
                                }}
                                disabled={!zoneFeatures.inRange
                                    // || isOnCooldown
                            }
                                className={`w-full cursor-pointer ${actionInfo.buttonColor} text-white p-3 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                {/*<Icon className="w-5 h-5" />*/}
                                {actionInfo.buttonText}
                            </button>
                        </div>
                    </div>
                </div>
            </dialog>
        </>
    )
}

export default ZoneActionModal

async function getDailyVisitPoints(bonuses, reward = 30) {
    // Add +30 points on first visit of the day
    const dailyVisitPoints = await new Promise((resolve, reject) => Meteor.call('checkLastVisitTodayTime', Meteor.userId(), (err, res) => {
        if (err) {
            console.error('Error:', err);
        } else {
            if(!res)
            {
                Meteor.call('setLastVisitTime', Meteor.userId(),  (err, res) => {
                    if (err) {
                        console.error('Error:', err);
                    } else {
                        console.log(res)
                    }
                })

                resolve(reward)
            }
            else {
                resolve(0)
            }
        }
    }))
    if(dailyVisitPoints > 0)
        bonuses.push({label: "Daily Visit Points", points: dailyVisitPoints})

    return dailyVisitPoints
}
async function getDiscoveryPoints(bonuses, zoneJSON, reward = 20) {
    // Add +20 points on first zone visit per player
    const discoverPoints = await new Promise((resolve, reject) => Meteor.call('checkVisitedZonePlayer', zoneJSON._id, Meteor.userId(), (err, res) => {
        if (err) {
            console.error('Error:', err);
        } else {
            if(!res)
            {
                Meteor.call('addVisited', zoneJSON._id, Meteor.userId(),  (err, res) => {
                    if (err) {
                        console.error('Error:', err);
                    } else {
                        console.log(res)
                    }
                })

                resolve(reward)
            }
            else {
                resolve(0)
            }
        }
    }))
    if(discoverPoints > 0)
        bonuses.push({label: "Discovery Points", points: discoverPoints})

    return discoverPoints
}

async function createPointsPopup(basePoints, bonuses, totalPoints, now, setPointPopups, typeColor, message) {
    // Creates a popup to show Points gained to player
    // if (basePoints > 0 || bonuses.length > 0) {
        const pointPopups = []
        const popupId = `popup-${now}`
        const pointPopup = {
            id: popupId,
            total: totalPoints,
            bonuses,
            typeColor,
            message
        }

        pointPopups.push(pointPopup)

        setPointPopups(pointPopups);

        // Remove popup after 2.5 seconds
        setTimeout(() => {
            setPointPopups(prev => prev.filter(p => p.id !== popupId));
        }, 2500);
    // }
}
