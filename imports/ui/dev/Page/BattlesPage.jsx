import React, {useEffect, useState, useMemo} from "react";
import { Meteor } from 'meteor/meteor'
import { useTracker } from 'meteor/react-meteor-data';
import getTotal from "../../../../functions/getTotal";
import TableNav from "./TableNav";
import _ from 'lodash';
import {BattlesCollection} from "../../../api/battles/collection";
import {PlayersCollection} from "../../../api/players/collection";

const BattlesPage = () => {
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    const { battles, players, isLoading } = useTracker(() => {
        const handle = Meteor.subscribe('battles.all', page, amountPerPage);

        const battlesArray = BattlesCollection.find({},
            { sort: { createdAt: -1 } }
        ).fetch();

        const playerIds = [];

        battlesArray.forEach(battle => {
            if (battle.challengerId) playerIds.push(battle.challengerId);
            if (battle.targetId) playerIds.push(battle.targetId);
        });

        const uniquePlayerIds = _.uniq(playerIds);

        console.log('Unique', uniquePlayerIds)

        const players = PlayersCollection.find(
            { _id: { $in: uniquePlayerIds } }
        ).fetch();

        console.log(players)

        return {
            isLoading: !handle.ready(),
            battles: battlesArray,
            players,
        };
    }, [amountPerPage, page]);

    useEffect(() => {
        Meteor.call('getTotalBattles', (err, res) => {
            if(err)
                console.error(err)
            else
                setTotalPages(getTotal(res, amountPerPage))
        })
    }, [amountPerPage, page]);

    const playersById = useMemo(() => {
        const map = {};
        players.forEach(u => {
            map[u._id] = u;
        });
        return map;
    }, [players]);

    const battlesWithUsers = useMemo(() => {
        return battles.map(battle => ({
            ...battle,
            challenger: playersById[battle.challengerId],
            target: playersById[battle.targetId],
            winnerFull: playersById[battle.winner]
        }));
    }, [battles, playersById]);

    console.log(players)
    console.log('battlesWUsers', battlesWithUsers)

    function changePage(number) {
        setPage(number)
    }
    function changeAmount(number) {
        setAmountPerPage(number)
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending' :
                return 'badge-warning'
            case 'forfeit' :
                return 'badge-error'
            case 'ongoing' :
                return 'badge-accent'
            case 'ended' :
                return 'badge-secondary'
        }
    }
    const getWinner = (winner) => {
        if(winner)
            return winner.username
        return "None"
    }
    const getEnd = (endTime) => {
        if(endTime)
            return convertDateToString(endTime)
        return "None"
    }

    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/30 bg-base-100 h-105">
                <table className="table">
                    {/* head */}
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Challenger</th>
                        <th>Target</th>
                        <th>Status</th>
                        <th>Winner</th>
                        <th>Time</th>
                    </tr>
                    </thead>
                    <tbody>

                    {battlesWithUsers !== [] && battlesWithUsers.map((battle) => (
                            <tr className="hover:bg-base-300" key={battle._id}>
                                <th>{battle._id}</th>
                                <td>{battle.challenger ? battle.challenger.username : 'null'}</td>
                                <td>{battle.target ? battle.target.username : 'null'}</td>
                                <td>
                                    <div className={`badge badge-outline badge-soft ${getStatusColor(battle.status)}`}>
                                        {battle.status}
                                    </div>
                                </td>
                                <td>{getWinner(battle.winnerFull)}</td>
                                <td>
                                    {convertDateToString(battle.startTime)} - {getEnd(battle.endTime)}
                                </td>
                            </tr>
                        )
                    )}
                    </tbody>
                </table>
            </div>
            <br/>

            <TableNav page={page} totalPages={totalPages} changePage={changePage} changeAmount={changeAmount}/>
        </>
    )
}

export default BattlesPage

function convertDateToString(date) {
    return date.toLocaleString()
}