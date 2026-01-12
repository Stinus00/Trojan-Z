import React, {useEffect} from "react";

const TableNav = ({total, page, totalPages, changePage, changeAmount}) => {
    useEffect(() => {
        if(page > totalPages) changePage(totalPages);
        if(page <= 0) changePage(1);
    }, [totalPages]);

    return (
        <div className="md:flex">
            <fieldset className="fieldset mr-4">
                <legend className="fieldset-legend">Page</legend>
                <div>
                    <button className={`join-item btn ${page <= 1 ? 'btn-disabled' : ''}`}
                            onClick={() => changePage(page - 1)}>«
                    </button>

                    {page - 2 > 0 &&
                        <button className="join-item btn"
                                onClick={() => changePage(page - 2)}>{page - 2}</button>}
                    {page - 1 > 0 &&
                        <button className="join-item btn"
                                onClick={() => changePage(page - 1)}>{page - 1}</button>}
                    <button className="join-item btn btn-active">{page}</button>
                    {page + 1 <= totalPages &&
                        <button className="join-item btn"
                                onClick={() => changePage(page + 1)}>{page + 1}</button>}
                    {page + 2 <= totalPages &&
                        <button className="join-item btn"
                                onClick={() => changePage(page + 2)}>{page + 2}</button>}

                    <button className={`join-item btn ${page >= totalPages ? 'btn-disabled' : ''}`}
                            onClick={() => changePage(page + 1)}>»
                    </button>
                </div>
            </fieldset>

            <fieldset className="fieldset mr-4 w-30">
                <legend className="fieldset-legend w-full">Amount/Page</legend>
                <select defaultValue="5" className="select"
                        onChange={e => changeAmount(Number(e.target.value))}>
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                    <option value={200}>200</option>
                    <option value={500}>500</option>
                </select>
            </fieldset>
        </div>
    )
}

export default TableNav