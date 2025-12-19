import React, {useEffect, useState} from "react";
import TableNav from "./TableNav";

const ItemsPage = () => {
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
                        <th></th>
                        <th>Name</th>
                        <th>Obtain</th>
                    </tr>
                    </thead>
                    <tbody>
                    {/* row 1 */}
                    <tr className="hover:bg-base-300">
                        <th>1</th>
                        <td>Item 1</td>
                        <td>Test</td>
                        <th>
                            <button className="btn btn-ghost btn-xs">details</button>
                        </th>
                    </tr>
                    {/* row 2 */}
                    <tr className="hover:bg-base-300">
                        <th>2</th>
                        <td>Hart Hagerty</td>
                        <td>Desktop Support Technician</td>
                        <td>Purple</td>
                    </tr>
                    {/* row 3 */}
                    <tr className="hover:bg-base-300">
                        <th>3</th>
                        <td>Brice Swyre</td>
                        <td>Tax Accountant</td>
                        <td>Red</td>
                    </tr>
                    </tbody>
                </table>
            </div>
            <br/>

            <TableNav page={page} totalPages={totalPages} changePage={changePage} changeAmount={changeAmount}/>
        </>
    )
}

export default ItemsPage