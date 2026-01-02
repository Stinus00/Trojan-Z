import React, {useEffect, useState} from 'react'
import {Meteor} from "meteor/meteor";

const DronesTimer = () => {

    const [currentHealth, setCurrentHealth] = useState(null)
    const [startHealth, setStartHealth] = useState(null)

    const [startDate, setStartDate] = useState(0)
    const [lastUpdated, setLastUpdated] = useState(0)
    const [endDate, setEndDate] = useState(0)

    const [droneDisabled, setDroneDisabled] = useState(false)

    useEffect(() => {
        checkHealth()
    }, [true]);

    useEffect(() => {
        let healthAtSync = currentHealth;
        let syncTime = Date.now();

        const remainingTime = endDate - syncTime;
        const decayPerMs = healthAtSync / remainingTime;

        const intervalId = setInterval(() => {
            if (currentHealth) {
                checkHealth()
                const now = Date.now();
                const elapsed = now - syncTime;

                let health = healthAtSync - elapsed * decayPerMs;
                health = Math.max(0, health);

                console.log('new Health', health)

                setCurrentHealth(health)
                updateHealth(health);

                if (health <= 0 && !droneDisabled) {
                    Meteor.call('disableDrones', Meteor.userId(), (err, res) => {
                        if (err)
                            console.error(err)
                    })
                } else if (health > 0 && droneDisabled) {
                    Meteor.call('enableDrones', Meteor.userId(), (err, res) => {
                        if (err)
                            console.error(err)
                    })
                }
            }
        }, 5_000);

        return () => {
            clearInterval(intervalId)
        }
    }, [endDate]);

    const updateHealth = (health) => {
        Meteor.call('updateDroneHealth', Meteor.userId(), health, (err, res) => {
            if(err)
                console.error(err)
        })
    }

    const checkHealth = () => {
        Meteor.call('getDroneInfo', Meteor.userId(), (err, res) => {
            if(err)
                console.error(err)
            else
            {
                setStartHealth(res.startHealth)

                setStartDate(res.startDate.getTime())
                setLastUpdated(res.lastUpdateDate.getTime())
                setEndDate(res.endDate.getTime())

                setDroneDisabled(res.dronesDisabled)

                console.log('Current Health', res.currentHealth)
                console.log('End Time MS', res.endDate.getTime())

                const percentageElapsed = (
                    (new Date().getTime() - res.startDate.getTime()) /
                    (res.endDate.getTime() - res.startDate.getTime())
                )

                console.log('percentage health', percentageElapsed)

                const newHealth = res.startHealth - (res.startHealth * percentageElapsed)
                // const newHealth = res.currentHealth - diffHealth

                console.log('new Health', newHealth)

                setCurrentHealth(newHealth)
            }
        })
    }

    return (
        <>
            <div className="absolute top-0 left-0 z-100 border-base-content/5"
                 style={{margin: '10px', width: 'calc(100% - 20px)', height: "50px", backgroundColor: "white",
                 border: 'black 3px solid', borderRadius: '5px'}}>
                <div style={{width: `${currentHealth}%`, height: '100%', backgroundColor: "limegreen", borderRadius: '2px'}}/>
            </div>
        </>
    )
}

export default DronesTimer