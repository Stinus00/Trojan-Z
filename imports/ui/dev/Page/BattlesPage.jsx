import React, {useEffect, useState} from "react";
import TableNav from "./TableNav";
import {BATTLESTATUS, BATTLESTATUSCOLOR} from "../../../api/battles/enums";
import {ROLECOLORS, ROLES} from "../../../api/accounts/enums";

const BattlesPage = () => {
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [amountPerPage, setAmountPerPage] = useState(5)

    useEffect(() => {
        console.log('changed page')
    }, [page, amountPerPage]);

    function changePage(number) {
        setPage(number)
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
                        <th>ID</th>
                        <th>Challenger</th>
                        <th>Target</th>
                        <th>Status</th>
                        <th>Winner</th>
                        <th>Time</th>
                    </tr>
                    </thead>
                    <tbody>
                    {/* row 1 */}
                    <tr className="hover:bg-base-300">
                        <th>1</th>
                        <td>DevUser</td>
                        <td>TestUser1</td>
                        <td>
                            <div className={`badge badge-outline badge-soft ${BATTLESTATUSCOLOR.ENDED}`}>
                                {BATTLESTATUS.ENDED}
                            </div>
                        </td>
                        <td>TestUser1</td>
                        <td>12:00 - 13:00</td>
                    </tr>
                    {/* row 2 */}
                    <tr className="hover:bg-base-300">
                        <th>1</th>
                        <td>DevUser</td>
                        <td>TestUser2</td>
                        <td>
                            <div className={`badge badge-outline badge-soft ${BATTLESTATUSCOLOR.PENDING}`}>
                                {BATTLESTATUS.PENDING}
                            </div>
                        </td>
                        <td>undefined</td>
                        <td>11:49 - NaN</td>
                    </tr>
                    {/* row 3 */}
                    <tr className="hover:bg-base-300">
                        <th>1</th>
                        <td>DevUser</td>
                        <td>TestUser3</td>
                        <td>
                            <div className={`badge badge-outline badge-soft ${BATTLESTATUSCOLOR.FORFEIT}`}>
                                {BATTLESTATUS.FORFEIT}
                            </div>
                        </td>
                        <td>DevUser</td>
                        <td>11:49 - 12:03</td>
                    </tr>
                    </tbody>
                </table>
            </div>
            <br/>

            <TableNav page={page} totalPages={totalPages} changePage={changePage} changeAmount={changeAmount}/>
        </>
    )
}

export default BattlesPage