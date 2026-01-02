import React, { useState, useEffect } from "react";
import {CountdownCircleTimer} from "react-countdown-circle-timer";
import "/styling/BattleTimer.css"
import {subscribeBattle} from "../../../../functions/subscribe/subscribeBattle";
import {BATTLESTATUS} from "../../../api/battles/enums";

export const BattleTimer = () => {

    const [currentBattle, setCurrentBattle] = useState(null)
    const [battleStatus, setBattleStatus] = useState(BATTLESTATUS.ENDED)

    const [initialTime, setInitialTime] = useState(0)
    const [secondsRemaining, setSecondsRemaining] = useState(0)
    const [isOverflow, setOverflow] = useState(secondsRemaining > initialTime)

    subscribeBattle(Meteor.userId(), setCurrentBattle)

    useEffect(() => {
        if(currentBattle)
        {
            // Set initial seconds
            const milSecInitial = getInitialTimeDifference(currentBattle)
            const secInitial = convertMilSecondsToSeconds(milSecInitial)
            setInitialTime(secInitial)

            // Set seconds remaining
            const milSecRemaining = getRemainingTime(currentBattle)
            const secRemaining = convertMilSecondsToSeconds(milSecRemaining)
            setSecondsRemaining(secRemaining)

            setBattleStatus(currentBattle.status)
        }
    }, [currentBattle]);

    const reset = () => {
        setCurrentBattle(null)
        setSecondsRemaining(0)
        setInitialTime(0)
    }

    const renderTime = (time) => {
        if(!time)
            return <div className="timer">Game Over...</div>;

        if (time.timeNumber === 1) {
            console.log('AAAAAAAAAAA')
            console.log(time)
            console.log(currentBattle)
            if(currentBattle)
            {
                console.warn(currentBattle)
                Meteor.call("survivorLose", currentBattle._id)
                reset()
            }
            return <div className="timer">Game Over...</div>;
        }

        if(isOverflow !== secondsRemaining > initialTime)
            setOverflow(secondsRemaining > initialTime)

        switch (battleStatus) {
            case BATTLESTATUS.PENDING:
                // Set seconds remaining
                const milSecRemaining = getRemainingTime(currentBattle)
                const secRemaining = convertMilSecondsToSeconds(milSecRemaining)
                setSecondsRemaining(secRemaining)

                return (
                    <div className="timer" style={{zIndex: 0}}>
                        <div className="text">Battle Starts in: </div>
                        <div className="value time">{Math.floor(secondsRemaining - initialTime)}</div>
                        <div className="text">Seconds</div>
                    </div>
                )
            case BATTLESTATUS.ONGOING:
                return (
                    <div className="timer" style={{zIndex: 0}}>
                        <div className="value time">{time.timeNumber}</div>
                        <div className="text">{time.timeString}</div>
                    </div>
                )
            default:
                return (
                    <div className="timer" style={{zIndex: 0}}>
                        <div className="value time">{time.timeNumber}</div>
                        <div className="text">{time.timeString}</div>
                    </div>
                )
        }
    };

    return (
        <>
            <div className="absolute top-30 right-0">
                <div className="relative z-100" style={{zIndex: 1}}>
                    <CountdownCircleTimer
                        key={secondsRemaining}
                        isPlaying
                        duration={initialTime}
                        initialRemainingTime={secondsRemaining}
                        colors={isOverflow ? "#ff6600" : "#007f00"}
                        trailColor={"#fff"}
                        size={120}
                        onComplete={() => ({shouldRepeat: false, delay: 1})}
                    >
                        {({ remainingTime, color }) => (
                            <span style={{ color }}>
                                {renderTime(convertSecondsToMinutes(remainingTime))}
                            </span>
                        )}
                    </CountdownCircleTimer>
                </div>
                <div className="circle-background"/>
            </div>
        </>
    )
}

function convertSecondsToMinutes(seconds) {
    if(seconds > 0)
    {
        // Initialize seconds in minutes/hours/days
        const minuteSeconds = 60;
        const hourSeconds = 3600;
        const daySeconds = 86400;

        // Initialize time
        const time = { timeNumber: seconds, timeString: "Seconds" }

        // Convert time from seconds to minutes
        if(seconds > minuteSeconds)
        {
            time.timeNumber = Math.floor(seconds / minuteSeconds)
            time.timeString = "Minutes"
        }

        return time
    }
    return null
}

function convertMilSecondsToSeconds(milliseconds) {
    const millisecondsSeconds = 1000;
    return milliseconds / millisecondsSeconds
}

function getInitialTimeDifference(battle) {
    return battle.infectedWinTime.getTime() - battle.startTime.getTime()
}

function getRemainingTime(battle) {
    return battle.infectedWinTime.getTime() - new Date().getTime()
}