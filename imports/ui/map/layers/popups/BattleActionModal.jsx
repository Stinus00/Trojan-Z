import React from "react";
import { Meteor } from "meteor/meteor";
import { LuPackage, LuHeart, LuUser } from "react-icons/lu";

const PlayerActionModal = ({playerFeatures, setClickedPlayer}) => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const close = () => {
        const playerActionModal = document.getElementById('player_action_modal');
        setClickedPlayer(null)
        playerActionModal.close()
    }
    const click = (action) => {
        switch (action) {
            case 'close': {
                close()
                break;
            }
            case 'infect': {
                if(playerJSON.drone.droneCount >= userInfo.droneCount && !playerJSON.drone.dronesDisabled){
                    if(confirm("Are you sure?\nThis player has more drones then you.")) {
                        battlePlayer()
                    }
                    else
                        alert('Infection Cancelled')
                    close()
                    break;
                } else {
                    alert('Infection sent')
                    battlePlayer()
                    close()
                    break;
                }
            }
        }
    }
    const battlePlayer = () => {
        Meteor.call("battlePlayer", {targetId: playerJSON._id, challengerDrones: 5, targetDrones: 5}, (err, res) => {
            if(err)
                console.error(err)
            else
                console.log(res)
        })
    }

    const getPlayerColor = () => {
        switch (playerJSON.team) {
            case 'zombie':
                return 'bg-green-600';
            case 'survivor':
                return 'bg-blue-600';
            default:
                return 'bg-gray-600';
        }
    };

    const getActionInfo = () => {
        console.log(playerJSON.team)
        console.log(userInfo.team)

        switch (playerJSON.team) {
            case 'survivor':
                switch (userInfo.team) {
                    case 'survivor':
                        return {
                            icon: LuUser,
                            action: 'close',
                            buttonText: 'Close',
                            buttonColor: 'bg-blue-600 hover:bg-blue-700',
                            cooldownMinutes: 10
                        };
                    case 'zombie':
                        return {
                            icon: LuUser,
                            action: 'infect',
                            buttonText: 'Infect',
                            buttonColor: 'bg-green-600 hover:bg-green-700',
                            cooldownMinutes: 10
                        };
                }
            case 'zombie':
                return {
                    icon: LuUser,
                    action: 'close',
                    buttonText: 'Close',
                    buttonColor: 'bg-green-600 hover:bg-green-700',
                    cooldownMinutes: 10
                };
        }
    };

    if(!playerFeatures || !playerFeatures.player)
        return

    console.log(playerFeatures)

    const playerJSON = JSON.parse(playerFeatures.player)

    console.log(playerJSON)


    const actionInfo = getActionInfo();
    const Icon = actionInfo.icon;

    return (
        <>
            <dialog id="player_action_modal" className="modal modal-bottom sm:modal-middle"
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
                        <div className={`${getPlayerColor()} p-4 rounded-t-lg flex items-center justify-between`}>
                            <h2 className="text-white">{playerJSON.username}</h2>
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
                                <div className={`${getPlayerColor()} p-3 rounded-lg`}>
                                    <Icon className={"w-8 h-8"}/>
                                </div>
                                <div>
                                    <h3 className="text-white">{playerJSON.username}</h3>
                                    <p className="text-slate-400 text-sm">{playerJSON.email}</p>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Team:</span>
                                    <span className="text-white capitalize">{playerJSON.team}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Drones Amount:</span>
                                    <span className="text-white capitalize">{playerJSON.drone.droneCount}</span>
                                </div>
                            </div>

                            {playerJSON._id === Meteor.userId() && (
                                <div className="bg-red-500/10 border border-red-500/50 rounded p-3">
                                    <p className="text-red-500 text-sm">This is you!</p>
                                </div>
                            )}

                            {/*{!playerFeatures.inRange && (*/}
                            {/*    <div className="bg-red-500/10 border border-red-500/50 rounded p-3">*/}
                            {/*        <p className="text-red-500 text-sm">You are not in this zone</p>*/}
                            {/*    </div>*/}
                            {/*)}*/}

                            {/*{isOnCooldown && (*/}
                            {/*    <div className="bg-red-500/10 border border-red-500/50 rounded p-3">*/}
                            {/*        <p className="text-red-500 text-sm">This zone is on cooldown for {formatTime(remainingTime)}</p>*/}
                            {/*    </div>*/}
                            {/*)}*/}

                            <button
                                onClick={() => {
                                    if (playerJSON._id !== Meteor.userId()
                                        // playerFeatures.inRange
                                        // && !isOnCooldown
                                    ) {
                                        click(actionInfo.action)
                                    }
                                }}

                                disabled={
                                    playerJSON._id === Meteor.userId()
                                    // !playerFeatures.inRange
                                    // || isOnCooldown
                                }
                                className={`w-full cursor-pointer ${actionInfo.buttonColor} text-white p-3 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                {actionInfo.buttonText}
                            </button>
                        </div>
                    </div>
                </div>
            </dialog>
        </>
    )
}

export default PlayerActionModal
