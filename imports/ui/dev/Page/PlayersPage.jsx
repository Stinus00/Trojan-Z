import React, {useEffect, useState} from "react";
import {TEAMS} from "../../../api/battles/enums";

import getTotal from "../../../../functions/getTotal";
import TableNav from "./TableNav";
import {deleteButton, editButton, resetPasswordButton} from "../buttons/actionButtons";
import {resetPasswordSVG} from "../buttons/svg/actionButtonSVG";

const PlayersPage = () => {
    const [players, setPlayers] = useState([])

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    useEffect(() => {
        getPlayers()
    }, [page, amountPerPage]);

    function getPlayers() {
        Meteor.call('getPlayers', page, amountPerPage, (error, result) => {
            if(result) {
                console.log('Players Found:', result);
                setPlayers(result.playersPromise)
                setTotalPages(getTotal(result.total, amountPerPage))
            } else {
                console.error(error)
            }
        });
    }

    function deletePlayer(id) {
        Meteor.call('deletePlayer', id)
        getPlayers()
    }

    const changePage = (pageNumber) => {
        setPage(pageNumber)
    }
    function changeAmount(number) {
        setAmountPerPage(number)
    }
    
    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/30 bg-base-100 h-105">
                <table className="table">
                    {/* head */}
                    <thead>
                    <tr>
                        <th></th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Team</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>

                    {players !== [] && players.map((player) => (
                            <tr className="hover:bg-base-300" key={player._id}>
                                <th>{player._id}</th>
                                <td>{player.username}</td>
                                <td>{player.email}</td>
                                <td>
                                    {player.team === TEAMS.SURVIVOR ?
                                        <div className="badge badge-soft badge-outline badge-primary">Survivor</div> :
                                        <div className="badge badge-soft badge-outline badge-success">Zombie</div>
                                    }
                                </td>
                                <th>
                                    {resetPasswordButton({onClick: () => alert('edit')})}
                                    {deleteButton({onClick: () => deletePlayer(player._id)})}
                                </th>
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

export default PlayersPage