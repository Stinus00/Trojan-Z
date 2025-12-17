import React, {useEffect, useState} from "react";
import {Meteor} from "meteor/meteor";
import {TEAMS} from "../../../api/battles/enums";

import getTotal from "../../../../hooks/getTotal";

const PlayersPage = () => {
    const [players, setPlayers] = useState([])

    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    useEffect(() => {
        Meteor.call('getPlayers', page, amountPerPage, (error, result) => {
            if(result) {
                console.log('Players Found:', result);
                setPlayers(result.playersPromise)
                setTotalPages(getTotal(result.total, amountPerPage))
            } else {
                console.error(error)
            }
        });
    }, [page]);

    const changePage = (pageNumber) => {
        setPage(pageNumber)
    }
    
    return (
        <>
            <div className="overflow-x-auto rounded-box border border-base-content/30 bg-base-100">
                <table className="table">
                    {/* head */}
                    <thead>
                    <tr>
                        <th></th>
                        <th>Username</th>
                        <th>Team</th>
                        <th>Last Login</th>
                    </tr>
                    </thead>
                    <tbody>

                    {players !== [] && players.map((player) => (
                            <tr className="hover:bg-base-300" key={player._id}>
                                <th>{player._id}</th>
                                <td>{player.username}</td>
                                <td>
                                    {player.team === TEAMS.SURVIVOR ?
                                        <div className="badge badge-soft badge-outline badge-primary">Survivor</div> :
                                        <div className="badge badge-soft badge-outline badge-success">Zombie</div>
                                    }
                                </td>
                                <td>123</td>
                                <th>
                                    <button className="btn btn-ghost btn-xs">details</button>
                                </th>
                            </tr>
                        )
                    )}
                    </tbody>
                </table>
            </div>
            <br/>
            <div className="join">
                <button className={`join-item btn ${page <= 1 ? 'btn-disabled' : ''}`} onClick={() => changePage(page-1)}>«</button>

                {page - 2 > 0 && <button className="join-item btn" onClick={() => changePage(page-2)}>{page - 2}</button>}
                {page - 1 > 0 && <button className="join-item btn" onClick={() => changePage(page-1)}>{page - 1}</button>}
                <button className="join-item btn btn-active">{page}</button>
                {page + 1 <= totalPages && <button className="join-item btn" onClick={() => changePage(page+1)}>{page + 1}</button>}
                {page + 2 <= totalPages && <button className="join-item btn" onClick={() => changePage(page+2)}>{page + 2}</button>}

                <button className={`join-item btn ${page >= totalPages ? 'btn-disabled' : ''}`} onClick={() => changePage(page+1)}>»</button>
            </div>
        </>
    )
}

export default PlayersPage