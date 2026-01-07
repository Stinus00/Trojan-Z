import React, {useState, useEffect} from "react";
import { Meteor } from "meteor/meteor";
import { LuPackage, LuHeart, LuUser } from "react-icons/lu";
import '/styling/ZoneActionModal.css'

const ZoneActionModal = ({zoneFeatures, setClickedZone, setPointPopups, currentBattle}) => {
    const [showCopyrightPopup, setShowCopyrightPopup] = useState(false)
    const [canHover, setCanHover] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(hover: hover)");
        setCanHover(mq.matches);

        const handler = (e) => setCanHover(e.matches);
        mq.addEventListener("change", handler);

        return () => mq.removeEventListener("change", handler);
    }, []);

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
                    description: 'Restore health to your units and remove infection',
                    action: 'heal',
                    buttonText: 'Heal Units',
                    buttonColor: 'bg-green-600 hover:bg-green-700',
                    points: 0,
                    cooldownMinutes: 5
                };
            case 'resupply':
                return {
                    icon: LuPackage,
                    title: 'Collect Items and gain extra points',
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
                            <div className={'flex'}>
                                <div className={'zone-button-wrapper'}
                                     onMouseEnter={canHover ? () => setShowCopyrightPopup(true) : undefined}
                                     onMouseLeave={canHover ? () => setShowCopyrightPopup(false) : undefined}
                                     onClick={() => setShowCopyrightPopup((s) => !s)}
                                >
                                    <button className={'mr-2'}>
                                        {infoIcon()}
                                    </button>
                                    {showCopyrightPopup &&
                                        <div className='zone-popup'>
                                            <div className='zone-popup-content'>
                                                {zoneJSON.from}
                                            </div>
                                        </div>
                                    }
                                </div>

                                <h2 className="text-white">{zoneJSON.name}</h2>
                            </div>

                            <div>
                            <button
                                    onClick={() => close()}
                                    className="cursor-pointer text-white hover:bg-white/10 p-1 rounded transition-colors"
                                >
                                    X
                                </button>
                            </div>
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

                            {/*<div>*/}
                            {/*    <p className="text-slate-400 text-xs">{zoneJSON.from}</p>*/}
                            {/*</div>*/}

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

const infoIcon = () => (
    <div>
        <svg fill="#000000" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg"
             xmlns:xlink="http://www.w3.org/1999/xlink" width="12px" height="12px" viewBox="0 0 416.979 416.979"
             xml:space="preserve"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
            <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
            <g id="SVGRepo_iconCarrier"> <g> <path
                d="M356.004,61.156c-81.37-81.47-213.377-81.551-294.848-0.182c-81.47,81.371-81.552,213.379-0.181,294.85 c81.369,81.47,213.378,81.551,294.849,0.181C437.293,274.636,437.375,142.626,356.004,61.156z M237.6,340.786 c0,3.217-2.607,5.822-5.822,5.822h-46.576c-3.215,0-5.822-2.605-5.822-5.822V167.885c0-3.217,2.607-5.822,5.822-5.822h46.576 c3.215,0,5.822,2.604,5.822,5.822V340.786z M208.49,137.901c-18.618,0-33.766-15.146-33.766-33.765 c0-18.617,15.147-33.766,33.766-33.766c18.619,0,33.766,15.148,33.766,33.766C242.256,122.755,227.107,137.901,208.49,137.901z"></path> </g> </g></svg>
    </div>
)

const popupStyle = {
    position: "absolute",
    top: "110%",
    left: "50%",
    transform: "translateX(-50%)",
    padding: "8px 12px",
    background: "#333",
    color: "#fff",
    borderRadius: "4px",
    maxWidth: '400px',
    zIndex: 1000,
};